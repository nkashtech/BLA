import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import toast from 'react-hot-toast'
import { Camera, Check, Lock, Trash2, X } from 'lucide-react'
import Avatar, { shrinkPhoto } from '../components/Avatar'
import { AVATARS, BGS, COUNTRIES, COVERS, FRAMES, REASONS, flagOf } from '../content/profile'
import { languages } from '../content/courses'
import { useLang } from './lang'
import { achievements, useProgress } from './store'

// The profile editor: a sheet that rises from the bottom on phones and floats in the middle on computers.
export default function ProfileEditor({ onClose }) {
  const { state, setProfile, setName } = useProgress()
  const { L, lang } = useLang()
  const [p, setP] = useState(state.profile)
  const [name, setNameLocal] = useState(state.name)
  const [tab, setTab] = useState('look')
  const file = useRef(null)
  const earned = new Set(achievements(state).filter((a) => a.have >= a.need).map((a) => a.id))
  const set = (patch) => setP((x) => ({ ...x, ...patch }))

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [onClose])

  const pick = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!f.type.startsWith('image/')) { toast.error(L('Please choose a picture.', 'Choisissez une image.')); return }
    try { set({ photo: await shrinkPhoto(f) }) } catch { toast.error(L('That picture could not be opened.', 'Cette image n’a pas pu être ouverte.')) }
  }
  const save = () => {
    setProfile({ ...p, bio: (p.bio || '').trim().slice(0, 160) })
    if (name.trim() && name.trim() !== state.name) setName(name.trim())
    toast.success(L('Profile saved', 'Profil enregistré'), { icon: '✨' })
    onClose()
  }
  const toggle = (key, id, max = 4) => set({ [key]: (p[key] || []).includes(id) ? p[key].filter((x) => x !== id) : [...(p[key] || []), id].slice(-max) })

  const TABS = [['look', L('Look', 'Style')], ['about', L('About me', 'À propos')]]

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={L('Edit profile', 'Modifier le profil')}>
      <button type="button" aria-label={L('Close', 'Fermer')} onClick={onClose} className="absolute inset-0 bg-sea-ink/30 backdrop-blur-sm" />
      <div className="liquid liquid-strong relative flex max-h-[92dvh] w-full max-w-xl animate-sheet-up flex-col overflow-hidden rounded-t-[34px] sm:animate-pop sm:rounded-[34px]">
        <div className="flex items-center gap-3 px-5 pb-3 pt-5">
          <h2 className="flex-1 text-[22px] font-extrabold text-sea-ink">{L('Edit profile', 'Modifier le profil')}</h2>
          <button type="button" onClick={onClose} className="btn-glass h-10 w-10 !rounded-full !p-0" aria-label={L('Close', 'Fermer')}><X size={18} /></button>
        </div>

        {/* Live preview */}
        <div className="mx-5 flex items-center gap-4 rounded-[26px] p-4" style={{ background: COVERS.find((c) => c.id === p.cover)?.css }}>
          <Avatar look={p} photo={p.photo} name={name} size={76} />
          <div className="min-w-0 flex-1 text-white drop-shadow">
            <p className="truncate text-[20px] font-extrabold">{name || L('Learner', 'Élève')} {flagOf(p.country)}</p>
            <p className="line-clamp-2 text-[13px] opacity-90">{p.bio || L('Your bio appears here', 'Votre bio apparaît ici')}</p>
          </div>
        </div>

        <div className="mx-5 mt-4 grid grid-cols-2 gap-1 rounded-full bg-ink/[.06] p-1" role="tablist">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`rounded-full py-2 text-[14px] font-bold transition ${tab === id ? 'bg-white text-sea-text shadow-soft dark:bg-white/15' : 'text-ink-muted'}`}>{label}</button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4 pt-4">
          {tab === 'look' ? (
            <div className="space-y-6">
              <section>
                <h3 className="eyebrow">{L('Photo', 'Photo')}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" onClick={() => file.current?.click()} className="btn-glass btn-sm"><Camera size={15} />{p.photo ? L('Change photo', 'Changer la photo') : L('Use a photo', 'Mettre une photo')}</button>
                  {p.photo && <button type="button" onClick={() => set({ photo: null })} className="btn-glass btn-sm text-bad-deep"><Trash2 size={15} />{L('Use an animal instead', 'Plutôt un animal')}</button>}
                  <input ref={file} type="file" accept="image/*" className="hidden" onChange={pick} />
                </div>
              </section>

              <section className={p.photo ? 'opacity-50' : ''}>
                <h3 className="eyebrow">{L('Animal friend', 'Animal compagnon')}</h3>
                <div className="mt-2 grid grid-cols-6 gap-2 sm:grid-cols-8">
                  {AVATARS.map((a) => (
                    <button key={a.id} type="button" onClick={() => set({ avatar: a.id, photo: null })} aria-label={a.id} aria-pressed={p.avatar === a.id && !p.photo}
                      className={`grid aspect-square place-items-center rounded-2xl text-[26px] transition hover:scale-110 hover:animate-wiggle ${p.avatar === a.id && !p.photo ? 'bg-sea-soft ring-2 ring-sea' : 'bg-ink/[.04]'}`}>
                      {a.emoji}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="eyebrow">{L('Colour', 'Couleur')}</h3>
                <div className="mt-2 flex flex-wrap gap-2.5">
                  {BGS.map((b) => (
                    <button key={b.id} type="button" onClick={() => set({ bg: b.id })} aria-label={b.id} aria-pressed={p.bg === b.id}
                      className={`grid h-10 w-10 place-items-center rounded-full transition hover:scale-110 ${p.bg === b.id ? 'ring-2 ring-sea ring-offset-2 ring-offset-transparent' : ''}`}
                      style={{ background: `linear-gradient(145deg, rgb(${b.from}), rgb(${b.to}))` }}>
                      {p.bg === b.id && <Check size={16} className="text-white" strokeWidth={3} />}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="eyebrow">{L('Frame', 'Cadre')}</h3>
                <p className="mt-1 text-[12.5px] text-ink-muted">{L('Frames are earned with achievements.', 'Les cadres se gagnent avec les succès.')}</p>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {FRAMES.map((f) => {
                    const open = !f.need || earned.has(f.need)
                    return (
                      <button key={f.id} type="button" disabled={!open} onClick={() => set({ frame: f.id })} aria-pressed={p.frame === f.id}
                        className={`flex flex-col items-center gap-1.5 rounded-2xl p-2 transition ${p.frame === f.id ? 'bg-sea-soft ring-2 ring-sea' : 'bg-ink/[.04]'} ${open ? 'hover:-translate-y-0.5' : 'opacity-50'}`}>
                        <span className="relative">
                          <Avatar look={{ ...p, frame: f.id }} photo={p.photo} size={44} />
                          {!open && <span className="absolute inset-0 grid place-items-center rounded-full bg-ink/40 text-white"><Lock size={16} /></span>}
                        </span>
                        <span className="text-[11.5px] font-bold">{lang === 'fr' ? f.fr : f.en}</span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section>
                <h3 className="eyebrow">{L('Cover', 'Bannière')}</h3>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {COVERS.map((c) => (
                    <button key={c.id} type="button" onClick={() => set({ cover: c.id })} aria-pressed={p.cover === c.id}
                      className={`h-14 rounded-2xl text-[12px] font-extrabold text-white drop-shadow transition hover:-translate-y-0.5 ${p.cover === c.id ? 'ring-2 ring-sea ring-offset-2' : ''}`} style={{ background: c.css }}>
                      {lang === 'fr' ? c.fr : c.en}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-6">
              <label className="block">
                <span className="eyebrow">{L('Name', 'Nom')}</span>
                <input className="input mt-2" value={name} onChange={(e) => setNameLocal(e.target.value)} maxLength={40} />
              </label>
              <label className="block">
                <span className="eyebrow">{L('Bio', 'Bio')}</span>
                <textarea className="input mt-2 min-h-[88px] resize-none" maxLength={160} value={p.bio || ''} onChange={(e) => set({ bio: e.target.value })}
                  placeholder={L('A line about you, e.g. “Learning Lingala to chat with my grandmother 💛”', 'Une phrase sur vous, p. ex. « J’apprends le lingala pour parler avec ma grand-mère 💛 »')} />
                <span className="mt-1 block text-right text-[11.5px] text-ink-muted">{(p.bio || '').length}/160</span>
              </label>
              <label className="block">
                <span className="eyebrow">{L('Country', 'Pays')}</span>
                <select className="input mt-2" value={p.country || ''} onChange={(e) => set({ country: e.target.value })}>
                  <option value="">{L('Rather not say', 'Je préfère ne pas dire')}</option>
                  {COUNTRIES.map(([c, en, fr]) => <option key={c} value={c}>{flagOf(c)} {lang === 'fr' ? fr : en}</option>)}
                </select>
              </label>
              <section>
                <h3 className="eyebrow">{L('Why I’m learning (up to 4)', 'Pourquoi j’apprends (jusqu’à 4)')}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {REASONS.map((r) => {
                    const on = (p.reasons || []).includes(r.id)
                    return <button key={r.id} type="button" onClick={() => toggle('reasons', r.id)} aria-pressed={on} className={`chip transition ${on ? '!bg-sea !text-white' : ''}`}>{r.emoji} {lang === 'fr' ? r.fr : r.en}</button>
                  })}
                </div>
              </section>
              <section>
                <h3 className="eyebrow">{L('I already speak', 'Je parle déjà')}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {languages.map((l) => {
                    const on = (p.speaks || []).includes(l.code)
                    return <button key={l.code} type="button" onClick={() => toggle('speaks', l.code, 6)} aria-pressed={on} className={`chip transition ${on ? '!bg-sea !text-white' : ''}`}>{l.native}</button>
                  })}
                </div>
              </section>
            </div>
          )}
        </div>

        <div className="safe-b flex gap-2 border-t border-ink/[.07] px-5 pb-5 pt-3">
          <button type="button" onClick={onClose} className="btn-glass flex-1">{L('Cancel', 'Annuler')}</button>
          <button type="button" onClick={save} className="btn-primary flex-[2]">{L('Save', 'Enregistrer')}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
