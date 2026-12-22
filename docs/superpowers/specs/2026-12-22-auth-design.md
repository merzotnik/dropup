# Registration and login — design (approved 2026-12-22)

## Intent
Replace the demo auth window with real accounts stored in PostgreSQL, following
security best practice. This is the base for the next stage: separate cabinets for
admin, manager and dropshipper (the owner will provide a visual reference).

## Goals
- Register, log in, log out, and stay logged in after a page reload.
- Three roles stored per user: `admin`, `manager`, `dropshipper`.

## Non-goals
Cabinets, creating managers, granular permissions, email confirmation,
password reset, hiding drop prices from guests, production hosting.

## Anti-goals
No way to obtain `admin` or `manager` through the public form. No password or
session token readable by page scripts or stored in plain form in the database.

## Approaches
- **Server-side sessions in PostgreSQL + httpOnly cookie (chosen).** Scripts cannot
  read the cookie and access can be revoked at once. Costs one DB lookup per request.
- **JWT.** No lookup, but hard to revoke before expiry. Rejected for a role-based site.

## Decisions
- Passwords: `scrypt` from `node:crypto` with a per-user salt; minimum 8 characters,
  maximum 128.
- Self-registration always creates a `dropshipper`; a `role` in the request is ignored.
- Login failure never says whether the email or the password was wrong.
- Login and registration are rate limited with `express-rate-limit` (approved). No other
  new libraries.
- Session token: random, only its hash is stored; new token on every login; logout
  deletes the session. Cookie is `httpOnly`, `SameSite=Lax`, `Secure` in production.
- The auth window talks to the server, shows its errors, and drops the old
  `dropup-user` localStorage entry.
- Tests use a separate test database, never the working `dropup` database.

## Constraint
GitHub Pages cannot run the backend, so login does not work on the published site.
Production needs hosting, preferably one domain for the site and the API.

## Left to the builder
Endpoint names, session lifetime, rate limit numbers, file layout.
