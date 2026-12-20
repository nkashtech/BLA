const express = require('express');
const prisma = require('../../lib/prisma');
const { h, HttpError } = require('../../lib/auth');
const { reminder } = require('../../lib/email');
const push = require('../../lib/push');

const router = express.Router();

const LANGS = { en: 'English', fr: 'French', ln: 'Lingala', es: 'Spanish', sw: 'Swahili', pt: 'Portuguese' };
const LANGS_FR = { en: 'l’anglais', fr: 'le français', ln: 'le lingala', es: 'l’espagnol', sw: 'le swahili', pt: 'le portugais' };
const HELLO = { en: 'Hello', fr: 'Bonjour', ln: 'Mbote', es: 'Hola', sw: 'Jambo', pt: 'Olá' };
// The learner's day, in Central Africa Time (Kinshasa, Lubumbashi; the same as South Africa's).
const today = () => new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 10);

// The push reminder: warmer when a streak is at stake.
function pushText(data, lang) {
  const streak = data.lastDay ? data.streak || 0 : 0;
  const hi = HELLO[data.course] || HELLO.en;
  if (lang === 'fr') {
    return streak > 1
      ? { title: `🔥 Votre série de ${streak} jours vous attend`, body: `${hi} ! Une leçon de 5 minutes la garde en vie.` }
      : { title: `${hi} ! 👋`, body: `5 minutes de ${LANGS_FR[data.course] || 'langue'} aujourd’hui ?` };
  }
  return streak > 1
    ? { title: `🔥 Your ${streak}-day streak is waiting`, body: `${hi}! One 5-minute lesson keeps it alive.` }
    : { title: `${hi}! 👋`, body: `Time for 5 minutes of ${LANGS[data.course] || 'your language'}?` };
}

// Daily reminders. Vercel calls this once a day (backend/vercel.json) with "Authorization: Bearer CRON_SECRET".
// Learners who have not practised today get a push notification on each device that turned them on,
// and an email if they asked for one (verified addresses only).
router.get('/reminders', h(async (req, res) => {
  const secret = process.env.CRON_SECRET || '';
  if (secret.length < 16 || req.headers.authorization !== `Bearer ${secret}`) throw new HttpError(401, 'Not allowed.');
  const day = today();
  const since = new Date(Date.now() - 20 * 3600 * 1000);
  const readData = (u) => { try { return u.progress ? JSON.parse(u.progress.data) : {}; } catch { return {}; } };

  let pushed = 0;
  if (push.configured()) {
    const users = await prisma.user.findMany({
      where: { pushSubs: { some: {} }, OR: [{ lastPushAt: null }, { lastPushAt: { lt: since } }] },
      include: { progress: true },
      take: 500,
    });
    for (const u of users) {
      const data = readData(u);
      if (data.lastDay === day) continue;
      const n = await push.notify(u.id, (lang) => ({ ...pushText(data, lang), url: '/learn', tag: 'daily' }));
      if (n) { pushed++; await prisma.user.update({ where: { id: u.id }, data: { lastPushAt: new Date() } }); }
    }
  }

  const users = await prisma.user.findMany({
    where: { reminders: true, emailVerified: true, OR: [{ lastReminderAt: null }, { lastReminderAt: { lt: since } }] },
    include: { progress: true },
    take: 300,
  });
  let sent = 0;
  for (const u of users) {
    const data = readData(u);
    if (data.lastDay === day) continue; // already practised today
    try {
      await reminder(u, data.lastDay ? data.streak || 0 : 0, LANGS[data.course]);
      await prisma.user.update({ where: { id: u.id }, data: { lastReminderAt: new Date() } });
      sent++;
    } catch (err) { console.error('[reminder]', u.id, err.message); }
  }
  res.json({ ok: true, checked: users.length, sent, pushed });
}));

module.exports = router;
