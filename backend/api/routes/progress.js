const express = require('express');
const prisma = require('../../lib/prisma');
const { HttpError, authenticate, h } = require('../../lib/auth');

const router = express.Router();
router.use(authenticate);

const MAX = 400_000; // characters of progress JSON; a full course uses a few kilobytes
const num = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(10_000_000, Math.round(v))) : 0);

router.get('/', h(async (req, res) => {
  const p = await prisma.progress.findUnique({ where: { userId: req.user.id } });
  res.json({ data: p ? JSON.parse(p.data) : null, updatedAt: p?.updatedAt || null });
}));

router.put('/', h(async (req, res) => {
  const data = req.body?.data
  if (!data || typeof data !== 'object' || data.version !== 1) throw new HttpError(400, 'That progress could not be read.');
  const json = JSON.stringify(data);
  if (json.length > MAX) throw new HttpError(413, 'That progress is too large to save.');
  const fields = {
    data: json,
    xp: num(data.xp),
    streak: num(data.streak),
    weekStart: typeof data.week?.start === 'string' ? data.week.start.slice(0, 10) : '',
    weekXp: num(data.week?.xp),
  };
  const p = await prisma.progress.upsert({ where: { userId: req.user.id }, create: { userId: req.user.id, ...fields }, update: fields });
  await prisma.user.update({ where: { id: req.user.id }, data: { lastSeenAt: new Date() } });
  res.json({ ok: true, updatedAt: p.updatedAt });
}));

module.exports = router;
