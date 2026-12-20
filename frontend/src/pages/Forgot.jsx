import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Lock, Mail, MailCheck } from 'lucide-react'
import { Backdrop, Mascot, Petals } from '../components/ui'
import { LangSwitch, useLang } from '../learn/lang'
import { useAuth } from '../learn/auth'
import { api } from '../learn/api'
import Slingshot, { isStrong } from '../learn/Slingshot'
import CodeBoxes from '../learn/CodeBoxes'

export default function Forgot() {
  const { L } = useLang()
  const { resetPassword } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState('email') // email | code | checking | password
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [bad, setBad] = useState(false)
  const sling = useRef(null)

  const send = async (e) => {
    e?.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try { await api('/auth/forgot', { method: 'POST', body: { email } }); setCode(''); setStep('code') } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  // Checks the code as soon as all six digits are in.
  useEffect(() => {
    if (step !== 'code' || code.replace(/\s/g, '').length !== 6) return
    setStep('checking'); setError('')
    const wait = new Promise((r) => setTimeout(r, 1100)) // long enough to see it happen
    Promise.all([api('/auth/reset/check', { method: 'POST', body: { email, code } }), wait])
      .then(() => setStep('password'))
      .catch(async (err) => { await wait; setStep('code'); setError(err.message); setBad(true); setCode(''); setTimeout(() => setBad(false), 500) })
  }, [code, step, email])

  const save = async (e) => {
    e.preventDefault(); if (busy) return; setError('')
    if (!isStrong(pw)) {
      await sling.current?.fling(); setPw('')
      setError(L('Weak passwords get thrown out! Use 8 or more characters with a mix of letters, numbers or symbols.', 'Les mots de passe faibles sont éjectés ! Utilisez 8 caractères ou plus, avec lettres, chiffres ou symboles.'))
      return
    }
    setBusy(true)
    try { await resetPassword(email, code, pw); await sling.current?.ring(); navigate('/learn', { replace: true }) } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="relative grid min-h-[100dvh] place-items-center px-4 py-10">
      <Backdrop />
      <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
        <Link to="/login" className="liquid grid h-11 w-11 place-items-center rounded-full" aria-label={L('Back to sign in', 'Retour à la connexion')}><ArrowLeft size={20} /></Link>
        <LangSwitch />
      </div>

      <div className="w-full max-w-[440px] animate-page-in">
        <div className="liquid liquid-strong rounded-[36px] px-6 py-8 text-center sm:px-8">
          {step === 'email' && (
            <form onSubmit={send} noValidate>
              <Mascot mood="sad" className="mx-auto h-24 w-24" />
              <h1 className="mt-2 text-[26px] font-extrabold text-sea-ink">{L('Forgot your password?', 'Mot de passe oublié ?')}</h1>
              <p className="mt-1 text-[14.5px] text-ink-soft">{L('No worries. We’ll email you a 6-digit code.', 'Pas de souci. Nous vous envoyons un code à 6 chiffres.')}</p>
              <label className="mt-6 block text-left">
                <span className="label">{L('Email', 'E-mail')}</span>
                <span className="relative block">
                  <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-muted" />
                  <input className="input !rounded-[20px] !py-3.5 pl-11" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
                </span>
              </label>
              {error && <p role="alert" className="mt-4 rounded-2xl bg-bad-soft px-4 py-3 text-[14px] font-semibold text-bad-deep">{error}</p>}
              <button className="btn-primary btn-lg mt-5 w-full" disabled={!email} aria-busy={busy}>
                {busy ? <><Petals className="h-6 w-6" />{L('Sending code…', 'Envoi du code…')}</> : <>{L('Send me a code', 'Envoyer un code')}<ArrowRight size={18} /></>}
              </button>
            </form>
          )}

          {(step === 'code' || step === 'checking') && (
            <div>
              <span className="liquid liquid-sea mx-auto grid h-20 w-20 place-items-center rounded-[26px] text-sea-deep">
                {step === 'checking' ? <Petals className="h-12 w-12" /> : <MailCheck size={38} />}
              </span>
              <h1 className="mt-4 text-[26px] font-extrabold text-sea-ink">{step === 'checking' ? L('Checking your code', 'Vérification du code') : L('Check your email', 'Regardez vos e-mails')}</h1>
              <p className="mt-1 text-[14.5px] text-ink-soft">{L('Enter the 6-digit code we sent to', 'Entrez le code à 6 chiffres envoyé à')} <strong className="text-ink">{email}</strong></p>
              <div className="mt-6"><CodeBoxes value={code} onChange={setCode} bad={bad} disabled={step === 'checking'} /></div>
              {error && <p role="alert" className="mt-4 rounded-2xl bg-bad-soft px-4 py-3 text-[14px] font-semibold text-bad-deep">{error}</p>}
              <button type="button" onClick={send} disabled={busy || step === 'checking'} className="mt-5 text-[14px] font-bold text-sea-text hover:underline">
                {busy ? L('Sending…', 'Envoi…') : L('Send a new code', 'Renvoyer un code')}
              </button>
            </div>
          )}

          {step === 'password' && (
            <form onSubmit={save} noValidate>
              <Mascot mood="happy" className="mx-auto h-24 w-24" />
              <h1 className="mt-2 text-[26px] font-extrabold text-sea-ink">{L('Choose a new password', 'Nouveau mot de passe')}</h1>
              <label className="mt-6 block text-left">
                <span className="label">{L('New password', 'Nouveau mot de passe')}</span>
                <span className="relative block">
                  <Lock size={18} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-muted" />
                  <input className="input !rounded-[20px] !py-3.5 pl-11" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
                </span>
                <div className="mt-2"><Slingshot ref={sling} value={pw} /></div>
              </label>
              {error && <p role="alert" className="mt-4 rounded-2xl bg-bad-soft px-4 py-3 text-[14px] font-semibold text-bad-deep">{error}</p>}
              <button className="btn-primary btn-lg mt-5 w-full" aria-busy={busy}>
                {busy ? <><Petals className="h-6 w-6" />{L('Saving…', 'Enregistrement…')}</> : <>{L('Save and sign in', 'Enregistrer et se connecter')}<ArrowRight size={18} /></>}
              </button>
            </form>
          )}
        </div>
        <p className="mt-5 text-center"><Link to="/login" className="text-[14px] font-bold text-sea-text hover:underline">{L('Back to sign in', 'Retour à la connexion')}</Link></p>
      </div>
    </div>
  )
}
