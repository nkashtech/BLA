import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { languageName, languages, langByCode } from '../../content/courses'
import { Backdrop, Bar, LangBadge, Mascot, Mark } from '../../components/ui'
import { LangSwitch, useLang } from '../../learn/lang'
import { useProgress } from '../../learn/store'

const GOALS = [
  { xp: 10, emoji: '🌊', en: ['Casual', '5 min a day'], fr: ['Tranquille', '5 min par jour'] },
  { xp: 20, emoji: '🐚', en: ['Regular', '10 min a day'], fr: ['Régulier', '10 min par jour'] },
  { xp: 30, emoji: '⛵', en: ['Serious', '15 min a day'], fr: ['Sérieux', '15 min par jour'] },
  { xp: 50, emoji: '🌅', en: ['Intense', '20 min a day'], fr: ['Intense', '20 min par jour'] },
]

// The mascot says something, in a glass speech bubble.
function Says({ children, mood = 'sparkle' }) {
  return (
    <div className="flex items-end gap-2">
      <Mascot mood={mood} className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
      <div className="liquid liquid-strong mb-8 rounded-[26px] rounded-bl-md px-5 py-4">
        <p className="text-[20px] font-extrabold leading-snug text-sea-ink sm:text-[24px]">{children}</p>
      </div>
    </div>
  )
}

// Choose a language, then (the first time) a daily goal and a name.
export default function Start() {
  const [params] = useSearchParams()
  const { state, chooseCourse, setGoal, setName } = useProgress()
  const { L, T, lang } = useLang()
  const navigate = useNavigate()
  const first = !state.course
  const [pick, setPick] = useState(() => (langByCode[params.get('lang')] ? params.get('lang') : null))
  const [step, setStep] = useState(0)
  const [goal, setGoalLocal] = useState(state.goal)
  const [name, setNameLocal] = useState(state.name)

  const go = () => {
    if (!pick) return
    if (first && step === 0) { setStep(1); return }
    chooseCourse(pick)
    if (first) { setGoal(goal); setName(name.trim()) }
    navigate('/learn')
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      <Backdrop />
      <header className="sticky top-0 z-20 mx-auto w-full max-w-3xl px-3 pt-3">
        <div className="liquid liquid-strong flex items-center gap-3 rounded-full p-1.5">
          {step === 1 ? (
            <button type="button" onClick={() => setStep(0)} className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-white/50 dark:hover:bg-white/10" aria-label={L('Back', 'Retour')}><ArrowLeft size={20} /></button>
          ) : (
            <Link to={first ? '/' : '/learn'} className="flex items-center gap-2 pl-0.5" aria-label={L('Back', 'Retour')}><Mark className="h-9 w-9" /></Link>
          )}
          <div className="flex-1 px-2">{first && <Bar value={step ? 1 : 0.5} />}</div>
          {first && step === 0 && <Link to="/login" className="hidden rounded-full px-3 py-2 text-[13px] font-bold text-sea-text hover:bg-white/50 dark:hover:bg-white/10 sm:block">{L('Sign in', 'Connexion')}</Link>}
          <LangSwitch />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-40 pt-6">
        {step === 0 ? (
          <div key="lang" className="animate-page-in">
            <Says>{first ? L('Hi! Which language would you like to learn?', 'Salut ! Quelle langue voulez-vous apprendre ?') : L('Which language shall we add?', 'Quelle langue ajoutons-nous ?')}</Says>
            <div role="radiogroup" className="mt-2 grid gap-3 sm:grid-cols-2">
              {languages.map((l, i) => {
                const on = pick === l.code
                const started = state.courses[l.code]
                return (
                  <button
                    key={l.code} type="button" role="radio" aria-checked={on} onClick={() => setPick(l.code)}
                    className={`tile animate-fade-up flex items-center gap-4 p-4 text-left ${on ? 'tile-on' : ''}`} style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <LangBadge code={l.code} size={52} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[18px] font-extrabold text-sea-ink">{languageName(l.code, lang)}</span>
                      <span className="block truncate text-[13px] font-medium text-ink-muted">{l.native} · {started ? `${started.xp} XP` : T(l.speakers)}</span>
                    </span>
                    <span className={`grid h-7 w-7 place-items-center rounded-full transition ${on ? 'bg-primary text-primary-on' : 'ring-2 ring-ink/10'}`}>{on && <Check size={16} strokeWidth={3} />}</span>
                  </button>
                )
              })}
            </div>
            {first && <p className="mt-5 text-center text-[14px] text-ink-soft sm:hidden">{L('Already learning with us?', 'Vous apprenez déjà avec nous ?')} <Link to="/login" className="font-bold text-sea-text">{L('Sign in', 'Connexion')}</Link></p>}
            {pick && pick === lang && (
              <p className="liquid liquid-sand mt-4 rounded-[22px] px-4 py-3 text-[13.5px] text-ink-soft">
                {L('You are learning English, so meanings will be shown in French.', 'Vous apprenez le français, les sens seront donc donnés en anglais.')}
              </p>
            )}
          </div>
        ) : (
          <div key="goal" className="animate-page-in">
            <Says mood="happy">{L(`Lovely, ${languageName(pick, 'en')}! How much time a day?`, `Super, le ${languageName(pick, 'fr').toLowerCase()} ! Combien de temps par jour ?`)}</Says>
            <div role="radiogroup" className="mt-2 space-y-3">
              {GOALS.map((g) => {
                const [title, time] = g[lang] || g.en
                const on = goal === g.xp
                return (
                  <button key={g.xp} type="button" role="radio" aria-checked={on} onClick={() => setGoalLocal(g.xp)} className={`tile flex w-full items-center gap-4 px-5 py-4 text-left ${on ? 'tile-on' : ''}`}>
                    <span className="text-[28px]">{g.emoji}</span>
                    <span className="flex-1"><span className="block text-[16px] font-extrabold">{title}</span><span className="block text-[13px] font-medium text-ink-muted">{time}</span></span>
                    <span className="chip">{g.xp} XP</span>
                  </button>
                )
              })}
            </div>
            <label className="mt-8 block">
              <span className="label">{L('What should we call you? (optional)', 'Comment vous appeler ? (facultatif)')}</span>
              <input className="input !rounded-[22px] !py-4" value={name} onChange={(e) => setNameLocal(e.target.value)} maxLength={40} placeholder={L('Your first name', 'Votre prénom')} autoComplete="given-name" />
            </label>
          </div>
        )}
      </main>

      <footer className="safe-b-float fixed inset-x-3 z-20">
        <div className="liquid liquid-strong mx-auto flex max-w-3xl rounded-[32px] p-3">
          <button type="button" onClick={go} disabled={!pick} className="btn-primary btn-lg w-full">
            {first && step === 0 ? L('Continue', 'Continuer') : L('Start learning', 'Commencer')}<ArrowRight size={18} />
          </button>
        </div>
      </footer>
    </div>
  )
}
