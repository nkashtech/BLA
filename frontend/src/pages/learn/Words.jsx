import { useState } from 'react'
import { Lock, Search, Volume2 } from 'lucide-react'
import { units } from '../../content/courses'
import { Icon, Mascot } from '../../components/ui'
import { useLang } from '../../learn/lang'
import { learnedIds, useProgress } from '../../learn/store'
import { meaningLang, norm } from '../../learn/exercises'
import Speak from '../../learn/Speak'

// The course's word list, unit by unit, like a guidebook. Words from lessons not yet finished are shown faded.
export default function Words() {
  const { state } = useProgress()
  const { L, T, lang } = useLang()
  const [q, setQ] = useState('')
  const learned = new Set(learnedIds(state))
  const ml = meaningLang(state.course, lang)
  const find = norm(q)

  return (
    <div className="mx-auto max-w-2xl">
      <section className="liquid liquid-strong relative flex items-center gap-4 overflow-hidden rounded-[34px] p-6">
        <div aria-hidden="true" className="absolute -left-10 -top-16 h-48 w-48 rounded-full bg-sand-soft blur-3xl" />
        <div className="relative min-w-0 flex-1">
          <p className="eyebrow">{L('Guidebook', 'Guide')}</p>
          <h1 className="mt-2 text-[30px] font-extrabold leading-tight text-sea-ink sm:text-[38px]">
            {L('Your', 'Vos')} <span className="font-accent text-[36px] font-semibold italic text-sea-text sm:text-[46px]">{L('words', 'mots')}</span>
          </h1>
          <p className="mt-1 text-[14px] text-ink-soft">{L(`${learned.size} learned so far. Tap the speaker to hear one, or the snail to hear it slowly.`, `${learned.size} appris pour l’instant. Touchez le haut-parleur pour écouter, ou l’escargot pour écouter lentement.`)}</p>
        </div>
        <Mascot mood="happy" className="relative h-24 w-24 shrink-0" />
      </section>

      <label className="relative mt-6 block">
        <span className="sr-only">{L('Search words', 'Chercher un mot')}</span>
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-11" placeholder={L('Search in either language', 'Chercher dans les deux langues')} />
      </label>

      <div className="mt-8 space-y-10">
        {units.map((unit, u) => {
          const items = unit.items.filter((it) => !find || norm(it[state.course]).includes(find) || norm(it[ml]).includes(find))
          if (!items.length) return null
          return (
            <section key={unit.id} id={`unit-${u}`} className="scroll-mt-24">
              <div className="flex items-center gap-3">
                <span className="liquid liquid-sand grid h-11 w-11 place-items-center rounded-2xl text-sand-deep"><Icon name={unit.icon} size={19} /></span>
                <h2 className="text-[19px] font-extrabold text-sea-ink">{L('Unit', 'Unité')} {u + 1} · {T(unit.title)}</h2>
              </div>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {items.map((it) => {
                  const known = learned.has(it.id)
                  return (
                    <li key={it.id} className={`liquid flex items-center gap-3 rounded-[22px] px-4 py-3 ${known ? '' : 'opacity-60'}`}>
                      <span className="text-[30px] leading-none drop-shadow-[0_6px_8px_rgb(var(--shadow)/.15)]">{it.emoji}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[17px] font-extrabold text-sea-ink">{it[state.course]}</span>
                        <span className="block truncate text-[13px] text-ink-muted">{it[ml]}</span>
                      </span>
                      {!known ? (
                        <Lock size={16} className="text-ink-muted" aria-label={L('Not learned yet', 'Pas encore appris')} />
                      ) : (
                        <Speak text={it[state.course]} code={state.course} size="sm" />
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
