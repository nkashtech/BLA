import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Timer, Trophy, X, Zap } from 'lucide-react'
import { itemById, units } from '../../content/courses'
import { Backdrop, Mascot } from '../../components/ui'
import { useLang } from '../../learn/lang'
import { learnedIds, useProgress } from '../../learn/store'
import { meaningLang, shuffle } from '../../learn/exercises'
import { sounds, speak, useCanSpeak } from '../../learn/speech'

const SECONDS = 60
const PENALTY = 3

// Speed round: as many words as you can in a minute. A wrong answer costs three seconds.
export default function Speed() {
  const { state, finish, setSpeedBest } = useProgress()
  const { L, lang } = useLang()
  const course = state.course
  const ml = meaningLang(course, lang)
  const canSpeak = useCanSpeak(course)
  const pool = useMemo(() => {
    const learned = learnedIds(state, course).map((id) => itemById[id]).filter(Boolean)
    return learned.length >= 6 ? learned : [...units[0].items, ...units[1].items]
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [phase, setPhase] = useState('ready') // ready | play | done
  const [left, setLeft] = useState(SECONDS)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [q, setQ] = useState(null)
  const [hit, setHit] = useState(null) // { id, ok } for the flash after a tap
  const best = useRef(0)
  const right = useRef(new Set())
  const missed = useRef(new Set())
  const prevBest = state.speedBest?.[course] || 0

  const nextQ = useCallback(() => {
    const item = pool[Math.floor(Math.random() * pool.length)]
    const others = shuffle(pool.filter((x) => x.id !== item.id && x[ml] !== item[ml])).slice(0, 3)
    setQ({ item, options: shuffle([item, ...others]) })
    if (canSpeak && state.settings.sound) speak(item[course], course)
  }, [pool, ml, canSpeak, course, state.settings.sound])

  const start = () => { setScore(0); setCombo(0); setLeft(SECONDS); best.current = 0; right.current = new Set(); missed.current = new Set(); setPhase('play'); nextQ() }

  useEffect(() => {
    if (phase !== 'play') return
    const t = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 'play' || left > 0) return
    setPhase('done')
    if (state.settings.sound) sounds.done()
    const xp = Math.min(20, Math.max(2, score))
    finish({ course, key: null, xp, practice: true, missed: [...missed.current], right: [...right.current], perfect: false, combo: best.current })
    setSpeedBest(course, score)
  }, [left, phase]) // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (o) => {
    if (phase !== 'play' || hit) return
    const ok = o.id === q.item.id
    setHit({ id: o.id, ok })
    if (ok) {
      right.current.add(q.item.id)
      setScore((n) => n + 1)
      setCombo((c) => { const n = c + 1; best.current = Math.max(best.current, n); return n })
      if (state.settings.sound) sounds.right()
    } else {
      missed.current.add(q.item.id)
      setCombo(0)
      setLeft((s) => Math.max(0, s - PENALTY))
      if (state.settings.sound) sounds.wrong()
    }
    setTimeout(() => { setHit(null); nextQ() }, ok ? 220 : 650)
  }

  // Keys 1–4 answer.
  useEffect(() => {
    const on = (e) => { const n = Number(e.key); if (phase === 'play' && q && n >= 1 && n <= 4) answer(q.options[n - 1]) }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  const share = left / SECONDS
  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      <Backdrop />
      <header className="relative z-10 mx-auto flex w-full max-w-lg items-center gap-3 px-5 pt-5">
        <Link to="/learn/practice" className="liquid grid h-11 w-11 place-items-center rounded-full" aria-label={L('Leave', 'Quitter')}><X size={20} /></Link>
        <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-ink/[.08]">
          <div className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${left <= 10 ? 'bg-gradient-to-r from-bad to-sun' : 'bg-gradient-to-r from-sea to-ok'}`} style={{ width: `${share * 100}%` }} />
        </div>
        <span className={`flex w-14 items-center justify-end gap-1 font-extrabold ${left <= 10 ? 'animate-pulse text-bad-deep' : 'text-ink'}`}><Timer size={17} />{left}</span>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col px-5 py-6">
        {phase === 'ready' && (
          <div className="m-auto text-center">
            <Mascot mood="cheer" className="mx-auto h-36 w-36 animate-hop" />
            <h1 className="mt-4 text-[34px] font-extrabold leading-tight text-sea-ink">{L('Speed round', 'Course contre la montre')}</h1>
            <p className="lead mx-auto mt-2 max-w-sm">{L(`Match as many words as you can in ${SECONDS} seconds. A wrong answer costs ${PENALTY} seconds.`, `Trouvez le plus de mots possible en ${SECONDS} secondes. Une erreur coûte ${PENALTY} secondes.`)}</p>
            {prevBest > 0 && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sun/15 px-3 py-1 text-[13px] font-extrabold text-sun"><Trophy size={14} />{L(`Your best: ${prevBest}`, `Votre record : ${prevBest}`)}</p>}
            <button type="button" onClick={start} className="btn-primary btn-lg mt-8 w-full">{L('Go!', 'C’est parti !')}</button>
          </div>
        )}

        {phase === 'play' && q && (
          <>
            <div className="flex items-center justify-between">
              <span className="chip"><Zap size={14} className="text-sun" />{score}</span>
              {combo >= 3 && <span key={combo} className="chip animate-pop !bg-sun/20 font-extrabold text-sun"><Flame size={14} className="fill-sun" />{L(`${combo} in a row`, `${combo} d’affilée`)}</span>}
            </div>
            <button type="button" onClick={() => canSpeak && speak(q.item[course], course)} className="card mt-6 flex flex-col items-center py-8 text-center">
              <span className="text-[44px] leading-none">{q.item.emoji}</span>
              <span key={q.item.id} className="mt-3 animate-pop text-[34px] font-extrabold text-sea-ink">{q.item[course]}</span>
            </button>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {q.options.map((o, i) => {
                const state_ = hit && (o.id === q.item.id ? 'ok' : hit.id === o.id ? 'bad' : '')
                return (
                  <button key={o.id} type="button" onClick={() => answer(o)}
                    className={`tile min-h-[76px] px-3 py-3 text-[16px] font-bold transition ${state_ === 'ok' ? '!border-ok !bg-ok-soft text-ok-deep' : state_ === 'bad' ? 'animate-shake !border-bad !bg-bad-soft text-bad-deep' : ''}`}>
                    <span className="mr-1.5 text-[11px] font-extrabold text-ink-muted">{i + 1}</span>{o[ml]}
                  </button>
                )
              })}
            </div>
          </>
        )}

        {phase === 'done' && (
          <div className="m-auto w-full text-center">
            <Mascot mood={score > prevBest ? 'cheer' : 'happy'} className="mx-auto h-36 w-36 animate-hop" />
            <h1 className="mt-4 text-[34px] font-extrabold text-sea-ink">{score > prevBest ? L('New record! 🎉', 'Nouveau record ! 🎉') : L('Time’s up!', 'Temps écoulé !')}</h1>
            <p className="mt-2 text-[64px] font-extrabold leading-none text-sun animate-count">{score}</p>
            <p className="text-[14px] font-bold text-ink-muted">{L('words matched', 'mots trouvés')} · {L('best streak', 'meilleure série')} {best.current}</p>
            <div className="mt-8 grid gap-2">
              <button type="button" onClick={start} className="btn-primary btn-lg w-full">{L('Play again', 'Rejouer')}</button>
              <Link to="/learn/practice" className="btn-glass w-full">{L('Back to practice', 'Retour aux révisions')}</Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
