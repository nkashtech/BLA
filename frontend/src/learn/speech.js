import { useEffect, useState } from 'react'
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import { langByCode } from '../content/courses'

// Pronunciation, in this order:
//   1. Recorded clips in public/audio/<language>/, listed in public/audio/manifest.json by the exact text they say.
//      Lingala uses recordings by Congolese speakers where there are some, and Swahili has clips because Apple devices
//      have no Swahili voice. A clip's "who" in the manifest says whether a person or a model speaks it.
//   2. The device's own voice for the language (the Web Speech API, or Android's engine in the app).
// Both play at full speed or slowly. Speech recognition hears the learner in speaking exercises.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
// In the Android app, Android's own text-to-speech engine reads aloud (the app's web view has no voices of its own).
const native = typeof window !== 'undefined' && !!window.Capacitor?.isNativePlatform?.()
let nativeLangs = new Set()
if (native) TextToSpeech.getSupportedLanguages().then(({ languages }) => { nativeLangs = new Set(languages.map((l) => l.toLowerCase().replace('_', '-'))); clipSubs.forEach((fn) => fn()) }).catch(() => {})
const nativeTag = (code) => (langByCode[code]?.voice || []).find((t) => nativeLangs.has(t.toLowerCase()) || [...nativeLangs].some((n) => n.startsWith(`${t.split('-')[0].toLowerCase()}-`)))
const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

const tagOf = (v) => v.lang.toLowerCase().replace('_', '-')

// ---- Recorded clips ----
// manifest.json: { language: { text: file } }, or { text: { file, who } } where who names the speaker.
let clips = {}
let clipVersion = ''
const clipSubs = new Set()
// Settles once the clip list has loaded (or failed), so a lesson knows whether Lingala and Swahili can be heard.
const clipsLoaded = typeof window === 'undefined' ? Promise.resolve() : fetch(`${import.meta.env.BASE_URL}audio/manifest.json`, { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : {}))
  .then((m) => {
    clipVersion = String(m?._version || '')
    clips = Object.fromEntries(Object.entries(m || {}).filter(([k]) => !k.startsWith('_')))
    clipSubs.forEach((fn) => fn())
  })
  .catch(() => {})
const clipFor = (text, code) => {
  const c = clips[code]?.[text.trim()]
  return typeof c === 'string' ? c : c?.file
}
// Who speaks a word's clip: { file, who } (who is empty for older entries), or null when there is no clip.
export const clipInfo = (text, code) => { const c = clips[code]?.[text.trim()]; return !c ? null : typeof c === 'string' ? { file: c, who: '' } : c }
export const useClips = () => { useVoices(); return clips }
const hasClips = (code) => !!clips[code] && Object.keys(clips[code]).length > 0
const clipUrl = (file) => `${import.meta.env.BASE_URL}audio/${file}${clipVersion ? `?v=${clipVersion}` : ''}`

// Clips are fetched whole and played from memory: Safari asks for audio in byte ranges, which break when the service
// worker answers them, and a clip already in memory starts at once.
const blobs = new Map() // file → Promise<object URL>
function loadClip(file) {
  if (!blobs.has(file)) {
    const p = fetch(clipUrl(file)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob() }).then((b) => URL.createObjectURL(b))
    p.catch(() => blobs.delete(file))
    blobs.set(file, p)
  }
  return blobs.get(file)
}
// Loads a word's clip ahead of time (for example when an exercise appears), so it plays without a wait.
export const preload = (text, code) => { const f = clipFor(text, code); if (f) loadClip(f).catch(() => {}) }

// One audio element for every clip. Phones only let a page play sound after a tap, and they remember that per element:
// so the first tap anywhere unlocks this one element, and later clips (even ones played on their own) can be heard.
let player
function getPlayer() {
  if (!player && typeof Audio !== 'undefined') {
    player = new Audio()
    player.preload = 'auto'
  }
  return player
}
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA='
if (typeof window !== 'undefined') {
  const unlock = () => {
    const a = getPlayer()
    if (a && !a.src) { a.src = SILENCE; a.play().catch(() => {}) }
    window.removeEventListener('pointerdown', unlock, true)
    window.removeEventListener('keydown', unlock, true)
  }
  window.addEventListener('pointerdown', unlock, true)
  window.addEventListener('keydown', unlock, true)
}

// The device voice for a language, or null. Only the language's own voice: no stand-ins from other languages.
function voiceFor(code) {
  if (!synth) return null
  const voices = synth.getVoices()
  for (const tag of langByCode[code]?.voice || []) {
    const t = tag.toLowerCase()
    const base = t.split('-')[0]
    // Prefer the better-sounding "Google", "Premium" or "Enhanced" voices where there are several.
    const matches = voices.filter((v) => tagOf(v) === t || (!t.includes('-') && tagOf(v).startsWith(`${base}-`)) || tagOf(v) === base)
    const v = matches.find((x) => /google|premium|enhanced|natural/i.test(x.name)) || matches[0]
    if (v) return v
  }
  return null
}

function useVoices() {
  const [, setN] = useState(0)
  useEffect(() => {
    const on = () => setN((n) => n + 1)
    clipSubs.add(on)
    synth?.addEventListener?.('voiceschanged', on)
    return () => { clipSubs.delete(on); synth?.removeEventListener?.('voiceschanged', on) }
  }, [])
}

// True when this course can be heard: recorded clips or a device voice.
export const canSay = (code) => hasClips(code) || !!voiceFor(code) || (native && !!nativeTag(code))
export function useCanSpeak(code) {
  useVoices()
  return canSay(code)
}
// Whether one particular word or phrase can be heard.
export function useCanSay(text, code) {
  useVoices()
  return !!clipFor(text, code) || !!voiceFor(code) || (native && !!nativeTag(code))
}

