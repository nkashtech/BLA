import { useEffect, useState } from 'react'
import { avatarEmoji, bgById, frameById } from '../content/profile'
import { getToken } from '../learn/api'

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const photos = new Map() // `${id}:${photoAt}` → Promise<object URL | null>

// Another learner's photo needs the sign-in token, so it is fetched, not linked.
function usePhoto(id, photoAt) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    if (!id || !photoAt) { setUrl(null); return }
    const key = `${id}:${photoAt}`
    if (!photos.has(key)) {
      photos.set(key, fetch(`${BASE}/api/users/${id}/photo`, { headers: { Authorization: `Bearer ${getToken()}` } })
        .then((r) => (r.ok ? r.blob() : null)).then((b) => (b ? URL.createObjectURL(b) : null)).catch(() => null))
    }
    let live = true
    photos.get(key).then((u) => { if (live) setUrl(u) })
    return () => { live = false }
  }, [id, photoAt])
  return url
}

// A learner's face: their photo, or a cute animal on a soft gradient, inside the frame they chose.
// look: { avatar, bg, frame }. photo: a data URL (the learner's own). userId + photoAt: someone else's photo.
// name: used for initials when there is nothing else.
export default function Avatar({ look, photo, userId, photoAt, name = '', size = 44, ring = true, className = '' }) {
  const remote = usePhoto(photo ? null : userId, photoAt)
  const src = photo || remote
  const emoji = avatarEmoji(look?.avatar)
  const bg = bgById(look?.bg)
  const frame = ring ? frameById(look?.frame) : null
  const pad = frame?.ring ? Math.max(2, Math.round(size * 0.06)) : 0
  const inner = size - pad * 2
  return (
    <span className={`relative inline-grid shrink-0 place-items-center rounded-full ${className}`} style={{ width: size, height: size }}>
      {frame?.ring && <span aria-hidden="true" className="absolute inset-0 animate-ring rounded-full" style={{ background: frame.ring }} />}
      <span
        className="relative grid place-items-center overflow-hidden rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/.55),inset_0_-6px_12px_rgb(0_0_0/.08)]"
        style={{ background: `linear-gradient(145deg, rgb(${bg.from}), rgb(${bg.to}))`, width: inner, height: inner }}
      >
        {src ? (
          <img src={src} alt="" className="h-full w-full object-cover" draggable="false" />
        ) : emoji ? (
          <span className="select-none leading-none drop-shadow-[0_3px_4px_rgb(0_0_0/.18)]" style={{ fontSize: inner * 0.56 }} aria-hidden="true">{emoji}</span>
        ) : (
          <span className="font-extrabold text-white" style={{ fontSize: inner * 0.38 }}>{(name || '?').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase()}</span>
        )}
      </span>
    </span>
  )
}

// Shrinks a picture the learner chose to a small square WebP (or JPEG) data URL, centred and cropped.
export function shrinkPhoto(file, px = 192) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = c.height = px
      const side = Math.min(img.width, img.height)
      c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, px, px)
      URL.revokeObjectURL(url)
      let out = c.toDataURL('image/webp', 0.82)
      if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', 0.85)
      resolve(out)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')) }
    img.src = url
  })
}
