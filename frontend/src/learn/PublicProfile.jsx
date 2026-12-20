import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Flame, Trophy, X, Zap } from 'lucide-react'
import Avatar from '../components/Avatar'
import { LangBadge, Mascot } from '../components/ui'
import { languageName } from '../content/courses'
import { REASONS, countryName, coverById, flagOf, levelOf, titleOf } from '../content/profile'
import { api } from './api'
import { useLang } from './lang'

// Another learner's profile, opened from the league: their cover, avatar, bio, level and languages.
// row: the league row tapped (shown at once); the full profile loads for real learners.
export default function PublicProfile({ row, onClose }) {
  const { L, lang } = useLang()
  const [p, setP] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    if (!row.id || row.sample) return
    api(`/users/${row.id}`).then((d) => setP(d.profile)).catch((e) => setError(e.message))
  }, [row])
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  const look = p?.look || row.look || {}
  const lv = p ? levelOf(p.xp) : null
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={row.name}>
      <button type="button" aria-label={L('Close', 'Fermer')} onClick={onClose} className="absolute inset-0 bg-sea-ink/30 backdrop-blur-sm" />
      <div className="liquid liquid-strong relative w-full max-w-md animate-sheet-up overflow-hidden rounded-t-[34px] sm:animate-pop sm:rounded-[34px]">
        <div className="relative h-28" style={{ background: coverById(look.cover).css }}>
          <button type="button" onClick={onClose} className="btn-glass absolute right-4 top-4 h-10 w-10 !rounded-full !bg-white/70 !p-0" aria-label={L('Close', 'Fermer')}><X size={18} /></button>
        </div>
        <div className="safe-b px-6 pb-6">
          <div className="-mt-12 inline-block rounded-full p-1.5" style={{ background: 'rgb(var(--surface))' }}>
            <Avatar look={look} photo={row.photo} userId={row.photo ? null : row.id} photoAt={p?.photoAt || row.photoAt} name={row.name} size={88} />
          </div>
          <h2 className="mt-2 flex items-center gap-2 text-[26px] font-extrabold text-sea-ink">
            <span className="truncate">{row.you ? L('You', 'Vous') : (p?.name || row.name)}</span>
            {(p?.country || row.country) && <span title={countryName(p?.country || row.country, lang)}>{flagOf(p?.country || row.country)}</span>}
          </h2>
          {lv && <p className="text-[13px] font-semibold text-sea-text">{L('Level', 'Niveau')} {lv.level} · {titleOf(lv.level, lang)}</p>}
          {row.sample ? (
            <p className="mt-3 flex items-center gap-3 rounded-2xl bg-sand-soft/70 p-3 text-[13px] text-ink-soft"><Mascot mood="happy" className="h-10 w-10 shrink-0" />{L('A sample learner. Sign in to meet real learners in the league.', 'Un élève d’exemple. Connectez-vous pour rencontrer de vrais élèves dans la ligue.')}</p>
          ) : error ? (
            <p className="mt-3 text-[13.5px] text-bad-deep">{error}</p>
          ) : !p ? (
            <div className="mt-4 h-24 animate-pulse rounded-2xl bg-ink/[.06]" />
          ) : (
            <>
              {p.bio && <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{p.bio}</p>}
              {(p.look?.reasons || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.look.reasons.map((id) => { const r = REASONS.find((x) => x.id === id); return r && <span key={id} className="chip !py-1 text-[12px]">{r.emoji} {lang === 'fr' ? r.fr : r.en}</span> })}
                </div>
              )}
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-sun/15 p-3"><Flame size={18} className="mx-auto fill-sun text-sun" /><p className="mt-1 text-[18px] font-extrabold">{p.streak}</p><p className="text-[11px] text-ink-muted">{L('streak', 'série')}</p></div>
                <div className="rounded-2xl bg-sand/25 p-3"><Zap size={18} className="mx-auto fill-sand text-sand-deep" /><p className="mt-1 text-[18px] font-extrabold">{p.xp}</p><p className="text-[11px] text-ink-muted">XP</p></div>
                <div className="rounded-2xl bg-ok/15 p-3"><Trophy size={18} className="mx-auto text-ok-deep" /><p className="mt-1 text-[18px] font-extrabold">{p.lessons}</p><p className="text-[11px] text-ink-muted">{L('lessons', 'leçons')}</p></div>
              </div>
              {p.courses.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.courses.map((c) => <span key={c.code} className="chip !py-1"><LangBadge code={c.code} size={20} />{languageName(c.code, lang)} · {c.xp} XP</span>)}
                </div>
              )}
              <p className="mt-4 text-[12px] text-ink-muted">{L('Learning since', 'Apprend depuis')} {new Date(p.joined).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' })}</p>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
