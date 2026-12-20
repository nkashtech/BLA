const express = require('express');
const prisma = require('../../lib/prisma');
const { HttpError, authenticate, h } = require('../../lib/auth');
const push = require('../../lib/push');

const router = express.Router();

// The public key browsers need to subscribe. null when push is not set up on this server.
router.get('/key', (req, res) => res.json({ key: push.publicKey() }));

router.post('/subscribe', authenticate, h(async (req, res) => {
  if (!push.configured()) throw new HttpError(503, 'Notifications are not set up on the server yet.');
  const s = req.body?.subscription;
  const endpoint = typeof s?.endpoint === 'string' ? s.endpoint : '';
  const p256dh = typeof s?.keys?.p256dh === 'string' ? s.keys.p256dh : '';
  const auth = typeof s?.keys?.auth === 'string' ? s.keys.auth : '';
  if (!/^https:\/\//.test(endpoint) || endpoint.length > 512 || !p256dh || p256dh.length > 200 || !auth || auth.length > 100) throw new HttpError(400, 'That subscription could not be read.');
  const lang = req.body?.lang === 'fr' ? 'fr' : 'en';
  await prisma.pushSub.upsert({ where: { endpoint }, create: { userId: req.user.id, endpoint, p256dh, auth, lang }, update: { userId: req.user.id, p256dh, auth, lang } });
  res.json({ ok: true });
}));

router.post('/unsubscribe', authenticate, h(async (req, res) => {
  const endpoint = String(req.body?.endpoint || '');
  await prisma.pushSub.deleteMany({ where: { endpoint, userId: req.user.id } });
  res.json({ ok: true });
}));

// A test notification to every device of the learner.
router.post('/test', authenticate, h(async (req, res) => {
  const fr = req.body?.lang === 'fr';
  const sent = await push.notify(req.user.id, {
    title: fr ? 'Les notifications marchent ! 🎉' : 'Notifications are on! 🎉',
    body: fr ? 'Nous vous rappellerons de garder votre série.' : 'We will remind you to keep your streak going.',
    url: '/learn', tag: 'test',
  });
  if (!sent) throw new HttpError(404, 'No device is subscribed yet.');
  res.json({ ok: true, sent });
}));

module.exports = router;
