// Emails go out through Brevo, as on Bethel Academy. Without BREVO_API_KEY they print to the console instead.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const NAVY = '#1F405C';
const SEA = '#6E98BA';
const SAND = '#E3CFAE';
const site = () => (process.env.CLIENT_URL || 'http://localhost:3040').split(',')[0];

// The coastal look: linen background, a navy header with a sand rule, rounded white card.
function layout(heading, inner) {
  return `<!doctype html><html><body style="margin:0;background:#F6F3ED;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;color:#182B3D">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #E4DDD0" cellpadding="0" cellspacing="0">
<tr><td style="background:${NAVY};padding:24px 30px;border-bottom:4px solid ${SAND}">
<table role="presentation"><tr><td><img src="${esc(site())}/icon-192.png" alt="" width="48" height="48" style="display:block;border-radius:14px"></td>
<td style="padding-left:14px;color:#fff"><div style="font-size:20px;font-weight:800">Bethel <span style="font-family:Georgia,serif;font-style:italic;font-weight:normal;color:${SAND}">Lingua</span></div><div style="font-size:12.5px;color:#C8DCEC">Learn a language, a little every day</div></td></tr></table></td></tr>
<tr><td style="padding:28px 30px 6px;font-size:24px;font-weight:800;color:${NAVY}">${esc(heading)}</td></tr>
<tr><td style="padding:6px 30px 28px;font-size:15px;line-height:1.65">${inner}</td></tr>
<tr><td style="padding:16px 30px;border-top:1px solid #EFE9DE;font-size:12px;color:#7A8592">Bethel Lingua · part of Bethel House of God Academy</td></tr>
</table></td></tr></table></body></html>`;
}
const button = (href, label) => `<p style="margin:24px 0"><a href="${esc(href)}" style="background:${NAVY};color:#fff;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:999px;display:inline-block">${esc(label)}</a></p>`;

async function send({ to, subject, html }) {
  const key = process.env.BREVO_API_KEY;
  if (!key) { console.log(`[email] (not sent: no BREVO_API_KEY) to=${to} subject="${subject}"`); return; }
  // Outside production only addresses in EMAIL_TEST_ALLOW get real email, so testing never writes to real learners.
  if (process.env.NODE_ENV !== 'production') {
    const allow = (process.env.EMAIL_TEST_ALLOW || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!allow.includes(String(to).toLowerCase())) { console.log(`[email] (not sent: ${to} is not in EMAIL_TEST_ALLOW) subject="${subject}"`); return; }
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: process.env.BREVO_SENDER_EMAIL, name: process.env.BREVO_SENDER_NAME || 'Bethel Lingua' },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

// Never let a failed email break sign-up: log it and carry on.
const quietly = (p) => p.catch((err) => console.error('[email] failed:', err.message));

const welcome = (user) => quietly(send({
  to: user.email,
  subject: 'Welcome to Bethel Lingua',
  html: layout(`Welcome, ${user.name.split(' ')[0]}!`, `
    <p>Your account is ready. Your XP, streak and words are now saved, so you can pick up on any phone or computer.</p>
    <p>A tip to start: five minutes a day beats an hour once a week. Keep your streak going and you will be greeting people in a new language within days.</p>
    ${button(`${site()}/learn`, 'Start my next lesson')}
    <p style="color:#7A8592;font-size:13px">Mbote · Jambo · Bonjour · Hola · Olá · Hello</p>`),
}));

const passwordReset = (user, code, minutes) => send({
  to: user.email,
  subject: `${code} is your Bethel Lingua code`,
  html: layout('Your reset code', `
    <p>Hello ${esc(user.name.split(' ')[0])}, enter this code in the app to choose a new password:</p>
    <p style="margin:22px 0;font-size:34px;font-weight:800;letter-spacing:10px;color:${NAVY};background:#EEF4F9;border-radius:16px;padding:16px 0;text-align:center">${esc(code)}</p>
    <p style="color:#7A8592;font-size:13px">It works for ${minutes} minutes. If you did not ask for it, you can ignore this email: your password stays the same.</p>`),
});

// A 6-digit PIN: to verify the email address, or to finish signing in (two-factor).
const pinEmail = (user, code, purpose, minutes) => send({
  to: user.email,
  subject: purpose === 'login' ? `${code} is your Bethel Lingua sign-in code` : `${code} is your Bethel Lingua verification code`,
  html: layout(purpose === 'login' ? 'Your sign-in code' : 'Verify your email', `
    <p>Hello ${esc(user.name.split(' ')[0])}, ${purpose === 'login' ? 'here is the code to finish signing in:' : 'enter this code in the app to confirm your email address:'}</p>
    <p style="margin:22px 0;font-size:34px;font-weight:800;letter-spacing:10px;color:${NAVY};background:#EEF4F9;border-radius:16px;padding:16px 0;text-align:center">${esc(code)}</p>
    <p style="color:#7A8592;font-size:13px">It works for ${minutes} minutes.${purpose === 'login' ? ' If you did not try to sign in, change your password: someone may know it.' : ''}</p>`),
});

// The daily nudge for learners who have not practised yet today.
const reminder = (user, streak, course) => send({
  to: user.email,
  subject: streak > 0 ? `Keep your ${streak}-day streak going` : 'Five minutes of practice today?',
  html: layout(streak > 0 ? `Don’t lose your ${streak}-day streak!` : 'Your lesson is waiting', `
    <p>Hello ${esc(user.name.split(' ')[0])}, ${streak > 0 ? `you have practised ${streak} day${streak > 1 ? 's' : ''} in a row. One short lesson today keeps it going.` : `a single five-minute lesson today${course ? ` of ${esc(course)}` : ''} is all it takes to start a streak.`}</p>
    ${button(`${site()}/learn`, 'Practise now')}
    <p style="color:#7A8592;font-size:13px">You get this because reminders are on. Turn them off any time in Settings.</p>`),
});

module.exports = { send, welcome, passwordReset, pinEmail, reminder };
