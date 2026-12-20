require('dotenv').config();

// Fail at start-up, not on the first sign-in.
const missing = ['DATABASE_URL', 'JWT_SECRET'].filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const app = require('./index');

const PORT = process.env.PORT || 3041;
app.listen(PORT, () => console.log(`Bethel Lingua API listening on port ${PORT}`));
