const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
app.set('trust proxy', 1);
app.use(helmet());

// The website, plus the Android app (Capacitor serves it from these origins).
const allowed = [...(process.env.CLIENT_URL || '').split(',').map((s) => s.trim()).filter(Boolean), 'capacitor://localhost', 'http://localhost', 'https://localhost'];
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)), maxAge: 86400 }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/league', require('./routes/league'));
app.use('/api/cron', require('./routes/cron'));
app.use('/api/push', require('./routes/push'));
app.use('/api/users', require('./routes/users'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Errors become a short JSON message; unexpected ones are logged, not shown.
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  const status = err.status || (err.type === 'entity.too.large' ? 413 : 500);
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on our side. Please try again.' : err.message });
});

// Vercel runs this file as one function for every /api path (see vercel.json); locally api/server.js listens.
module.exports = app;
