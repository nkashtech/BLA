const express = require('express');
const prisma = require('../../lib/prisma');
const { h, HttpError } = require('../../lib/auth');
const { reminder } = require('../../lib/email');

const router = express.Router();

const LANGS = { en: 'English', fr: 'French', ln: 'Lingala', es: 'Spanish', sw: 'Swahili', pt: 'Portuguese' };
// The learner's day, in Central Africa Time (Kinshasa, Lubumbashi; the same as South Africa's).
const today = () => new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 10);

// Daily reminder emails. Vercel calls this once a day (backend/vercel.json) with "Authorization: Bearer CRON_SECRET".
router.get('/reminders', h(async (req, res) => {
  const secret = process.env.CRON_SECRET || '';
  if (secret.length < 16 || req.headers.authorization !== `Bearer ${secret}`) throw new HttpError(401, 'Not allowed.');
  const day = today();
  const since = new Date(Date.now() - 20 * 3600 * 1000);
  const users = await prisma.user.findMany({
    where: { reminders: true, emailVerified: true, OR: [{ lastReminderAt: null }, { lastReminderAt: { lt: since } }] },
    include: { progress: true },
    take: 300,
  });
  let sent = 0;
  for (const u of users) {
    const data = u.progress ? JSON.parse(u.progress.data) : {};
    if (data.lastDay === day) continue; // already practised today
    try {
      await reminder(u, data.lastDay ? data.streak || 0 : 0, LANGS[data.course]);
      await prisma.user.update({ where: { id: u.id }, data: { lastReminderAt: new Date() } });
      sent++;
    } catch (err) { console.error('[reminder]', u.id, err.message); }
  }
  res.json({ ok: true, checked: users.length, sent });
}));

module.exports = router;
