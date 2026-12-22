# Bethel Lingua

A language-learning website in the style of Duolingo, made for **Bethel House of God Academy** and built with the same stack and layout as the Bethel Academy website:

- **frontend/**: React 18, Vite, Tailwind CSS, React Router, lucide-react icons; Capacitor for the Android app
- **backend/**: Node/Express, Prisma, Postgres (Supabase), Brevo for email: the same stack as Bethel Academy's API
- English and French throughout, with the same `L('English', 'Français')` pattern as Bethel Academy's portal

Six courses: **English, French, Lingala, Spanish, Swahili and Portuguese**. Each course has six units (greetings, family, food, numbers, places, everyday life): 24 lessons and 62 words and phrases.

## Pages

| Page | Path |
|---|---|
| Home (hero, languages, how it works, features, Bethel Academy) | `/` |
| Choose a language, daily goal and name | `/learn/start` |
| Learn home (greeting, continue card, courses, skills, lesson path) | `/learn` |
| A lesson (`u` = unit, `l` = lesson; lesson 3 is the unit review) | `/learn/lesson/:u/:l` |
| Practice (mistakes, mixed, listening) | `/learn/practice`, `/learn/practice/mistakes`, `/learn/practice/mix`, `/learn/practice/listen` |
| Words (guidebook) | `/learn/words` |
| League | `/learn/league` |
| Profile, account, achievements and settings | `/learn/profile` |
| Flashcards (flip and swipe) | `/learn/cards` |
| Sign in, create an account, forgot password, verify email | `/login`, `/register`, `/forgot-password`, `/verify-email` |
| Settings | `/learn/settings` |

## What a learner gets

- **Six exercise kinds**: picture cards, multiple choice (both directions), sentence building with word tiles, typing (with accent keys for French, Spanish and Portuguese), matching pairs, and listening.
- **Hearts**: a mistake costs one; one comes back every 30 minutes, practice gives one back, or 100 gems refill them. Hearts can be turned off in Profile, which suits a classroom.
- **XP, daily goal, streak, gems, weekly league, achievements**, and a review list built from the learner's mistakes.
- **Listening**: Lingala and Swahili play recorded clips (see Pronunciation audio); English, French, Spanish and Portuguese use the device's own voices (the Web Speech API). Where there is neither, the listening exercises and speaker buttons are left out automatically.
- Keyboard: `1`–`4` choose an answer, `Enter` checks and continues, `Backspace` takes back a word tile.
- Light and dark themes, phone-first layout (bottom tabs on phones, side menu and right column on desktop).

- **Accounts**: sign in from any device. Progress syncs to the database a moment after it changes; on sign-in, whichever copy (this device or the account) has more XP wins. Learning still works without an account.
- **Real weekly league** for signed-in learners, with a podium; sample learners otherwise (the page says which).
- **Pronunciation like Duolingo**: a full-speed button and a slow (snail) button on every word and phrase.
- **Speaking exercises**: say a phrase aloud; the browser's speech recognition scores it (Chrome on Android and computers; not offered for Lingala, which recognisers do not support).
- **Flashcards** that turn over in 3D and swipe left or right; **daily quests** that pay gems; **word of the day**; **combos** (3, 5, 8 in a row) with a buzz on Android phones.
- **Slingshot password**: when creating an account, weak passwords get flung off the screen; a strong one curls into a ring.
- **Email PINs** (6 digits, 15 minutes, 5 tries), sent through Brevo: to **verify the email** after sign-up, for **forgot password**, and for **two-step sign-in** when it is turned on. A welcome email follows verification.
- **Reminders**: a daily email at 17:00 Central Africa Time for verified learners who have not practised that day (a Vercel cron job), plus an in-app streak nudge.
- **Settings page** (`/learn/settings`): name, email verification, password, sign out (here or everywhere), two-step sign-in, reminder email, streak nudge, daily goal, sound, speaking exercises, hearts, pronunciation audio (recording page and voice credits), theme, language, the Android app, reset progress, delete account.

- **Profiles**: an animal avatar (24 to choose from) on a colour, or a photo (shrunk on the device), a cover, a bio, a country flag, reasons for learning and languages spoken. Frames for the avatar are earned with achievements. Levels (50, 150, 300 … XP) come with titles, and a practice calendar shows the last 17 weeks. Signed-in learners see each other's profiles by tapping a name in the league.
- **Smart review** (spaced repetition): each word has a strength from 0 to 6. Right answers push it further out (1, 2, 4, 7, 15, 30 days) and mistakes bring it back. Practice → Smart review serves the words that are due, and the Words page shows each word's strength.
- **Speed round** (`/learn/speed`): match as many words as possible in 60 seconds; a wrong answer costs 3 seconds. The best score is kept.
- **Starred words**: star any word on the Words page, then practise just those. The Words page also filters to "needs practice".
- **Streak freezes**: 50 gems each (up to 2). A freeze covers one missed day automatically and shows in ice blue on the calendar.
- **Push notifications**: on the website, web push from the server (backend `lib/push.js`, sent by the daily cron to learners who have not practised that day; needs an account; on iPhone, only once the site is added to the Home Screen). In the Android app, reminders are scheduled on the phone itself at the time the learner picks (`@capacitor/local-notifications`), skipping days already done.
## Change the content

- **Words and phrases**: `frontend/src/content/courses.js`. One table holds every item in all six languages; lessons and exercises are built from it, so adding an item adds it to every course.
- **Website wording and name**: `frontend/src/content/site.js`.
- **Colours**: CSS variables at the top of `frontend/src/index.css` (pastel sea blue, sand beige, linen white, harbour navy text), named in `frontend/tailwind.config.js`.

**Before going live, have a native speaker check the Lingala and Swahili items** (and ideally all six), as with any course content.

## Pronunciation audio

Words are read aloud from recorded clips first (`frontend/public/audio/<language>/`, listed in `frontend/public/audio/manifest.json` by the exact text they say), then the device's own voice. No phone or computer ships a Lingala voice, and Apple devices have no Swahili voice, so those two courses have clips for every word.

- **Lingala, spoken by Congolese people**: where a native speaker has recorded a word, learners hear that person. The manifest gives each such clip as `{ "file", "who" }`, and Settings lists the speakers. The rest are generated (see below) until someone records them.
- **Recording the rest** (`/learn/record`, linked from Settings → Pronunciation audio): a native speaker picks the language, taps the microphone beside each word, reads it, and downloads a `.zip`. Then:

  ```bash
  cd frontend
  node scripts/import-audio.mjs ~/Downloads/lingua-ln-<name>.zip
  ```

  The script trims and evens out each take, saves it as `.m4a` (on a Mac, with `afconvert`; elsewhere with `ffmpeg`), credits the speaker in the manifest and bumps the manifest's `_version`, so phones and the offline copy fetch the new clips. Commit `frontend/public/audio` and redeploy.
- **Playback**: clips are fetched whole and played from one audio element that the first tap unlocks (iPhones block sound otherwise, and Safari's byte-range requests break through a service worker). The slow button plays clips at 65% speed without lowering the voice.

### Audio credits

- Lingala recordings by native speakers, CC BY-SA 4.0 unless noted: the **Goethe-Institut Cameroon** African Pronunciation project, via Wikimedia Commons (Mbote, Matondo, Mbisi, Nalingi yo, Moko, Mibale, Misato, Minei, Mitano, Motoba, Libwa, Zomi); and from [Lingua Libre](https://lingualibre.org): **Durkheim Ikeisali** (Te, Nzela), **Valentin NVJ** (Ndako), **BamLifa** (Loso) and **Lingabo** (Mai, CC0).
- Other Lingala clips: generated with **VITS OpenBible Lingala** (multilingual-tts on Hugging Face, trained on a Lingala audio Bible from open.bible), CC BY-SA 4.0.
- Swahili clips: generated with **VITS OpenBible Swahili** (multilingual-tts on Hugging Face), CC BY-SA 4.0.

## Accounts and the database

`backend/` keeps learners in four tables, `ling_users` (with the public profile: bio, country, look, photo), `ling_progress`, `ling_pins` and `ling_push_subs` (one row per device with notifications on), in Postgres on Supabase: the project shared with Bethel Academy, Bethel Music, Gabon Tourism and Bethel Books, in this app's own schema, `bethel_lingua`. `DATABASE_URL` is the pooled address (port 6543, `?pgbouncer=true&connection_limit=1&schema=bethel_lingua`) and `DIRECT_URL` the direct one (port 5432) for `npx prisma db push`; always keep `schema=bethel_lingua`, because `public` belongs to Bethel Books. The app moved from Aiven MySQL on 22 December 2026, when Aiven ended its free plan and switched the database off, so accounts made before then are not here. New accounts are numbered from 100001: a sign-in token holds only the account's number, so an old token must never match a new account (and the old accounts can still be brought back under their own numbers). Passwords are bcrypt hashes; sign-in is a signed 30-day token, as on Bethel Academy. Changing or resetting a password signs out every older session.

| API | |
|---|---|
| `POST /api/auth/register`, `/login`, `GET/PATCH /api/auth/me`, `POST /api/auth/password` | Accounts |
| `POST /api/auth/forgot`, `/reset/check`, `/reset` | Forgot password by emailed 6-digit code (15 minutes, 5 tries) |
| `POST /api/auth/verify/send`, `/verify` | Email verification PIN |
| `POST /api/auth/login/verify`, `/login/resend` | Second step of two-step sign-in |
| `PATCH /api/auth/settings`, `POST /api/auth/logout-everywhere`, `/delete` | Settings, sign out everywhere, delete account |
| `GET /api/cron/reminders` | Daily reminder emails (Vercel cron, `Authorization: Bearer CRON_SECRET`) |
| `GET/PUT /api/progress` | The learner's progress object |
| `GET /api/league?week=YYYY-MM-DD` | This week's table |

All secrets live in `backend/.env`, which git ignores (see `backend/.env.example`). Emails go through Brevo with the same key as Bethel Academy; outside production only addresses in `EMAIL_TEST_ALLOW` receive real email, the rest print to the console.

## Run locally

Prerequisites: Node 18+.

```bash
cd backend
npm install
npx prisma db push          # creates the tables (first time only)
npm run dev                 # API on http://localhost:3041
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev                 # http://localhost:3040 (proxies /api to :3041)
```

`npm run build` writes the site to `frontend/dist/`. `frontend/vercel.json` sends every path to `index.html`, and `backend/vercel.json` serves the API, as on Bethel Academy.

## Hosting (Vercel)

Two Vercel projects in the **nkashtech** team, as on Bethel Academy:

| Project | Folder | Address |
|---|---|---|
| `bethel-lingua` | `frontend/` | https://bethel-lingua.vercel.app |
| `bethel-lingua-api` | `backend/` | https://bethel-lingua-api.vercel.app |

The website forwards `/api/*` to the API (`frontend/vercel.json`), so the browser only ever talks to one address. The API's settings (`DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `BREVO_*`, `CRON_SECRET`, `CLIENT_URL`, and for push notifications `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`) are in the Vercel project's Environment Variables, not in git. The VAPID pair is in `backend/.env`; keep using the same pair, or every device has to turn notifications on again. To deploy a change:

```bash
cd backend && vercel deploy --prod
```

```bash
cd frontend && vercel deploy --prod
```

If the CLI says "fetch failed", prefix it with `NODE_OPTIONS=--dns-result-order=ipv4first` (this network has IPv6 trouble). When the school has its own domain, add it to the `bethel-lingua` project and to `CLIENT_URL` on the API.

## Android app

Two ways onto a phone:

1. **Install from the website**: Chrome on Android offers "Install app" (the site is a PWA with an offline service worker). The Profile page and home page show the button.
2. **APK**: built with Capacitor from the same code.

```bash
cd frontend
VITE_API_URL=https://your-api.example.com npm run build   # where the API is hosted
npx cap sync android
cd android && ./gradlew assembleDebug                      # needs JDK 17 and the Android SDK
```

The APK is written to `frontend/android/app/build/outputs/apk/debug/app-debug.apk`. Copy it to `frontend/public/downloads/bethel-lingua.apk` and redeploy the website: the download button serves it from https://bethel-lingua.vercel.app/downloads/bethel-lingua.apk. The current APK is built with `VITE_API_URL=https://bethel-lingua.vercel.app`, so accounts work inside it. Without `VITE_API_URL` the app still works offline, with accounts switched off. For the Play Store, build a signed release (`./gradlew bundleRelease`) with your own signing key. If Gradle cannot download ("No route to host"), set `JAVA_TOOL_OPTIONS=-Djava.net.preferIPv4Stack=true`.
