import { useState } from 'react'
import { Link } from 'react-router-dom'
import AvatarImg from '../../components/Avatar'
import PublicProfile from '../../learn/PublicProfile'
import { flagOf } from '../../content/profile'
import { Crown, Flame, Trophy } from 'lucide-react'
import { Mascot } from '../../components/ui'
import { useLang } from '../../learn/lang'
import { useProgress } from '../../learn/store'
import { useAuth } from '../../learn/auth'
import { daysLeft, LEAGUES, leagueOf, useLeague } from '../../learn/league'

const initials = (n) => n.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase()
const PEARLS = [['233 196 140', '176 126 62'], ['214 220 228', '140 152 168'], ['226 170 128', '160 96 56']] // gold, silver, bronze

function Avatar({ row, name, you, size = 44, rank }) {
  if (row?.look || row?.photo || row?.photoAt) return <AvatarImg look={row.look} photo={row.photo} userId={row.photo ? null : row.id} photoAt={row.photoAt} name={row.name} size={size} />
  const [a, b] = rank != null && rank < 3 ? PEARLS[rank] : you ? ['92 140 180', '31 64 92'] : ['200 214 226', '120 140 160']
  return (
    <span className="pearl grid shrink-0 place-items-center font-extrabold text-white" style={{ width: size, height: size, fontSize: size * 0.36, '--pearl': a, '--pearl-shade': b }}>
      {initials(name)}
    </span>
  )
}

export default function League() {
  const { state } = useProgress()
  const { user } = useAuth()
  const { L, T } = useLang()
  const { rows, real } = useLeague(state, user)
  const [open, setOpen] = useState(null)
  const lg = leagueOf(state.xp)
  const d = daysLeft()
  const top = rows.slice(0, 3)
  // The podium: second, first, third.
  const podium = [top[1], top[0], top[2]].map((r, i) => r && { ...r, rank: [1, 0, 2][i] })

  return (
    <div className="mx-auto max-w-2xl">
      <div className="liquid liquid-strong relative overflow-hidden rounded-[34px] p-6 text-center">
        <div aria-hidden="true" className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-sea-soft/80 blur-3xl" />
        <div className="relative flex justify-center gap-4">
          {LEAGUES.map((x) => (
            <span key={x.id} className={`pearl grid h-14 w-14 place-items-center transition ${x.id === lg.id ? 'scale-110' : 'opacity-40 grayscale'}`} style={{ '--pearl': x.rgb, '--pearl-shade': x.shade }}>
              <Trophy size={24} className="text-white drop-shadow" />
            </span>
          ))}
        </div>
        <h1 className="relative mt-5 text-[30px] font-extrabold text-sea-ink">{T(lg)}</h1>
        <p className="relative mt-1 text-[14px] text-ink-soft">{L(`This week · ${d} day${d > 1 ? 's' : ''} left`, `Cette semaine · encore ${d} jour${d > 1 ? 's' : ''}`)}</p>

        {/* Podium */}
        {top.length > 0 && (
          <div className="relative mt-6 grid grid-cols-3 items-end gap-3">
            {podium.map((r, i) => r ? (
              <button type="button" onClick={() => setOpen(r)} key={r.name + i} className="flex flex-col items-center transition hover:-translate-y-1">
                {r.rank === 0 && <Crown size={22} className="mb-1 animate-float fill-sun text-sun" />}
                <Avatar row={r} name={r.name} you={r.you} rank={r.rank} size={r.rank === 0 ? 64 : 52} />
                <p className={`mt-2 max-w-full truncate text-[13px] font-extrabold ${r.you ? 'text-sea-text' : 'text-ink'}`}>{r.you ? L('You', 'Vous') : r.name}</p>
                <div className={`liquid mt-2 grid w-full place-items-center rounded-t-[20px] ${r.rank === 0 ? 'liquid-sand h-24' : r.rank === 1 ? 'h-16' : 'h-12'}`}>
                  <span className="text-[15px] font-extrabold text-ink">{r.xp}<span className="text-[11px] font-bold text-ink-muted"> XP</span></span>
                </div>
              </button>
            ) : <div key={i} />)}
          </div>
        )}
      </div>

      <ol className="liquid mt-5 overflow-hidden rounded-[30px] p-2">
        {rows.map((r, i) => (
          <li key={r.name + i}>
            <button type="button" onClick={() => setOpen(r)} className={`flex w-full items-center gap-3 rounded-[22px] px-3 py-2.5 text-left transition hover:bg-white/40 dark:hover:bg-white/5 ${r.you ? 'liquid liquid-sea' : ''}`}>
            <span className={`w-6 text-center text-[15px] font-extrabold ${i < 3 ? 'text-sun' : 'text-ink-muted'}`}>{i + 1}</span>
            <Avatar row={r} name={r.name} you={r.you} rank={i} />
            <span className={`min-w-0 flex-1 truncate font-bold ${r.you ? 'text-sea-text' : 'text-ink'}`}>{r.you ? `${r.name} (${L('you', 'vous')})` : r.name} {flagOf(r.country)}</span>
            {r.streak > 0 && <span className="flex items-center gap-0.5 text-[12px] font-bold text-sun"><Flame size={13} className="fill-sun" />{r.streak}</span>}
            <span className="w-16 text-right font-extrabold text-ink-soft">{r.xp} XP</span>
            </button>
          </li>
        ))}
        {!rows.length && <li className="p-6 text-center text-[14px] text-ink-soft">{L('Nobody has earned XP yet this week. Be the first!', 'Personne n’a encore gagné d’XP cette semaine. Soyez le premier !')}</li>}
      </ol>

      {real ? (
        <p className="liquid liquid-sand mt-4 flex items-center gap-3 rounded-[24px] px-4 py-3 text-[13px] text-ink-soft">
          <Mascot mood="cheer" className="h-12 w-12 shrink-0" />
          {L('These are real Bethel Lingua learners. The table starts again every Monday. Move up a league by earning XP: Coral at 150 XP, Sapphire at 400.', 'Ce sont de vrais élèves de Bethel Lingua. Le classement repart chaque lundi. Montez de ligue en gagnant des XP : Corail à 150 XP, Saphir à 400.')}
        </p>
      ) : (
        <div className="liquid liquid-sand mt-4 flex items-center gap-3 rounded-[24px] px-4 py-3" data-sample>
          <Mascot mood="happy" className="h-12 w-12 shrink-0" />
          <p className="min-w-0 flex-1 text-[13px] text-ink-soft">{L('These are sample learners. Sign in to compete with real learners in this week’s league.', 'Ce sont des élèves d’exemple. Connectez-vous pour affronter de vrais élèves cette semaine.')}</p>
          <Link to="/login?next=/learn/league" className="btn-primary btn-sm shrink-0">{L('Sign in', 'Connexion')}</Link>
        </div>
      )}
      {open && <PublicProfile row={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
