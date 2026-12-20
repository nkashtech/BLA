import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { BookOpen, ChevronDown, Dumbbell, Flame, Gem, Heart, Home, Plus, Trophy, User } from 'lucide-react'
import { languageName } from '../content/courses'
import { Backdrop, LangBadge, Logo, Mascot, Ring } from '../components/ui'
import { useLang } from './lang'
import { FREEZE_COST, MAX_FREEZES, MAX_HEARTS, nextHeartIn, REFILL_COST, useProgress } from './store'
import { daysLeft, leagueOf, useLeague } from './league'
import { useAuth } from './auth'
import { Quests, WordOfTheDay } from './Daily'
import { Cloud, CloudOff, Snowflake } from 'lucide-react'
import Avatar from '../components/Avatar'
import { levelOf } from '../content/profile'
import { native as nativeApp, scheduleLocal } from './push'
import { AppBanner } from './GetApp'

export const TABS = [
  { to: '/learn', end: true, icon: Home, en: 'Learn', fr: 'Apprendre' },
  { to: '/learn/practice', icon: Dumbbell, en: 'Practice', fr: 'Révisions' },
  { to: '/learn/words', icon: BookOpen, en: 'Words', fr: 'Mots' },
  { to: '/learn/league', icon: Trophy, en: 'League', fr: 'Ligue' },
  { to: '/learn/profile', icon: User, en: 'Profile', fr: 'Profil' },
]
const tabIndex = (path) => Math.max(0, TABS.findIndex((t) => (t.end ? path === t.to : path.startsWith(t.to))))

