const webpush = require('web-push');
const prisma = require('./prisma');

// Web push: reminders that reach a phone or computer even when Bethel Lingua is closed.
// Needs VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT (see .env.example).
let ready = null;
function configured() {
  if (ready !== null) return ready;
  const { VAPID_PUBLIC_KEY: pub, VAPID_PRIVATE_KEY: priv, VAPID_SUBJECT: subject } = process.env;
  ready = !!(pub && priv);
  if (ready) webpush.setVapidDetails(subject || 'mailto:noreply@bethel-lingua.vercel.app', pub, priv);
  return ready;
}
const publicKey = () => (configured() ? process.env.VAPID_PUBLIC_KEY : null);

// Sends one notification to every device of a learner. Subscriptions the push service says are gone are removed.
// payload: { title, body, url, tag }, or a function of the device's language ('en' | 'fr') that returns one.
// Returns how many devices it reached.
async function notify(userId, payload) {
  if (!configured()) return 0;
  const subs = await prisma.pushSub.findMany({ where: { userId } });
  let n = 0;
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(typeof payload === 'function' ? payload(s.lang) : payload), { TTL: 6 * 3600 });
      n++;
    } catch (err) {
      if (err.statusCode === 404 || err.statusCode === 410) await prisma.pushSub.delete({ where: { id: s.id } }).catch(() => {});
      else console.error('[push]', userId, err.statusCode || err.message);
    }
  }));
  return n;
}

module.exports = { configured, publicKey, notify };
