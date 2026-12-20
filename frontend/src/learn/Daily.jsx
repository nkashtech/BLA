import { useEffect } from 'react'
import { BookOpen, Check, Flame, Gem, Sparkles, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import { itemById, units } from '../content/courses'
import { Bar } from '../components/ui'
import { useLang } from './lang'
import { learnedIds, QUESTS, questValue, useProgress } from './store'
import { meaningLang } from './exercises'
import Speak from './Speak'

const QICONS = { Zap, BookOpen, Flame }

// Today's three quests. A finished quest pays its gems the moment it is done.
export function Quests({ compact = false }) {
  const { state, claimQuest } = useProgress()
  const { L } = useLang()
  useEffect(() => {
    QUESTS.forEach((q) => {
      if (questValue(state, q) >= q.need && !state.quests.claimed.includes(q.id)) {
        claimQuest(q.id)
        toast.success(L(`Quest complete: +${q.gems} gems`, `Quête réussie : +${q.gems} gemmes`), { icon: '💎' })
      }
    })
  }, [state.today.xp, state.quests.lessons, state.quests.combo]) // eslint-disable-line react-hooks/exhaustive-deps
  const done = QUESTS.filter((q) => state.quests.claimed.includes(q.id)).length
  return (
    <section className="card">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-extrabold text-sea-ink">{L('Daily quests', 'Quêtes du jour')}</h2>
        <span className="chip !py-1 text-[11.5px] text-ink-muted">{done}/3</span>
      </div>
      <ul className={`mt-3 ${compact ? 'space-y-2.5' : 'grid gap-3 sm:grid-cols-3'}`}>
        {QUESTS.map((q) => {
          const I = QICONS[q.icon] || Sparkles
          const v = Math.min(q.need, questValue(state, q))
          const got = state.quests.claimed.includes(q.id)
          return (
            <li key={q.id} className={`flex items-center gap-3 ${compact ? '' : 'liquid rounded-[22px] p-3'}`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${got ? 'bg-ok text-white' : 'liquid liquid-sand text-sand-deep'}`}>{got ? <Check size={18} strokeWidth={3} /> : <I size={18} />}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 text-[13.5px] font-bold text-ink">
                  <span className="truncate">{L(q.en, q.fr)}</span>
                  <span className="flex shrink-0 items-center gap-0.5 text-[12px] text-sea-text"><Gem size={12} />{q.gems}</span>
                </span>
                <Bar value={v / q.need} tone={got ? 'ok' : 'sun'} className="mt-1.5 !h-2" />
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// One word a day, the same for everyone that day: from words learned if there are some, otherwise the first unit.
export function WordOfTheDay() {
  const { state } = useProgress()
  const { L, lang } = useLang()
  const ids = learnedIds(state)
  const pool = ids.length ? ids.map((i) => itemById[i]) : units[0].items
  const n = Math.floor(Date.now() / 864e5)
  const it = pool[n % pool.length]
  const ml = meaningLang(state.course, lang)
  return (
    <section className="liquid liquid-navy relative overflow-hidden rounded-[28px] p-5">
      <span aria-hidden="true" className="absolute -right-6 -top-8 text-[110px] leading-none opacity-20">{it.emoji}</span>
      <p className="relative text-[11px] font-extrabold uppercase tracking-[0.2em] opacity-70">{L('Word of the day', 'Mot du jour')}</p>
      <p className="relative mt-2 text-[28px] font-extrabold leading-tight">{it[state.course]}</p>
      <p className="relative font-accent text-[20px] font-semibold italic opacity-80">{it[ml]}</p>
      <Speak text={it[state.course]} code={state.course} size="sm" className="relative mt-3" />
    </section>
  )
}
