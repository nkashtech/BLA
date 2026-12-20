import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Check, Download, Mic, Play, Square, Trash2, UserRound, Volume2 } from 'lucide-react'
import { languages, units } from '../../content/courses'
import { LangBadge, Mascot } from '../../components/ui'
import { useLang } from '../../learn/lang'
import { useProgress } from '../../learn/store'
import { clipInfo, speak, useClips } from '../../learn/speech'
import { allTakes, dropTake, record, saveTake, zip } from '../../learn/recorder'

// The recording studio: a native speaker reads every word of a course aloud, so learners hear a real person.
// Takes stay on this device until "Download" makes a .zip; scripts/import-audio.mjs adds it to the site.
const ITEMS = units.flatMap((u) => u.items)
const META = 'lingua-recorder' // speaker name and town, kept between visits

export default function Record() {
  const { L, lang } = useLang()
  const { state } = useProgress()
  useClips()
  const [code, setCode] = useState(state.course === 'ln' || state.course === 'sw' ? state.course : 'ln')
  const [takes, setTakes] = useState({}) // "<code>/<id>" → Blob
  const [busy, setBusy] = useState(null) // id being recorded
  const [meta, setMeta] = useState(() => { try { return JSON.parse(localStorage.getItem(META)) || {} } catch { return {} } })
  const rec = useRef(null)
  const audio = useRef(null)
  const ml = lang === 'fr' ? 'fr' : 'en'

  useEffect(() => { allTakes().then(setTakes).catch(() => toast.error(L('This browser cannot keep recordings.', 'Ce navigateur ne peut pas garder d’enregistrements.'))) }, [])
  useEffect(() => { localStorage.setItem(META, JSON.stringify(meta)) }, [meta])

  const mine = ITEMS.filter((it) => takes[`${code}/${it.id}`])
  const human = ITEMS.filter((it) => clipInfo(it[code], code)?.who)

  const start = async (it) => {
    if (busy) return
    try {
      rec.current = await record()
      setBusy(it.id)
    } catch {
      toast.error(L('Allow the microphone to record.', 'Autorisez le micro pour enregistrer.'))
    }
  }
  const stop = async (it) => {
    const r = rec.current; rec.current = null
    if (!r) return
    const blob = await r.stop()
    setBusy(null)
    const key = `${code}/${it.id}`
    await saveTake(key, blob)
    setTakes((t) => ({ ...t, [key]: blob }))
    play(blob)
  }
  const play = (blob) => {
    audio.current?.pause()
    const a = new Audio(URL.createObjectURL(blob))
    audio.current = a
    a.play().catch(() => {})
  }
  const remove = async (it) => {
    const key = `${code}/${it.id}`
    await dropTake(key)
    setTakes((t) => { const n = { ...t }; delete n[key]; return n })
  }
  const download = async () => {
    const files = await Promise.all(mine.map(async (it) => ({ name: `${code}/${it.id}.wav`, data: new Uint8Array(await takes[`${code}/${it.id}`].arrayBuffer()) })))
    const info = {
      language: code, speaker: meta.name.trim(), place: (meta.place || '').trim(), date: new Date().toISOString().slice(0, 10),
      licence: 'CC BY-SA 4.0', items: Object.fromEntries(mine.map((it) => [it.id, it[code]])),
    }
    files.push({ name: 'speaker.json', data: new TextEncoder().encode(JSON.stringify(info, null, 2)) })
    const url = URL.createObjectURL(zip(files))
    const a = document.createElement('a')
    a.href = url
    a.download = `lingua-${code}-${info.speaker.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }
  const ready = mine.length > 0 && (meta.name || '').trim() && meta.consent

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/learn/settings" className="liquid grid h-11 w-11 place-items-center rounded-full" aria-label={L('Back to settings', 'Retour aux réglages')}><ArrowLeft size={20} /></Link>
        <h1 className="text-[30px] font-extrabold text-sea-ink">{L('Record the words', 'Enregistrer les mots')}</h1>
      </div>

      <section className="liquid liquid-strong relative flex items-center gap-4 overflow-hidden rounded-[34px] p-6">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] text-ink-soft">
            {L('Are you a native speaker? Read each word aloud in your natural voice and accent, so learners hear a real person. Your recordings stay on this device until you download them.',
              'Vous êtes de langue maternelle ? Lisez chaque mot avec votre voix et votre accent naturels, pour que les apprenants entendent une vraie personne. Vos enregistrements restent sur cet appareil jusqu’au téléchargement.')}
          </p>
          <p className="mt-2 text-[13px] text-ink-muted">{L('Tip: a quiet room, phone 20 cm from your mouth, one clear reading of each word.', 'Conseil : une pièce calme, le téléphone à 20 cm de la bouche, une lecture claire par mot.')}</p>
        </div>
        <Mascot mood="happy" className="relative h-20 w-20 shrink-0" />
      </section>

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={L('Language', 'Langue')}>
        {languages.map((l) => (
          <button key={l.code} type="button" role="radio" aria-checked={code === l.code} onClick={() => setCode(l.code)}
            className={`${code === l.code ? 'btn-primary' : 'btn-glass'} btn-sm`}>
            <LangBadge code={l.code} size={22} />{l.native}
          </button>
        ))}
      </div>

      <section className="card space-y-3">
        <h2 className="flex items-center gap-2 text-[17px] font-extrabold text-sea-ink"><UserRound size={18} />{L('About you', 'À propos de vous')}</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <input className="input" placeholder={L('Your name (for the credits)', 'Votre nom (pour les crédits)')} value={meta.name || ''} onChange={(e) => setMeta({ ...meta, name: e.target.value })} maxLength={60} />
          <input className="input" placeholder={L('Your town, e.g. Kinshasa', 'Votre ville, p. ex. Kinshasa')} value={meta.place || ''} onChange={(e) => setMeta({ ...meta, place: e.target.value })} maxLength={60} />
        </div>
        <label className="flex items-start gap-2 text-[13.5px] text-ink-soft">
          <input type="checkbox" className="mt-1" checked={!!meta.consent} onChange={(e) => setMeta({ ...meta, consent: e.target.checked })} />
          {L('I agree that Bethel Lingua may use my recordings and share them under the CC BY-SA 4.0 licence, with my name in the credits.',
            'J’accepte que Bethel Lingua utilise mes enregistrements et les partage sous licence CC BY-SA 4.0, avec mon nom dans les crédits.')}
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13.5px] font-bold text-ink-muted">
            {L(`${mine.length} of ${ITEMS.length} recorded here · ${human.length} already spoken by a person on the site`, `${mine.length} sur ${ITEMS.length} enregistrés ici · ${human.length} déjà dits par une personne sur le site`)}
          </span>
          <button type="button" className="btn-primary btn-sm" disabled={!ready} onClick={download}><Download size={15} />{L('Download (.zip)', 'Télécharger (.zip)')}</button>
        </div>
      </section>

      <ul className="space-y-2.5">
        {ITEMS.map((it) => {
          const key = `${code}/${it.id}`
          const take = takes[key]
          const live = clipInfo(it[code], code)
          const on = busy === it.id
          return (
            <li key={it.id} className={`liquid flex items-center gap-3 rounded-[22px] px-4 py-3 ${on ? 'ring-2 ring-bad' : ''}`}>
              <span className="text-[26px] leading-none">{it.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-extrabold text-sea-ink">{it[code]}</span>
                <span className="block truncate text-[12.5px] text-ink-muted">
                  {it[ml]} · {live?.who ? L(`now: ${live.who}`, `actuel : ${live.who}`) : live ? L('now: generated voice', 'actuel : voix générée') : L('now: device voice', 'actuel : voix de l’appareil')}
                </span>
              </span>
              {!take && (
                <button type="button" className="btn-glass h-9 w-9 !rounded-xl !p-0" onClick={() => speak(it[code], code)} aria-label={L(`Hear the current audio: ${it[code]}`, `Écouter l’audio actuel : ${it[code]}`)}><Volume2 size={16} /></button>
              )}
              {take && !on && (
                <>
                  <span className="text-ok-deep" aria-label={L('Recorded', 'Enregistré')}><Check size={18} /></span>
                  <button type="button" className="btn-glass h-9 w-9 !rounded-xl !p-0" onClick={() => play(take)} aria-label={L(`Play your take: ${it[code]}`, `Écouter votre prise : ${it[code]}`)}><Play size={16} /></button>
                  <button type="button" className="btn-glass h-9 w-9 !rounded-xl !p-0" onClick={() => remove(it)} aria-label={L(`Delete your take: ${it[code]}`, `Supprimer votre prise : ${it[code]}`)}><Trash2 size={16} /></button>
                </>
              )}
              {on ? (
                <button type="button" className="btn-primary h-11 w-11 !rounded-2xl !bg-bad !p-0" onClick={() => stop(it)} aria-label={L('Stop recording', 'Arrêter l’enregistrement')}><Square size={18} /></button>
              ) : (
                <button type="button" className="btn-primary h-11 w-11 !rounded-2xl !p-0" disabled={!!busy} onClick={() => start(it)} aria-label={take ? L(`Record again: ${it[code]}`, `Réenregistrer : ${it[code]}`) : L(`Record: ${it[code]}`, `Enregistrer : ${it[code]}`)}><Mic size={18} /></button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
