// Builds each lesson's exercises from the word lists in content/courses.js, and checks answers.
//
// Exercise kinds:
//   picture  "Which one is 'water'?": three picture cards in the language being learned
//   choice   a word or phrase in one language, four answers in the other
//   build    put word tiles in order to translate a phrase
//   type     type the word in the language being learned
//   match    tap the pairs that go together
//   listen   hear a word, pick what was said (only where the device has a voice for the language)
//   speak    say a phrase aloud; speech recognition scores it (only where the browser can listen in the language)

import { itemById, lessonsOf, units } from '../content/courses'

export const shuffle = (a) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  return b
}
const sample = (a, n) => shuffle(a).slice(0, n)

// The meanings are shown in the site language, unless that is the language being learned: then in the other one.
export const meaningLang = (course, ui) => (course === ui ? (ui === 'fr' ? 'en' : 'fr') : ui)

// Lower case, one kind of apostrophe, no punctuation, and (unless keepAccents) no accents: "¿Cómo estás?" → "como estas".
export function norm(s, keepAccents = false) {
  let t = String(s).toLowerCase().replace(/[’‘`]/g, "'")
  if (!keepAccents) t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe')
  return t.replace(/[¿¡?!.,;:"«»()]/g, ' ').replace(/\s+/g, ' ').trim()
}

// The word tiles of a phrase, without punctuation.
export const tilesOf = (s) => s.split(/\s+/).map((w) => w.replace(/^[¿¡"«]+|[?!.,"»]+$/g, '')).filter(Boolean)
const isPhrase = (s) => tilesOf(s).length > 1

let uid = 0
const id = () => `x${++uid}`

// Answers that look different from the right one in the language asked for.
function others(item, pool, lang, n) {
  const seen = new Set([norm(item[lang])])
  const out = []
  for (const it of shuffle(pool)) {
    const k = norm(it[lang])
    if (seen.has(k)) continue
    seen.add(k)
    out.push(it)
    if (out.length === n) break
  }
  return out
}

function picture(item, pool, ctx) {
  // Single words make clearer picture cards than whole phrases.
  const words = pool.filter((it) => !isPhrase(it[ctx.course]))
  const from = words.length >= 3 ? words : pool
  return { id: id(), kind: 'picture', item, options: shuffle([item, ...others(item, from, ctx.course, 2)]) }
}
// dir 't2m': shown in the language being learned, answer with the meaning. 'm2t': the other way round.
function choice(item, pool, ctx, dir) {
  const lang = dir === 't2m' ? ctx.meaning : ctx.course
  return { id: id(), kind: 'choice', dir, item, options: shuffle([item, ...others(item, pool, lang, 3)]) }
}
function build(item, pool, ctx, dir) {
  const lang = dir === 'm2t' ? ctx.course : ctx.meaning
  const answer = tilesOf(item[lang])
  const have = new Set(answer.map((w) => norm(w)))
  const extra = []
  for (const it of shuffle(pool)) {
    for (const w of tilesOf(it[lang])) {
      if (!have.has(norm(w))) { have.add(norm(w)); extra.push(w) }
    }
    if (extra.length >= Math.max(3, 7 - answer.length)) break
  }
  const tiles = shuffle([...answer, ...extra.slice(0, Math.max(3, 7 - answer.length))]).map((text, i) => ({ key: i, text }))
  return { id: id(), kind: 'build', dir, item, tiles }
}
const typeIt = (item) => ({ id: id(), kind: 'type', item })
const speakIt = (item) => ({ id: id(), kind: 'speak', item })
const listen = (item, pool, ctx) => ({ id: id(), kind: 'listen', item, options: shuffle([item, ...others(item, pool, ctx.course, 3)]) })
function match(items, ctx) {
  // Pairs must be told apart on both sides.
  const seenA = new Set(); const seenB = new Set(); const pairs = []
  for (const it of shuffle(items)) {
    const a = norm(it[ctx.course]); const b = norm(it[ctx.meaning])
    if (seenA.has(a) || seenB.has(b)) continue
    seenA.add(a); seenB.add(b); pairs.push(it)
    if (pairs.length === 5) break
  }
  return pairs.length >= 3 ? { id: id(), kind: 'match', pairs, left: shuffle(pairs), right: shuffle(pairs) } : null
}

// A second look at a word: recognise it, by ear where possible.
function recognise(item, pool, ctx) {
  if (ctx.canSpeak && Math.random() < 0.45 && !isPhrase(item[ctx.course])) return listen(item, pool, ctx)
  if (isPhrase(item[ctx.course]) && isPhrase(item[ctx.meaning])) return build(item, pool, ctx, 't2m')
  return choice(item, pool, ctx, Math.random() < 0.5 ? 't2m' : 'm2t')
}
// The hardest look: produce it.
function produce(item, pool, ctx) {
  return isPhrase(item[ctx.course]) ? build(item, pool, ctx, 'm2t') : typeIt(item)
}

// ctx: { course, meaning, canSpeak }. Returns the list of exercises for lesson l of unit u (l = 3 is the unit review).
export function makeLesson(u, l, ctx) {
  const unit = units[u]
  const plan = lessonsOf(unit)
  const pool = unit.items
  if (l >= plan.length) return makeReview(unit.items, pool, ctx, 11)

  const fresh = plan[l]
  const seen = plan.slice(0, l).flat()
  const out = []
  // First meet each word with its picture, then see it again before the next new one comes in.
  fresh.forEach((it, i) => {
    out.push(picture(it, pool, ctx))
    if (i > 0) out.push(recognise(fresh[i - 1], pool, ctx))
  })
  out.push(recognise(fresh[fresh.length - 1], pool, ctx))
  const m = match([...fresh, ...sample(seen, Math.max(0, 5 - fresh.length))], ctx)
  if (m) out.push(m)
  shuffle(fresh).forEach((it) => out.push(produce(it, pool, ctx)))
  // Say one of the new phrases aloud.
  if (ctx.canHear) out.push(speakIt([...fresh].sort((a, b) => tilesOf(b[ctx.course]).length - tilesOf(a[ctx.course]).length)[0]))
  // One word from an earlier lesson, so nothing is forgotten.
  const earlier = seen.length ? seen : u > 0 ? units[u - 1].items : []
  if (earlier.length) out.push(recognise(sample(earlier, 1)[0], pool, ctx))
  return out
}

function makeReview(items, pool, ctx, n) {
  const out = []
  const picks = sample(items, Math.min(items.length, n - 1))
  picks.forEach((it, i) => out.push(i % 3 === 2 ? recognise(it, pool, ctx) : produce(it, pool, ctx)))
  const m = match(items, ctx)
  if (m) out.splice(Math.floor(out.length / 2), 0, m)
  if (ctx.canHear) out.push(speakIt(sample(items, 1)[0]))
  return out
}

// Practice: the learner's mistakes first, topped up with other learned words. ids are item ids.
export function makePractice(ids, mistakes, ctx, { listening = false } = {}) {
  const learned = ids.map((i) => itemById[i]).filter(Boolean)
  if (!learned.length) return []
  const weak = Object.entries(mistakes).sort((a, b) => b[1] - a[1]).map(([i]) => itemById[i]).filter(Boolean)
  const chosen = [...new Set([...weak.slice(0, 6), ...shuffle(learned)])].slice(0, 9)
  const pool = learned.length >= 4 ? learned : units[0].items
  if (listening && ctx.canSpeak) return chosen.map((it) => (isPhrase(it[ctx.course]) ? build(it, pool, ctx, 'm2t') : listen(it, pool, ctx)))
  const out = chosen.map((it, i) => (i % 2 ? produce(it, pool, ctx) : recognise(it, pool, ctx)))
  const m = match(chosen, ctx)
  if (m) out.splice(3, 0, m)
  return out
}

// ---- Checking ----

// Returns { ok, close } where close means right apart from accents.
export function check(ex, answer, ctx) {
  switch (ex.kind) {
    case 'picture':
    case 'listen':
    case 'choice':
      return { ok: answer === ex.item.id }
    case 'build': {
      const want = ex.dir === 'm2t' ? ex.item[ctx.course] : ex.item[ctx.meaning]
      return { ok: norm((answer || []).map((t) => t.text).join(' ')) === norm(want) }
    }
    case 'type': {
      const want = ex.item[ctx.course]
      const ok = norm(answer || '') === norm(want)
      return { ok, close: ok && norm(answer, true) !== norm(want, true) }
    }
    case 'match':
      return { ok: true }
    case 'speak':
      return { ok: !!answer && (answer.skip || answer.score >= 0.6) }
    default:
      return { ok: false }
  }
}

// The right answer, to show when the learner gets it wrong.
export function solution(ex, ctx) {
  if (ex.kind === 'build' && ex.dir === 't2m') return ex.item[ctx.meaning]
  if (ex.kind === 'choice' && ex.dir === 't2m') return ex.item[ctx.meaning]
  return ex.item[ctx.course]
}

// Every item an exercise practises.
export const itemsOf = (ex) => (ex.kind === 'match' ? ex.pairs : [ex.item])
