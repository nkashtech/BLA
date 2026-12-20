import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Circle, Compass, Flame, Hand, Hash, Languages, MapPin, Monitor, Moon, Puzzle, Repeat, Smartphone, Sun, Timer, TrendingUp,
  Users, UtensilsCrossed, Volume2, Waves,
} from 'lucide-react'
import { langByCode } from '../content/courses'
import { brand } from '../content/site'
import { useTheme } from './theme'
import { useLang } from '../learn/lang'

// Icons named in content/*.js. Listed one by one so the build only ships these, not the whole set.
const ICONS = { Compass, Flame, Hand, Hash, Languages, MapPin, Puzzle, Repeat, Smartphone, Sun, Timer, TrendingUp, Users, UtensilsCrossed, Volume2, Waves }

export function Icon({ name, ...props }) {
  const C = ICONS[name] || Circle
  return <C {...props} />
}

// The moving water behind every screen: soft blobs of sea, sand and shell drifting slowly under the glass.
export function Backdrop({ className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}>
      <div className="backdrop-blob -right-[10vw] -top-[12vh] h-[60vh] w-[60vh] animate-blob1" style={{ background: 'rgb(var(--sea-soft))' }} />
      <div className="backdrop-blob -left-[14vw] top-[18vh] h-[55vh] w-[55vh] animate-blob2" style={{ background: 'rgb(var(--sand-soft))' }} />
      <div className="backdrop-blob left-[30vw] top-[45vh] h-[42vh] w-[42vh] animate-blob1 [animation-delay:-9s]" style={{ background: 'rgb(248 212 194 / .7)' }} />
      <div className="backdrop-blob -bottom-[18vh] right-[8vw] h-[50vh] w-[50vh] animate-blob2 [animation-delay:-14s]" style={{ background: 'rgb(var(--sea) / .45)' }} />
    </div>
  )
}

// Our mascot: a drop of sea glass with sparkling eyes. mood: happy | sparkle | cheer | sad | wow
export function Mascot({ mood = 'sparkle', className = 'h-24 w-24', still = false }) {
  const id = useId().replace(/:/g, '')
  const eyes = {
    happy: (
      <g fill="none" stroke="#14283A" strokeWidth="4.5" strokeLinecap="round">
        <path d="M38 84q8-9 16 0" /><path d="M66 84q8-9 16 0" />
      </g>
    ),
    cheer: (
      <g fill="none" stroke="#14283A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M38 78l9 6-9 6" /><path d="M82 78l-9 6 9 6" />
      </g>
    ),
    sad: (
      <g>
        <ellipse cx="46" cy="86" rx="6" ry="7" fill="#14283A" /><ellipse cx="74" cy="86" rx="6" ry="7" fill="#14283A" />
        <path d="M37 74l14 4M83 74l-14 4" stroke="#14283A" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M80 92q3 8 0 10q-3-2 0-10z" fill="#9CC9EA" />
      </g>
    ),
  }[mood] || (
    <g className={still ? '' : 'animate-blink'} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <ellipse cx="46" cy="85" rx="7.5" ry="9.5" fill="#14283A" /><ellipse cx="74" cy="85" rx="7.5" ry="9.5" fill="#14283A" />
      <path d="M48 79l1.2 2.8 2.8 1.2-2.8 1.2L48 87l-1.2-2.8L44 83l2.8-1.2z" fill="#fff" />
      <path d="M76 79l1.2 2.8 2.8 1.2-2.8 1.2L76 87l-1.2-2.8L72 83l2.8-1.2z" fill="#fff" />
    </g>
  )
  const mouth = mood === 'sad'
    ? <path d="M53 106q7-5 14 0" fill="none" stroke="#14283A" strokeWidth="3.5" strokeLinecap="round" />
    : mood === 'wow' || mood === 'cheer'
      ? <ellipse cx="60" cy="104" rx="6" ry={mood === 'cheer' ? 7 : 5} fill="#14283A" />
      : <path d="M53 100q7 7 14 0" fill="none" stroke="#14283A" strokeWidth="3.5" strokeLinecap="round" />
  return (
    <svg viewBox="0 0 120 132" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: '#BFD8EC' }} />
          <stop offset=".55" style={{ stopColor: '#7FA9CC' }} />
          <stop offset="1" style={{ stopColor: '#3E6E96' }} />
        </linearGradient>
        <radialGradient id={`g${id}`} cx=".35" cy=".3" r=".7">
          <stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="126" rx="30" ry="5" fill="#14283A" opacity=".12" />
      <g className={still ? '' : 'animate-breathe'} style={{ transformOrigin: '60px 124px' }}>
        <path d="M60 6C54 16 16 50 16 82a44 44 0 0 0 88 0C104 50 66 16 60 6z" fill={`url(#b${id})`} />
        <path d="M60 6C54 16 16 50 16 82a44 44 0 0 0 88 0C104 50 66 16 60 6z" fill={`url(#g${id})`} />
        {/* A curl of sand-coloured foam at the tip */}
        <path d="M58 9c-6 2-8 8-4 11 3 2 7 0 6-4" fill="none" stroke="#E3CFAE" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="38" cy="58" rx="6" ry="12" fill="#fff" opacity=".55" transform="rotate(28 38 58)" />
        <ellipse cx="34" cy="98" rx="7" ry="4.5" fill="#F4B8A4" opacity=".75" />
        <ellipse cx="86" cy="98" rx="7" ry="4.5" fill="#F4B8A4" opacity=".75" />
        {eyes}
        {mouth}
        {mood === 'cheer' && <g fill="#E3CFAE"><circle cx="12" cy="40" r="3" /><circle cx="108" cy="34" r="3.5" /><path d="M100 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" /></g>}
      </g>
    </svg>
  )
}

