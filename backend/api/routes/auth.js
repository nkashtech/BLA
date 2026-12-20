const express = require('express');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const prisma = require('../../lib/prisma');
const { welcome, passwordReset, pinEmail } = require('../../lib/email');
const pins = require('../../lib/pins');
const { HttpError, authenticate, h, hashPassword, checkPassword, signToken, signTicket, readTicket, userView, password, email, name } = require('../../lib/auth');

const router = express.Router();

// Emails a fresh PIN. A failed email is logged, not shown: the learner can ask for another.
async function sendPin(user, purpose) {
  const code = await pins.issue(user.id, purpose);
  try { await pinEmail(user, code, purpose, pins.MINUTES); } catch (err) { console.error('[email] pin failed:', err.message); }
}

// Slow down password guessing: 20 tries per 15 minutes per address.
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many tries. Please wait a few minutes.' } });

router.post('/register', limiter, h(async (req, res) => {
  const data = { name: name(req.body), email: email(req.body), passwordHash: await hashPassword(password(req.body)) };
  if (await prisma.user.findUnique({ where: { email: data.email } })) throw new HttpError(409, 'An account with this email already exists. Please sign in.');
  const user = await prisma.user.create({ data });
  await sendPin(user, 'verify');
  res.status(201).json({ token: signToken(user), user: userView(user) });
}));

router.post('/login', limiter, h(async (req, res) => {
  const addr = email(req.body);
  const pw = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = await prisma.user.findUnique({ where: { email: addr } });
  // The same message either way, so the form does not reveal which emails have accounts.
  if (!user || !(await checkPassword(pw, user.passwordHash))) throw new HttpError(401, 'That email and password do not match.');
  if (user.twoFactor) {
    await sendPin(user, 'login');
    res.json({ twoFactor: true, ticket: signTicket(user), email: user.email });
    return;
  }
  await prisma.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });
  res.json({ token: signToken(user), user: userView(user) });
}));

// The second step of a two-factor sign-in: the PIN from the email.
router.post('/login/verify', limiter, h(async (req, res) => {
  const t = readTicket(req.body?.ticket);
  const user = await prisma.user.findUnique({ where: { id: Number(t.sub) } });
  if (!user || user.tokenVersion !== t.tv) throw new HttpError(401, 'Please sign in again.');
  await pins.redeem(user.id, 'login', req.body?.code);
  await prisma.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });
  res.json({ token: signToken(user), user: userView(user) });
}));

router.post('/login/resend', limiter, h(async (req, res) => {
  const t = readTicket(req.body?.ticket);
  const user = await prisma.user.findUnique({ where: { id: Number(t.sub) } });
  if (user) await sendPin(user, 'login');
  res.json({ ok: true });
}));

// Email verification: a PIN is sent on sign-up; it can be sent again.
router.post('/verify/send', authenticate, limiter, h(async (req, res) => {
  if (req.user.emailVerified) { res.json({ ok: true, already: true }); return; }
  await sendPin(req.user, 'verify');
  res.json({ ok: true });
}));

router.post('/verify', authenticate, limiter, h(async (req, res) => {
  if (!req.user.emailVerified) {
    await pins.redeem(req.user.id, 'verify', req.body?.code);
    const user = await prisma.user.update({ where: { id: req.user.id }, data: { emailVerified: true } });
    welcome(user);
    res.json({ user: userView(user) });
    return;
  }
  res.json({ user: userView(req.user) });
}));

// Settings: two-factor sign-in and reminder emails. Both need a verified email.
router.patch('/settings', authenticate, h(async (req, res) => {
  const data = {};
  for (const k of ['twoFactor', 'reminders']) if (typeof req.body?.[k] === 'boolean') data[k] = req.body[k];
  if ((data.twoFactor || data.reminders) && !req.user.emailVerified) throw new HttpError(400, 'Please verify your email first.');
  const user = await prisma.user.update({ where: { id: req.user.id }, data });
  res.json({ user: userView(user) });
}));

// Deletes the account and its progress for good.
router.post('/delete', authenticate, limiter, h(async (req, res) => {
  if (!(await checkPassword(String(req.body?.password || ''), req.user.passwordHash))) throw new HttpError(401, 'That password is not right.');
  await prisma.user.delete({ where: { id: req.user.id } });
  res.json({ ok: true });
}));

