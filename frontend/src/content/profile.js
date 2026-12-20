// What a learner can choose for their profile: a cute avatar, its colour, a frame earned by learning,
// a cover for the top of the profile, a country, and why they are learning.

export const AVATARS = [
  { id: 'lion', emoji: '🦁' }, { id: 'elephant', emoji: '🐘' }, { id: 'giraffe', emoji: '🦒' }, { id: 'parrot', emoji: '🦜' },
  { id: 'turtle', emoji: '🐢' }, { id: 'dolphin', emoji: '🐬' }, { id: 'butterfly', emoji: '🦋' }, { id: 'panda', emoji: '🐼' },
  { id: 'fox', emoji: '🦊' }, { id: 'koala', emoji: '🐨' }, { id: 'octopus', emoji: '🐙' }, { id: 'owl', emoji: '🦉' },
  { id: 'frog', emoji: '🐸' }, { id: 'bee', emoji: '🐝' }, { id: 'flamingo', emoji: '🦩' }, { id: 'whale', emoji: '🐳' },
  { id: 'unicorn', emoji: '🦄' }, { id: 'cat', emoji: '🐱' }, { id: 'dog', emoji: '🐶' }, { id: 'bunny', emoji: '🐰' },
  { id: 'chick', emoji: '🐥' }, { id: 'hedgehog', emoji: '🦔' }, { id: 'sloth', emoji: '🦥' }, { id: 'zebra', emoji: '🦓' },
]
export const avatarEmoji = (id) => AVATARS.find((a) => a.id === id)?.emoji

// Two-stop gradients (top-left → bottom-right), as RGB triples.
export const BGS = [
  { id: 'sea', from: '168 204 230', to: '92 140 180' },
  { id: 'sand', from: '246 228 196', to: '214 178 122' },
  { id: 'coral', from: '250 200 184', to: '226 128 108' },
  { id: 'mint', from: '196 236 214', to: '98 176 142' },
  { id: 'lilac', from: '226 212 246', to: '150 120 206' },
  { id: 'sun', from: '255 228 150', to: '242 160 64' },
  { id: 'rose', from: '252 214 228', to: '226 120 160' },
  { id: 'night', from: '120 140 190', to: '40 52 96' },
]
export const bgById = (id) => BGS.find((b) => b.id === id) || BGS[0]

// Frames are earned: each names the achievement (see learn/store.jsx) that unlocks it.
export const FRAMES = [
  { id: 'none', en: 'None', fr: 'Aucun', need: null },
  { id: 'pearl', en: 'Pearl', fr: 'Perle', need: 'first', ring: 'conic-gradient(from 0deg, #fff, #e9e1d2, #fff, #d9cdb6, #fff)' },
  { id: 'flame', en: 'Flame', fr: 'Flamme', need: 'streak7', ring: 'conic-gradient(from 0deg, #ffb347, #ff6a3d, #ffd36e, #ff6a3d, #ffb347)' },
  { id: 'gold', en: 'Gold', fr: 'Or', need: 'xp500', ring: 'conic-gradient(from 0deg, #f6d77a, #c99a2e, #fff1b8, #c99a2e, #f6d77a)' },
  { id: 'ocean', en: 'Ocean', fr: 'Océan', need: 'unit', ring: 'conic-gradient(from 0deg, #8fd3f4, #4a7fb5, #c2f0ff, #4a7fb5, #8fd3f4)' },
  { id: 'rainbow', en: 'Rainbow', fr: 'Arc-en-ciel', need: 'poly', ring: 'conic-gradient(from 0deg, #ff8a8a, #ffd36e, #8be0a4, #7cc4ff, #c49bff, #ff8a8a)' },
]
export const frameById = (id) => FRAMES.find((f) => f.id === id) || FRAMES[0]

export const COVERS = [
  { id: 'tide', en: 'Tide', fr: 'Marée', css: 'linear-gradient(135deg, rgb(168 204 230), rgb(92 140 180) 60%, rgb(46 84 120))' },
  { id: 'dune', en: 'Dune', fr: 'Dune', css: 'linear-gradient(135deg, rgb(250 236 210), rgb(222 188 136) 55%, rgb(176 130 76))' },
  { id: 'coral', en: 'Coral reef', fr: 'Récif', css: 'linear-gradient(135deg, rgb(255 214 196), rgb(232 140 120) 55%, rgb(160 78 96))' },
  { id: 'lagoon', en: 'Lagoon', fr: 'Lagon', css: 'linear-gradient(135deg, rgb(206 244 226), rgb(96 186 170) 55%, rgb(34 110 126))' },
  { id: 'dusk', en: 'Dusk', fr: 'Crépuscule', css: 'linear-gradient(135deg, rgb(255 206 160), rgb(206 128 170) 50%, rgb(86 78 150))' },
  { id: 'congo', en: 'River Congo', fr: 'Fleuve Congo', css: 'linear-gradient(135deg, rgb(120 196 236), rgb(64 140 120) 50%, rgb(238 196 72))' },
]
export const coverById = (id) => COVERS.find((c) => c.id === id) || COVERS[0]

