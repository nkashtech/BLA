import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Bell, BellRing, BookOpen, Download, KeyRound, LogOut, Mail, Mic, Palette, ShieldCheck, ShieldAlert, Smartphone, Trash2, User, Volume2 } from 'lucide-react'
import { Mascot, ThemeSwitch } from '../../components/ui'
import { LangSwitch, useLang } from '../../learn/lang'
import { useProgress } from '../../learn/store'
import { useAuth } from '../../learn/auth'
import { api } from '../../learn/api'
import { setToken } from '../../learn/api'
import GetApp from '../../learn/GetApp'
import { useClips } from '../../learn/speech'
import { disableLocal, disableWebPush, enableLocal, enableWebPush, localOn, native, sendTestPush, webPushOn, webPushSupport } from '../../learn/push'

const GOALS = [10, 20, 30, 50]

function Section({ icon: I, title, children }) {
  return (
    <section className="card !p-0">
      <h2 className="flex items-center gap-2.5 px-5 pt-5 text-[17px] font-extrabold text-sea-ink">
        <span className="liquid liquid-sea grid h-9 w-9 place-items-center rounded-xl text-sea-text"><I size={17} /></span>{title}
      </h2>
      <div className="mt-2 divide-y divide-ink/[.07] px-5 pb-2">{children}</div>
    </section>
  )
}

function Row({ label, hint, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4">
      <span className="min-w-0 flex-1"><span className="block font-bold text-ink">{label}</span>{hint && <span className="block text-[13px] text-ink-muted">{hint}</span>}</span>
      {children}
    </div>
  )
}

export function Toggle({ on, onChange, label, disabled }) {
  return (
    <button
      type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      className={`relative h-8 w-14 shrink-0 rounded-full shadow-[inset_0_1px_3px_rgb(var(--shadow)/.2)] transition disabled:opacity-40 ${on ? 'bg-ok' : 'bg-ink/15'}`}
    >
      <span className={`liquid liquid-strong absolute top-1 h-6 w-6 rounded-full !bg-white transition-all duration-300 ease-spring ${on ? 'left-7' : 'left-1'}`} />
    </button>
  )
}

