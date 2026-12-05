import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { put } from '@vercel/blob';
import sharp from 'sharp';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../uploads');
const MAX_BYTES = 15 * 1024 * 1024;
const ALLOWED_IMAGE_FORMATS = new Set(['jpeg', 'png', 'webp', 'gif', 'avif', 'tiff']);

if (process.env.VERCEL !== '1') {
  fs.mkdir(uploadsDir, { recursive: true }).catch(err => {
    console.error('[UPLOAD] Failed to ensure uploads directory:', err.message);
  });
}

// Security: Restrict uploads to specific trusted domains
const ALLOWED_DOMAINS = new Set([
  'drive.google.com',
  'lh3.googleusercontent.com',
  'images.unsplash.com',
  'cdn.pixabay.com',
  'images.pexels.com'
]);

// Security: Block private/internal IP ranges
function isPrivateIP(hostname) {
  const privatePatterns = [
    /^127\./,
    /^10\./,
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /^192\.168\./,
    /^localhost$/,
    /^::1$/,
    /^fc00:/,
    /^fe80:/
  ];
  return privatePatterns.some(pattern => pattern.test(hostname));
}

function validateUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') {
      return { valid: false, error: 'Only HTTPS URLs are allowed' };
    }
    const hostname = parsed.hostname.toLowerCase();
    if (!ALLOWED_DOMAINS.has(hostname) && !hostname.endsWith('.googleusercontent.com')) {
      return { valid: false, error: 'Domain not in allowed list' };
    }
    if (isPrivateIP(hostname)) {
      return { valid: false, error: 'Private IP addresses are not allowed' };
    }
    return { valid: true };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
}

/**
 * Fetch a remote image while validating every redirect hop. This prevents an
 * allowlisted host from redirecting the request to an internal address (SSRF).
 */
async function safeFetchImage(url) {
  let current = url;
  for (let hop = 0; hop < 4; hop += 1) {
    const validation = validateUrl(current);
    if (!validation.valid) throw new Error(validation.error);

    const response = await fetch(current, {
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
      headers: { Accept: 'image/*' }
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) throw new Error('Remote image redirect had no target.');
      current = new URL(location, current).toString();
      continue;
    }

    if (!response.ok) throw new Error(`Remote image request failed with status ${response.status}.`);

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType && !contentType.startsWith('image/')) {
      throw new Error('Remote URL did not return an image.');
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }
  throw new Error('Too many redirects while fetching the image.');
}

/**
 * Validate and normalize image bytes. Rejects anything that is not a real
 * raster image, strips metadata, and stores a bounded-size WebP.
 */
async function normalizeImage(buffer) {
  if (!buffer || buffer.length === 0) throw new Error('Image payload is empty.');
  if (buffer.length > MAX_BYTES) throw new Error('Image size exceeds 15MB limit.');

  let metadata;
  try {
    metadata = await sharp(buffer, { limitInputPixels: 50_000_000 }).metadata();
  } catch {
    throw new Error('The uploaded file is not a valid image.');
  }
  if (!metadata?.format || !ALLOWED_IMAGE_FORMATS.has(metadata.format)) {
    throw new Error('Unsupported image format.');
  }

  return sharp(buffer, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}

function extractGoogleDriveFileId(url) {
  if (!url || typeof url !== 'string') return null;
  const clean = url.trim();
  const match1 = clean.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match1) return match1[1];
  const match2 = clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match2) return match2[1];
  const match3 = clean.match(/\/thumbnail\?id=([a-zA-Z0-9_-]+)/);
  if (match3) return match3[1];
  return null;
}

function getGoogleDriveDirectUrl(fileId) {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1600`;
}

async function storeWebp(buffer, prefix) {
  const normalized = await normalizeImage(buffer);
  const cleanPrefix = String(prefix || 'asset').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30) || 'img';
  const fileName = `${cleanPrefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.webp`;

  if (process.env.VERCEL === '1') {
    const blob = await put(`uploads/${fileName}`, normalized, {
      access: 'public',
      addRandomSuffix: false,
      contentType: 'image/webp'
    });
    return { fileName, size: normalized.length, url: blob.url };
  }

  await fs.writeFile(path.join(uploadsDir, fileName), normalized);
  return { fileName, size: normalized.length, url: `/uploads/${fileName}` };
}

/**
 * POST /api/upload
 * Accepts a base64 data URL or a remote image URL (including Google Drive).
 * Restricted to administrators and instructors.
 */
router.post('/', requireAuth, requireRole('administrator', 'instructor'), async (req, res, next) => {
  try {
    if (process.env.VERCEL === '1' && !process.env.BLOB_READ_WRITE_TOKEN) {
      return res.status(503).json({ error: 'Persistent image storage is not configured.' });
    }

    const { image, url, name = 'asset' } = req.body || {};

    if (url && typeof url === 'string') {
      const gDriveId = extractGoogleDriveFileId(url);
      const target = gDriveId ? getGoogleDriveDirectUrl(gDriveId) : url;

      try {
        const buffer = await safeFetchImage(target);
        const stored = await storeWebp(buffer, gDriveId ? `gdrive_${gDriveId}` : 'ext');
        return res.status(201).json({
          url: stored.url,
          format: 'webp',
          size: stored.size,
          source: gDriveId ? 'google-drive' : 'external-url'
        });
      } catch (fetchErr) {
        // For Google Drive, fall back to the direct stream URL only when the
        // URL itself passed our allowlist validation.
        if (gDriveId) {
          console.warn('[UPLOAD] Google Drive fetch failed:', fetchErr.message);
          return res.status(200).json({
            url: target,
            format: 'webp',
            source: 'google-drive-direct'
          });
        }
        return res.status(400).json({ error: fetchErr.message || 'Failed to fetch external URL.' });
      }
    }

    if (!image || typeof image !== 'string') {
      return res.status(400).json({ error: 'Provide a valid image data payload or remote image URL.' });
    }

    const base64Data = image.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const stored = await storeWebp(buffer, name);

    return res.status(201).json({
      url: stored.url,
      format: 'webp',
      size: stored.size,
      fileName: stored.fileName
    });
  } catch (err) {
    if (/not a valid image|Unsupported image format|Image payload is empty|exceeds 15MB/i.test(err.message)) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

export default router;
