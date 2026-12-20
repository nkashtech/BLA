import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BellRing, Brain, BookOpen, Check, Dumbbell, Flame, Headphones, Layers, Lock, Play, Puzzle, Star, Trophy, Zap } from 'lucide-react'
import { languageName, langByCode, lessonsOf, LESSONS_PER_UNIT, units } from '../../content/courses'
import { Bar, Icon, LangBadge, Mascot } from '../../components/ui'
import { useLang } from '../../learn/lang'
import { courseShare, dueIds, learnedIds, lessonStatus, nextLesson, unitDone, useProgress } from '../../learn/store'
import Avatar from '../../components/Avatar'
import { levelOf, titleOf } from '../../content/profile'
import { native as nativeApp, webPushOn, webPushSupport } from '../../learn/push'
import { meaningLang } from '../../learn/exercises'
import { useCanSpeak } from '../../learn/speech'
import { Quests, WordOfTheDay } from '../../learn/Daily'
import { GoalCard, LeagueCard } from '../../learn/AppLayout'
import { useAuth } from '../../learn/auth'

// How far each pearl sits from the centre line, so the path winds like a shoreline (mirrored on every other unit).
const OFFSETS = [0, 64, 84, 40]
const ROW = 118 // height of one pearl's row

const HELLO = { en: 'Hello', fr: 'Salut', ln: 'Mbote', es: 'Hola', sw: 'Jambo', pt: 'Olá' }

function greeting(L) {
  const h = new Date().getHours()
  if (h < 12) return L('Good morning', 'Bonjour')
  if (h < 18) return L('Good afternoon', 'Bon après-midi')
  return L('Good evening', 'Bonsoir')
}

