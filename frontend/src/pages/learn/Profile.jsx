import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BookOpen, ChevronRight, Flame, Gem, Languages, Pencil, Settings as SettingsIcon, Sparkles, Trophy, Zap } from 'lucide-react'
import { languageName } from '../../content/courses'
import { LangBadge, Mascot, Ring } from '../../components/ui'
import { useLang } from '../../learn/lang'
import { achievements, courseShare, dayOf, learnedIds, useProgress } from '../../learn/store'
import { useAuth } from '../../learn/auth'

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

export default function Profile() {
  const { state, setName } = useProgress()
  const { user, rename } = useAuth()
  const { L, lang } = useLang()
  const [editing, setEditing] = useState(false)
  const [name, setNameLocal] = useState(state.name)
  const words = Object.keys(state.courses).reduce((n, c) => n + learnedIds(state, c).length, 0)
  const joined = new Date(`${state.joined}T12:00:00`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' })
  const stats = [
    { icon: Flame, tone: 'text-sun fill-sun', value: state.streak, label: L('Day streak', 'Jours de série') },
    { icon: Zap, tone: 'text-sand-deep fill-sand', value: state.xp, label: L('Total XP', 'XP au total') },
    { icon: BookOpen, tone: 'text-sea-text', value: words, label: L('Words learned', 'Mots appris') },
    { icon: Trophy, tone: 'text-ok-deep', value: state.lessons, label: L('Lessons', 'Leçons') },
  ]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Who */}
      <section className="liquid liquid-strong relative overflow-hidden rounded-[34px] p-6">
        <div aria-hidden="true" className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-sea-soft/80 blur-3xl" />
        <div className="flex items-center gap-5">
          <span className="pearl relative grid h-20 w-20 shrink-0 place-items-center text-3xl font-extrabold text-white" style={{ '--pearl': '92 140 180', '--pearl-shade': '31 64 92' }}>
            {(state.name || '?').slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            {editing ? (
              <form onSubmit={(e) => { e.preventDefault(); setName(name.trim()); if (user && name.trim()) rename(name.trim()).catch(() => {}); setEditing(false) }} className="flex gap-2">
                <input className="input py-2" value={name} onChange={(e) => setNameLocal(e.target.value)} maxLength={40} autoFocus aria-label={L('Your name', 'Votre nom')} />
                <button className="btn-primary btn-sm">{L('Save', 'OK')}</button>
              </form>
            ) : (
              <h1 className="flex items-center gap-2 text-4xl font-extrabold text-sea-ink">
                <span className="truncate">{state.name || L('Learner', 'Élève')}</span>
                <button type="button" onClick={() => setEditing(true)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-white/60" aria-label={L('Edit name', 'Modifier le nom')}><Pencil size={16} /></button>
              </h1>
            )}
            <p className="text-[13.5px] text-ink-muted">{L('Learning since', 'Apprend depuis')} {joined} · {L('best streak', 'meilleure série')} {state.bestStreak}</p>
          </div>
        </div>
      </section>

      <Account />

      {/* Numbers */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <s.icon size={22} className={s.tone} />
            <p className="mt-2 text-[26px] font-bold leading-none text-ink">{s.value}</p>
            <p className="mt-1 text-[12.5px] text-ink-muted">{s.label}</p>
          </div>
        ))}
      </section>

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

      {/* Achievements */}
      <section className="card">
        <h2 className="text-2xl font-extrabold text-sea-ink">{L('Achievements', 'Succès')}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {achievements(state).map((a) => {
            const I = ACH_ICONS[a.icon] || Sparkles
            const got = a.have >= a.need
            const [t, d] = a[lang] || a.en
            return (
              <li key={a.id} className={`flex items-center gap-3 rounded-2xl border p-3 ${got ? 'border-sand/70 bg-sand-cream/60' : 'border-ink/[.07]'}`}>
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${got ? 'liquid liquid-sand text-sand-deep' : 'bg-ink/[.06] text-ink-muted'}`}><I size={22} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{t}</span>
                  <span className="block text-[12.5px] text-ink-muted">{d}</span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-ink/[.08]"><span className={`block h-full rounded-full ${got ? 'bg-sand-deep' : 'bg-sea'}`} style={{ width: `${Math.min(100, (a.have / a.need) * 100)}%` }} /></span>
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Settings */}
      <Link to="/learn/settings" className="card flex items-center gap-4 transition hover:-translate-y-0.5">
        <span className="liquid liquid-sea grid h-12 w-12 place-items-center rounded-2xl text-sea-text"><SettingsIcon size={22} /></span>
        <span className="min-w-0 flex-1"><span className="block text-[17px] font-extrabold text-sea-ink">{L('Settings', 'Réglages')}</span><span className="block text-[13px] text-ink-muted">{L('Account, two-step sign-in, reminders, sound, theme', 'Compte, connexion en deux étapes, rappels, son, thème')}</span></span>
        <ChevronRight className="text-ink-muted" />
      </Link>
    </div>
  )
}
