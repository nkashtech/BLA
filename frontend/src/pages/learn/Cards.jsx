import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, RotateCcw, Shuffle, X } from 'lucide-react'
import { itemById, units } from '../../content/courses'
import { Mascot } from '../../components/ui'
import Speak from '../../learn/Speak'
import { useLang } from '../../learn/lang'
import { learnedIds, useProgress } from '../../learn/store'
import { meaningLang, shuffle } from '../../learn/exercises'
import { sounds, speak } from '../../learn/speech'

// Flashcards: turn a card to see its meaning, then swipe right if you knew it or left to see it again.
export default function Cards() {
  const { state } = useProgress()
  const { L, lang } = useLang()
  const ml = meaningLang(state.course, lang)
  const learned = learnedIds(state)
  const base = useMemo(() => (learned.length >= 4 ? learned.map((i) => itemById[i]) : units[0].items), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [deck, setDeck] = useState(() => shuffle(base))
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [drag, setDrag] = useState(0)
  const [leaving, setLeaving] = useState(0) // -1 left, 1 right
  const start = useRef(null)
  const card = deck[0]

  const decide = (ok) => {
    if (!card || leaving) return
    setLeaving(ok ? 1 : -1)
    if (state.settings.sound) (ok ? sounds.right : sounds.wrong)()
    setTimeout(() => {
      setDeck((d) => (ok ? d.slice(1) : [...d.slice(1), d[0]]))
      if (ok) setKnown((n) => n + 1)
      setFlipped(false); setLeaving(0); setDrag(0)
    }, 260)
  }
  const restart = () => { setDeck(shuffle(base)); setKnown(0); setFlipped(false) }

  const onDown = (e) => { start.current = e.clientX }
  const onMove = (e) => { if (start.current != null) setDrag(e.clientX - start.current) }
  const onUp = () => {
    if (start.current == null) return
    const d = drag
    start.current = null
    if (Math.abs(d) > 90) decide(d > 0)
    else { if (Math.abs(d) < 6) setFlipped((f) => !f); setDrag(0) }
  }

  const total = base.length
  const x = leaving ? leaving * 520 : drag
  const tilt = x / 18

  return (
    <div className="mx-auto max-w-lg">
      <div className="flex items-center justify-between">
        <Link to="/learn/practice" className="btn-glass btn-sm"><ArrowLeft size={16} />{L('Practice', 'Révisions')}</Link>
        <span className="chip">{known} / {total} {L('known', 'sus')}</span>
        <button type="button" onClick={restart} className="btn-glass btn-sm" aria-label={L('Shuffle and start again', 'Mélanger et recommencer')}><Shuffle size={16} /></button>
      </div>

      {card ? (
        <>
          <div className="relative mt-8 h-[420px] select-none sm:h-[460px]">
            {/* The next cards, waiting underneath */}
            {deck.slice(1, 3).map((c, i) => (
              <div key={c.id + i} aria-hidden="true" className="liquid absolute inset-0 rounded-[36px] transition-transform duration-300" style={{ transform: `translateY(${(i + 1) * 14}px) scale(${1 - (i + 1) * 0.05})`, zIndex: -i - 1, opacity: 0.8 - i * 0.25 }} />
            ))}
            <div
              className="flip absolute inset-0 touch-pan-y"
              style={{ transform: `translateX(${x}px) rotate(${tilt}deg)`, transition: start.current != null ? 'none' : 'transform .3s cubic-bezier(0.22,1,0.36,1)' }}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={() => start.current != null && onUp()}
            >
              <div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
                {/* Front: the word */}
                <div className="flip-face liquid liquid-strong flex flex-col items-center justify-center rounded-[36px] p-8 text-center">
                  <span className="text-[86px] leading-none drop-shadow-[0_14px_16px_rgb(var(--shadow)/.2)]">{card.emoji}</span>
                  <p className="mt-6 text-[34px] font-extrabold leading-tight text-sea-ink">{card[state.course]}</p>
                  <span onPointerDown={(e) => e.stopPropagation()} className="mt-5"><Speak text={card[state.course]} code={state.course} /></span>
                  <p className="absolute bottom-6 text-[12.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">{L('Tap to turn over', 'Touchez pour retourner')}</p>
                </div>
                {/* Back: the meaning */}
                <div className="flip-face flip-back liquid liquid-navy flex flex-col items-center justify-center rounded-[36px] p-8 text-center">
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.2em] opacity-70">{L('Meaning', 'Sens')}</p>
                  <p className="mt-3 text-[36px] font-extrabold leading-tight">{card[ml]}</p>
                  <p className="mt-4 font-accent text-[24px] font-semibold italic opacity-80">{card[state.course]}</p>
                </div>
              </div>
              {/* Swipe hints */}
              <span className="pointer-events-none absolute left-6 top-6 rounded-xl border-2 border-ok px-3 py-1 text-[15px] font-extrabold uppercase text-ok-deep" style={{ opacity: Math.max(0, x / 120), transform: 'rotate(-12deg)' }}>{L('Got it', 'Su')}</span>
              <span className="pointer-events-none absolute right-6 top-6 rounded-xl border-2 border-bad px-3 py-1 text-[15px] font-extrabold uppercase text-bad-deep" style={{ opacity: Math.max(0, -x / 120), transform: 'rotate(12deg)' }}>{L('Again', 'Encore')}</span>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-5">
            <button type="button" onClick={() => decide(false)} className="btn-glass h-16 w-16 !rounded-full !p-0 text-bad-deep" aria-label={L('Show again later', 'Revoir plus tard')}><X size={28} strokeWidth={3} /></button>
            <button type="button" onClick={() => { setFlipped((f) => !f); if (!flipped) speak(card[state.course], state.course) }} className="btn-glass h-12 w-12 !rounded-full !p-0" aria-label={L('Turn over', 'Retourner')}><RotateCcw size={20} /></button>
            <button type="button" onClick={() => decide(true)} className="btn-primary h-16 w-16 !rounded-full !p-0" aria-label={L('I knew it', 'Je savais')}><Check size={28} strokeWidth={3} /></button>
          </div>
          <p className="mt-4 text-center text-[13px] text-ink-muted">{L('Swipe right if you knew it, left to see it again.', 'Glissez à droite si vous saviez, à gauche pour revoir.')}</p>
        </>
      ) : (
        <div className="card mt-10 !p-8 text-center">
          <Mascot mood="cheer" className="mx-auto h-28 w-28 animate-hop" />
          <h1 className="mt-3 text-[28px] font-extrabold text-sea-ink">{L('Deck complete!', 'Paquet terminé !')}</h1>
          <p className="mt-1 text-[15px] text-ink-soft">{L(`You knew all ${total} cards.`, `Vous connaissiez les ${total} cartes.`)}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={restart} className="btn-glass"><Shuffle size={16} />{L('Again', 'Encore')}</button>
            <Link to="/learn" className="btn-primary">{L('Back to lessons', 'Retour aux leçons')}</Link>
          </div>
        </div>
      )}
    </div>
  )
}