// Six petals turning, in sea blue and sand: shown while something is being sent or checked.
export function Petals({ className = 'h-16 w-16' }) {
  const colors = ['rgb(var(--sea-deep))', 'rgb(var(--sea))', 'rgb(var(--sand-deep) / .8)', 'rgb(var(--sea-deep))', 'rgb(var(--sea))', 'rgb(var(--sand-deep) / .8)']
  return (
    <span role="status" aria-label="Loading" className={`petals inline-block ${className}`}>
      {colors.map((c, i) => <span key={i} style={{ '--r': `${i * 60}deg`, background: c, animationDelay: `${i * 0.1}s` }} />)}
    </span>
  )
}

// The mark: a speech bubble of glass with a wave inside it.
export function Mark({ className = 'h-9 w-9' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3D6E96" /><stop offset="1" stopColor="#1F405C" /></linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="64" height="64" rx="19" fill={`url(#m${id})`} />
      <rect x="2" y="2" width="60" height="30" rx="17" fill={`url(#h${id})`} />
      <path d="M16 22c0-4.4 3.6-8 8-8h16c4.4 0 8 3.6 8 8v12c0 4.4-3.6 8-8 8H30l-9 7v-7.3c-2.9-1.2-5-4.1-5-7.4z" fill="#F6F3ED" />
      <path d="M22 31c3-3 5-3 8 0s5 3 8 0 5-3 6-1" fill="none" stroke="#6E98BA" strokeWidth="3" strokeLinecap="round" />
      <circle cx="46" cy="18" r="4" fill="#E3CFAE" />
    </svg>
  )
}

export function Logo({ to = '/', compact = false }) {
  const { T } = useLang()
  return (
    <Link to={to} className="group flex min-w-0 items-center gap-2.5" aria-label={`${brand.name}, home`}>
      <Mark className="h-10 w-10 shrink-0 drop-shadow-[0_6px_10px_rgb(31_64_92_/_.25)] transition-transform duration-500 ease-spring group-hover:-rotate-6 group-hover:scale-105" />
      <span className="min-w-0 leading-none">
        <span className="block text-[19px] font-extrabold tracking-tight text-sea-ink">Bethel <span className="font-accent text-[23px] font-semibold italic text-sea-text">Lingua</span></span>
        {!compact && <span className="mt-1 block truncate text-[11.5px] font-medium text-ink-muted">{T(brand.motto)}</span>}
      </span>
    </Link>
  )
}

