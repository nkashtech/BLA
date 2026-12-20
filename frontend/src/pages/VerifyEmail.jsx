import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { Backdrop, Mascot, Mark } from '../components/ui'
import { LangSwitch, useLang } from '../learn/lang'
import { useAuth } from '../learn/auth'
import PinStep from '../learn/PinStep'

// After sign-up (or from Settings): confirm the email address with the PIN we sent.
export default function VerifyEmail() {
  const [params] = useSearchParams()
  const { user, ready, verifyEmail, sendVerify } = useAuth()
  const { L } = useLang()
  const navigate = useNavigate()
  const [done, setDone] = useState(false)
  const next = params.get('next') || '/learn'

  if (ready && !user) return <Navigate to="/login?next=/verify-email" replace />
  if (!user) return null

  return (
    <div className="relative grid min-h-[100dvh] place-items-center px-4 py-10">
      <Backdrop />
      <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
        <Link to="/" aria-label={L('Home', 'Accueil')}><Mark className="h-10 w-10" /></Link>
        <LangSwitch />
      </div>
      <div className="w-full max-w-[440px] animate-page-in">
        <div className="liquid liquid-strong rounded-[36px] px-6 py-8 sm:px-8">
          {done || user.emailVerified ? (
            <div className="text-center">
              <Mascot mood="cheer" className="mx-auto h-28 w-28 animate-hop" />
              <h1 className="mt-3 text-[26px] font-extrabold text-sea-ink">{L('Email verified!', 'E-mail vérifié !')}</h1>
              <p className="mt-1 flex items-center justify-center gap-1.5 text-[14.5px] font-semibold text-ok-deep"><ShieldCheck size={17} />{user.email}</p>
              <p className="mt-2 text-[14px] text-ink-soft">{L('You can now turn on two-step sign-in and daily reminders in Settings.', 'Vous pouvez activer la connexion en deux étapes et les rappels dans les réglages.')}</p>
              <button type="button" onClick={() => navigate(next, { replace: true })} className="btn-primary btn-lg mt-6 w-full">{L('Continue', 'Continuer')}<ArrowRight size={18} /></button>
            </div>
          ) : (
            <>
              <p className="mb-4 text-center text-[11.5px] font-extrabold uppercase tracking-[0.18em] text-sand-deep">{L('One last step', 'Dernière étape')}</p>
              <PinStep email={user.email} title={L('Verify your email', 'Vérifiez votre e-mail')} onSubmit={async (code) => { await verifyEmail(code); setDone(true) }} onResend={sendVerify} />
              <Link to={next} className="mt-4 block text-center text-[14px] font-bold text-ink-muted hover:underline">{L('Do this later', 'Plus tard')}</Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
