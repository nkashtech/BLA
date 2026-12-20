import { useEffect, useState } from 'react'
import { api } from './api'
import { weekOf } from './store'
import { AVATARS, BGS } from '../content/profile'

// The weekly league. Until Bethel Lingua is linked to Bethel Academy accounts there are no other real learners,
// so the table is filled with sample learners whose XP grows steadily through the week. The page says so.

export const LEAGUES = [
  { id: 'pearl', en: 'Pearl League', fr: 'Ligue Perle', min: 0, color: '#E3D5BF', rgb: '236 226 208', shade: '176 156 124' },
  { id: 'coral', en: 'Coral League', fr: 'Ligue Corail', min: 150, color: '#D98470', rgb: '232 150 128', shade: '170 82 62' },
  { id: 'sapphire', en: 'Sapphire League', fr: 'Ligue Saphir', min: 400, color: '#6E98BA', rgb: '110 152 186', shade: '31 64 92' },
]

const NAMES = ['Amani K.', 'Grace M.', 'Joël T.', 'Nadia B.', 'Samuel O.', 'Esther L.', 'David N.', 'Ruth A.', 'Lucas P.', 'Mia D.', 'Chantal K.', 'Tumelo S.', 'Sofia R.', 'Baraka W.']

// A small seeded random generator, so the table is the same all week on every visit.
function rng(seed) {
  let s = 0
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32 }
}

export function leagueOf(xp) {
  return [...LEAGUES].reverse().find((l) => xp >= l.min) || LEAGUES[0]
}

// Rows sorted by XP, the learner among them (you: true).
export function table(state) {
  const week = weekOf()
  const r = rng(week)
  const start = new Date(`${week}T00:00:00`)
  const through = Math.min(1, (Date.now() - start.getTime()) / (7 * 864e5))
  const others = [...NAMES].sort(() => r() - 0.5).slice(0, 9).map((name) => {
    const pace = 40 + Math.floor(r() * 260) // XP by the end of the week
    // Sample learners get a cute look of their own, the same every visit.
    let h = 0; for (const c of name) h = (h * 33 + c.charCodeAt(0)) >>> 0
    const look = { avatar: AVATARS[h % AVATARS.length].id, bg: BGS[(h >>> 5) % BGS.length].id }
    return { name, xp: Math.round(pace * (0.08 + 0.92 * through)), you: false, look, sample: true }
  })
  const rows = [...others, { name: state.name || 'You', xp: state.week.xp, you: true, look: state.profile, photo: state.profile?.photo }]
  return rows.sort((a, b) => b.xp - a.xp || (a.you ? -1 : 1))
}

export function daysLeft() {
  const start = new Date(`${weekOf()}T00:00:00`)
  return Math.max(1, Math.ceil((start.getTime() + 7 * 864e5 - Date.now()) / 864e5))
}

// ---- The real league, from the API, for signed-in learners ----

// Rows for the league: real learners when signed in, sample learners otherwise. real says which.
// The learner's own row always shows this device's latest XP, even before it has synced.
export function useLeague(state, user) {
  const [remote, setRemote] = useState(null)
  const week = weekOf()
  useEffect(() => {
    if (!user) { setRemote(null); return }
    let live = true
    const t = setTimeout(() => {
      api(`/league?week=${week}`).then((d) => { if (live) setRemote(d.rows) }).catch(() => {})
    }, 1500) // after the latest progress has been saved
    return () => { live = false; clearTimeout(t) }
  }, [user, week, state.week.xp])
  if (!user || !remote) return { rows: table(state), real: false }
  const me = { id: user.id, name: state.name || user.name, xp: state.week.xp, streak: state.streak, you: true, look: state.profile, photo: state.profile?.photo, country: state.profile?.country }
  const rows = [...remote.filter((r) => !r.you), ...(me.xp > 0 || !remote.length ? [me] : [])].sort((a, b) => b.xp - a.xp)
  return { rows, real: true }
}
