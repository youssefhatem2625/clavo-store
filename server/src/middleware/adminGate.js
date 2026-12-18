import { env } from '../config/env.js';
import { timingSafeMatch } from '../utils/security.js';

export function adminGate(req, res, next) {
  const candidate = req.params.secret || '';
  if (!timingSafeMatch(candidate, env.ADMIN_ROUTE_SECRET)) {
    return res.status(404).json({ error: 'Not found' });
  }
  return next();
}
