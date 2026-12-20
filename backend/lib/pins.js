const crypto = require('crypto');
const prisma = require('./prisma');
const { HttpError } = require('./auth');

// One-time 6-digit PINs sent by email. Only a hash is stored; each lasts 15 minutes and allows 5 tries.
const MINUTES = 15;
const MAX_TRIES = 5;
const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

// Makes a new PIN for this purpose, replacing any older one, and returns it (to be emailed).
async function issue(userId, purpose) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  await prisma.pin.deleteMany({ where: { userId, purpose } });
  await prisma.pin.create({ data: { userId, purpose, hash: sha256(`${userId}:${purpose}:${code}`), expires: new Date(Date.now() + MINUTES * 60000) } });
  return code;
}

// Checks a PIN and uses it up. Throws a friendly error when it is wrong, used up or out of date.
async function redeem(userId, purpose, raw) {
  const code = String(raw || '').replace(/\D/g, '');
  const pin = await prisma.pin.findFirst({ where: { userId, purpose }, orderBy: { createdAt: 'desc' } });
  if (!pin) throw new HttpError(400, 'That code is not right. Please ask for a new one.');
  if (pin.expires < new Date() || pin.tries >= MAX_TRIES) throw new HttpError(400, 'This code has expired. Please ask for a new one.');
  if (code.length !== 6 || sha256(`${userId}:${purpose}:${code}`) !== pin.hash) {
    await prisma.pin.update({ where: { id: pin.id }, data: { tries: { increment: 1 } } });
    throw new HttpError(400, 'That code is not right. Check the email and try again.');
  }
  await prisma.pin.deleteMany({ where: { userId, purpose } });
}

module.exports = { issue, redeem, MINUTES };
