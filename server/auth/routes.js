import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { hashPassword, verifyPassword } from './password.js';
import {
  SESSION_COOKIE,
  createSession,
  deleteSession,
  findSessionUser,
  readSessionToken,
  toUser,
} from './session.js';

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  secure: process.env.NODE_ENV === 'production',
});

const text = (value) => (typeof value === 'string' ? value.trim() : '');

const normalizeEmail = (value) => text(value).toLowerCase();

function readRegistration(body = {}) {
  const firstName = text(body.firstName);
  const lastName = text(body.lastName);
  const email = normalizeEmail(body.email);
  // The password is taken exactly as typed
  const { password } = body;

  const valid =
    [firstName, lastName].every((name) => name.length >= 1 && name.length <= 50) &&
    email.length <= 254 &&
    /^\S+@\S+\.\S+$/.test(email) &&
    typeof password === 'string' &&
    password.length >= PASSWORD_MIN &&
    password.length <= PASSWORD_MAX;

  return valid ? { firstName, lastName, email, password } : null;
}

async function startSession(pool, res, userId) {
  const { token, expiresAt } = await createSession(pool, userId);
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), expires: expiresAt });
}

// Checked when the email is unknown, so response time does not reveal accounts
const dummyHash = hashPassword('unused-dummy-password');

const createLimiter = (options) =>
  rateLimit({
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Забагато спроб. Спробуйте пізніше' },
    ...options,
  });

export function createAuthRouter({ pool, limits = {} }) {
  const { loginPerIp = 30, loginPerEmail = 10, registerPerIp = 10 } = limits;
  const router = Router();

  // Only failed logins count, so normal use never reaches the limit
  const loginWindow = { windowMs: 15 * 60 * 1000, skipSuccessfulRequests: true };
  const loginIpLimiter = createLimiter({ ...loginWindow, limit: loginPerIp });
  const loginEmailLimiter = createLimiter({
    ...loginWindow,
    limit: loginPerEmail,
    keyGenerator: (req) => `email:${normalizeEmail(req.body?.email)}`,
  });
  const registerLimiter = createLimiter({ windowMs: 60 * 60 * 1000, limit: registerPerIp });

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.post('/register', registerLimiter, async (req, res) => {
    const data = readRegistration(req.body);
    if (!data) return res.status(400).json({ error: 'Перевірте заповнення полів' });

    let row;
    try {
      // The role is never taken from the request: the column default applies
      ({
        rows: [row],
      } = await pool.query(
        `INSERT INTO users (email, first_name, last_name, password_hash)
         VALUES ($1, $2, $3, $4)
         RETURNING id, first_name, last_name, email, role`,
        [data.email, data.firstName, data.lastName, await hashPassword(data.password)],
      ));
    } catch (err) {
      if (err.code !== '23505') throw err;
      return res.status(409).json({ error: 'Користувач з такою поштою вже є' });
    }

    await startSession(pool, res, row.id);
    res.status(201).json({ user: toUser(row) });
  });

  router.post('/login', loginIpLimiter, loginEmailLimiter, async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;
    if (!email || typeof password !== 'string' || !password || password.length > PASSWORD_MAX) {
      return res.status(400).json({ error: 'Перевірте заповнення полів' });
    }

    const {
      rows: [row],
    } = await pool.query(
      `SELECT id, first_name, last_name, email, role, password_hash
       FROM users WHERE lower(email) = $1`,
      [email],
    );
    const matches = await verifyPassword(password, row?.password_hash ?? (await dummyHash));
    if (!row || !matches) return res.status(401).json({ error: 'Невірна пошта або пароль' });

    // A new token on every login: the old one of this browser stops working
    const previous = readSessionToken(req);
    if (previous) await deleteSession(pool, previous);
    await startSession(pool, res, row.id);
    res.json({ user: toUser(row) });
  });

  router.post('/logout', async (req, res) => {
    const token = readSessionToken(req);
    if (token) await deleteSession(pool, token);
    res.clearCookie(SESSION_COOKIE, cookieOptions());
    res.status(204).end();
  });

  router.get('/me', async (req, res) => {
    const token = readSessionToken(req);
    res.json({ user: token ? await findSessionUser(pool, token) : null });
  });

  return router;
}
