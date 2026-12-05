export function getClientOrigins() {
  const defaultOrigin = process.env.NODE_ENV === 'production'
    ? ''
    : 'http://localhost:5173';
  const configuredOrigins = (process.env.CLIENT_ORIGIN ?? defaultOrigin)
    .split(',')
    .map(origin => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const vercelOrigin = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : null;

  return [...new Set([...configuredOrigins, vercelOrigin].filter(Boolean))];
}
