import nodemailer from 'nodemailer';

let cachedTransporter = null;

export function mailerConfigured() {
  return Boolean(
    (process.env.SMTP_HOST || '').trim() &&
    (process.env.SMTP_FROM || process.env.SMTP_USER || '').trim()
  );
}

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  if (!mailerConfigured()) return null;

  const port = Number(process.env.SMTP_PORT) || 587;
  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
      : undefined,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
  return cachedTransporter;
}

export async function sendPasswordResetEmail({ to, code, expiresMinutes = 15 }) {
  const transporter = getTransporter();
  if (!transporter) return false;

  const from = (process.env.SMTP_FROM || process.env.SMTP_USER || '').trim();
  const appName = process.env.APP_NAME || 'Nexguard';
  await transporter.sendMail({
    from: `${appName} Security <${from}>`,
    to,
    subject: `${appName} password recovery code`,
    text: [
      `A password reset was requested for your ${appName} account.`,
      '',
      `Recovery code: ${code}`,
      '',
      `This code expires in ${expiresMinutes} minutes.`,
      'If you did not request this, you can safely ignore this email.'
    ].join('\n'),
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#0f172a;max-width:520px">
        <h2 style="margin:0 0 12px">${appName} password recovery</h2>
        <p>A password reset was requested for your ${appName} account.</p>
        <p style="font-size:22px;font-weight:700;letter-spacing:4px;background:#f1f5f9;padding:12px 16px;border-radius:8px;display:inline-block">${code}</p>
        <p>This code expires in ${expiresMinutes} minutes.</p>
        <p style="color:#64748b">If you did not request this, you can safely ignore this email.</p>
      </div>
    `
  });
  return true;
}