// Gentle reminders above the greeting: keep the streak, verify the email.
function Nudges() {
  const { state } = useProgress()
  const { user } = useAuth()
  const { L } = useLang()
  const { setSetting } = useProgress()
  const atRisk = state.settings.nudge !== false && state.streak > 0 && state.lastDay !== state.today.day
  const due = dueIds(state).length
  const dismissed = state.settings.tips || {}
  const hide = (k) => setSetting('tips', { ...dismissed, [k]: true })
  const plainProfile = !dismissed.profile && state.lessons >= 1 && !state.profile.bio && !state.profile.photo && state.profile.avatar === 'parrot'
  const [pushOff, setPushOff] = useState(false)
  useEffect(() => {
    if (dismissed.push || nativeApp || !user || webPushSupport() !== 'ok') return
    webPushOn().then((on) => setPushOff(!on)).catch(() => {})
  }, [user, dismissed.push])
  const showDue = due >= 3 && state.lessons >= 2
  if (!atRisk && !(user && !user.emailVerified) && !plainProfile && !pushOff && !showDue) return null
  const Close = ({ k }) => <button type="button" onClick={(e) => { e.preventDefault(); hide(k) }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-white/50" aria-label={L('Dismiss', 'Masquer')}>×</button>
  return (
    <div className="mb-4 space-y-3">
      {showDue && (
        <Link to="/learn/practice/review" className="liquid flex animate-pop items-center gap-3 rounded-[24px] p-3 pr-4 ring-1 ring-[#b9a3ec]/50 transition hover:-translate-y-0.5" style={{ background: 'linear-gradient(150deg, rgb(233 224 251 / .9), rgb(233 224 251 / .45))' }}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#8b6fd6] text-white"><Brain size={21} /></span>
          <p className="min-w-0 flex-1 text-[14px] font-semibold text-ink">{L(`${due} words are ready for a quick refresh. Review them before they fade!`, `${due} mots sont prêts pour une petite révision, avant qu’ils ne s’effacent !`)}</p>
          <ArrowRight size={18} className="text-[#6b4fb5]" />
        </Link>
      )}
      {plainProfile && (
        <Link to="/learn/profile" className="liquid liquid-sand flex animate-pop items-center gap-3 rounded-[24px] p-3 pr-2 transition hover:-translate-y-0.5">
          <Avatar look={state.profile} size={44} />
          <p className="min-w-0 flex-1 text-[14px] font-semibold text-ink">{L('Make your profile yours: pick an animal friend, a photo and a bio ✨', 'Personnalisez votre profil : un animal, une photo, une bio ✨')}</p>
          <Close k="profile" />
        </Link>
      )}
      {pushOff && (
        <Link to="/learn/settings" className="liquid liquid-sea flex animate-pop items-center gap-3 rounded-[24px] p-3 pr-2 transition hover:-translate-y-0.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-on"><BellRing size={20} /></span>
          <p className="min-w-0 flex-1 text-[14px] font-semibold text-ink">{L('Turn on notifications and we’ll nudge you before your streak slips.', 'Activez les notifications : nous vous préviendrons avant que votre série ne s’arrête.')}</p>
          <Close k="push" />
        </Link>
      )}
      {atRisk && (
        <div className="liquid flex animate-pop items-center gap-3 rounded-[24px] p-3 pr-4 ring-1 ring-sun/40" style={{ background: 'linear-gradient(150deg, rgb(var(--sun-soft) / .9), rgb(var(--sun-soft) / .5))' }}>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-sun/80 to-sun text-[22px]">🔥</span>
          <p className="min-w-0 flex-1 text-[14px] font-semibold text-ink">{L(`Practise today to keep your ${state.streak}-day streak!`, `Pratiquez aujourd’hui pour garder votre série de ${state.streak} jour${state.streak > 1 ? 's' : ''} !`)}</p>
        </div>
      )}
      {user && !user.emailVerified && (
        <Link to="/verify-email" className="liquid liquid-sea flex items-center gap-3 rounded-[24px] p-3 pr-4 transition hover:-translate-y-0.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-[20px] text-primary-on">✉️</span>
          <p className="min-w-0 flex-1 text-[14px] font-semibold text-ink">{L('Verify your email to turn on reminders and two-step sign-in.', 'Vérifiez votre e-mail pour activer les rappels et la connexion en deux étapes.')}</p>
          <ArrowRight size={18} className="text-sea-text" />
        </Link>
      )}
    </div>
  )
}

// The learner's level, with a thin bar to the next one; opens the profile.
function LevelChip() {
  const { state } = useProgress()
  const { L, lang } = useLang()
  const lv = levelOf(state.xp)
  return (
    <Link to="/learn/profile" className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/60 py-1 pl-1 pr-3 shadow-soft transition hover:-translate-y-0.5 dark:bg-white/10">
      <Avatar look={state.profile} photo={state.profile.photo} name={state.name} size={26} ring={false} />
      <span className="text-[12px] font-extrabold text-ink">{L('Lv', 'Niv.')} {lv.level}</span>
      <span className="relative h-1.5 w-14 overflow-hidden rounded-full bg-ink/10"><span className="absolute inset-y-0 left-0 rounded-full bg-sun" style={{ width: `${lv.share * 100}%` }} /></span>
      <span className="hidden text-[11.5px] font-semibold text-ink-muted sm:inline">{titleOf(lv.level, lang)}</span>
    </Link>
  )
}

function Hero() {
  const { state } = useProgress()
  const { L, T, lang } = useLang()
  const next = nextLesson(state)
  const share = courseShare(state)
  const date = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  const unit = units[next ? next[0] : units.length - 1]
  return (
    <section className="liquid liquid-strong relative overflow-hidden rounded-[36px] p-6 sm:p-8">
      <div aria-hidden="true" className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-sea-soft/80 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-[rgb(248_212_194/.55)] blur-3xl dark:opacity-30" />
      <div className="relative flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold capitalize text-ink-muted">{date}</p>
          <LevelChip />
          <h1 className="mt-2 text-[32px] font-extrabold leading-[1.05] text-sea-ink sm:text-[44px]">
            {greeting(L)},<br />
            <span className="font-accent text-[40px] font-semibold italic text-sea-text sm:text-[54px]">{state.name || L('friend', 'l’ami')}</span>
          </h1>
          <p className="mt-2 max-w-sm text-[15px] text-ink-soft">
            {next ? L('One lesson closer to your next conversation.', 'Une leçon de plus vers votre prochaine conversation.') : L('You have finished the whole course. Wonderful!', 'Vous avez terminé tout le cours. Magnifique !')}
          </p>
        </div>
        <div className="relative -mr-1 shrink-0 pt-6">
          <span className="liquid absolute -left-8 top-0 z-10 rounded-2xl rounded-br-md px-3 py-1 font-accent text-[19px] font-semibold italic text-sea-ink">{HELLO[state.course]}!</span>
          <Mascot mood="sparkle" className="h-24 w-24 sm:h-32 sm:w-32" />
        </div>
      </div>

      {/* Continue */}
      <Link
        to={next ? `/learn/lesson/${next[0]}/${next[1]}` : '/learn/practice/mix'}
        className="liquid relative mt-6 flex items-center gap-4 rounded-[26px] p-3 pr-3 transition duration-300 ease-premium hover:-translate-y-0.5 sm:pr-4"
      >
        <span className="liquid liquid-navy grid h-14 w-14 shrink-0 place-items-center rounded-[20px] sm:h-16 sm:w-16"><Icon name={unit.icon} size={26} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-sand-deep">
            {next ? `${L('Unit', 'Unité')} ${next[0] + 1} · ${next[1] === 3 ? L('Review', 'Révision') : `${L('Lesson', 'Leçon')} ${next[1] + 1}`}` : L('Course complete', 'Cours terminé')}
          </span>
          <span className="mt-0.5 block text-[16px] font-extrabold leading-tight text-ink sm:text-[17px]">{next ? T(unit.title) : L('Keep practising', 'Continuez à réviser')}</span>
          <span className="mt-2 flex items-center gap-3"><Bar value={share} className="flex-1" /><span className="text-[12.5px] font-extrabold text-ink-soft">{Math.round(share * 100)}%</span></span>
        </span>
        <span className="btn-primary h-12 w-12 shrink-0 !p-0 sm:w-auto sm:!px-5">
          <Play size={17} className="fill-current" /><span className="hidden sm:inline">{next ? L('Continue', 'Continuer') : L('Practise', 'Réviser')}</span>
        </span>
      </Link>
    </section>
  )
}

// Three small glass tiles: streak, today's XP and words learned.
function Glance() {
  const { state } = useProgress()
  const { L } = useLang()
  const items = [
    { icon: Flame, tone: 'fill-sun text-sun', bg: 'from-sun/25', value: state.streak, label: L('day streak', 'jours de série') },
    { icon: Zap, tone: 'fill-sand text-sand-deep', bg: 'from-sand/50', value: state.today.xp, label: L('XP today', 'XP du jour') },
    { icon: BookOpen, tone: 'text-sea-deep', bg: 'from-sea/25', value: learnedIds(state).length, label: L('words', 'mots') },
  ]
  return (
    <section className="mt-4 grid grid-cols-3 gap-3">
      {items.map((it) => (
        <div key={it.label} className="card relative overflow-hidden !p-4">
          <div aria-hidden="true" className={`absolute inset-0 bg-gradient-to-br ${it.bg} to-transparent`} />
          <it.icon size={20} className={`relative ${it.tone}`} />
          <p className="relative mt-2 text-[26px] font-extrabold leading-none text-ink">{it.value}</p>
          <p className="relative mt-1 truncate text-[12px] font-semibold text-ink-muted">{it.label}</p>
        </div>
      ))}
    </section>
  )
}

// One glass card per course, tinted in the language's colour, with how much of it is done.
function Courses() {
  const { state, chooseCourse } = useProgress()
  const { L, lang } = useLang()
  return (
    <section className="mt-8">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[22px] font-extrabold text-sea-ink">{L('My languages', 'Mes langues')}</h2>
        <Link to="/learn/start" className="text-[13px] font-bold text-sea-text hover:underline">{L('Add one', 'Ajouter')} +</Link>
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:mx-0 sm:px-0">
        {Object.keys(state.courses).map((code) => {
          const pct = Math.round(courseShare(state, code) * 100)
          const on = code === state.course
          const tint = langByCode[code].tint
          return (
            <button
              key={code} type="button" onClick={() => chooseCourse(code)}
              className={`liquid w-[150px] shrink-0 snap-start overflow-hidden rounded-[26px] p-4 text-left transition duration-300 ease-premium hover:-translate-y-0.5 ${on ? 'ring-2 ring-sea' : ''}`}
            >
              <span aria-hidden="true" className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(160deg, ${tint}, transparent 70%)` }} />
              <LangBadge code={code} size={36} className="relative" />
              <p className="relative mt-4 text-[15px] font-extrabold text-sea-ink">{languageName(code, lang)}</p>
              <p className="relative text-[30px] font-extrabold leading-none text-ink">{pct}<span className="text-[16px]">%</span></p>
              <Bar value={pct / 100} className="relative mt-2 !h-1.5" />
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Skills() {
  const { state } = useProgress()
  const { L } = useLang()
  const canSpeak = useCanSpeak(state.course)
  const misses = Object.keys(state.mistakes[state.course] || {}).length
  const learned = learnedIds(state).length
  const skills = [
    { to: '/learn/practice/mix', icon: Dumbbell, en: ['Practice', 'Mixed review'], fr: ['Révision', 'Mélange'], glow: 'from-sea/40', ink: 'text-sea-deep', bar: 'sea', value: Math.min(1, learned / 20) },
    { to: '/learn/practice/mistakes', icon: Puzzle, en: ['Mistakes', `${misses} to review`], fr: ['Erreurs', `${misses} à revoir`], glow: 'from-bad/35', ink: 'text-bad-deep', bar: 'sun', value: misses ? 0.3 : 1 },
    ...(canSpeak ? [{ to: '/learn/practice/listen', icon: Headphones, en: ['Listening', 'Train your ear'], fr: ['Écoute', 'L’oreille'], glow: 'from-ok/40', ink: 'text-ok-deep', bar: 'ok', value: Math.min(1, learned / 30) }] : []),
    { to: '/learn/cards', icon: Layers, en: ['Flashcards', 'Flip & swipe'], fr: ['Cartes', 'Retourner, glisser'], glow: 'from-sand/70', ink: 'text-sand-deep', bar: 'sun', value: Math.min(1, learned / 62) },
  ]
  return (
    <section className="mt-6">
      <h2 className="text-[22px] font-extrabold text-sea-ink">{L('Build your skills', 'Vos compétences')}</h2>
      <div className={`mt-3 grid grid-cols-2 gap-3 ${skills.length === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
        {skills.map((s) => {
          const [a, b] = L(s.en, s.fr)
          return (
            <Link key={s.to} to={s.to} className="card overflow-hidden !p-4 transition duration-300 ease-premium hover:-translate-y-1">
              <span aria-hidden="true" className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${s.glow} to-transparent blur-md`} />
              <span className={`liquid grid h-11 w-11 place-items-center rounded-2xl ${s.ink}`}><s.icon size={20} /></span>
              <span className="relative mt-3 block text-[15px] font-extrabold text-ink">{a}</span>
              <span className="relative block truncate text-[12.5px] font-medium text-ink-muted">{b}</span>
              <Bar value={s.value} className="mt-3 !h-1.5" tone={s.bar} />
            </Link>
          )
        })}
      </div>
    </section>
  )
}

const PEARL = {
  done: { '--pearl': 'var(--sea)', '--pearl-shade': 'var(--sea-deep)' },
  current: { '--pearl': '92 140 180', '--pearl-shade': '31 64 92' },
  review: { '--pearl': '233 196 140', '--pearl-shade': '176 126 62' },
  locked: { '--pearl': '226 220 208', '--pearl-shade': '170 160 142' },
}

function Pearl({ u, l, status, open, onToggle, offset = 0 }) {
  const { L, lang } = useLang()
  const { state } = useProgress()
  const navigate = useNavigate()
  const review = l === LESSONS_PER_UNIT - 1
  const items = l < 3 ? lessonsOf(units[u])[l] : units[u].items
  const ml = meaningLang(state.course, lang)
  const noHearts = state.settings.hearts && state.hearts === 0
  const look = status === 'locked' ? PEARL.locked : review ? PEARL.review : status === 'current' ? PEARL.current : PEARL.done
  const Ico = status === 'locked' ? Lock : review ? Trophy : status === 'done' ? Check : Star
  return (
    <div className="relative">
      {status === 'current' && <span aria-hidden="true" className="absolute inset-0 animate-halo rounded-full bg-sea/40" />}
      {status === 'current' && !open && (
        <span className="pointer-events-none absolute -top-12 left-1/2 z-10 -translate-x-1/2">
          <span className="liquid liquid-strong block animate-bob whitespace-nowrap rounded-2xl px-3.5 py-1.5 text-[12.5px] font-extrabold uppercase tracking-wider text-sea-text">{L('Start', 'Go')}</span>
        </span>
      )}
      <button
        type="button" onClick={onToggle} aria-expanded={open}
        aria-label={`${L('Unit', 'Unité')} ${u + 1}, ${review ? L('review', 'révision') : `${L('lesson', 'leçon')} ${l + 1}`}: ${status === 'done' ? L('done', 'terminée') : status === 'locked' ? L('locked', 'verrouillée') : L('next', 'suivante')}`}
        className={`pearl grid h-[78px] w-[78px] place-items-center transition duration-300 ease-spring hover:scale-105 active:scale-95 ${status === 'locked' ? 'text-[#8A7E68]' : 'text-white'}`}
        style={look}
      >
        <Ico size={30} strokeWidth={2.6} className={`drop-shadow-[0_2px_2px_rgb(0_0_0/.25)] ${status !== 'locked' && Ico !== Check ? 'fill-current' : ''}`} />
      </button>
      {open && (
        <div className="liquid liquid-strong absolute left-1/2 top-full z-30 mt-4 w-[270px] animate-pop rounded-[26px] p-5" style={{ marginLeft: -135 - offset * 0.9 }}>
          <p className="text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-sand-deep">
            {review ? L('Unit review', 'Révision de l’unité') : `${L('Lesson', 'Leçon')} ${l + 1} / 3`}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {items.slice(0, 4).map((it) => <span key={it.id} className="chip !px-2.5 !py-1 !text-[12.5px]">{it.emoji} {it[ml]}</span>)}
            {items.length > 4 && <span className="chip !px-2.5 !py-1 !text-[12.5px]">+{items.length - 4}</span>}
          </div>
          {status === 'locked' ? (
            <p className="mt-3 rounded-2xl bg-sand-soft/80 px-3 py-2.5 text-[13px] text-ink-soft">{L('Finish the lessons before this one to unlock it.', 'Terminez les leçons précédentes pour la débloquer.')}</p>
          ) : noHearts ? (
            <>
              <p className="mt-3 rounded-2xl bg-bad-soft px-3 py-2.5 text-[13px] text-bad-deep">{L('You are out of hearts. Practise to earn one back, or wait a little.', 'Plus de cœurs. Révisez pour en regagner un, ou patientez un peu.')}</p>
              <Link to="/learn/practice/mix" className="btn-primary mt-3 w-full">{L('Practise', 'Réviser')}</Link>
            </>
          ) : (
            <button type="button" onClick={() => navigate(`/learn/lesson/${u}/${l}`)} className="btn-primary mt-4 w-full">
              {status === 'done' ? L('Practise again · +5 XP', 'Refaire · +5 XP') : `${L('Start', 'Commencer')} · +${review ? 15 : 10} XP`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// The dashed line through a unit's pearls, drawn as one smooth curve. The finished part turns sea blue.
function Trail({ points, done }) {
  const d = points.reduce((acc, [x, y], i) => {
    if (!i) return `M${x} ${y}`
    const [px, py] = points[i - 1]
    const my = (py + y) / 2
    return `${acc} C${px} ${my} ${x} ${my} ${x} ${y}`
  }, '')
  const h = points.length * ROW
  const doneTo = done ? Math.min(h, points[Math.min(done, points.length - 1)][1]) : 0
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 overflow-visible" width="400" height={h}>
      <path d={d} fill="none" stroke="rgb(var(--sand))" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 16" />
      {done > 0 && <path d={d} fill="none" stroke="rgb(var(--sea))" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 16" style={{ clipPath: `inset(0 0 ${h - doneTo}px 0)` }} />}
    </svg>
  )
}

export default function Path() {
  const { state } = useProgress()
  const { L, T } = useLang()
  const [open, setOpen] = useState(null)

  useEffect(() => {
    if (!open) return
    const off = (e) => { if (!e.target.closest('[data-node]')) setOpen(null) }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [open])

  const next = nextLesson(state)

  return (
    <div className="mx-auto max-w-2xl">
      <Nudges />
      <Hero />
      <Glance />
      {/* The right-hand column of wide screens, here on phones and tablets */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:hidden">
        <GoalCard />
        <LeagueCard />
        <Quests compact />
        <WordOfTheDay />
      </div>
      <Courses />
      <Skills />

      <div className="mt-12 space-y-12">
        {units.map((unit, u) => {
          const locked = lessonStatus(state, u, 0) === 'locked'
          const done = unitDone(state, u)
          const isCurrent = next && next[0] === u
          const side = u % 2 ? -1 : 1
          const points = Array.from({ length: LESSONS_PER_UNIT }, (_, l) => [200 + OFFSETS[l] * side, ROW * l + ROW / 2])
          const statuses = points.map((_, l) => lessonStatus(state, u, l))
          return (
            <section key={unit.id} aria-labelledby={`unit-${u}`}>
              {/* Unit banner */}
              <div className={`liquid flex items-center gap-4 overflow-hidden rounded-[28px] p-4 sm:p-5 ${isCurrent ? 'liquid-navy' : done ? 'liquid-sea' : 'liquid-sand'} ${locked ? 'opacity-80' : ''}`}>
                <span className={`liquid grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${isCurrent ? 'text-white dark:text-[#0A141E]' : 'text-sea-text'}`}><Icon name={unit.icon} size={26} /></span>
                <div className="min-w-0 flex-1">
                  <p className={`text-[11px] font-extrabold uppercase tracking-[0.18em] ${isCurrent ? 'opacity-75' : 'text-sand-deep'}`}>
                    {L('Unit', 'Unité')} {u + 1}{done ? ` · ${L('complete', 'terminée')}` : isCurrent ? ` · ${L('in progress', 'en cours')}` : ''}
                  </p>
                  <h2 id={`unit-${u}`} className="mt-0.5 text-[20px] font-extrabold leading-tight">{T(unit.title)}</h2>
                  <p className={`mt-0.5 text-[13px] ${isCurrent ? 'opacity-80' : 'text-ink-soft'}`}>{T(unit.goal)}</p>
                </div>
                <Link
                  to={`/learn/words#unit-${u}`} aria-label={L('Words in this unit', 'Mots de cette unité')}
                  className={`liquid grid h-11 w-11 shrink-0 place-items-center rounded-full transition hover:scale-105 ${isCurrent ? 'text-white dark:text-[#0A141E]' : 'text-sea-text'}`}
                >
                  <BookOpen size={18} />
                </Link>
              </div>

              {/* Pearls on a dashed trail */}
              <div className="relative mt-8" style={{ height: points.length * ROW }}>
                <Trail points={points} done={statuses.filter((s) => s === 'done').length} />
                {points.map(([x, y], l) => {
                  const key = `${u}-${l}`
                  return (
                    <div key={key} data-node className={`absolute ${open === key ? 'z-30' : 'z-10'}`} style={{ left: `calc(50% + ${x - 200}px)`, top: y, transform: 'translate(-50%, -50%)' }}>
                      <Pearl u={u} l={l} status={statuses[l]} offset={x - 200} open={open === key} onToggle={() => setOpen(open === key ? null : key)} />
                    </div>
                  )
                })}
                {/* The mascot waits beside the next lesson */}
                {points.map(([x, y], l) => statuses[l] === 'current' && (
                  <div key={`m${l}`} aria-hidden="true" className="pointer-events-none absolute" style={{ left: `calc(50% + ${x - 200 + (x >= 200 ? -118 : 118)}px)`, top: y, transform: 'translate(-50%, -50%)' }}>
                    <Mascot mood="happy" className="h-[86px] w-[86px] drop-shadow-[0_10px_14px_rgb(31_64_92/.18)]" />
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>
      <div className="card mt-14 flex items-center gap-4 !p-6">
        <Mascot mood="cheer" className="h-20 w-20 shrink-0" />
        <div>
          <p className="text-[19px] font-extrabold text-sea-ink">{L('More units are on the way', 'D’autres unités arrivent')}</p>
          <p className="mt-1 text-[14px] text-ink-soft">{L('Keep your streak going with practice in the meantime.', 'En attendant, gardez votre série avec les révisions.')}</p>
          <Link to="/learn/practice" className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-bold text-sea-text">{L('Go to practice', 'Aller aux révisions')}<ArrowRight size={15} /></Link>
        </div>
      </div>
    </div>
  )
}
