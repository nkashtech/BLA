import { Link } from 'react-router-dom'
import { ArrowRight, Brain, Dumbbell, Headphones, Heart, Layers, Puzzle, Star, Timer, Trophy } from 'lucide-react'
import { itemById } from '../../content/courses'
import { Mascot } from '../../components/ui'
import { useLang } from '../../learn/lang'
import { dueIds, learnedIds, useProgress } from '../../learn/store'
import { meaningLang } from '../../learn/exercises'
import { useCanSpeak } from '../../learn/speech'

export default function Practice() {
  const { state } = useProgress()
  const { L, lang } = useLang()
  const canSpeak = useCanSpeak(state.course)
  const learned = learnedIds(state).length
  const mistakes = Object.entries(state.mistakes[state.course] || {}).sort((a, b) => b[1] - a[1])
  const ml = meaningLang(state.course, lang)

  const due = dueIds(state).length
  const starred = (state.starred?.[state.course] || []).length
  const best = state.speedBest?.[state.course] || 0
  const cards = [
    { to: '/learn/practice/review', icon: Brain, tone: 'bg-[#e9e0fb] text-[#6b4fb5]', badge: due, en: ['Smart review', due ? `${due} word${due > 1 ? 's' : ''} ready to refresh, at just the right time` : 'All caught up. Come back tomorrow!'], fr: ['Révision intelligente', due ? `${due} mot${due > 1 ? 's' : ''} à rafraîchir, au bon moment` : 'Tout est à jour. Revenez demain !'], off: !due },
    { to: '/learn/speed', icon: Timer, tone: 'bg-sun/20 text-sun', en: ['Speed round', best ? `60 seconds. Your best: ${best}` : 'How many words can you match in 60 seconds?'], fr: ['Contre la montre', best ? `60 secondes. Votre record : ${best}` : 'Combien de mots en 60 secondes ?'], off: false },
    { to: '/learn/practice/starred', icon: Star, tone: 'bg-sand-soft text-sand-deep', badge: starred, en: ['Starred words', starred ? `${starred} word${starred > 1 ? 's' : ''} you saved` : 'Tap the star on any word in Words to save it'], fr: ['Mots favoris', starred ? `${starred} mot${starred > 1 ? 's' : ''} enregistré${starred > 1 ? 's' : ''}` : 'Touchez l’étoile d’un mot dans Mots pour l’enregistrer'], off: !starred },
    { to: '/learn/practice/mistakes', icon: Puzzle, tone: 'bg-bad-soft text-bad-deep', en: ['Review mistakes', `${mistakes.length} words and phrases you found hard`], fr: ['Revoir mes erreurs', `${mistakes.length} mots et phrases difficiles`], off: !mistakes.length },
    { to: '/learn/practice/mix', icon: Dumbbell, tone: 'bg-sea-mist text-sea-text', en: ['Mixed practice', 'A bit of everything you have learned'], fr: ['Révision mélangée', 'Un peu de tout ce que vous avez appris'], off: !learned },
    { to: '/learn/cards', icon: Layers, tone: 'bg-sand-soft text-sand-deep', en: ['Flashcards', 'Turn the card, swipe if you knew it'], fr: ['Cartes', 'Retournez la carte, glissez si vous saviez'], off: false },
    { to: '/learn/practice/listen', icon: Headphones, tone: 'bg-ok-soft text-ok-deep', en: ['Listening', canSpeak ? 'Hear it, then pick or build it' : 'Your device has no voice for this language'], fr: ['Écoute', canSpeak ? 'Écoutez, puis choisissez ou construisez' : 'Votre appareil n’a pas de voix pour cette langue'], off: !learned || !canSpeak },
  ]

  return (
    <div className="mx-auto max-w-2xl">
      <section className="liquid liquid-strong relative flex items-center gap-4 overflow-hidden rounded-[34px] p-6">
        <div aria-hidden="true" className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-sea-soft/80 blur-3xl" />
        <div className="relative min-w-0 flex-1">
          <p className="eyebrow">{L('Practice', 'Révisions')}</p>
          <h1 className="mt-2 text-[30px] font-extrabold leading-tight text-sea-ink sm:text-[38px]">
            {L('Keep your words', 'Gardez vos mots')} <span className="font-accent text-[36px] font-semibold italic text-sea-text sm:text-[46px]">{L('fresh', 'en mémoire')}</span>
          </h1>
        </div>
        <Mascot mood="cheer" className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
      </section>
      <p className="mt-4 px-1 text-[15px] leading-relaxed text-ink-soft">{L('Practice earns 10 XP and gives back a heart. Words you get right leave your mistakes list.', 'Une révision rapporte 10 XP et redonne un cœur. Les mots réussis quittent votre liste d’erreurs.')}</p>

      <div className="mt-8 grid gap-4">
        {cards.map((c) => {
          const [t, s] = L(c.en, c.fr)
          const body = (
            <>
              <span className={`liquid relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${c.tone}`}>
                <c.icon size={26} />
                {c.badge > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-bad px-1.5 text-[11px] font-extrabold text-white shadow">{c.badge}</span>}
              </span>
              <span className="min-w-0 flex-1"><span className="block text-2xl font-extrabold text-sea-ink">{t}</span><span className="block text-[14px] text-ink-soft">{s}</span></span>
              {!c.off && <ArrowRight className="text-sea-text" />}
            </>
          )
          return c.off ? (
            <div key={c.to} className="card flex items-center gap-4 opacity-60" aria-disabled="true">{body}</div>
          ) : (
            <Link key={c.to} to={c.to} className="card flex items-center gap-4 transition hover:-translate-y-0.5 hover:shadow-pop">{body}</Link>
          )
        })}
      </div>

      {!learned && <p className="mt-6 rounded-2xl bg-sand-soft px-4 py-3 text-[14px] text-ink-soft">{L('Finish your first lesson to unlock practice.', 'Terminez votre première leçon pour débloquer les révisions.')}</p>}

      {mistakes.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-extrabold text-sea-ink">{L('Your trickiest words', 'Vos mots les plus difficiles')}</h2>
          <ul className="liquid mt-3 divide-y divide-ink/[.07] overflow-hidden rounded-[28px]">
            {mistakes.slice(0, 8).map(([id, n]) => {
              const it = itemById[id]
              if (!it) return null
              return (
                <li key={id} className="flex items-center gap-3 px-4 py-3">
                  <span className="text-2xl">{it.emoji}</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold text-ink">{it[state.course]}</span><span className="block text-[13px] text-ink-muted">{it[ml]}</span></span>
                  <span className="flex items-center gap-1 rounded-full bg-bad-soft px-2.5 py-1 text-[12px] font-bold text-bad-deep"><Heart size={12} className="fill-current" />×{n}</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
