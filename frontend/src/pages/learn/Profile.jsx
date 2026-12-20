import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BookOpen, CalendarDays, ChevronRight, Flame, Gem, Languages, Lock, Pencil, Settings as SettingsIcon, Snowflake, Sparkles, Star, Trophy, Zap } from 'lucide-react'
import { languageName } from '../../content/courses'
import { Bar, LangBadge, Mascot, Ring } from '../../components/ui'
import { useLang } from '../../learn/lang'
import { achievements, courseShare, dayOf, learnedIds, useProgress } from '../../learn/store'
import { useAuth } from '../../learn/auth'
import Avatar from '../../components/Avatar'
import ProfileEditor from '../../learn/ProfileEditor'
import { REASONS, countryName, coverById, flagOf, levelOf, titleOf } from '../../content/profile'

const ACH_ICONS = { Sparkles, Flame, Zap, Gem, BookOpen, Trophy, Languages }

// XP for each of the last seven days, as soft bars.
function WeekChart({ history }) {
  const { lang } = useLang()
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d })
  const vals = days.map((d) => history?.[dayOf(d)] || 0)
  const max = Math.max(20, ...vals)
  return (
    <div className="mt-4 grid grid-cols-7 items-end gap-2" style={{ height: 130 }}>
      {days.map((d, i) => (
        <div key={i} className="flex h-full flex-col items-center justify-end gap-1.5">
          <span className="text-[11px] font-semibold text-ink-muted">{vals[i] || ''}</span>
          <div className={`w-full max-w-[30px] rounded-xl transition-all duration-700 ${i === 6 ? 'bg-sea' : 'bg-sea-soft'}`} style={{ height: `${Math.max(6, (vals[i] / max) * 90)}px` }} />
          <span className={`text-[11px] font-bold uppercase ${i === 6 ? 'text-sea-text' : 'text-ink-muted'}`}>{d.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'narrow' })}</span>
        </div>
      ))}
    </div>
  )
}


// Signed in: who, change password, sign out. Signed out: an invitation to sign in or create an account.
function Account() {
  const { user, logout, changePassword } = useAuth()
  const { L } = useLang()
  const [open, setOpen] = useState(false)
  const [pw, setPw] = useState({ current: '', next: '' })
  const [busy, setBusy] = useState(false)
  if (!user) {
    return (
      <section className="liquid liquid-sea flex flex-col items-center gap-4 rounded-[30px] p-5 text-center sm:flex-row sm:text-left">
        <Mascot mood="happy" className="h-20 w-20 shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 className="text-[19px] font-extrabold text-sea-ink">{L('Keep your progress safe', 'Gardez vos progrès en sécurité')}</h2>
          <p className="mt-1 text-[13.5px] text-ink-soft">{L('With a free account your XP, streak and words follow you to any phone or computer, and you join the real weekly league.', 'Avec un compte gratuit, vos XP, votre série et vos mots vous suivent sur tout appareil, et vous rejoignez la vraie ligue de la semaine.')}</p>
        </div>
        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto">
          <Link to="/register?next=/learn/profile" className="btn-primary btn-sm">{L('Create account', 'Créer un compte')}</Link>
          <Link to="/login?next=/learn/profile" className="btn-glass btn-sm">{L('Sign in', 'Connexion')}</Link>
        </div>
      </section>
    )
  }
  const save = async (e) => {
    e.preventDefault(); setBusy(true)
    try { await changePassword(pw.current, pw.next); toast.success(L('Password changed', 'Mot de passe modifié')); setOpen(false); setPw({ current: '', next: '' }) } catch (err) { toast.error(err.message) } finally { setBusy(false) }
  }
  return (
    <section className="card">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-[19px] font-extrabold text-sea-ink">{L('Account', 'Compte')}</h2>
          <p className="truncate text-[13.5px] text-ink-soft">{user.email}</p>
          <p className="mt-0.5 text-[12.5px] font-bold text-ok-deep">{L('Progress saved to your account', 'Progrès enregistrés dans votre compte')}</p>
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} className="btn-glass btn-sm">{L('Change password', 'Mot de passe')}</button>
        <button type="button" onClick={logout} className="btn-glass btn-sm text-bad-deep">{L('Sign out', 'Déconnexion')}</button>
      </div>
      {open && (
        <form onSubmit={save} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input className="input" type="password" autoComplete="current-password" placeholder={L('Current password', 'Mot de passe actuel')} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          <input className="input" type="password" autoComplete="new-password" minLength={8} placeholder={L('New password (8+)', 'Nouveau (8+)')} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          <button className="btn-primary" disabled={busy || pw.next.length < 8}>{L('Save', 'Enregistrer')}</button>
        </form>
      )}
    </section>
  )
}

