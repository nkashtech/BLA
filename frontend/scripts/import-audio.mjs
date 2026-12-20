// Adds recorded pronunciations to the site.
//
//   node scripts/import-audio.mjs <recordings.zip | folder> [--who "Name (Town)"]
//   node scripts/import-audio.mjs <folder> --generated      (clips made by a voice model: listed without a speaker)
//
// The input is what the Record page (/learn/record) downloads: <language>/<item id>.wav files and a speaker.json.
// A plain folder laid out the same way works too (pass --who when it has no speaker.json).
// Each take is trimmed and evened out, saved as public/audio/<language>/<item id>.m4a (WAV where no AAC encoder is
// found), and listed in public/audio/manifest.json with who said it. The manifest's _version changes, so phones and
// the offline copy fetch the new clips instead of keeping the old ones.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { units } from '../src/content/courses.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const audioDir = path.join(root, 'public', 'audio')
const manifestPath = path.join(audioDir, 'manifest.json')
const items = Object.fromEntries(units.flatMap((u) => u.items).map((it) => [it.id, it]))

const args = process.argv.slice(2)
const input = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--who')
const whoArg = args.includes('--who') ? args[args.indexOf('--who') + 1] : null
const generated = args.includes('--generated')
if (!input) { console.error('Usage: node scripts/import-audio.mjs <recordings.zip | folder> [--who "Name (Town)"]'); process.exit(1) }

// ---- Read the input: { "<lang>/<id>.wav": Buffer, "speaker.json": Buffer } ----
function readZip(buf) {
  const out = {}
  let end = buf.length - 22
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--
  if (end < 0) throw new Error('Not a .zip file')
  let p = buf.readUInt32LE(end + 16)
  const count = buf.readUInt16LE(end + 10)
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10); const size = buf.readUInt32LE(p + 20)
    const nameLen = buf.readUInt16LE(p + 28); const extra = buf.readUInt16LE(p + 30); const comment = buf.readUInt16LE(p + 32)
    const local = buf.readUInt32LE(p + 42)
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen)
    if (method !== 0) throw new Error(`${name} is compressed: use the .zip from the Record page, or unzip it and pass the folder`)
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
    out[name] = buf.subarray(start, start + size)
    p += 46 + nameLen + extra + comment
  }
  return out
}
function readFolder(dir) {
  const out = {}
  const walk = (d, rel = '') => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const r = rel ? `${rel}/${e.name}` : e.name
    if (e.isDirectory()) walk(path.join(d, e.name), r); else out[r] = fs.readFileSync(path.join(d, e.name))
  })
  walk(dir)
  return out
}
const files = fs.statSync(input).isDirectory() ? readFolder(input) : readZip(fs.readFileSync(input))
const speaker = files['speaker.json'] ? JSON.parse(files['speaker.json'].toString('utf8')) : {}
const who = whoArg || [speaker.speaker, speaker.place].filter(Boolean).join(', ') || null
if (!who && !generated) { console.error('Who is speaking? Add --who "Name (Town)" or a speaker.json.'); process.exit(1) }