// Push notifications: from the server on the website (needs an account), scheduled on the phone in the Android app.
function PushRow() {
  const { state, setSetting } = useProgress()
  const { user } = useAuth()
  const { L, lang } = useLang()
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const support = webPushSupport()
  useEffect(() => { (native ? localOn().then((g) => g && state.settings.notify !== false) : webPushOn()).then(setOn).catch(() => {}) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const flip = async (v) => {
    setBusy(true)
    try {
      if (native) {
        if (v && !(await enableLocal())) throw new Error(L('Allow notifications for Bethel Lingua in your phone settings.', 'Autorisez les notifications de Bethel Lingua dans les réglages du téléphone.'))
        if (!v) await disableLocal()
        setSetting('notify', v)
      } else if (v) await enableWebPush(lang)
      else await disableWebPush()
      setOn(v)
      toast.success(v ? L('Notifications on 🔔', 'Notifications activées 🔔') : L('Notifications off', 'Notifications désactivées'))
    } catch (err) { toast.error(err.message) } finally { setBusy(false) }
  }
  const test = async () => {
    try { await sendTestPush(lang); toast.success(L('Sent! It should arrive in a moment.', 'Envoyée ! Elle arrive dans un instant.')) } catch (err) { toast.error(err.message) }
  }

  const label = L('Push notifications', 'Notifications push')
  if (native) {
    return (
      <>
        <Row label={label} hint={L('A daily nudge on this phone, skipped on days you have already practised.', 'Un petit rappel quotidien sur ce téléphone, sauté les jours où vous avez déjà pratiqué.')}>
          <Toggle on={on} disabled={busy} onChange={flip} label={label} />
        </Row>
        {on && (
          <Row label={L('Reminder time', 'Heure du rappel')}>
            <input type="time" className="input !w-auto !py-2" value={state.settings.remindAt || '18:00'} onChange={(e) => e.target.value && setSetting('remindAt', e.target.value)} />
          </Row>
        )}
      </>
    )
  }
  if (support === 'ios-install') {
    return <Row label={label} hint={L('On iPhone and iPad: tap Share, then “Add to Home Screen”, open Bethel Lingua from there and turn this on.', 'Sur iPhone et iPad : touchez Partager, puis « Sur l’écran d’accueil », ouvrez Bethel Lingua depuis là et activez ceci.')}><BellRing size={20} className="text-ink-muted" /></Row>
  }
  if (support !== 'ok') return <Row label={label} hint={L('This browser cannot show notifications. Try Chrome, Edge or Firefox.', 'Ce navigateur ne peut pas afficher de notifications. Essayez Chrome, Edge ou Firefox.')}><BellRing size={20} className="text-ink-muted" /></Row>
  if (!user) {
    return (
      <Row label={label} hint={L('Sign in so we know when you have practised: we only remind you on days you have not.', 'Connectez-vous pour que nous sachions quand vous avez pratiqué : nous ne vous rappelons que les jours sans pratique.')}>
        <Link to="/login?next=/learn/settings" className="btn-glass btn-sm">{L('Sign in', 'Connexion')}</Link>
      </Row>
    )
  }
  return (
    <Row label={label} hint={L('Around 5 pm (Central Africa Time) on days you have not practised yet, on this device.', 'Vers 17 h (heure d’Afrique centrale) les jours sans pratique, sur cet appareil.')}>
      <span className="flex items-center gap-2">
        {on && <button type="button" onClick={test} className="btn-glass btn-sm"><BellRing size={14} />{L('Test', 'Tester')}</button>}
        <Toggle on={on} disabled={busy} onChange={flip} label={label} />
      </span>
    </Row>
  )
}

export default function Settings() {
  const { state, setGoal, setSetting, reset } = useProgress()
  const { user, logout, changePassword, updateSettings, deleteAccount, rename } = useAuth()
  const { L } = useLang()
  const navigate = useNavigate()
  const [pw, setPw] = useState(null) // { current, next } while changing the password
  const [del, setDel] = useState(null) // password typed to delete the account
  const [name, setName] = useState(user?.name || '')
  const [confirmReset, setConfirmReset] = useState(false)
  const verified = !!user?.emailVerified
  const clips = useClips()
  const voices = [...new Set(Object.values(clips).flatMap((m) => Object.values(m)).map((c) => c?.who).filter(Boolean))]

  const toggle = async (k, v) => {
    try { await updateSettings({ [k]: v }); toast.success(v ? L('Turned on', 'Activé') : L('Turned off', 'Désactivé')) } catch (err) { toast.error(err.message) }
  }
  const savePw = async (e) => {
    e.preventDefault()
    try { await changePassword(pw.current, pw.next); toast.success(L('Password changed. Other devices are signed out.', 'Mot de passe modifié. Les autres appareils sont déconnectés.')); setPw(null) } catch (err) { toast.error(err.message) }
  }
  const everywhere = async () => {
    try { const { token } = await api('/auth/logout-everywhere', { method: 'POST' }); setToken(token); toast.success(L('Signed out on every other device.', 'Déconnecté de tous les autres appareils.')) } catch (err) { toast.error(err.message) }
  }
  const removeAccount = async (e) => {
    e.preventDefault()
    try { await deleteAccount(del); toast(L('Your account was deleted.', 'Votre compte a été supprimé.')); navigate('/learn') } catch (err) { toast.error(err.message) }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <Link to="/learn/profile" className="liquid grid h-11 w-11 place-items-center rounded-full" aria-label={L('Back to profile', 'Retour au profil')}><ArrowLeft size={20} /></Link>
        <h1 className="text-[30px] font-extrabold text-sea-ink">{L('Settings', 'Réglages')}</h1>
      </div>

      {/* Account */}
      {user ? (
        <Section icon={User} title={L('Account', 'Compte')}>
          <Row label={L('Name', 'Nom')}>
            <form onSubmit={async (e) => { e.preventDefault(); try { await rename(name.trim()); toast.success(L('Saved', 'Enregistré')) } catch (err) { toast.error(err.message) } }} className="flex w-full gap-2 sm:w-auto">
              <input className="input !py-2" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label={L('Name', 'Nom')} />
              <button className="btn-glass btn-sm" disabled={!name.trim() || name.trim() === user.name}>{L('Save', 'OK')}</button>
            </form>
          </Row>
          <Row label={L('Email', 'E-mail')} hint={user.email}>
            {verified ? (
              <span className="chip text-ok-deep"><ShieldCheck size={15} />{L('Verified', 'Vérifié')}</span>
            ) : (
              <Link to="/verify-email?next=/learn/settings" className="btn-primary btn-sm"><Mail size={15} />{L('Verify now', 'Vérifier')}</Link>
            )}
          </Row>
          <Row label={L('Password', 'Mot de passe')} hint={L('Changing it signs out your other devices.', 'Le changer déconnecte vos autres appareils.')}>
            <button type="button" onClick={() => setPw(pw ? null : { current: '', next: '' })} className="btn-glass btn-sm"><KeyRound size={15} />{L('Change', 'Modifier')}</button>
            {pw && (
              <form onSubmit={savePw} className="grid w-full gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <input className="input" type="password" autoComplete="current-password" placeholder={L('Current password', 'Mot de passe actuel')} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
                <input className="input" type="password" autoComplete="new-password" placeholder={L('New password (8+)', 'Nouveau (8+)')} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
                <button className="btn-primary" disabled={pw.next.length < 8}>{L('Save', 'Enregistrer')}</button>
              </form>
            )}
          </Row>
          <Row label={L('Sign out', 'Déconnexion')}>
            <div className="flex gap-2">
              <button type="button" onClick={everywhere} className="btn-glass btn-sm">{L('Everywhere else', 'Ailleurs')}</button>
              <button type="button" onClick={logout} className="btn-glass btn-sm text-bad-deep"><LogOut size={15} />{L('Sign out', 'Se déconnecter')}</button>
            </div>
          </Row>
        </Section>
      ) : (
        <section className="liquid liquid-sea flex flex-col items-center gap-4 rounded-[30px] p-5 text-center sm:flex-row sm:text-left">
          <Mascot mood="happy" className="h-20 w-20 shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[19px] font-extrabold text-sea-ink">{L('Sign in for more settings', 'Connectez-vous pour plus de réglages')}</h2>
            <p className="mt-1 text-[13.5px] text-ink-soft">{L('Two-step sign-in, reminder emails and syncing need a free account.', 'La connexion en deux étapes, les rappels et la synchronisation demandent un compte gratuit.')}</p>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto">
            <Link to="/register?next=/learn/settings" className="btn-primary btn-sm">{L('Create account', 'Créer un compte')}</Link>
            <Link to="/login?next=/learn/settings" className="btn-glass btn-sm">{L('Sign in', 'Connexion')}</Link>
          </div>
        </section>
      )}

      {/* Security */}
      {user && (
        <Section icon={verified ? ShieldCheck : ShieldAlert} title={L('Security', 'Sécurité')}>
          <Row label={L('Two-step sign-in', 'Connexion en deux étapes')} hint={verified ? L('After your password, we email you a 6-digit code to finish signing in.', 'Après le mot de passe, nous vous envoyons un code à 6 chiffres pour finir la connexion.') : L('Verify your email first to turn this on.', 'Vérifiez d’abord votre e-mail pour l’activer.')}>
            <Toggle on={user.twoFactor} disabled={!verified} onChange={(v) => toggle('twoFactor', v)} label={L('Two-step sign-in', 'Connexion en deux étapes')} />
          </Row>
        </Section>
      )}

      {/* Notifications */}
      <Section icon={Bell} title={L('Notifications and reminders', 'Notifications et rappels')}>
        <PushRow />
        {user && (
          <Row label={L('Daily reminder email', 'Rappel quotidien par e-mail')} hint={verified ? L('At 5 pm (Central Africa Time) if you have not practised yet that day.', 'À 17 h (heure d’Afrique centrale) si vous n’avez pas encore pratiqué ce jour-là.') : L('Verify your email first to get reminders.', 'Vérifiez d’abord votre e-mail pour recevoir des rappels.')}>
            <Toggle on={user.reminders && verified} disabled={!verified} onChange={(v) => toggle('reminders', v)} label={L('Daily reminder email', 'Rappel quotidien')} />
          </Row>
        )}
        <Row label={L('Streak reminder in the app', 'Rappel de série dans l’app')} hint={L('A gentle note on the Learn page when today’s lesson is not done.', 'Une petite note sur la page Apprendre quand la leçon du jour n’est pas faite.')}>
          <Toggle on={state.settings.nudge !== false} onChange={(v) => setSetting('nudge', v)} label={L('Streak reminder', 'Rappel de série')} />
        </Row>
      </Section>

      {/* Learning */}
      <Section icon={BookOpen} title={L('Learning', 'Apprentissage')}>
        <div className="py-4">
          <span className="block font-bold text-ink">{L('Daily goal', 'Objectif quotidien')}</span>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {GOALS.map((g) => <button key={g} type="button" onClick={() => setGoal(g)} className={`tile py-2 text-[14px] font-bold ${state.goal === g ? 'tile-on' : ''}`}>{g} XP</button>)}
          </div>
        </div>
        <Row label={L('Sound effects', 'Effets sonores')}><Toggle on={state.settings.sound} onChange={(v) => setSetting('sound', v)} label={L('Sound effects', 'Effets sonores')} /></Row>
        <Row label={L('Speaking exercises', 'Exercices de prononciation')} hint={L('Say phrases aloud; uses the microphone.', 'Dire des phrases à voix haute ; utilise le micro.')}><Toggle on={state.settings.mic !== false} onChange={(v) => setSetting('mic', v)} label={L('Speaking exercises', 'Prononciation')} /></Row>
        <Row label={L('Hearts', 'Cœurs')} hint={L('Turn off for a classroom: mistakes cost nothing.', 'À désactiver en classe : les erreurs ne coûtent rien.')}><Toggle on={state.settings.hearts} onChange={(v) => setSetting('hearts', v)} label={L('Hearts', 'Cœurs')} /></Row>
      </Section>

      {/* Audio */}
      <Section icon={Volume2} title={L('Pronunciation audio', 'Audio de prononciation')}>
        <Row label={L('Record the words', 'Enregistrer les mots')} hint={L('Native speakers: read each word in your own voice and accent for other learners.', 'Locuteurs natifs : lisez chaque mot avec votre voix et votre accent pour les autres apprenants.')}>
          <Link to="/learn/record" className="btn-glass btn-sm"><Mic size={15} />{L('Open', 'Ouvrir')}</Link>
        </Row>
        <div className="py-4 text-[13px] text-ink-muted">
          <span className="block font-bold text-ink">{L('Voices', 'Voix')}</span>
          {voices.length > 0 && <span className="mt-1 block">{L('Recorded by', 'Enregistré par')} {voices.join(' · ')}.</span>}
          <span className="mt-1 block">{L('Other Lingala and Swahili words: voices generated with the OpenBible models (CC BY-SA 4.0). Other languages: your device’s own voice.', 'Autres mots en lingala et en swahili : voix générées avec les modèles OpenBible (CC BY-SA 4.0). Autres langues : la voix de votre appareil.')}</span>
        </div>
      </Section>

      {/* Appearance */}
      <Section icon={Palette} title={L('Look and language', 'Apparence et langue')}>
        <Row label={L('Theme', 'Thème')}><ThemeSwitch /></Row>
        <Row label={L('Site language', 'Langue du site')} hint={L('Meanings are shown in this language.', 'Les sens sont donnés dans cette langue.')}><LangSwitch /></Row>
      </Section>

      {/* The app */}
      <GetApp />

      {/* Data */}
      <Section icon={Trash2} title={L('Data', 'Données')}>
        <Row label={L('Start over on this device', 'Tout recommencer sur cet appareil')} hint={L('Clears the progress saved in this browser.', 'Efface les progrès enregistrés dans ce navigateur.')}>
          {confirmReset ? (
            <span className="flex gap-2">
              <button type="button" onClick={() => setConfirmReset(false)} className="btn-glass btn-sm">{L('Cancel', 'Annuler')}</button>
              <button type="button" onClick={() => { reset(); toast(L('Progress cleared', 'Progrès effacés')) }} className="btn-bad btn-sm">{L('Clear', 'Effacer')}</button>
            </span>
          ) : <button type="button" onClick={() => setConfirmReset(true)} className="btn-glass btn-sm text-bad-deep">{L('Reset', 'Réinitialiser')}</button>}
        </Row>
        {user && (
          <Row label={L('Delete my account', 'Supprimer mon compte')} hint={L('Removes your account and saved progress for good.', 'Supprime définitivement votre compte et vos progrès.')}>
            {del === null ? (
              <button type="button" onClick={() => setDel('')} className="btn-glass btn-sm text-bad-deep"><Trash2 size={15} />{L('Delete', 'Supprimer')}</button>
            ) : (
              <form onSubmit={removeAccount} className="flex w-full gap-2">
                <input className="input !py-2" type="password" autoComplete="current-password" placeholder={L('Your password to confirm', 'Votre mot de passe pour confirmer')} value={del} onChange={(e) => setDel(e.target.value)} />
                <button className="btn-bad btn-sm" disabled={!del}>{L('Delete for good', 'Supprimer')}</button>
              </form>
            )}
          </Row>
        )}
      </Section>
      <p className="pb-4 text-center text-[12px] text-ink-muted"><Smartphone size={12} className="mr-1 inline" />Bethel Lingua · <Download size={12} className="mx-1 inline" />{L('Your progress is also kept on this device.', 'Vos progrès sont aussi gardés sur cet appareil.')}</p>
    </div>
  )
}
