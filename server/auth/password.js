import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

const PARAMS = { N: 32768, r: 8, p: 3 };
const KEY_LENGTH = 64;
// The default limit (32 MiB) is too small for these parameters
const MAX_MEMORY = 64 * 1024 * 1024;

const derive = (password, salt, length, params) =>
  scryptAsync(password, salt, length, { ...params, maxmem: MAX_MEMORY });

// Result: scrypt$N$r$p$salt$hash, so parameters can be raised later
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_LENGTH, PARAMS);
  const { N, r, p } = PARAMS;
  return ['scrypt', N, r, p, salt.toString('base64'), key.toString('base64')].join('$');
}

export async function verifyPassword(password, stored) {
  const [, N, r, p, salt, hash] = stored.split('$');
  const expected = Buffer.from(hash, 'base64');
  const actual = await derive(password, Buffer.from(salt, 'base64'), expected.length, {
    N: Number(N),
    r: Number(r),
    p: Number(p),
  });
  return timingSafeEqual(actual, expected);
}