// Calls back when speaking starts and stops, so buttons can show they are playing.
let listeners = new Set()
export const onSpeaking = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const emit = (v) => listeners.forEach((fn) => fn(v))

let ticket = 0
let utterance // kept here so Chrome does not drop it (and its end event) half-way
export function speak(text, code, { slow = false } = {}) {
  const key = `${text}|${slow ? 's' : 'n'}`
  const mine = ++ticket
  stopAll()
  const file = clipFor(text, code)
  if (file) {
    const a = getPlayer()
    if (!a) return
    emit(key)
    loadClip(file).then((url) => {
      if (mine !== ticket) return
      a.onended = a.onerror = () => { if (mine === ticket) emit(null) }
      a.src = url
      a.playbackRate = slow ? 0.65 : 1
      a.defaultPlaybackRate = a.playbackRate
      a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true
      return a.play()
    }).catch(() => { if (mine === ticket) emit(null) })
    return
  }
  if (native && nativeTag(code)) {
    emit(key)
    TextToSpeech.speak({ text, lang: nativeTag(code), rate: slow ? 0.55 : 0.95 }).catch(() => {}).finally(() => { if (mine === ticket) emit(null) })
    return
  }
  const v = voiceFor(code)
  if (!synth || !v) return
  const u = new SpeechSynthesisUtterance(text)
  u.voice = v
  u.lang = v.lang
  u.rate = slow ? 0.5 : 0.9
  u.onstart = () => emit(key)
  u.onend = u.onerror = () => { if (mine === ticket) emit(null) }
  utterance = u
  // Chrome sometimes drops an utterance spoken in the same moment as cancel(): give it a breath.
  setTimeout(() => { if (mine === ticket) synth.speak(u) }, synth.speaking || synth.pending ? 60 : 0)
}
function stopAll() {
  synth?.cancel()
  if (player && !player.paused) player.pause()
  if (native) TextToSpeech.stop().catch(() => {})
  emit(null)
}
export const stopSpeaking = () => { ticket++; stopAll() }
export const speakKey = (text, slow) => `${text}|${slow ? 's' : 'n'}`

// ---- Hearing the learner ----

// True when the browser can listen in this language (Chrome on Android and computers can; Lingala is not offered).
export const canHear = (code) => !!Recognition && !!langByCode[code]?.listen

// Listens once. Resolves with what was heard (several guesses), or rejects with 'no-speech', 'not-allowed', etc.
export function hear(code, { onStart } = {}) {
  return new Promise((resolve, reject) => {
    if (!canHear(code)) { reject(new Error('unsupported')); return }
    synth?.cancel()
    const r = new Recognition()
    r.lang = langByCode[code].listen
    r.interimResults = false
    r.maxAlternatives = 5
    let done = false
    r.onstart = () => onStart?.()
    r.onresult = (e) => { done = true; resolve(Array.from(e.results[0]).map((a) => a.transcript)) }
    r.onerror = (e) => { done = true; reject(new Error(e.error || 'error')) }
    r.onend = () => { if (!done) reject(new Error('no-speech')) }
    r.start()
    setTimeout(() => { try { r.stop() } catch { /* already stopped */ } }, 7000)
  })
}

// How close two phrases are, 0 to 1 (by letters, ignoring case, accents and punctuation).
export function closeness(a, b) {
  const n = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()
  const x = n(a); const y = n(b)
  if (!x.length || !y.length) return 0
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)])
  for (let j = 1; j <= y.length; j++) d[0][j] = j
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1))
  return 1 - d[x.length][y.length] / Math.max(x.length, y.length)
}

// Short tones for right and wrong answers, made on the fly (no sound files), and a buzz on phones that can.
let ctx
function tone(notes) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    const t0 = ctx.currentTime
    notes.forEach(([f, at, len]) => {
      const o = ctx.createOscillator(); const g = ctx.createGain()
      o.type = 'sine'; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t0 + at)
      g.gain.exponentialRampToValueAtTime(0.18, t0 + at + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len)
      o.connect(g).connect(ctx.destination)
      o.start(t0 + at); o.stop(t0 + at + len + 0.05)
    })
  } catch { /* no audio */ }
}
const buzz = (p) => { try { navigator.vibrate?.(p) } catch { /* not supported */ } }
export const sounds = {
  right: () => { tone([[660, 0, 0.14], [880, 0.1, 0.22]]); buzz(18) },
  wrong: () => { tone([[300, 0, 0.18], [220, 0.12, 0.26]]); buzz([40, 60, 40]) },
  combo: () => { tone([[784, 0, 0.1], [988, 0.08, 0.1], [1319, 0.16, 0.25]]); buzz([15, 30, 15]) },
  done: () => { tone([[523, 0, 0.16], [659, 0.12, 0.16], [784, 0.24, 0.16], [1047, 0.36, 0.4]]); buzz([20, 40, 20, 40, 60]) },
}

// Voices load a moment after the page opens (Chrome loads them late), and the clip list arrives over the network.
// Resolves once both are in, or after a short wait, so lessons only decide about audio when they can know.
export function voicesReady(wait = 800) {
  const voices = new Promise((resolve) => {
    if (!synth || synth.getVoices().length) { resolve(); return }
    const t = setTimeout(resolve, wait)
    synth.addEventListener?.('voiceschanged', () => { clearTimeout(t); resolve() }, { once: true })
  })
  const list = Promise.race([clipsLoaded, new Promise((r) => setTimeout(r, 4000))])
  return Promise.all([voices, list])
}
export const hasVoice = canSay

