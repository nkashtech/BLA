import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { itemHome, lessonKey, lessonsOf, LESSONS_PER_UNIT, totalLessons, units } from '../content/courses'

// The learner's progress, kept in this browser (localStorage) until Bethel Lingua is linked to Bethel Academy accounts.
// Everything a server would need to store lives in this one object, so syncing it later means saving `state` to the API.

const KEY = 'blProgress'
export const MAX_HEARTS = 5
export const HEART_MINUTES = 30 // one heart comes back every half hour
export const REFILL_COST = 100 // gems for a full set of hearts
export const FREEZE_COST = 50 // gems for a streak freeze
export const MAX_FREEZES = 2
// Spaced review: after each right answer a word waits longer before it comes back (days, by strength 0–6).
export const INTERVALS = [0, 1, 2, 4, 7, 15, 30]

export const dayOf = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayOf(d) }
const addDays = (day, n) => { const d = new Date(`${day}T12:00:00`); d.setDate(d.getDate() + n); return dayOf(d) }
const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 864e5)
// Weeks start on Monday; leagues reset then.
export const weekOf = (d = new Date()) => {
  const m = new Date(d); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - ((m.getDay() + 6) % 7))
  return dayOf(m)
}

const fresh = () => ({
  version: 1,
  name: '',
  joined: dayOf(),
  course: null, // the language being learned now
  courses: {}, // code → { done: { '0-1': { best, at } }, xp, started }
  xp: 0,
  gems: 200,
  hearts: MAX_HEARTS,
  heartsAt: Date.now(), // when the next heart started refilling
  streak: 0,
  bestStreak: 0,
  lastDay: null, // the last day a lesson was finished
  days: [], // every day with a finished lesson (newest last, last 60 kept)
  goal: 20, // daily XP goal
  today: { day: dayOf(), xp: 0 },
  history: {}, // day → XP earned that day (last 30 days kept)
  quests: { day: dayOf(), lessons: 0, perfect: 0, practice: 0, combo: 0, claimed: [] }, // today's quests (see QUESTS)
  week: { start: weekOf(), xp: 0 },
  mistakes: {}, // code → { itemId: count }
  perfect: 0, // lessons finished without a mistake
  lessons: 0, // lessons finished in all
  settings: { sound: true, hearts: true, mic: true, nudge: true, remindAt: '18:00' },
  // The learner's profile: shown on the Profile page and, with an account, to others in the league.
  profile: { avatar: 'parrot', bg: 'sea', frame: 'none', cover: 'tide', bio: '', country: '', reasons: [], speaks: [], photo: null },
  srs: {}, // code → { itemId: { s: strength 0–6, due: day } } for spaced review
  starred: {}, // code → [itemId] words the learner saved
  freezes: 0, // streak freezes owned; one covers one missed day
  frozen: [], // days a freeze covered
  speedBest: {}, // code → best speed-round score
})

const merge = (s) => ({ ...fresh(), ...s, settings: { ...fresh().settings, ...s.settings }, profile: { ...fresh().profile, ...s.profile } })

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.version === 1) return merge(s)
  } catch { /* damaged or private mode */ }
  return fresh()
}

// Hearts refill with time, the day's XP resets at midnight, the league resets on Monday, and a missed day ends the streak.
function catchUp(s) {
  let next = s
  if (s.hearts < MAX_HEARTS) {
    const gained = Math.floor((Date.now() - s.heartsAt) / (HEART_MINUTES * 60000))
    if (gained > 0) {
      const hearts = Math.min(MAX_HEARTS, s.hearts + gained)
      next = { ...next, hearts, heartsAt: hearts === MAX_HEARTS ? Date.now() : s.heartsAt + gained * HEART_MINUTES * 60000 }
    }
  }
  if (s.today.day !== dayOf()) next = { ...next, today: { day: dayOf(), xp: 0 } }
  if (s.quests?.day !== dayOf()) next = { ...next, quests: { day: dayOf(), lessons: 0, perfect: 0, practice: 0, combo: 0, claimed: [] } }
  if (s.week.start !== weekOf()) next = { ...next, week: { start: weekOf(), xp: 0 } }
  if (s.lastDay && s.lastDay !== dayOf() && s.lastDay !== yesterday() && s.streak) {
    // Missed days: streak freezes cover them if there are enough, otherwise the streak starts again.
    const missed = daysBetween(s.lastDay, dayOf()) - 1
    if (missed > 0 && (s.freezes || 0) >= missed) {
      const covered = Array.from({ length: missed }, (_, i) => addDays(s.lastDay, i + 1))
      next = { ...next, freezes: s.freezes - missed, lastDay: yesterday(), frozen: [...(s.frozen || []), ...covered].slice(-30), days: [...s.days, ...covered].slice(-120) }
    } else next = { ...next, streak: 0 }
  }
  return next
}

