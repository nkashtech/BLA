const express = require('express');
const prisma = require('../../lib/prisma');
const { authenticate, h, parseLook } = require('../../lib/auth');

const router = express.Router();

// This week's table: everyone who earned XP since Monday, best first. Only first names and initials are shown.
router.get('/', authenticate, h(async (req, res) => {
  const week = String(req.query.week || '').slice(0, 10);
  const rows = await prisma.progress.findMany({
    where: { weekStart: week, weekXp: { gt: 0 } },
    orderBy: [{ weekXp: 'desc' }, { updatedAt: 'asc' }],
    take: 50,
    include: { user: { select: { id: true, name: true, country: true, look: true, photoAt: true } } },
  });
  const short = (n) => { const [a, b] = n.split(' '); return b ? `${a} ${b[0]}.` : a; };
  res.json({
    rows: rows.map((r) => ({ id: r.user.id, name: short(r.user.name), xp: r.weekXp, streak: r.streak, country: r.user.country || '', look: parseLook(r.user.look), photoAt: r.user.photoAt, you: r.user.id === req.user.id })),
  });
}));

module.exports = router;
