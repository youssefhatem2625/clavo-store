import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const RESERVED_SECRETS = new Set(['admin', 'login', 'dashboard', 'cms', 'manage', 'panel', 'api', 'auth']);

function required(name, minLength = 1) {
  const val = (process.env[name] || '').trim();
  if (!val || val.length < minLength) {
    throw new Error(`Missing or invalid env variable "${name}" (min ${minLength} chars). Check server/.env.`);
  }
  return val;
}

const adminRouteSecret = required('ADMIN_ROUTE_SECRET', 12);
if (RESERVED_SECRETS.has(adminRouteSecret.toLowerCase())) {
  throw new Error('ADMIN_ROUTE_SECRET cannot be a common word like "admin" or "login". Use a random slug.');
}
if (!/^[A-Za-z0-9_-]+$/.test(adminRouteSecret)) {
  throw new Error('ADMIN_ROUTE_SECRET must contain only letters, numbers, hyphens, or underscores.');
}

const clientOriginRaw = (process.env.CLIENT_ORIGIN || '').trim();
const allowedOrigins = clientOriginRaw
  ? clientOriginRaw.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean)
  : [];

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  MONGODB_URI: required('MONGODB_URI', 10),
  JWT_SECRET: required('JWT_SECRET', 32),
  ADMIN_ROUTE_SECRET: adminRouteSecret,
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || 'admin@clavo.local').trim().toLowerCase(),
  ADMIN_PASSWORD: required('ADMIN_PASSWORD', 8),
  COOKIE_SECURE:
    process.env.COOKIE_SECURE !== undefined
      ? String(process.env.COOKIE_SECURE).toLowerCase() === 'true'
      : Boolean(process.env.VERCEL),
  IS_VERCEL: Boolean(process.env.VERCEL),
  ALLOWED_ORIGINS: allowedOrigins,
  SESSION_COOKIE_NAME: 'clavo_admin_session',
  SESSION_TTL: '12h',
};