const Store = createContext(null)
export const useProgress = () => useContext(Store)

export function ProgressProvider({ children }) {
  const [state, setState] = useState(() => catchUp(load()))

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* full or private mode */ }
  }, [state])

  // Check the clock every half minute, for hearts and the day changing while the page is open.
  useEffect(() => {
    const t = setInterval(() => setState((s) => { const n = catchUp(s); return n === s ? s : n }), 30000)
    return () => clearInterval(t)
  }, [])

  const update = useCallback((fn) => setState((s) => fn(catchUp(s))), [])

  const actions = useMemo(() => ({
    chooseCourse: (code) => update((s) => ({
      ...s, course: code,
      courses: s.courses[code] ? s.courses : { ...s.courses, [code]: { done: {}, xp: 0, started: dayOf() } },
    })),
    setGoal: (goal) => update((s) => ({ ...s, goal })),
    setName: (name) => update((s) => ({ ...s, name: name.slice(0, 40) })),
    setSetting: (k, v) => update((s) => ({ ...s, settings: { ...s.settings, [k]: v } })),
    setProfile: (patch) => update((s) => ({ ...s, profile: { ...s.profile, ...patch } })),
    buyFreeze: () => update((s) => ((s.freezes || 0) >= MAX_FREEZES || s.gems < FREEZE_COST ? s : { ...s, gems: s.gems - FREEZE_COST, freezes: (s.freezes || 0) + 1 })),
    toggleStar: (id, code) => update((s) => {
      const c = code || s.course
      const list = s.starred?.[c] || []
      return { ...s, starred: { ...s.starred, [c]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] } }
    }),
    setSpeedBest: (code, score) => update((s) => (score <= (s.speedBest?.[code] || 0) ? s : { ...s, speedBest: { ...s.speedBest, [code]: score } })),
    loseHeart: () => update((s) => {
      if (!s.settings.hearts) return s
      const hearts = Math.max(0, s.hearts - 1)
      return { ...s, hearts, heartsAt: s.hearts === MAX_HEARTS ? Date.now() : s.heartsAt }
    }),
    refillHearts: () => update((s) => (s.gems < REFILL_COST || s.hearts >= MAX_HEARTS ? s : { ...s, gems: s.gems - REFILL_COST, hearts: MAX_HEARTS, heartsAt: Date.now() })),
    // Called when a lesson or practice ends. key is '0-1' (unit 0, lesson 1) or null for practice.
    finish: ({ course, key, xp, missed, right, perfect, practice, combo = 0 }) => update((s) => {
      const today = dayOf()
      const c = s.courses[course] || { done: {}, xp: 0, started: today }
      const done = key ? { ...c.done, [key]: { best: Math.max(c.done[key]?.best || 0, perfect ? 100 : 0), at: today } } : c.done
      const m = { ...(s.mistakes[course] || {}) }
      missed.forEach((id) => { m[id] = (m[id] || 0) + 1 })
      // Getting a word right in practice takes it off the review list a step at a time.
      if (practice) right.forEach((id) => { if (m[id]) { m[id] -= 1; if (m[id] <= 0) delete m[id] } })
      // Spaced review: right answers push a word further out, mistakes bring it back today.
      const srs = { ...(s.srs?.[course] || {}) }
      right.forEach((id) => { if (missed.includes(id)) return; const st = Math.min(6, (srs[id]?.s || 0) + 1); srs[id] = { s: st, due: addDays(today, INTERVALS[st]) } })
      missed.forEach((id) => { srs[id] = { s: Math.max(0, (srs[id]?.s || 0) - 2), due: today } })
      let { streak, bestStreak } = s
      if (s.lastDay !== today) streak = s.lastDay === yesterday() ? s.streak + 1 : 1
      bestStreak = Math.max(bestStreak, streak)
      return {
        ...s,
        courses: { ...s.courses, [course]: { ...c, done, xp: c.xp + xp } },
        xp: s.xp + xp,
        gems: s.gems + (practice ? 3 : 5) + (perfect ? 5 : 0),
        hearts: practice && s.settings.hearts ? Math.min(MAX_HEARTS, s.hearts + 1) : s.hearts,
        streak, bestStreak, lastDay: today,
        days: s.days.includes(today) ? s.days : [...s.days, today].slice(-120),
        srs: { ...s.srs, [course]: srs },
        today: { day: today, xp: s.today.xp + xp },
        history: Object.fromEntries(Object.entries({ ...s.history, [today]: (s.history?.[today] || 0) + xp }).sort().slice(-30)),
        week: { ...s.week, xp: s.week.xp + xp },
        mistakes: { ...s.mistakes, [course]: m },
        perfect: s.perfect + (perfect ? 1 : 0),
        lessons: s.lessons + 1,
        bestCombo: Math.max(s.bestCombo || 0, combo),
        quests: {
          ...s.quests,
          lessons: s.quests.lessons + (practice ? 0 : 1),
          perfect: s.quests.perfect + (perfect ? 1 : 0),
          practice: s.quests.practice + (practice ? 1 : 0),
          combo: Math.max(s.quests.combo, combo),
        },
      }
    }),
    // A finished quest pays its gems once.
    claimQuest: (id) => update((s) => {
      const q = QUESTS.find((x) => x.id === id)
      if (!q || s.quests.claimed.includes(id) || questValue(s, q) < q.need) return s
      return { ...s, gems: s.gems + q.gems, quests: { ...s.quests, claimed: [...s.quests.claimed, id] } }
    }),
    // Progress loaded from the learner's account replaces what is on this device.
    replace: (data) => setState(catchUp(merge(data))),
    reset: () => setState(fresh()),
  }), [update])

  return <Store.Provider value={{ state, ...actions }}>{children}</Store.Provider>
}

