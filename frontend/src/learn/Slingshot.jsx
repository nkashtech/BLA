import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { useLang } from './lang'

// The slingshot password: each character is a bead on a string under the field. Typing pulls the string back.
// A weak password gets flung off the screen; a strong one makes the string curl into a ring.
// Parent calls ref.current.fling() or ref.current.ring(); both return a promise that resolves when the animation ends.

export function strength(pw) {
  let s = 0
  if (pw.length >= 8) s++
  if (pw.length >= 12) s++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return pw.length < 8 ? Math.min(s, 1) : s // 0–5
}
export const isStrong = (pw) => pw.length >= 8 && strength(pw) >= 3

const TONES = ['rgb(var(--bad))', 'rgb(var(--bad))', 'rgb(var(--sun))', 'rgb(var(--sea))', 'rgb(var(--ok))', 'rgb(var(--ok))']

const Slingshot = forwardRef(function Slingshot({ value }, ref) {
  const { L } = useLang()
  const box = useRef(null)
  const [w, setW] = useState(320)
  const [depth, setDepth] = useState(6)
  const [mode, setMode] = useState('idle') // idle | fling | ring
  const anim = useRef(0)
  const n = Math.min(value.length, 18)
  const target = 6 + Math.min(40, n * 2.6)
  const score = strength(value)

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  // A damped spring from the current depth to `to`.
  const spring = (to, ms = 900) => new Promise((resolve) => {
    cancelAnimationFrame(anim.current)
    const from = depthRef.current
    const t0 = performance.now()
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms)
      const e = 1 - Math.exp(-6 * k) * Math.cos(14 * k)
      setDepth(from + (to - from) * e)
      if (k < 1) anim.current = requestAnimationFrame(step); else resolve()
    }
    anim.current = requestAnimationFrame(step)
  })
  const depthRef = useRef(depth)
  depthRef.current = depth

  useEffect(() => { if (mode === 'idle') spring(target, 500) }, [target, mode]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => cancelAnimationFrame(anim.current), [])

  useImperativeHandle(ref, () => ({
    fling: async () => {
      setMode('fling')
      await spring(-target * 0.9, 260) // the string snaps forward…
      await new Promise((r) => setTimeout(r, 650)) // …and the beads fly off
      setMode('idle')
    },
    ring: async () => {
      setMode('ring')
      await spring(0, 400)
      await new Promise((r) => setTimeout(r, 900))
    },
  }))

  const H = 64
  const top = 6
  const a = [8, top]; const b = [w - 8, top]; const dip = [w / 2, top + Math.max(-30, depth)]
  // Beads along the two arms of the string, closest to the dip first.
  const beads = Array.from({ length: n }, (_, i) => {
    const side = i % 2 ? b : a
    const k = Math.floor(i / 2)
    const dx = side[0] - dip[0]; const dy = side[1] - dip[1]
    const len = Math.hypot(dx, dy) || 1
    const d = 6 + k * 10
    return [dip[0] + (dx / len) * d, dip[1] + (dy / len) * d]
  })
  const tone = TONES[score]

  return (
    <div ref={box} className="relative" aria-hidden="true">
      <svg width="100%" height={H} className="block overflow-visible">
        {mode === 'ring' ? (
          <g style={{ transformOrigin: `${w / 2}px ${H / 2}px` }} className="animate-pop">
            <circle cx={w / 2} cy={H / 2} r="24" fill="none" stroke="rgb(var(--ok))" strokeWidth="4" strokeLinecap="round" strokeDasharray="151" strokeDashoffset="151" style={{ animation: 'ring-draw .7s cubic-bezier(0.65,0,0.35,1) forwards' }} />
          </g>
        ) : (
          <polyline points={`${a.join(',')} ${dip.join(',')} ${b.join(',')}`} fill="none" stroke={tone} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'stroke .3s' }} />
        )}
        {mode !== 'ring' && beads.map(([x, y], i) => (
          <circle
            key={i} cx={x} cy={y} r="4" fill="rgb(var(--ink))"
            style={mode === 'fling' ? { '--fx': `${(i % 2 ? 1 : -1) * (40 + (i * 37) % 120)}px`, animation: `bead-fling .8s cubic-bezier(0.2,0.7,0.3,1) ${i * 18}ms forwards`, transformBox: 'fill-box', transformOrigin: 'center' } : undefined}
          />
        ))}
      </svg>
      {mode === 'ring' && (
        <span className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 animate-pop place-items-center rounded-full bg-ok text-white" style={{ animationDelay: '.45s' }}><Check size={20} strokeWidth={3} /></span>
      )}
      {value.length > 0 && mode === 'idle' && (
        <div className="mt-1 flex items-center gap-2">
          <div className="flex flex-1 gap-1">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-1.5 flex-1 rounded-full transition-colors duration-300" style={{ background: i < score ? tone : 'rgb(var(--ink) / .1)' }} />)}</div>
          <span className="text-[12px] font-extrabold" style={{ color: tone }}>
            {score <= 2 ? L('Weak', 'Faible') : score === 3 ? L('Good', 'Correct') : L('Strong', 'Solide')}
          </span>
        </div>
      )}
    </div>
  )
})

export default Slingshot