// Practice days over the last 17 weeks, as a calendar of soft squares (frozen days in ice blue).
function Heatmap({ state }) {
  const { L, lang } = useLang()
  const weeks = 17
  const today = new Date(); today.setHours(12, 0, 0, 0)
  const start = new Date(today); start.setDate(today.getDate() - ((today.getDay() + 6) % 7) - (weeks - 1) * 7)
  const days = new Set(state.days)
  const frozen = new Set(state.frozen || [])
  const cols = Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => { const x = new Date(start); x.setDate(start.getDate() + w * 7 + d); return x }))
  const count = state.days.filter((d) => d >= dayOf(start)).length
  return (
    <section className="card">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-sea-ink"><CalendarDays size={22} className="text-sea-text" />{L('Practice calendar', 'Calendrier')}</h2>
        <span className="text-[13px] font-semibold text-ink-muted">{L(`${count} days`, `${count} jours`)}</span>
      </div>
      <div className="mt-4 flex gap-[5px] overflow-x-auto pb-1">
        {cols.map((col, w) => (
          <div key={w} className="grid shrink-0 gap-[5px]">
            {col.map((d) => {
              const k = dayOf(d)
              const future = d > today
              const on = days.has(k) && !frozen.has(k)
              const xp = state.history?.[k] || 0
              const tone = future ? 'bg-transparent' : frozen.has(k) ? 'bg-[#bfe3f7]' : on ? (xp >= 30 ? 'bg-sea-deep' : xp >= 15 ? 'bg-sea' : 'bg-sea/60') : 'bg-ink/[.07]'
              return <span key={k} title={`${d.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB')}${xp ? ` · ${xp} XP` : ''}`} className={`h-[15px] w-[15px] rounded-[5px] ${tone} ${k === dayOf() ? 'ring-2 ring-sun' : ''}`} />
            })}
          </div>
        ))}
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-3 text-[12px] text-ink-muted">
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-ink/[.07]" />{L('No practice', 'Pas de pratique')}</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-sea/60" /><span className="h-3 w-3 rounded bg-sea" /><span className="h-3 w-3 rounded bg-sea-deep" />{L('More XP', 'Plus d’XP')}</span>
        <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-[#bfe3f7]" />{L('Streak freeze', 'Gel de série')}</span>
      </p>
    </section>
  )
}