// ---- Read-only helpers on the state ----

export const courseOf = (state, code = state.course) => state.courses[code] || { done: {}, xp: 0 }

// Lessons unlock in order. Returns [unit, lesson] of the next lesson to take, or null when the course is finished.
export function nextLesson(state, code = state.course) {
  const done = courseOf(state, code).done
  for (let u = 0; u < units.length; u++) for (let l = 0; l < LESSONS_PER_UNIT; l++) if (!done[lessonKey(u, l)]) return [u, l]
  return null
}

export function lessonStatus(state, u, l, code = state.course) {
  const done = courseOf(state, code).done
  if (done[lessonKey(u, l)]) return 'done'
  const n = nextLesson(state, code)
  return n && n[0] === u && n[1] === l ? 'current' : 'locked'
}

export const doneCount = (state, code = state.course) => Object.keys(courseOf(state, code).done).length
export const courseShare = (state, code = state.course) => doneCount(state, code) / totalLessons

// Words whose lesson is finished.
export function learnedIds(state, code = state.course) {
  const done = courseOf(state, code).done
  return Object.keys(itemHome).filter((id) => { const [u, l] = itemHome[id]; return done[lessonKey(u, l)] })
}

export function unitDone(state, u, code = state.course) {
  const done = courseOf(state, code).done
  return Array.from({ length: LESSONS_PER_UNIT }, (_, l) => done[lessonKey(u, l)]).every(Boolean)
}

