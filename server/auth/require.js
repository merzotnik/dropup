import { findSessionUser, readSessionToken } from './session.js';

// Lets the request through only for a signed-in user with one of the roles
export const requireRole = (pool, ...roles) => async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const token = readSessionToken(req);
  const user = token ? await findSessionUser(pool, token) : null;
  if (!user) return res.status(401).json({ error: 'Увійдіть в акаунт' });
  if (!roles.includes(user.role)) return res.status(403).json({ error: 'Недостатньо прав' });
  req.user = user;
  return next();
};
