// Recording pronunciations in the browser, for the Record page: a native speaker reads each word, and the takes are
// kept on this device (IndexedDB) until they are downloaded as one .zip of WAV files.
// scripts/import-audio.mjs then turns that .zip into the site's clips.

// ---- Microphone → WAV ----

// Starts recording. Returns stop(), which resolves with a WAV Blob: mono, silence trimmed, volume evened out.
export async function record() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false, channelCount: 1 } })
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  await ctx.resume()
  const src = ctx.createMediaStreamSource(stream)
  const proc = ctx.createScriptProcessor(4096, 1, 1)
  const chunks = []
  proc.onaudioprocess = (e) => chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)))
  src.connect(proc)
  proc.connect(ctx.destination)
  return {
    stop: async () => {
      // A short tail, so the last syllable is not cut.
      await new Promise((r) => setTimeout(r, 250))
      proc.disconnect(); src.disconnect()
      stream.getTracks().forEach((t) => t.stop())
      const rate = ctx.sampleRate
      await ctx.close()
      const all = new Float32Array(chunks.reduce((n, c) => n + c.length, 0))
      let o = 0
      for (const c of chunks) { all.set(c, o); o += c.length }
      return toWav(tidy(all, rate), rate)
    },
  }
}

// Cuts the silence before and after the word (keeping a little air), and brings the loudest point to about -1 dB.
function tidy(x, rate) {
  const win = Math.round(rate * 0.02)
  let peak = 0
  for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]))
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
    let f = 1
    if (i < fade) f = i / fade
    else if (i > out.length - fade) f = (out.length - i) / fade
    out[i] = Math.max(-1, Math.min(1, out[i] * g * f))
  }
  return out
}

function toWav(samples, rate) {
  const buf = new ArrayBuffer(44 + samples.length * 2)
  const v = new DataView(buf)
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE')
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true)
  str(36, 'data'); v.setUint32(40, samples.length * 2, true)
  for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, samples[i] < 0 ? samples[i] * 0x8000 : samples[i] * 0x7fff, true)
  return new Blob([buf], { type: 'audio/wav' })
}

// ---- Takes kept on this device ----

const DB = 'lingua-recordings'
function db() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore('takes')
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}
async function tx(mode, fn) {
  const d = await db()
  return new Promise((resolve, reject) => {
    const t = d.transaction('takes', mode)
    const out = fn(t.objectStore('takes'))
    t.oncomplete = () => resolve(out?.result)
    t.onerror = () => reject(t.error)
  })
}
// Takes are stored under "<language>/<item id>".
export const saveTake = (key, blob) => tx('readwrite', (s) => s.put(blob, key))
export const dropTake = (key) => tx('readwrite', (s) => s.delete(key))
export async function allTakes() {
  const d = await db()
  return new Promise((resolve, reject) => {
    const out = {}
    const req = d.transaction('takes').objectStore('takes').openCursor()
    req.onsuccess = () => { const c = req.result; if (c) { out[c.key] = c.value; c.continue() } else resolve(out) }
    req.onerror = () => reject(req.error)
  })
}

// ---- A .zip of the takes (stored, not compressed: WAV barely compresses) ----

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })()
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }

// files: [{ name, data: Uint8Array }]
export function zip(files) {
  const enc = new TextEncoder()
  const parts = []; const central = []
  let offset = 0
  for (const f of files) {
    const name = enc.encode(f.name); const crc = crc32(f.data); const size = f.data.length
    const h = new DataView(new ArrayBuffer(30))
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true)
    h.setUint32(14, crc, true); h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, name.length, true)
    parts.push(new Uint8Array(h.buffer), name, f.data)
    const c = new DataView(new ArrayBuffer(46))
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true)
    c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, name.length, true)
    c.setUint32(42, offset, true)
    central.push(new Uint8Array(c.buffer), name)
    offset += 30 + name.length + size
  }
  const cdSize = central.reduce((n, p) => n + p.length, 0)
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true)
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true)
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' })
}