router.get('/me', authenticate, h(async (req, res) => res.json({ user: userView(req.user) })));

router.patch('/me', authenticate, h(async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { name: name(req.body) } });
  res.json({ user: userView(user) });
}));

// The public profile: bio, country, look (avatar, colours, frame, cover, reasons) and an optional photo.
// photo: a data URL of a small image (the app shrinks it first), or null to remove it; leave it out to keep it.
const LOOK_KEYS = { avatar: 20, bg: 20, frame: 20, cover: 20, title: 40 };
router.patch('/profile', authenticate, h(async (req, res) => {
  const b = req.body || {};
  const data = {};
  if (typeof b.bio === 'string') data.bio = b.bio.trim().replace(/\s+/g, ' ').slice(0, 200);
  if (typeof b.country === 'string') data.country = /^[A-Z]{2}$/.test(b.country) ? b.country : null;
  if (b.look && typeof b.look === 'object') {
    const look = {};
    for (const [k, max] of Object.entries(LOOK_KEYS)) if (typeof b.look[k] === 'string') look[k] = b.look[k].slice(0, max);
    for (const k of ['reasons', 'speaks']) if (Array.isArray(b.look[k])) look[k] = b.look[k].filter((x) => typeof x === 'string').slice(0, 8).map((x) => x.slice(0, 30));
    data.look = JSON.stringify(look);
  }
  if (b.photo === null) { data.photo = null; data.photoAt = null; }
  else if (typeof b.photo === 'string') {
    if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(b.photo) || b.photo.length > 200_000) throw new HttpError(400, 'That photo could not be used. Try a smaller picture.');
    data.photo = b.photo;
    data.photoAt = new Date();
  }
  const user = await prisma.user.update({ where: { id: req.user.id }, data });
  res.json({ user: userView(user) });
}));

router.post('/password', authenticate, limiter, h(async (req, res) => {
  if (!(await checkPassword(String(req.body?.current || ''), req.user.passwordHash))) throw new HttpError(401, 'Your current password is not right.');
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash: await hashPassword(password(req.body, 'next')), tokenVersion: { increment: 1 } },
  });
  res.json({ token: signToken(user), user: userView(user) });
}));

// Signs out every device: older tokens stop working.
router.post('/logout-everywhere', authenticate, h(async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { tokenVersion: { increment: 1 } } });
  res.json({ token: signToken(user) });
}));

// Forgot password: emails a 6-digit code that works for 15 minutes and allows 5 tries. The reply is the same
// whether or not the email has an account, so the form does not reveal who has one.
const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');
const CODE_MINUTES = 15;
const MAX_TRIES = 5;

router.post('/forgot', limiter, h(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { email: email(req.body) } });
  if (user) {
    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
    await prisma.user.update({ where: { id: user.id }, data: { resetHash: sha256(`${user.id}:${code}`), resetExpires: new Date(Date.now() + CODE_MINUTES * 60000), resetTries: 0 } });
    try { await passwordReset(user, code, CODE_MINUTES); } catch (err) { console.error('[email] reset failed:', err.message); }
  }
  res.json({ ok: true });
}));

// Checks a code. consume: also set the new password and sign in.
async function checkCode(body) {
  const user = await prisma.user.findUnique({ where: { email: email(body) } });
  const code = String(body?.code || '').replace(/\D/g, '');
  const bad = () => new HttpError(400, 'That code is not right. Check the email and try again.');
  if (!user || !user.resetHash || !user.resetExpires) throw bad();
  if (user.resetExpires < new Date() || user.resetTries >= MAX_TRIES) throw new HttpError(400, 'This code has expired. Please ask for a new one.');
  if (code.length !== 6 || sha256(`${user.id}:${code}`) !== user.resetHash) {
    await prisma.user.update({ where: { id: user.id }, data: { resetTries: { increment: 1 } } });
    throw bad();
  }
  return user;
}

router.post('/reset/check', limiter, h(async (req, res) => {
  await checkCode(req.body);
  res.json({ ok: true });
}));

router.post('/reset', limiter, h(async (req, res) => {
  const user = await checkCode(req.body);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(password(req.body)), resetHash: null, resetExpires: null, resetTries: 0, tokenVersion: { increment: 1 } },
  });
  res.json({ token: signToken(updated), user: userView(updated) });
}));

module.exports = router;