// A language's round badge: a glossy glass bead in its colour with its two letters. Flags are avoided on purpose:
// Swahili, French and Portuguese each belong to many countries, and emoji flags do not show on every computer.
export function LangBadge({ code, size = 40, className = '' }) {
  const l = langByCode[code]
  return (
    <span
      aria-hidden="true"
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-extrabold uppercase text-white ${className}`}
      style={{
        width: size, height: size, fontSize: size * 0.34, letterSpacing: '.02em',
        background: `radial-gradient(70% 55% at 30% 22%, rgb(255 255 255 / .6), transparent 60%), linear-gradient(150deg, ${l?.tint}cc, ${l?.tint})`,
        boxShadow: `inset 0 1px 1px rgb(255 255 255 / .6), inset 0 -3px 6px rgb(0 0 0 / .18), 0 6px 14px -6px ${l?.tint}`,
        textShadow: '0 1px 2px rgb(0 0 0 / .25)',
      }}
    >
      {code}
    </span>
  )
}

// A ring that fills to `value` (0 to 1).
export function Ring({ value, size = 64, stroke = 7, className = '', children, color = 'rgb(var(--sea))' }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className={`relative inline-grid place-items-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--ink) / .08)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

// A glossy progress bar, like water filling a glass tube.
export function Bar({ value, className = '', tone = 'sea' }) {
  const fill = tone === 'sun' ? 'from-sun/80 to-sun' : tone === 'ok' ? 'from-ok/80 to-ok-deep' : 'from-sea to-sea-deep'
  return (
    <div className={`relative h-3 overflow-hidden rounded-full bg-ink/[.07] shadow-[inset_0_1px_2px_rgb(var(--shadow)/.12)] ${className}`}>
      <div className={`relative h-full rounded-full bg-gradient-to-r ${fill} transition-[width] duration-700 ease-premium`} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}>
        <span className="absolute inset-x-1.5 top-[2px] h-[3px] rounded-full bg-white/50" />
      </div>
    </div>
  )
}

// True once the element has scrolled into view.
export function useInView() {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { setInView(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect() } }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView]
}

// Fades a block up once it scrolls into view.
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, shown] = useInView()
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ease-premium ${shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}

const THEMES = [
  { id: 'light', en: 'Light', fr: 'Clair', icon: Sun },
  { id: 'dark', en: 'Dark', fr: 'Sombre', icon: Moon },
  { id: 'system', en: 'System', fr: 'Système', icon: Monitor },
]

export function ThemeSwitch({ className = '' }) {
  const [theme, setTheme] = useTheme()
  const { L } = useLang()
  return (
    <div role="radiogroup" aria-label={L('Colour theme', 'Thème')} className={`liquid relative flex items-center rounded-full p-1 ${className}`}>
      <span
        aria-hidden="true"
        className="absolute top-1 h-8 w-8 rounded-full bg-primary shadow-soft transition-transform duration-500 ease-spring"
        style={{ transform: `translateX(${THEMES.findIndex((t) => t.id === theme) * 32}px)` }}
      />
      {THEMES.map((t) => (
        <button
          key={t.id} type="button" role="radio" aria-checked={theme === t.id} title={L(t.en, t.fr)} aria-label={L(t.en, t.fr)}
          onClick={() => setTheme(t.id)}
          className={`relative z-10 grid h-8 w-8 place-items-center rounded-full transition-colors ${theme === t.id ? 'text-primary-on' : 'text-ink-muted hover:text-sea-ink'}`}
        >
          <t.icon size={15} />
        </button>
      ))}
    </div>
  )
}