// A small glass panel that opens under a button and closes on outside click or Escape.
// On phones it spans the whole top bar, like a sheet (the wrapper is not positioned there, so the panel sizes to the
// bar). On larger screens it hangs under its button and is nudged sideways so it always stays on screen.
function Pop({ button, children, align = 'left', label, className = '' }) {
  const [open, setOpen] = useState(false)
  const [shift, setShift] = useState(0)
  const ref = useRef(null)
  const panel = useRef(null)
  useEffect(() => {
    if (!open) return
    const off = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', off)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc) }
  }, [open])
  useLayoutEffect(() => {
    if (!open || !panel.current) { setShift(0); return }
    const place = () => {
      const r = panel.current.getBoundingClientRect()
      const left = r.left - shift
      const right = left + r.width
      const gap = 12
      const vw = document.documentElement.clientWidth
      setShift(right > vw - gap ? vw - gap - right : left < gap ? gap - left : 0)
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} className="sm:relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={label} className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 transition hover:bg-white/40 dark:hover:bg-white/10 ${className}`}>
        {button}
      </button>
      {open && (
        <div
          ref={panel} style={{ transform: shift ? `translateX(${shift}px)` : undefined }}
          className={`liquid liquid-strong liquid-pop absolute inset-x-0 top-full z-50 mt-2.5 rounded-[28px] p-5 sm:inset-x-auto sm:mt-3 sm:w-[290px] sm:max-w-[calc(100vw-24px)] ${align === 'right' ? 'sm:right-0' : 'sm:left-0'}`}
        >
          <div className={`animate-pop ${align === 'right' ? 'origin-top-right' : 'origin-top-left'}`}>{children(() => setOpen(false))}</div>
        </div>
      )}
    </div>
  )
}

export function WeekDots({ days, frozen = [] }) {
  const { lang } = useLang()
  const today = new Date()
  const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const labels = lang === 'fr' ? ['L', 'M', 'M', 'J', 'V', 'S', 'D'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <div className="mt-4 grid grid-cols-7 gap-1 text-center">
      {labels.map((d, i) => {
        const day = new Date(monday); day.setDate(monday.getDate() + i)
        const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
        const ice = frozen.includes(key)
        const on = days.includes(key) && !ice
        const isToday = day.toDateString() === today.toDateString()
        return (
          <div key={i} className="grid justify-items-center gap-1.5">
            <span className={`text-[11px] font-extrabold ${isToday ? 'text-sun' : 'text-ink-muted'}`}>{d}</span>
            <span className={`grid h-8 w-8 place-items-center rounded-full ${ice ? 'bg-[#bfe3f7] text-sea-deep' : on ? 'bg-gradient-to-b from-sun/80 to-sun text-white shadow-[inset_0_1px_0_rgb(255_255_255/.5),0_6px_12px_-6px_rgb(var(--sun))]' : isToday ? 'ring-2 ring-sun/60' : 'bg-ink/[.06]'}`}>
              {on && <Flame size={15} className="fill-white" />}
              {ice && <Snowflake size={15} />}
            </span>
          </div>
        )
      })}
    </div>
  )
}

// Streak, gems and hearts, each with a glass panel behind it.
export function Stats() {
  const { state, refillHearts, buyFreeze } = useProgress()
  const { L } = useLang()
  const studiedToday = state.lastDay === state.today.day
  return (
    <div className="flex items-center">
      <Pop label={L('Streak', 'Série')} button={<><Flame size={20} className={studiedToday ? 'fill-sun text-sun' : 'text-ink-muted'} /><span className={`text-[15px] font-extrabold ${studiedToday ? 'text-sun' : 'text-ink-muted'}`}>{state.streak}</span></>}>
        {() => (
          <>
            <div className="flex items-center gap-3">
              <Mascot mood={studiedToday ? 'happy' : 'sparkle'} className="h-14 w-14 shrink-0" />
              <div>
                <p className="text-xl font-extrabold text-sea-ink">{L(`${state.streak}-day streak`, `Série de ${state.streak} jour${state.streak > 1 ? 's' : ''}`)}</p>
                <p className="text-[13px] text-ink-soft">{studiedToday ? L('Done for today. See you tomorrow!', 'Fait pour aujourd’hui. À demain !') : L('A lesson today keeps it going.', 'Une leçon aujourd’hui pour continuer.')}</p>
              </div>
            </div>
            <WeekDots days={state.days} frozen={state.frozen} />
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#e3f3fc] p-3 dark:bg-sea/15">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/80 text-sea-deep dark:bg-white/10"><Snowflake size={20} /></span>
              <span className="min-w-0 flex-1 text-[12.5px] leading-snug text-ink-soft">
                <strong className="block text-[13.5px] text-ink">{L(`Streak freezes: ${state.freezes || 0}/${MAX_FREEZES}`, `Gels de série : ${state.freezes || 0}/${MAX_FREEZES}`)}</strong>
                {L('A freeze keeps your streak safe on a day you miss.', 'Un gel protège votre série un jour où vous ne pratiquez pas.')}
              </span>
            </div>
            <button type="button" disabled={(state.freezes || 0) >= MAX_FREEZES || state.gems < FREEZE_COST} onClick={buyFreeze} className="btn-glass btn-sm mt-2 w-full">
              <Snowflake size={14} />{(state.freezes || 0) >= MAX_FREEZES ? L('You have the most you can hold', 'Vous en avez le maximum') : <>{L('Buy a freeze', 'Acheter un gel')} · <Gem size={13} /> {FREEZE_COST}</>}
            </button>
          </>
        )}
      </Pop>
      <Pop align="right" label={L('Gems', 'Gemmes')} button={<><Gem size={19} className="fill-sea/30 text-sea-deep" /><span className="text-[15px] font-extrabold text-sea-text">{state.gems}</span></>}>
        {() => (
          <>
            <p className="text-xl font-extrabold text-sea-ink">{state.gems} {L('gems', 'gemmes')}</p>
            <p className="mt-1 text-[13.5px] text-ink-soft">{L('Earn 5 gems a lesson, 5 more for a perfect one. Spend them to refill your hearts.', 'Gagnez 5 gemmes par leçon, 5 de plus si elle est parfaite. Dépensez-les pour recharger vos cœurs.')}</p>
          </>
        )}
      </Pop>
      <Pop align="right" label={L('Hearts', 'Cœurs')} button={<><Heart size={19} className={state.settings.hearts ? 'fill-bad text-bad' : 'text-bad'} /><span className="text-[15px] font-extrabold text-bad-deep">{state.settings.hearts ? state.hearts : '∞'}</span></>}>
        {(close) => (
          <>
            <p className="text-xl font-extrabold text-sea-ink">{L('Hearts', 'Cœurs')}</p>
            <div className="mt-2 flex gap-1.5">
              {Array.from({ length: MAX_HEARTS }, (_, i) => <Heart key={i} size={26} className={i < state.hearts || !state.settings.hearts ? 'fill-bad text-bad drop-shadow-[0_4px_6px_rgb(var(--bad)/.4)]' : 'text-ink/15'} />)}
            </div>
            {!state.settings.hearts ? (
              <p className="mt-3 text-[13.5px] text-ink-soft">{L('Hearts are turned off in your settings: mistakes cost nothing.', 'Les cœurs sont désactivés dans vos réglages : les erreurs ne coûtent rien.')}</p>
            ) : state.hearts < MAX_HEARTS ? (
              <>
                <p className="mt-3 text-[13.5px] text-ink-soft">{L(`Next heart in ${nextHeartIn(state)} min. Practice also earns hearts.`, `Prochain cœur dans ${nextHeartIn(state)} min. Les révisions en rapportent aussi.`)}</p>
                <button type="button" disabled={state.gems < REFILL_COST} onClick={() => { refillHearts(); close() }} className="btn-primary btn-sm mt-4 w-full">
                  {L('Refill', 'Recharger')} · <Gem size={14} /> {REFILL_COST}
                </button>
                <Link to="/learn/practice" onClick={close} className="btn-glass btn-sm mt-2 w-full">{L('Practise to earn hearts', 'Réviser pour gagner des cœurs')}</Link>
              </>
            ) : (
              <p className="mt-3 text-[13.5px] text-ink-soft">{L('Your hearts are full. Each mistake in a lesson costs one.', 'Vos cœurs sont pleins. Chaque erreur dans une leçon en coûte un.')}</p>
            )}
          </>
        )}
      </Pop>
    </div>
  )
}

function CourseSwitch() {
  const { state, chooseCourse } = useProgress()
  const { L, lang } = useLang()
  return (
    <Pop label={L('Change language', 'Changer de langue')} className="pl-1" button={<><LangBadge code={state.course} size={32} /><ChevronDown size={15} className="text-ink-muted" /></>}>
      {(close) => (
        <>
          <p className="text-[11.5px] font-extrabold uppercase tracking-[0.18em] text-sand-deep">{L('My languages', 'Mes langues')}</p>
          <div className="mt-3 space-y-1">
            {Object.keys(state.courses).map((code) => (
              <button
                key={code} type="button" onClick={() => { chooseCourse(code); close() }}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${code === state.course ? 'bg-sea-soft/70' : 'hover:bg-white/40 dark:hover:bg-white/5'}`}
              >
                <LangBadge code={code} size={32} /><span className="font-bold">{languageName(code, lang)}</span>
                <span className="ml-auto text-[12px] font-semibold text-ink-muted">{state.courses[code].xp} XP</span>
              </button>
            ))}
          </div>
          <Link to="/learn/start" onClick={close} className="mt-1 flex items-center gap-3 rounded-2xl px-3 py-2.5 font-bold text-sea-text hover:bg-white/40 dark:hover:bg-white/5">
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-dashed border-sea/50"><Plus size={16} /></span>
            {L('Add a language', 'Ajouter une langue')}
          </Link>
        </>
      )}
    </Pop>
  )
}

export function GoalCard() {
  const { state } = useProgress()
  const { L } = useLang()
  const share = state.today.xp / state.goal
  return (
    <div className="card flex items-center gap-4">
      <Ring value={share} size={74} stroke={8} color="rgb(var(--sun))">
        {share >= 1 ? <Flame size={24} className="fill-sun text-sun" /> : <span className="text-[14px] font-extrabold text-ink">{Math.round(share * 100)}%</span>}
      </Ring>
      <div className="min-w-0">
        <p className="text-[17px] font-extrabold text-sea-ink">{L('Daily goal', 'Objectif du jour')}</p>
        <p className="text-[13.5px] font-medium text-ink-soft">{state.today.xp} / {state.goal} XP</p>
        <p className={`mt-0.5 text-[12.5px] font-bold ${share >= 1 ? 'text-ok-deep' : 'text-ink-muted'}`}>{share >= 1 ? L('Goal reached. Lovely work!', 'Objectif atteint. Bravo !') : L('One lesson is about 10 XP', 'Une leçon vaut environ 10 XP')}</p>
      </div>
    </div>
  )
}

export function LeagueCard() {
  const { state } = useProgress()
  const { user } = useAuth()
  const { L, T } = useLang()
  const { rows } = useLeague(state, user)
  const rank = rows.findIndex((r) => r.you) + 1
  const lg = leagueOf(state.xp)
  const d = daysLeft()
  return (
    <Link to="/learn/league" className="card block transition duration-300 ease-premium hover:-translate-y-0.5">
      <div className="flex items-center justify-between">
        <p className="text-[17px] font-extrabold text-sea-ink">{T(lg)}</p>
        <span className="chip !py-1 text-[11.5px] text-ink-muted">{L(`${d} day${d > 1 ? 's' : ''} left`, `${d} jour${d > 1 ? 's' : ''}`)}</span>
      </div>
      <div className="mt-3 space-y-1.5">
        {rows.slice(0, 3).map((r, i) => (
          <div key={r.name} className={`flex items-center gap-3 rounded-2xl px-2 py-1.5 ${r.you ? 'bg-sea-soft/60' : ''}`}>
            <span className="w-4 text-center text-[13px] font-extrabold text-sun">{i + 1}</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-sand-soft text-[12px] font-extrabold text-sand-deep">{r.name.slice(0, 1)}</span>
            <span className="flex-1 truncate text-[14px] font-bold">{r.you ? L('You', 'Vous') : r.name}</span>
            <span className="text-[13px] font-semibold text-ink-muted">{r.xp} XP</span>
          </div>
        ))}
      </div>
      {rank > 3 && <p className="mt-3 text-[13px] text-ink-soft">{L('You are', 'Vous êtes')} <strong className="text-ink">#{rank}</strong> {L('with', 'avec')} <strong className="text-ink">{state.week.xp} XP</strong></p>}
    </Link>
  )
}

// Who is signed in, or an invitation to save progress with an account.
function AccountCard() {
  const { user } = useAuth()
  const { state } = useProgress()
  const { L } = useLang()
  const lv = levelOf(state.xp)
  if (user) {
    return (
      <Link to="/learn/profile" className="liquid liquid-sea mt-auto flex items-center gap-3 rounded-3xl p-3 transition hover:-translate-y-0.5">
        <Avatar look={state.profile} photo={state.profile.photo} name={user.name} size={46} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-extrabold text-ink">{state.name || user.name}</span>
          <span className="flex items-center gap-1 text-[12px] font-semibold text-ok-deep"><Cloud size={13} />{L(`Level ${lv.level} · saved`, `Niveau ${lv.level} · enregistré`)}</span>
        </span>
      </Link>
    )
  }
  return (
    <div className="liquid liquid-sand mt-auto rounded-3xl p-4 pt-3">
      <Mascot mood="happy" className="-mt-12 h-16 w-16" />
      <p className="mt-1 flex items-center gap-1.5 font-extrabold text-sea-ink"><CloudOff size={15} />{L('Not saved yet', 'Pas encore enregistré')}</p>
      <p className="mt-0.5 text-[12.5px] leading-snug text-ink-soft">{L('Create a free account to keep your progress on every device.', 'Créez un compte gratuit pour garder vos progrès sur tous vos appareils.')}</p>
      <Link to="/register" className="btn-primary btn-sm mt-3 w-full">{L('Create account', 'Créer un compte')}</Link>
      <Link to="/login" className="mt-1.5 block text-center text-[12.5px] font-bold text-sea-text hover:underline">{L('I have an account', 'J’ai déjà un compte')}</Link>
    </div>
  )
}

export default function AppLayout() {
  const { state } = useProgress()
  const { L, lang } = useLang()
  const { pathname } = useLocation()
  // Android app: keep a week of reminders scheduled on the phone, skipping today once it is done.
  const doneToday = state.lastDay === state.today.day
  useEffect(() => {
    if (!nativeApp || state.settings.notify === false || state.settings.notify === undefined) return
    scheduleLocal({ at: state.settings.remindAt, doneToday, streak: state.streak, course: state.course, lang }).catch(() => {})
  }, [doneToday, state.settings.notify, state.settings.remindAt, state.course, lang]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!state.course) return <Navigate to="/learn/start" replace />
  const active = tabIndex(pathname)

  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <Backdrop />

      {/* Desktop side menu: a floating pane of glass */}
      <aside className="sticky top-0 hidden h-screen p-4 lg:block">
        <div className="liquid flex h-full flex-col rounded-[32px] px-4 py-6">
          <div className="px-2"><Logo compact /></div>
          <nav className="relative mt-9 flex flex-col gap-1.5" aria-label={L('Learning', 'Apprentissage')}>
            {/* The glass lens that slides to the open page */}
            <span aria-hidden="true" className="liquid liquid-sea absolute inset-x-0 top-0 h-[52px] rounded-2xl transition-transform duration-500 ease-spring" style={{ transform: `translateY(${active * 58}px)` }} />
            {TABS.map((t) => (
              <NavLink
                key={t.to} to={t.to} end={t.end}
                className={({ isActive }) => `relative z-10 flex h-[52px] items-center gap-4 rounded-2xl px-4 text-[15px] font-bold transition ${isActive ? 'text-sea-text' : 'text-ink-soft hover:text-ink'}`}
              >
                <t.icon size={22} strokeWidth={2.2} />{L(t.en, t.fr)}
              </NavLink>
            ))}
          </nav>
          <AccountCard />
        </div>
      </aside>

      <div className="min-w-0">
        {/* Top bar (phones and tablets): a floating glass capsule */}
        <header className="sticky top-0 z-40 px-3 pt-3 lg:hidden">
          <div className="liquid liquid-strong mx-auto flex h-14 max-w-2xl items-center justify-between rounded-full px-1.5">
            <CourseSwitch />
            <Stats />
          </div>
        </header>

        {/* Between lg and xl there is no right column: the stats sit in a bar above the page, never over it */}
        <div className="pointer-events-none sticky top-4 z-40 hidden justify-end px-6 pt-4 lg:flex xl:hidden">
          <div className="liquid liquid-strong pointer-events-auto flex items-center rounded-full px-1.5 py-1"><CourseSwitch /><Stats /></div>
        </div>
        <div className="mx-auto flex max-w-6xl gap-8 px-4 pb-32 pt-5 sm:px-6 lg:pb-12 lg:pt-6">
          <main key={pathname} className="min-w-0 flex-1 animate-page-in">
            <AppBanner />
            <Outlet />
          </main>
          {/* Right column on wide screens */}
          <aside className="sticky top-6 hidden h-fit w-[330px] shrink-0 space-y-4 xl:block">
            <div className="liquid relative z-20 flex items-center justify-between rounded-full px-1.5 py-1">
              <CourseSwitch />
              <Stats />
            </div>
            <GoalCard />
            <Quests compact />
            <LeagueCard />
            <WordOfTheDay />
          </aside>
        </div>
      </div>

      {/* Bottom tabs (phones and tablets): a floating glass capsule with a lens that slides to the open tab */}
      <nav className="safe-b-float fixed inset-x-3 z-40 lg:hidden" aria-label={L('Learning', 'Apprentissage')}>
        <div className="liquid liquid-strong relative mx-auto grid max-w-md grid-cols-5 rounded-full p-1.5">
          <span aria-hidden="true" className="liquid liquid-sea absolute bottom-1.5 left-1.5 top-1.5 rounded-full transition-transform duration-500 ease-spring" style={{ width: 'calc((100% - 12px) / 5)', transform: `translateX(${active * 100}%)` }} />
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `relative z-10 flex flex-col items-center gap-0.5 rounded-full py-2 text-[10.5px] font-bold transition ${isActive ? 'text-sea-text' : 'text-ink-muted'}`}>
              {({ isActive }) => (
                <>
                  {t.to === '/learn/profile'
                    ? <span className={`transition-transform duration-300 ease-spring ${isActive ? '-translate-y-px scale-110' : ''}`}><Avatar look={state.profile} photo={state.profile.photo} name={state.name} size={24} ring={false} /></span>
                    : <t.icon size={22} strokeWidth={isActive ? 2.5 : 2} className={`transition-transform duration-300 ease-spring ${isActive ? '-translate-y-px scale-110' : ''}`} />}
                  {L(t.en, t.fr)}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
