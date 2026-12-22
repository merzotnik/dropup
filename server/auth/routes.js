import { Router } from 'express';
import { hashPassword } from './password.js';
import {
  SESSION_COOKIE,
  createSession,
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

export function createAuthRouter({ pool }) {
  const router = Router();

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.post('/register', async (req, res) => {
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

  router.get('/me', async (req, res) => {
    const token = readSessionToken(req);
    res.json({ user: token ? await findSessionUser(pool, token) : null });
  });

  return router;
}