export default function Profile() {
  const { state } = useProgress()
  const { user } = useAuth()
  const { L, lang } = useLang()
  const [editing, setEditing] = useState(false)
  const p = state.profile
  const words = Object.keys(state.courses).reduce((n, c) => n + learnedIds(state, c).length, 0)
  const joined = new Date(`${state.joined}T12:00:00`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' })
  const lv = levelOf(state.xp)
  const achs = achievements(state)
  const got = achs.filter((a) => a.have >= a.need).length
  const stats = [
    { icon: Flame, tone: 'text-sun fill-sun', bg: 'from-sun/25', value: state.streak, label: L('Day streak', 'Jours de série') },
    { icon: Zap, tone: 'text-sand-deep fill-sand', bg: 'from-sand/40', value: state.xp, label: L('Total XP', 'XP au total') },
    { icon: BookOpen, tone: 'text-sea-text', bg: 'from-sea/25', value: words, label: L('Words learned', 'Mots appris') },
    { icon: Trophy, tone: 'text-ok-deep', bg: 'from-ok/25', value: state.lessons, label: L('Lessons', 'Leçons') },
    { icon: Star, tone: 'text-sun fill-sun', bg: 'from-sun/20', value: state.bestStreak, label: L('Best streak', 'Meilleure série') },
    { icon: Snowflake, tone: 'text-sea-deep', bg: 'from-sea-soft', value: state.freezes || 0, label: L('Streak freezes', 'Gels de série') },
  ]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Who: a cover, the avatar over its edge, then the name, level and bio */}
      <section className="liquid liquid-strong relative overflow-hidden rounded-[34px]">
        <div className="relative h-36 sm:h-44" style={{ background: coverById(p.cover).css }}>
          <svg aria-hidden="true" viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full fill-white/25"><path d="M0 30 C 80 0, 160 60, 240 30 S 360 10, 400 28 V60 H0Z" /></svg>
          <span aria-hidden="true" className="absolute left-[12%] top-5 animate-float text-2xl opacity-80">✨</span>
          <span aria-hidden="true" className="absolute right-[18%] top-10 animate-float text-xl opacity-70 [animation-delay:1.2s]">🫧</span>
          <span aria-hidden="true" className="absolute right-[42%] top-4 animate-float text-lg opacity-70 [animation-delay:2.1s]">💫</span>
          <button type="button" onClick={() => setEditing(true)} className="btn-glass btn-sm absolute right-4 top-4 !bg-white/70"><Pencil size={14} />{L('Edit', 'Modifier')}</button>
        </div>
        <div className="relative px-6 pb-6">
          <div className="-mt-14 flex items-end gap-4">
            <button type="button" onClick={() => setEditing(true)} className="rounded-full p-1.5 shadow-float transition hover:scale-105" style={{ background: 'rgb(var(--surface))' }} aria-label={L('Change avatar', 'Changer d’avatar')}>
              <Avatar look={p} photo={p.photo} name={state.name} size={104} />
            </button>
            <div className="mb-1 flex flex-wrap gap-1.5">
              <span className="chip !bg-sun/20 !py-1 text-[12px] font-extrabold text-sun"><Sparkles size={13} />{L('Level', 'Niveau')} {lv.level}</span>
              {user && <span className="chip !py-1 text-[12px] font-bold text-ok-deep">{L('Saved', 'Enregistré')}</span>}
            </div>
          </div>
          <h1 className="mt-3 flex items-center gap-2 text-[32px] font-extrabold leading-tight text-sea-ink">
            <span className="truncate">{state.name || L('Learner', 'Élève')}</span>
            {p.country && <span title={countryName(p.country, lang)} className="text-[26px]">{flagOf(p.country)}</span>}
          </h1>
          <p className="text-[13.5px] font-semibold text-sea-text">{titleOf(lv.level, lang)}</p>
          {p.bio ? <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{p.bio}</p> : (
            <button type="button" onClick={() => setEditing(true)} className="mt-2 text-[14px] font-bold text-sea-text hover:underline">+ {L('Add a bio', 'Ajouter une bio')}</button>
          )}
          {(p.reasons || []).length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.reasons.map((id) => { const r = REASONS.find((x) => x.id === id); return r && <span key={id} className="chip !py-1 text-[12.5px]">{r.emoji} {lang === 'fr' ? r.fr : r.en}</span> })}
            </div>
          )}
          <p className="mt-3 text-[12.5px] text-ink-muted">{L('Learning since', 'Apprend depuis')} {joined}{(p.speaks || []).length ? ` · ${L('speaks', 'parle')} ${p.speaks.map((c) => languageName(c, lang)).join(', ')}` : ''}</p>

          {/* Level */}
          <div className="mt-5 rounded-[22px] bg-ink/[.04] p-4">
            <div className="flex items-center justify-between text-[13px] font-bold">
              <span className="text-ink">{L('Level', 'Niveau')} {lv.level} → {lv.level + 1}</span>
              <span className="text-ink-muted">{lv.into} / {lv.span} XP</span>
            </div>
            <Bar value={lv.share} className="mt-2" tone="sun" />
          </div>
        </div>
      </section>

      <Account />

      {/* Numbers */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((s, i) => (
          <div key={s.label} className="card relative animate-pop overflow-hidden p-4" style={{ animationDelay: `${i * 60}ms` }}>
            <span aria-hidden="true" className={`absolute inset-0 bg-gradient-to-br ${s.bg} to-transparent`} />
            <s.icon size={22} className={`relative ${s.tone}`} />
            <p className="relative mt-2 text-[26px] font-bold leading-none text-ink">{s.value}</p>
            <p className="relative mt-1 text-[12.5px] text-ink-muted">{s.label}</p>
          </div>
        ))}
      </section>

      <Heatmap state={state} />

      <section className="card">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-extrabold text-sea-ink">{L('Last 7 days', '7 derniers jours')}</h2>
          <span className="text-[13px] font-semibold text-ink-muted">{L(`This week: ${state.week.xp} XP`, `Cette semaine : ${state.week.xp} XP`)}</span>
        </div>
        <WeekChart history={state.history} />
      </section>

      {/* Courses */}
      <section className="card">
        <h2 className="text-2xl font-extrabold text-sea-ink">{L('My languages', 'Mes langues')}</h2>
        <ul className="mt-3 divide-y divide-line">
          {Object.entries(state.courses).map(([code, c]) => (
            <li key={code} className="flex items-center gap-4 py-3">
              <LangBadge code={code} size={40} />
              <span className="flex-1"><span className="block font-semibold text-ink">{languageName(code, lang)}</span><span className="block text-[13px] text-ink-muted">{c.xp} XP · {learnedIds(state, code).length} {L('words', 'mots')}</span></span>
              <Ring value={courseShare(state, code)} size={48} stroke={5}><span className="text-[11px] font-bold">{Math.round(courseShare(state, code) * 100)}%</span></Ring>
            </li>
          ))}
        </ul>
        <Link to="/learn/start" className="btn-ghost btn-sm mt-3">{L('Add a language', 'Ajouter une langue')}</Link>
      </section>

      {/* Achievements: round stickers that shine once earned */}
      <section className="card">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-extrabold text-sea-ink">{L('Badges', 'Badges')}</h2>
          <span className="text-[13px] font-semibold text-ink-muted">{got}/{achs.length}</span>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-5">
          {achs.map((a) => {
            const I = ACH_ICONS[a.icon] || Sparkles
            const on = a.have >= a.need
            const [t, d] = a[lang] || a.en
            return (
              <li key={a.id} className="flex flex-col items-center text-center" title={d}>
                <span className={`relative grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-full ${on ? 'bg-gradient-to-br from-sun/80 via-sand to-sand-deep text-white shadow-float' : 'bg-ink/[.06] text-ink-muted'}`}>
                  {on && <span aria-hidden="true" className="absolute inset-y-0 w-1/3 animate-sheen bg-white/40 [animation-iteration-count:infinite] [animation-duration:3.5s]" />}
                  {on ? <I size={30} className="relative drop-shadow" /> : <Lock size={22} />}
                  {!on && (
                    <svg aria-hidden="true" viewBox="0 0 72 72" className="absolute inset-0 -rotate-90"><circle cx="36" cy="36" r="33" fill="none" stroke="rgb(var(--sea))" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${Math.min(1, a.have / a.need) * 207} 207`} /></svg>
                  )}
                </span>
                <span className="mt-2 text-[12.5px] font-extrabold leading-tight text-ink">{t}</span>
                <span className="text-[11px] text-ink-muted">{Math.min(a.have, a.need)}/{a.need}</span>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Settings */}
      <Link to="/learn/settings" className="card flex items-center gap-4 transition hover:-translate-y-0.5">
        <span className="liquid liquid-sea grid h-12 w-12 place-items-center rounded-2xl text-sea-text"><SettingsIcon size={22} /></span>
        <span className="min-w-0 flex-1"><span className="block text-[17px] font-extrabold text-sea-ink">{L('Settings', 'Réglages')}</span><span className="block text-[13px] text-ink-muted">{L('Account, notifications, reminders, sound, theme', 'Compte, notifications, rappels, son, thème')}</span></span>
        <ChevronRight className="text-ink-muted" />
      </Link>

      {editing && <ProfileEditor onClose={() => setEditing(false)} />}
    </div>
  )
}
