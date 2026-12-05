import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { requireAuth, signSession, sessionCookieOptions, cookieName } from '../middleware/auth.js';
import { getDemoUser, findDemoUserByCredentials, isDemoUserId, isDemoEmail } from '../lib/demoAccount.js';
import { mailerConfigured, sendPasswordResetEmail } from '../lib/mailer.js';

const router = Router();
const publicUser = u => ({ id: u.id || u._id, name: u.name, email: u.email, role: u.role });
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const databaseReady = () => mongoose.connection.readyState === 1;
const databaseUnavailable = (res) =>
  res.status(503).json({ error: 'Account services are temporarily unavailable. Please try again shortly.' });

const RECOVERY_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const RECOVERY_CODE_LENGTH = 10;
const RECOVERY_TTL_MINUTES = Math.max(5, Math.min(60, Number(process.env.PASSWORD_RESET_TTL_MINUTES) || 15));

function generateRecoveryCode() {
  let code = '';
  for (let i = 0; i < RECOVERY_CODE_LENGTH; i += 1) {
    code += RECOVERY_ALPHABET[crypto.randomInt(0, RECOVERY_ALPHABET.length)];
  }
  return code;
}

function normalizeRecoveryCode(value) {
  return String(value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function hashRecoveryCode(value) {
  return crypto.createHash('sha256').update(normalizeRecoveryCode(value)).digest('hex');
}

router.post('/register', async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2 || name.length > 100 || !emailPattern.test(email) || email.length > 254) {
      return res.status(400).json({ error: 'Enter a valid name and email address.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    if (isDemoEmail(email)) {
      return res.status(400).json({ error: 'This email address is reserved for demo access.' });
    }

    if (!databaseReady()) return databaseUnavailable(res);

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'An account with that email address already exists.' });
    }

    // New registrations are always standard students.
    const user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'student'
    });

    res.cookie(cookieName, signSession(user), sessionCookieOptions())
      .status(201)
      .json({ user: publicUser(user) });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ error: 'An account with that email address already exists.' });
    }
    next(e);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!emailPattern.test(email)) {
      return res.status(400).json({ error: 'Enter a valid email address.' });
    }

    if (isDemoEmail(email)) {
      return res.json({
        success: true,
        message: 'Demo credentials are configured in your server .env file.'
      });
    }

    const genericResponse = {
      success: true,
      message: 'If an account exists with that email, a password recovery code has been sent.'
    };

    if (!databaseReady()) return databaseUnavailable(res);

    const user = await User.findOne({ email }).select('+resetPasswordToken +resetPasswordExpires');
    if (!user || !user.active) {
      return res.json(genericResponse);
    }

    const code = generateRecoveryCode();
    user.resetPasswordToken = hashRecoveryCode(code);
    user.resetPasswordExpires = new Date(Date.now() + RECOVERY_TTL_MINUTES * 60 * 1000);
    await user.save();

    const delivered = await sendPasswordResetEmail({
      to: email,
      code,
      expiresMinutes: RECOVERY_TTL_MINUTES
    }).catch((error) => {
      console.error(JSON.stringify({ level: 'error', event: 'password_reset_email_failed', message: error.message }));
      return false;
    });

    // Development convenience: when SMTP is not configured, return the code so
    // the flow is usable locally. Never expose it in production.
    const exposeForDevelopment = !delivered && !mailerConfigured() && process.env.NODE_ENV !== 'production';
    if (exposeForDevelopment) {
      return res.json({
        ...genericResponse,
        recoveryCode: code,
        message: 'Recovery code generated (development mode). Configure SMTP_HOST to deliver it by email.'
      });
    }

    if (!delivered && !mailerConfigured()) {
      console.error(JSON.stringify({ level: 'error', event: 'password_reset_unavailable', message: 'SMTP is not configured; recovery code was not delivered.' }));
    }

    res.json(genericResponse);
  } catch (e) {
    next(e);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    // `token` is the canonical field; `code` is accepted for older clients.
    const submittedCode = req.body?.token ?? req.body?.code;
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!emailPattern.test(email) || !normalizeRecoveryCode(submittedCode)) {
      return res.status(400).json({ error: 'Email and recovery code are required.' });
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
    }

    if (!databaseReady()) return databaseUnavailable(res);

    const tokenHash = hashRecoveryCode(submittedCode);

    const user = await User.findOne({
      email,
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() }
    }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired recovery code.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    // Invalidate every existing session after a password reset.
    user.sessionVersion = (user.sessionVersion || 0) + 1;
    await user.save();

    res.clearCookie(cookieName, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/'
    });

    res.json({
      success: true,
      message: 'Password reset successfully! You can now sign in with your new password.'
    });
  } catch (e) {
    next(e);
  }
});

router.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    if (isDemoUserId(req.user.id || req.user._id)) {
      return res.status(400).json({ error: 'Demo account credentials are configuration-based and managed in the .env file.' });
    }

    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || typeof currentPassword !== 'string') {
      return res.status(400).json({ error: 'Current password is required.' });
    }
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
    }

    if (!databaseReady()) return databaseUnavailable(res);

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    // Invalidate all existing sessions by updating session version
    user.sessionVersion = (user.sessionVersion || 0) + 1;
    await user.save();

    // Clear current session cookie
    res.clearCookie(cookieName, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' });

    res.json({ success: true, message: 'Password changed successfully. Please sign in again.' });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!emailPattern.test(email) || password.length > 128) return res.status(400).json({ error: 'Enter your email and password.' });

    // Validate demo credentials directly against environment config (zero DB storage)
    const demoUser = findDemoUserByCredentials(email, password);
    if (demoUser) {
      return res
        .cookie(cookieName, signSession(demoUser), sessionCookieOptions())
        .json({ user: publicUser(demoUser) });
    }

    if (!databaseReady()) return databaseUnavailable(res);

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ error: 'Email or password is incorrect.' });
    res.cookie(cookieName, signSession(user), sessionCookieOptions()).json({ user: publicUser(user) });
  } catch (e) { next(e); }
});

router.post('/logout', (req, res) => res.clearCookie(cookieName, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' }).json({ message: 'Signed out.' }));

router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.[cookieName];
    if (!token) return res.json({ user: null });
    // Use the statically imported jwt (no dynamic import overhead on each request)
    const payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'nexguard-api', audience: 'nexguard-web' });

    // Return virtual demo account directly without database query
    if (isDemoUserId(payload.sub)) {
      return res.json({ user: publicUser(getDemoUser(payload.sub)) });
    }

    const user = await User.findById(payload.sub).select('_id name email role active sessionVersion').lean();
    if (!user || !user.active || payload.sessionVersion !== (user.sessionVersion || 0)) return res.json({ user: null });
    res.json({ user: publicUser(user) });
  } catch {
    res.json({ user: null });
  }
});
export default router;
