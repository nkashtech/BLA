import { useEffect, useState } from 'react'
import { MailCheck } from 'lucide-react'
import { Petals } from '../components/ui'
import { useLang } from './lang'
import CodeBoxes from './CodeBoxes'

// "Check your email": six boxes for a PIN, checked as soon as the last digit is in.
// onSubmit(code) resolves when right and throws (with a message) when wrong. onResend sends a new PIN.
export default function PinStep({ email, title, onSubmit, onResend }) {
  const { L } = useLang()
  const [code, setCode] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [bad, setBad] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (checking || code.replace(/\s/g, '').length !== 6) return
    setChecking(true); setError('')
    const wait = new Promise((r) => setTimeout(r, 900)) // long enough to see it happen
    Promise.all([onSubmit(code), wait])
      .catch(async (err) => { await wait; setError(err.message); setBad(true); setCode(''); setTimeout(() => setBad(false), 500) })
      .finally(() => setChecking(false))
  }, [code]) // eslint-disable-line react-hooks/exhaustive-deps

  const resend = async () => {
    setError('')
    try { await onResend(); setSent(true); setTimeout(() => setSent(false), 4000) } catch (err) { setError(err.message) }
  }

  return (
    <div className="text-center">
      <span className="liquid liquid-sea mx-auto grid h-20 w-20 place-items-center rounded-[26px] text-sea-deep">
        {checking ? <Petals className="h-12 w-12" /> : <MailCheck size={38} />}
      </span>
      <h1 className="mt-4 text-[26px] font-extrabold leading-tight text-sea-ink">{checking ? L('Checking your code', 'Vérification du code') : title || L('Check your email', 'Regardez vos e-mails')}</h1>
      <p className="mt-1 text-[14.5px] text-ink-soft">{L('Enter the 6-digit code we sent to', 'Entrez le code à 6 chiffres envoyé à')} <strong className="break-all text-ink">{email}</strong></p>
      <div className="mt-6"><CodeBoxes value={code} onChange={setCode} bad={bad} disabled={checking} /></div>
      {error && <p role="alert" className="mt-4 rounded-2xl bg-bad-soft px-4 py-3 text-[14px] font-semibold text-bad-deep">{error}</p>}
      {sent && <p className="mt-4 rounded-2xl bg-ok-soft px-4 py-3 text-[14px] font-semibold text-ok-deep">{L('A new code is on its way.', 'Un nouveau code arrive.')}</p>}
      {onResend && (
        <button type="button" onClick={resend} disabled={checking} className="mt-5 text-[14px] font-bold text-sea-text hover:underline">
          {L('Send a new code', 'Renvoyer un code')}
        </button>
      )}
      <p className="mt-2 text-[12.5px] text-ink-muted">{L('The code works for 15 minutes. Check your spam folder if it does not arrive.', 'Le code est valable 15 minutes. Regardez dans les indésirables s’il n’arrive pas.')}</p>
    </div>
  )
}