export const lessonItems = (u, l) => (l < 3 ? lessonsOf(units[u])[l] : units[u].items)

// How well a word is known, 0–6 (0: not yet, or slipping). Learned words with no review yet count as 1.
export const strengthOf = (state, id, code = state.course) => state.srs?.[code]?.[id]?.s ?? (learnedIds(state, code).includes(id) ? 1 : 0)

// Learned words due for review today, most overdue first.
export function dueIds(state, code = state.course) {
  const today = dayOf()
  const srs = state.srs?.[code] || {}
  return learnedIds(state, code)
    .filter((id) => !srs[id] || srs[id].due <= today)
    .sort((a, b) => (srs[a]?.due || '').localeCompare(srs[b]?.due || '') || (srs[a]?.s || 0) - (srs[b]?.s || 0))
}

// Minutes until the next heart.
export const nextHeartIn = (state) => Math.max(0, Math.ceil((state.heartsAt + HEART_MINUTES * 60000 - Date.now()) / 60000))

// Achievements: each has a target and how far along the learner is.
export function achievements(state) {
  const words = Object.keys(state.courses).reduce((n, c) => n + learnedIds(state, c).length, 0)
  const units_ = Object.keys(state.courses).reduce((n, c) => n + units.filter((_, u) => unitDone(state, u, c)).length, 0)
  return [
    { id: 'first', icon: 'Sparkles', en: ['First steps', 'Finish your first lesson'], fr: ['Premiers pas', 'Terminez votre première leçon'], have: state.lessons, need: 1 },
    { id: 'streak3', icon: 'Flame', en: ['Warming up', 'Reach a 3-day streak'], fr: ['Ça chauffe', 'Atteignez une série de 3 jours'], have: state.bestStreak, need: 3 },
    { id: 'streak7', icon: 'Flame', en: ['Tide keeper', 'Reach a 7-day streak'], fr: ['Gardien des marées', 'Atteignez une série de 7 jours'], have: state.bestStreak, need: 7 },
    { id: 'xp100', icon: 'Zap', en: ['Rising wave', 'Earn 100 XP'], fr: ['Vague montante', 'Gagnez 100 XP'], have: state.xp, need: 100 },
    { id: 'xp500', icon: 'Zap', en: ['High tide', 'Earn 500 XP'], fr: ['Marée haute', 'Gagnez 500 XP'], have: state.xp, need: 500 },
    { id: 'perfect', icon: 'Gem', en: ['Pearl', 'Finish 5 lessons without a mistake'], fr: ['Perle', 'Terminez 5 leçons sans erreur'], have: state.perfect, need: 5 },
    { id: 'words', icon: 'BookOpen', en: ['Word collector', 'Learn 50 words and phrases'], fr: ['Collectionneur de mots', 'Apprenez 50 mots et phrases'], have: words, need: 50 },
    { id: 'unit', icon: 'Trophy', en: ['Unit champion', 'Finish a whole unit'], fr: ['Champion d’unité', 'Terminez une unité entière'], have: units_, need: 1 },
    { id: 'poly', icon: 'Languages', en: ['Polyglot', 'Start two languages'], fr: ['Polyglotte', 'Commencez deux langues'], have: Object.keys(state.courses).length, need: 2 },
  ]
}

// ---- Daily quests: three small goals a day, each paying gems once ----

export const QUESTS = [
  { id: 'xp', icon: 'Zap', need: 30, gems: 10, en: 'Earn 30 XP', fr: 'Gagner 30 XP' },
  { id: 'lessons', icon: 'BookOpen', need: 2, gems: 10, en: 'Finish 2 lessons', fr: 'Terminer 2 leçons' },
  { id: 'combo', icon: 'Flame', need: 5, gems: 15, en: 'Get 5 right in a row', fr: '5 bonnes réponses d’affilée' },
]
export const questValue = (s, q) => (q.id === 'xp' ? s.today.xp : q.id === 'lessons' ? s.quests.lessons : s.quests.combo)
