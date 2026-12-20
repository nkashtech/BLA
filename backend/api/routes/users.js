const express = require('express');
const prisma = require('../../lib/prisma');
const { HttpError, authenticate, h, parseLook } = require('../../lib/auth');

const router = express.Router();
router.use(authenticate);

const short = (n) => { const [a, b] = n.split(' '); return b ? `${a} ${b[0]}.` : a; };

// Another learner's public profile, for signed-in learners: first name and initial, bio, country, look and numbers.
router.get('/:id', h(async (req, res) => {
  const id = Number(req.params.id);
  const u = Number.isInteger(id) ? await prisma.user.findUnique({ where: { id }, include: { progress: true } }) : null;
  if (!u) throw new HttpError(404, 'That learner was not found.');
  let d = {};
  try { d = u.progress ? JSON.parse(u.progress.data) : {}; } catch { /* unreadable progress */ }
  const courses = Object.entries(d.courses || {}).map(([code, c]) => ({ code, xp: c.xp || 0, lessons: Object.keys(c.done || {}).length }));
  res.json({
    profile: {
      id: u.id, name: u.id === req.user.id ? u.name : short(u.name), bio: u.bio || '', country: u.country || '', look: parseLook(u.look), photoAt: u.photoAt,
      joined: u.createdAt, xp: d.xp || 0, streak: d.streak || 0, bestStreak: d.bestStreak || 0, lessons: d.lessons || 0, weekXp: u.progress?.weekXp || 0, courses,
    },
  });
}));

// A learner's photo, as an image.
router.get('/:id/photo', h(async (req, res) => {
  const id = Number(req.params.id);
  const u = Number.isInteger(id) ? await prisma.user.findUnique({ where: { id }, select: { photo: true } }) : null;
  const m = u?.photo?.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) throw new HttpError(404, 'No photo.');
  res.set('Content-Type', m[1]).set('Cache-Control', 'private, max-age=600').send(Buffer.from(m[2], 'base64'));
}));

module.exports = router;
