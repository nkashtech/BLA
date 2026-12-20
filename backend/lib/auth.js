const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('./prisma');

// Sign-in works as on Bethel Academy: a signed token that lasts 30 days, sent as "Authorization: Bearer ...".
// Changing the password bumps tokenVersion, which signs out every older token.
const TOKEN_DAYS = 30;

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const secret = () => {
  const s = process.env.JWT_SECRET || '';
  if (s.length < 32) throw new HttpError(503, 'Sign-in is not set up yet (JWT_SECRET is missing).');
  return s;
};

const hashPassword = (password) => bcrypt.hash(password, 10);
const checkPassword = (password, hash) => bcrypt.compare(password, hash);
const signToken = (user) => jwt.sign({ sub: user.id, tv: user.tokenVersion }, secret(), { expiresIn: `${TOKEN_DAYS}d` });

// What the app gets to know about an account.
const parseLook = (v) => { try { return v ? JSON.parse(v) : null; } catch { return null; } };
const userView = (u) => ({
  id: u.id, name: u.name, email: u.email, createdAt: u.createdAt, emailVerified: u.emailVerified, twoFactor: u.twoFactor, reminders: u.reminders,
  bio: u.bio || '', country: u.country || '', look: parseLook(u.look), hasPhoto: !!(u.photoAt || u.photo), photoAt: u.photoAt || null,
});

async function authenticate(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) throw new HttpError(401, 'Please sign in.');
    let payload;
    try { payload = jwt.verify(token, secret()); } catch (err) {
      if (err instanceof HttpError) throw err;
      throw new HttpError(401, 'Your sign-in has expired. Please sign in again.');
    }
    const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
    if (!user || user.tokenVersion !== payload.tv) throw new HttpError(401, 'Your sign-in has expired. Please sign in again.');
    req.user = user;
    next();
  } catch (err) { next(err); }
}

// Express 4 does not catch errors from async handlers on its own.
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const PASSWORD_MIN = 8;
function password(body, key = 'password') {
  const v = typeof body?.[key] === 'string' ? body[key] : '';
  if (v.length < PASSWORD_MIN) throw new HttpError(400, `Passwords need at least ${PASSWORD_MIN} characters.`);
  if (v.length > 200) throw new HttpError(400, 'That password is too long.');
  return v;
}
function email(body) {
  const v = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || v.length > 191) throw new HttpError(400, 'Please enter a valid email address.');
  return v;
}
function name(body) {
  const v = typeof body?.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  if (v.length < 1) throw new HttpError(400, 'Please enter your name.');
  return v.slice(0, 60);
}

// A short-lived ticket between the password step and the PIN step of a two-factor sign-in.
const signTicket = (user) => jwt.sign({ sub: user.id, tv: user.tokenVersion, step: '2fa' }, secret(), { expiresIn: '15m' });
function readTicket(ticket) {
  try {
    const p = jwt.verify(String(ticket || ''), secret());
    if (p.step !== '2fa') throw new Error('wrong ticket');
    return p;
  } catch { throw new HttpError(401, 'This sign-in took too long. Please enter your password again.'); }
}

module.exports = { parseLook, HttpError, authenticate, h, hashPassword, checkPassword, signToken, signTicket, readTicket, userView, password, email, name };
