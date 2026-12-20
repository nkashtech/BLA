import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { Backdrop, Mascot, Mark, Petals } from '../components/ui'
import Slingshot, { isStrong } from '../learn/Slingshot'
import PinStep from '../learn/PinStep'
import { LangSwitch, useLang } from '../learn/lang'
import { useAuth } from '../learn/auth'
import { useProgress } from '../learn/store'

function Field({ icon: I, label, ...props }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="relative block">
        <I size={18} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-muted" />
        <input className="input !rounded-[20px] !py-3.5 pl-11" {...props} />
      </span>
    </label>
  )
}

// Sign in, or create an account. mode: 'login' | 'register'
export default function Auth({ mode: initial = 'login' }) {
  const [params] = useSearchParams()
  const { user, login, register, loginVerify, loginResend } = useAuth()
  const { state } = useProgress()
  const { L } = useLang()
  const navigate = useNavigate()
  const [mode, setMode] = useState(initial)
  const [form, setForm] = useState({ name: state.name || '', email: '', password: '' })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const sling = useRef(null)
  const [pending, setPending] = useState(null) // { ticket, email } while a two-factor PIN is needed
  const next = params.get('next') || '/learn'

  if (user && !pending) return <Navigate to={next} replace />

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); if (error) setError('') }
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setError('')
    // Weak passwords get thrown out by the slingshot.
    if (mode === 'register' && !isStrong(form.password)) {
      await sling.current?.fling()
      setForm((f) => ({ ...f, password: '' }))
      setError(L('Weak passwords get thrown out! Use 8 or more characters with a mix of letters, numbers or symbols.', 'Les mots de passe faibles sont éjectés ! Utilisez 8 caractères ou plus, avec lettres, chiffres ou symboles.'))
      return
    }
    setBusy(true)
    try {
      if (mode === 'login') {
        const r = await login(form.email, form.password)
        if (r?.twoFactor) { setPending(r); return }
        navigate(next, { replace: true })
      } else {
        await register(form.name, form.email, form.password)
        await sling.current?.ring()
        navigate(`/verify-email?next=${encodeURIComponent(next)}`, { replace: true })
      }
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }
  const isLogin = mode === 'login'

  return (
    <div className="relative grid min-h-[100dvh] place-items-center px-4 py-10">
      <Backdrop />
      <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
        <Link to="/" aria-label={L('Home', 'Accueil')}><Mark className="h-10 w-10" /></Link>
        <LangSwitch />
      </div>

      {pending ? (
        <div className="w-full max-w-[440px] animate-page-in">
          <div className="liquid liquid-strong rounded-[36px] px-6 py-8 sm:px-8">
            <p className="mb-4 text-center text-[11.5px] font-extrabold uppercase tracking-[0.18em] text-sand-deep">{L('Two-step sign-in', 'Connexion en deux étapes')}</p>
            <PinStep
              email={pending.email}
              title={L('Enter your sign-in code', 'Entrez votre code de connexion')}
              onSubmit={async (code) => { await loginVerify(pending.ticket, code); navigate(next, { replace: true }) }}
              onResend={() => loginResend(pending.ticket)}
            />
            <button type="button" onClick={() => setPending(null)} className="mt-4 block w-full text-center text-[14px] font-bold text-sea-text hover:underline">{L('Use another account', 'Utiliser un autre compte')}</button>
          </div>
        </div>
      ) : (
      <div className="w-full max-w-[440px] animate-page-in">
        <div className="relative z-10 -mb-10 flex justify-center">
          <Mascot mood={error ? 'sad' : isLogin ? 'sparkle' : 'happy'} className="h-28 w-28" />
        </div>
        <div className="liquid liquid-strong rounded-[36px] px-6 pb-7 pt-12 sm:px-8">
          <h1 className="text-center text-[28px] font-extrabold leading-tight text-sea-ink">
            {isLogin ? L('Welcome back', 'Bon retour') : L('Create your account', 'Créez votre compte')}
          </h1>
          <p className="mt-1 text-center text-[14.5px] text-ink-soft">
            {isLogin ? L('Sign in to pick up where you left off, on any device.', 'Connectez-vous pour reprendre là où vous en étiez, sur tout appareil.') : L('Keep your progress safe and join the weekly league.', 'Gardez vos progrès en sécurité et rejoignez la ligue de la semaine.')}
          </p>

          {/* Sign in / Create account */}
          <div role="tablist" className="liquid relative mt-6 grid grid-cols-2 rounded-full p-1">
            <span aria-hidden="true" className="absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-full bg-primary shadow-soft transition-transform duration-500 ease-spring" style={{ transform: `translateX(${isLogin ? 0 : 100}%)` }} />
            {[['login', L('Sign in', 'Connexion')], ['register', L('Create account', 'Inscription')]].map(([m, label]) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setError('') }}
                className={`relative z-10 rounded-full py-2.5 text-[14px] font-extrabold transition-colors ${mode === m ? 'text-primary-on' : 'text-ink-muted'}`}>{label}</button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {!isLogin && <Field icon={User} label={L('Your name', 'Votre nom')} value={form.name} onChange={set('name')} autoComplete="name" maxLength={60} required />}
            <Field icon={Mail} label={L('Email', 'E-mail')} type="email" value={form.email} onChange={set('email')} autoComplete="email" inputMode="email" required />
            <label className="block">
              <span className="label">{L('Password', 'Mot de passe')}</span>
              <span className="relative block">
                <Lock size={18} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-muted" />
                <input
                  className="input !rounded-[20px] !py-3.5 pl-11 pr-12" type={show ? 'text' : 'password'} value={form.password} onChange={set('password')}
                  autoComplete={isLogin ? 'current-password' : 'new-password'} minLength={8} required
                />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-white/50 dark:hover:bg-white/10" aria-label={show ? L('Hide password', 'Masquer') : L('Show password', 'Afficher')}>
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
              {!isLogin && <div className="mt-2"><Slingshot ref={sling} value={form.password} /></div>}
            </label>
            {isLogin && <Link to="/forgot-password" className="-mt-1 block text-right text-[13px] font-bold text-sea-text hover:underline">{L('Forgot your password?', 'Mot de passe oublié ?')}</Link>}

            {error && <p role="alert" className="rounded-2xl bg-bad-soft px-4 py-3 text-[14px] font-semibold text-bad-deep">{error}</p>}

            <button type="submit" aria-busy={busy} className="btn-primary btn-lg w-full">
              {busy ? <><Petals className="h-6 w-6" />{isLogin ? L('Signing in…', 'Connexion…') : L('Creating your account…', 'Création du compte…')}</> : isLogin ? L('Sign in', 'Se connecter') : L('Create account', 'Créer le compte')}
              {!busy && <ArrowRight size={18} />}
            </button>
          </form>

          {state.xp > 0 && !isLogin && (
            <p className="mt-4 text-center text-[13px] text-ink-soft">{L(`Your ${state.xp} XP on this device will be saved to your new account.`, `Vos ${state.xp} XP sur cet appareil seront enregistrés dans votre compte.`)}</p>
          )}
          <Link to={state.course ? '/learn' : '/learn/start'} className="mt-5 block text-center text-[14px] font-bold text-sea-text hover:underline">
            {L('Continue without an account', 'Continuer sans compte')}
          </Link>
        </div>
      </div>
      )}
    </div>
  )
}