// ---- WAV in, tidied WAV out (mono 16-bit): silence trimmed, loudest point at about -1 dB ----
function decodeWav(b) {
  let p = 12; let fmt; let data
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4); const len = b.readUInt32LE(p + 4)
    if (id === 'fmt ') fmt = { format: b.readUInt16LE(p + 8), channels: b.readUInt16LE(p + 10), rate: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) }
    if (id === 'data') data = b.subarray(p + 8, p + 8 + len)
    p += 8 + len + (len & 1)
  }
  if (!fmt || !data) throw new Error('Not a WAV file')
  const step = fmt.bits / 8 * fmt.channels
  const n = Math.floor(data.length / step)
  const x = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let s = 0
    for (let c = 0; c < fmt.channels; c++) {
      const o = i * step + c * fmt.bits / 8
      s += fmt.format === 3 ? data.readFloatLE(o) : fmt.bits === 16 ? data.readInt16LE(o) / 32768 : fmt.bits === 24 ? data.readIntLE(o, 3) / 8388608 : fmt.bits === 32 ? data.readInt32LE(o) / 2147483648 : (data[o] - 128) / 128
    }
    x[i] = s / fmt.channels
  }
  return { x, rate: fmt.rate }
}
function tidy(x, rate) {
  const win = Math.round(rate * 0.02)
  let peak = 0
  for (const v of x) peak = Math.max(peak, Math.abs(v))
  if (peak < 0.01) return x
  const gate = peak * 0.06
  const loud = (i) => { let s = 0; for (let j = i; j < Math.min(i + win, x.length); j++) s = Math.max(s, Math.abs(x[j])); return s > gate }
  let a = 0; while (a < x.length && !loud(a)) a += win
  let b = x.length - win; while (b > a && !loud(b)) b -= win
  a = Math.max(0, a - Math.round(rate * 0.12))
  b = Math.min(x.length, b + win + Math.round(rate * 0.2))
  const out = x.slice(a, b)
  const g = 0.89 / peak
  const fade = Math.min(Math.round(rate * 0.01), out.length >> 1)
  for (let i = 0; i < out.length; i++) {
    const f = i < fade ? i / fade : i > out.length - fade ? (out.length - i) / fade : 1
    out[i] = Math.max(-1, Math.min(1, out[i] * g * f))
  }
  return out
}
function encodeWav(x, rate) {
  const b = Buffer.alloc(44 + x.length * 2)
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12)
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24)
  b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40)
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(x[i] < 0 ? x[i] * 0x8000 : x[i] * 0x7fff), 44 + i * 2)
  return b
}

// ---- AAC (.m4a) where the machine can make it: afconvert on a Mac, else ffmpeg ----
const has = (cmd) => { try { execFileSync('which', [cmd], { stdio: 'ignore' }); return true } catch { return false } }
const encoder = has('afconvert') ? 'afconvert' : has('ffmpeg') ? 'ffmpeg' : null
function toM4a(wavPath, outPath) {
  if (encoder === 'afconvert') execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', wavPath, outPath])
  else execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wavPath, '-c:a', 'aac', '-b:a', '64k', outPath])
}

// ---- Import ----
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lingua-audio-'))
let added = 0
for (const [name, buf] of Object.entries(files)) {
  const m = name.match(/^([a-z]{2})\/([a-z0-9]+)\.wav$/i)
  if (!m) continue
  const [, code, id] = m
  const item = items[id]
  if (!item || !item[code]) { console.warn(`skipped ${name}: no such word in the courses`); continue }
  const { x, rate } = decodeWav(buf)
  const wav = encodeWav(tidy(x, rate), rate)
  fs.mkdirSync(path.join(audioDir, code), { recursive: true })
  let file = `${code}/${id}.wav`
  if (encoder) {
    const w = path.join(tmp, `${code}-${id}.wav`)
    fs.writeFileSync(w, wav)
    file = `${code}/${id}.m4a`
    toM4a(w, path.join(audioDir, file))
    fs.rmSync(path.join(audioDir, code, `${id}.wav`), { force: true })
  } else fs.writeFileSync(path.join(audioDir, file), wav)
  manifest[code] = manifest[code] || {}
  manifest[code][item[code]] = generated ? file : { file, who }
  added++
  console.log(`${file}  ${item[code]}  (${generated ? 'generated' : who})`)
}
fs.rmSync(tmp, { recursive: true, force: true })
if (!added) { console.error('No recordings found (expected files like ln/hello.wav).'); process.exit(1) }

// Keep the manifest in course order, with _version first.
const order = Object.values(items)
const sorted = { _version: new Date().toISOString().replace(/\D/g, '').slice(0, 12) }
for (const [code, list] of Object.entries(manifest)) {
  if (code.startsWith('_')) continue
  sorted[code] = Object.fromEntries(Object.entries(list).sort(([a], [b]) => order.findIndex((it) => it[code] === a) - order.findIndex((it) => it[code] === b)))
}
fs.writeFileSync(manifestPath, `${JSON.stringify(sorted, null, 1)}\n`)
console.log(`\n${added} clip${added === 1 ? '' : 's'} added. Check them on /learn/words, then commit public/audio.`)
