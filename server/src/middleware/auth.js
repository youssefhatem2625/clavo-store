import { env } from '../config/env.js';
import { AdminUser } from '../models/AdminUser.js';
import { verifyAdminToken } from '../utils/security.js';

export async function getAuthenticatedAdmin(req) {
  const token = req.cookies?.[env.SESSION_COOKIE_NAME];
  if (!token) return null;
  try {
    const payload = verifyAdminToken(token);
    const user = await AdminUser.findById(payload.sub).select('-passwordHash');
    if (!user) return null;
    if ((user.tokenVersion || 0) !== (payload.tv || 0)) return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireAdmin(req, res, next) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.admin = admin;
  return next();
}

export function requireCsrfProtection(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const header = req.get('X-Requested-With');
  if (header !== 'CLAVO-Admin') {
    return res.status(403).json({ error: 'Forbidden request.' });
  }

  const origin = req.get('Origin');
  if (origin && env.ALLOWED_ORIGINS.length > 0) {
    const normalized = origin.replace(/\/+$/, '');
    const host = req.get('Host');
    const sameHost = host && (normalized === `http://${host}` || normalized === `https://${host}`);
    if (!sameHost && !env.ALLOWED_ORIGINS.includes(normalized)) {
      return res.status(403).json({ error: 'Invalid request origin.' });
    }
  }

  return next();
}