export const REASONS = [
  { id: 'family', emoji: '🏡', en: 'Family', fr: 'Famille' },
  { id: 'travel', emoji: '✈️', en: 'Travel', fr: 'Voyages' },
  { id: 'school', emoji: '🎓', en: 'School', fr: 'École' },
  { id: 'work', emoji: '💼', en: 'Work', fr: 'Travail' },
  { id: 'church', emoji: '⛪', en: 'Church', fr: 'Église' },
  { id: 'music', emoji: '🎶', en: 'Music', fr: 'Musique' },
  { id: 'friends', emoji: '🤝', en: 'Friends', fr: 'Amis' },
  { id: 'roots', emoji: '🌍', en: 'My roots', fr: 'Mes racines' },
  { id: 'brain', emoji: '🧠', en: 'Brain training', fr: 'Entraîner l’esprit' },
  { id: 'fun', emoji: '🎉', en: 'Just for fun', fr: 'Pour le plaisir' },
]

// Countries learners are most likely to come from, then the rest of the world.
export const COUNTRIES = [
  ['CD', 'DR Congo', 'RD Congo'], ['CG', 'Congo-Brazzaville', 'Congo-Brazzaville'], ['ZA', 'South Africa', 'Afrique du Sud'], ['AO', 'Angola', 'Angola'],
  ['KE', 'Kenya', 'Kenya'], ['TZ', 'Tanzania', 'Tanzanie'], ['UG', 'Uganda', 'Ouganda'], ['RW', 'Rwanda', 'Rwanda'], ['BI', 'Burundi', 'Burundi'],
  ['CM', 'Cameroon', 'Cameroun'], ['GA', 'Gabon', 'Gabon'], ['CF', 'Central African Rep.', 'Centrafrique'], ['ZM', 'Zambia', 'Zambie'],
  ['ZW', 'Zimbabwe', 'Zimbabwe'], ['MZ', 'Mozambique', 'Mozambique'], ['NG', 'Nigeria', 'Nigeria'], ['GH', 'Ghana', 'Ghana'],
  ['CI', 'Côte d’Ivoire', 'Côte d’Ivoire'], ['SN', 'Senegal', 'Sénégal'], ['FR', 'France', 'France'], ['BE', 'Belgium', 'Belgique'],
  ['GB', 'United Kingdom', 'Royaume-Uni'], ['US', 'United States', 'États-Unis'], ['CA', 'Canada', 'Canada'], ['BR', 'Brazil', 'Brésil'],
  ['PT', 'Portugal', 'Portugal'], ['ES', 'Spain', 'Espagne'], ['MX', 'Mexico', 'Mexique'], ['DE', 'Germany', 'Allemagne'], ['CH', 'Switzerland', 'Suisse'],
]
// The flag emoji for a two-letter country code.
export const flagOf = (code) => (/^[A-Z]{2}$/.test(code || '') ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '')
export const countryName = (code, lang = 'en') => { const c = COUNTRIES.find((x) => x[0] === code); return c ? c[lang === 'fr' ? 2 : 1] : code }

// Levels: each needs a little more XP than the last (50, 150, 300, 500 … XP).
export function levelOf(xp) {
  let level = 1
  while (25 * level * (level + 1) <= xp) level++
  const start = 25 * (level - 1) * level
  const end = 25 * level * (level + 1)
  return { level, into: xp - start, span: end - start, share: (xp - start) / (end - start) }
}
export const TITLES = [
  [1, 'Curious seedling', 'Graine curieuse'], [3, 'Word sprout', 'Pousse de mots'], [5, 'Phrase explorer', 'Explorateur de phrases'],
  [8, 'Story weaver', 'Tisseur d’histoires'], [12, 'River voice', 'Voix du fleuve'], [17, 'Polyglot pearl', 'Perle polyglotte'],
]
export const titleOf = (level, lang = 'en') => { const t = [...TITLES].reverse().find(([n]) => level >= n); return t[lang === 'fr' ? 2 : 1] }
