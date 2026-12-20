import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Check, Clock, Flame, Gem, Heart, Target, X, Zap } from 'lucide-react'
import { LESSONS_PER_UNIT, lessonKey, units } from '../../content/courses'
import { Backdrop, Bar, Mascot } from '../../components/ui'
import Avatar from '../../components/Avatar'
import { levelOf, titleOf } from '../../content/profile'
import { WeekDots } from '../../learn/AppLayout'
import { useAuth } from '../../learn/auth'
import Exercise from '../../learn/Exercise'
import Speak from '../../learn/Speak'
import { check, itemsOf, makeLesson, makePractice, meaningLang, solution } from '../../learn/exercises'
import { useLang } from '../../learn/lang'
import { canHear, hasVoice, sounds, speak, voicesReady } from '../../learn/speech'
import { courseOf, dueIds, learnedIds, lessonStatus, MAX_HEARTS, REFILL_COST, useProgress } from '../../learn/store'

const PRAISE = [
  ['Nicely done!', 'Bien joué !'], ['Great!', 'Super !'], ['Correct!', 'Correct !'], ['You got it!', 'Exactement !'], ['Lovely!', 'Très bien !'],
]

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 36 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.8, size: 6 + Math.random() * 8,
    color: ['rgb(var(--sea))', 'rgb(var(--sand))', 'rgb(var(--sun))', 'rgb(var(--ok))', 'rgb(248 214 196)'][i % 5], round: i % 3 === 0,
  })), [])
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {bits.map((b, i) => (
        <span key={i} className="absolute top-0 animate-confetti" style={{ left: `${b.left}%`, width: b.size, height: b.size * (b.round ? 1 : 1.6), background: b.color, borderRadius: b.round ? '50%' : 2, animationDelay: `${b.delay}s` }} />
      ))}
    </div>
  )
}

function Tile({ icon: I, label, value, tone, delay }) {
  return (
    <div className="card animate-pop overflow-hidden !p-0 text-center" style={{ animationDelay: `${delay}ms` }}>
      <span aria-hidden="true" className={`absolute inset-0 bg-gradient-to-b ${tone.glow} to-transparent`} />
      <p className={`relative pt-3 text-[11px] font-extrabold uppercase tracking-[0.14em] ${tone.text}`}>{label}</p>
      <p className="relative flex items-center justify-center gap-1.5 px-2 pb-4 pt-1.5 text-[24px] font-extrabold text-ink"><I size={20} className={tone.text} />{value}</p>
    </div>
  )
}

function Results({ xp, accuracy, seconds, practice, perfect }) {
  const { state } = useProgress()
  const { user } = useAuth()
  const { L, lang } = useLang()
  const navigate = useNavigate()
  const goalHit = state.today.xp >= state.goal
  const lvNow = levelOf(state.xp)
  const levelUp = levelOf(Math.max(0, state.xp - xp)).level < lvNow.level
  useEffect(() => { if (state.settings.sound) sounds.done() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const on = (e) => { if (e.key === 'Enter') navigate('/learn') }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [navigate])
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      <Backdrop />
      <Confetti />
      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-5 py-10 text-center">
        <div className="relative">
          <div className="absolute inset-0 scale-125 rounded-full bg-white/50 blur-2xl dark:bg-sea/20" />
          <Mascot mood="cheer" className="relative h-40 w-40 animate-hop" />
        </div>
        <h1 className="mt-4 text-[38px] font-extrabold leading-tight text-sea-ink">
          {perfect ? L('A perfect lesson!', 'Leçon parfaite !') : practice ? L('Practice complete!', 'Révision terminée !') : L('Lesson complete!', 'Leçon terminée !')}
        </h1>
        <p className="lead mt-1">
          {goalHit ? L('Daily goal reached. Beautifully done.', 'Objectif du jour atteint. Magnifique.') : L('Every lesson brings the words closer.', 'Chaque leçon rapproche les mots.')}
        </p>
        {levelUp && (
          <div className="liquid liquid-sand mt-6 flex w-full animate-level-up items-center gap-4 rounded-[28px] p-4 text-left">
            <Avatar look={state.profile} photo={state.profile.photo} name={state.name} size={60} />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-sand-deep">{L('Level up!', 'Niveau supérieur !')}</p>
              <p className="text-[22px] font-extrabold leading-tight text-sea-ink">{L('Level', 'Niveau')} {lvNow.level} 🎉</p>
              <p className="text-[13px] font-semibold text-ink-soft">{titleOf(lvNow.level, lang)}</p>
            </div>
          </div>
        )}
        <div className="mt-8 grid w-full grid-cols-3 gap-3">
          <Tile icon={Zap} label={L('XP', 'XP')} value={`+${xp}`} delay={150} tone={{ glow: 'from-sun/30', text: 'text-sun' }} />
          <Tile icon={Target} label={L('Accuracy', 'Précision')} value={`${accuracy}%`} delay={280} tone={{ glow: 'from-ok/30', text: 'text-ok-deep' }} />
          <Tile icon={Clock} label={L('Time', 'Temps')} value={time} delay={410} tone={{ glow: 'from-sea/35', text: 'text-sea-text' }} />
        </div>
        <div className="card mt-4 w-full animate-pop text-left" style={{ animationDelay: '540ms' }}>
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-[17px] font-extrabold text-sea-ink"><Flame size={22} className="fill-sun text-sun" />{L(`${state.streak}-day streak`, `Série de ${state.streak} jour${state.streak > 1 ? 's' : ''}`)}</p>
            <span className="chip"><Gem size={14} className="text-sea-deep" />{state.gems}</span>
          </div>
          <WeekDots days={state.days} />
        </div>
        {!user && (
          <Link to="/register" className="liquid liquid-sea mt-4 flex w-full animate-pop items-center gap-3 rounded-[24px] p-3 text-left" style={{ animationDelay: '680ms' }}>
            <Mascot mood="happy" className="h-12 w-12 shrink-0" />
            <span className="min-w-0 flex-1"><span className="block text-[14.5px] font-extrabold text-ink">{L('Save this progress', 'Sauvegardez ces progrès')}</span><span className="block text-[12.5px] text-ink-soft">{L('Free account · any device', 'Compte gratuit · tout appareil')}</span></span>
            <ArrowRight size={18} className="text-sea-text" />
          </Link>
        )}
      </main>
      <footer className="safe-b relative z-10">
        <div className="mx-auto flex max-w-lg px-5 pb-5">
          <Link to="/learn" className="btn-primary btn-lg w-full">{L('Continue', 'Continuer')}</Link>
        </div>
      </footer>
    </div>
  )
}

export default function Lesson({ practice = false }) {
  const { u: uParam, l: lParam, mode } = useParams()
  const { state, loseHeart, finish, refillHearts } = useProgress()
  const { L, lang } = useLang()
  const navigate = useNavigate()
  const u = Number(uParam); const l = Number(lParam)
  const course = state.course
  const validLesson = practice || (units[u] && l >= 0 && l < LESSONS_PER_UNIT)
  const status = course && !practice && validLesson ? lessonStatus(state, u, l) : null
  const replay = status === 'done'

  const [ctx, setCtx] = useState(null)
  const [queue, setQueue] = useState([])
  const [total, setTotal] = useState(0)
  const [idx, setIdx] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [phase, setPhase] = useState('answer') // 'answer' | 'right' | 'wrong'
  const [note, setNote] = useState(null)
  const [solved, setSolved] = useState(0)
  const [quit, setQuit] = useState(false)
  const [done, setDone] = useState(null)
  const missed = useRef(new Set())
  const right = useRef(new Set())
  const retried = useRef(new Set())
  const wrongCount = useRef(0)
  const combo = useRef(0)
  const bestCombo = useRef(0)
  const [flash, setFlash] = useState(0) // the combo just reached, shown for a moment
  const started = useRef(Date.now())
  const finished = useRef(false)
  const praise = useMemo(() => PRAISE[Math.floor(Math.random() * PRAISE.length)], [idx]) // eslint-disable-line react-hooks/exhaustive-deps

  // Build the exercises once the device's voices are known (they decide whether listening exercises appear).
  useEffect(() => {
    if (!course || !validLesson || status === 'locked') return
    let live = true
    voicesReady().then(() => {
      if (!live) return
      const c = { course, meaning: meaningLang(course, lang), canSpeak: hasVoice(course), canHear: canHear(course) && state.settings.mic !== false }
      // review: words due in spaced review; starred: the learner's saved words; otherwise everything learned.
      const ids = mode === 'review' ? dueIds(state, course) : mode === 'starred' ? (state.starred?.[course] || []) : learnedIds(state, course)
      const list = practice
        ? makePractice(ids.length ? ids : learnedIds(state, course), mode === 'review' || mode === 'starred' ? {} : state.mistakes[course] || {}, c, { listening: mode === 'listen' })
        : makeLesson(u, l, c)
      const listToUse = mode === 'mistakes' && !Object.keys(state.mistakes[course] || {}).length ? makePractice(learnedIds(state, course), {}, c) : list
      setCtx(c); setQueue(listToUse); setTotal(listToUse.length)
    })
    return () => { live = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const ex = queue[idx]
  const hearts = state.settings.hearts && !practice ? state.hearts : null
  const outOfHearts = hearts === 0 && phase === 'answer'

  const canCheck = ex && phase === 'answer' && ex.kind !== 'match' && (
    ex.kind === 'build' ? (answer || []).length > 0 : ex.kind === 'type' ? !!(answer || '').trim() : ex.kind === 'speak' ? !!answer : !!answer
  )

  const doCheck = useCallback(() => {
    if (!canCheck) return
    const r = check(ex, answer, ctx)
    if (r.ok) {
      setPhase('right'); setSolved((n) => n + 1)
      itemsOf(ex).forEach((it) => right.current.add(it.id))
      setNote(r.close ? L(`Mind the accents: ${solution(ex, ctx)}`, `Attention aux accents : ${solution(ex, ctx)}`) : ex.kind === 'speak' && answer?.heard ? L(`We heard: “${answer.heard}”`, `Nous avons entendu : « ${answer.heard} »`) : null)
      combo.current += 1
      bestCombo.current = Math.max(bestCombo.current, combo.current)
      if ([3, 5, 8, 12].includes(combo.current)) {
        setFlash(combo.current)
        setTimeout(() => setFlash(0), 1800)
        if (state.settings.sound) sounds.combo()
      } else if (state.settings.sound) sounds.right()
      if (ctx.canSpeak && ['type', 'build', 'choice'].includes(ex.kind) && !(ex.kind === 'build' && ex.dir === 't2m') && !(ex.kind === 'choice' && ex.dir === 't2m')) {
        setTimeout(() => speak(ex.item[ctx.course], ctx.course), 150)
      }
    } else {
      setPhase('wrong'); setNote(ex.kind === 'speak' && answer?.heard ? L(`We heard: “${answer.heard}”`, `Nous avons entendu : « ${answer.heard} »`) : null)
      wrongCount.current += 1
      combo.current = 0
      itemsOf(ex).forEach((it) => missed.current.add(it.id))
      if (state.settings.sound) sounds.wrong()
      if (!practice && ex.kind !== 'speak') loseHeart() // speaking is practice: no heart lost
      // See it once more at the end.
      if (!retried.current.has(ex.id)) {
        retried.current.add(ex.id)
        setQueue((q) => [...q, { ...ex, id: `${ex.id}r`, options: ex.options && [...ex.options].sort(() => Math.random() - 0.5) }])
      } else setSolved((n) => n + 1)
    }
  }, [canCheck, ex, answer, ctx, L, state.settings.sound, practice, loseHeart])

  const next = useCallback(() => {
    if (idx + 1 >= queue.length) {
      if (finished.current) return
      finished.current = true
      const perfect = wrongCount.current === 0
      const xp = practice ? 10 : replay ? 5 : (l === LESSONS_PER_UNIT - 1 ? 15 : 10) + (perfect ? 5 : 0)
      const seconds = Math.round((Date.now() - started.current) / 1000)
      const attempts = total + wrongCount.current
      finish({
        course, key: practice ? null : lessonKey(u, l), xp, practice,
        missed: [...missed.current], right: [...right.current].filter((i) => !missed.current.has(i) || practice),
        perfect: perfect && !replay,
        combo: bestCombo.current,
      })
      setDone({ xp, accuracy: Math.round(((attempts - wrongCount.current) / Math.max(1, attempts)) * 100), seconds, perfect: perfect && !practice })
      return
    }
    setIdx((i) => i + 1); setAnswer(null); setPhase('answer'); setNote(null)
  }, [idx, queue.length, practice, replay, l, total, finish, course, u])

  const onMatchDone = useCallback((miss) => {
    setPhase((p) => {
      if (p !== 'answer') return p
      miss.forEach((id) => missed.current.add(id))
      ex.pairs.forEach((it) => right.current.add(it.id))
      setSolved((n) => n + 1)
      if (state.settings.sound) sounds.right()
      return 'right'
    })
  }, [ex, state.settings.sound])

  // Enter checks, then continues.
  useEffect(() => {
    const on = (e) => {
      if (e.key !== 'Enter' || quit || done) return
      e.preventDefault()
      if (phase === 'answer') doCheck(); else next()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [phase, doCheck, next, quit, done])

  if (!course) return <Navigate to="/learn/start" replace />
  if (!validLesson || status === 'locked') return <Navigate to="/learn" replace />
  if (done) return <Results {...done} practice={practice} />

  if (ctx && !queue.length) {
    return (
      <div className="relative grid min-h-[100dvh] place-items-center px-6 text-center">
        <Backdrop />
        <div className="card max-w-md !p-8">
          <Mascot mood="sad" className="mx-auto h-28 w-28" />
          <h1 className="mt-4 text-[28px] font-extrabold text-sea-ink">{L('Nothing to practise yet', 'Rien à réviser pour l’instant')}</h1>
          <p className="mt-2 text-[15px] text-ink-soft">{L('Finish your first lesson and your words will appear here.', 'Terminez votre première leçon et vos mots apparaîtront ici.')}</p>
          <Link to="/learn" className="btn-primary mt-6">{L('Back to lessons', 'Retour aux leçons')}</Link>
        </div>
      </div>
    )
  }

  const progress = total ? Math.min(1, solved / total) : 0
  const sheet = phase === 'right' ? 'bg-ok-soft/80 ring-1 ring-ok/40' : phase === 'wrong' ? 'bg-bad-soft/80 ring-1 ring-bad/40' : ''

  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      <Backdrop />
      {/* Top: close, progress, hearts, on a glass capsule */}
      <header className="sticky top-0 z-20 mx-auto w-full max-w-3xl px-3 pt-3 sm:pt-6">
        <div className="liquid liquid-strong flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4">
          <button type="button" onClick={() => setQuit(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-muted transition hover:bg-white/50 dark:hover:bg-white/10" aria-label={L('Quit lesson', 'Quitter la leçon')}><X size={24} /></button>
          <div className="flex-1" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <Bar value={Math.max(progress, 0.03)} className="!h-3.5" />
          </div>
          {hearts !== null ? (
            <span className="flex items-center gap-1 text-[15px] font-extrabold text-bad-deep"><Heart size={22} className="fill-bad text-bad drop-shadow-[0_3px_4px_rgb(var(--bad)/.45)]" />{hearts}</span>
          ) : (
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-sea-text">{practice ? L('Practice', 'Révision') : '∞'}</span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-56 pt-6 sm:pt-10">
        {!ctx ? (
          <div className="grid min-h-[40vh] place-items-center"><Mascot className="h-24 w-24" /></div>
        ) : (
          <div key={ex.id} className="animate-page-in">
            <Exercise ex={ex} ctx={ctx} answer={answer} setAnswer={setAnswer} locked={phase !== 'answer'} result={phase === 'answer' ? null : phase} onDone={onMatchDone} />
          </div>
        )}
      </main>

      {/* Combo celebration */}
      {flash > 0 && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center">
          <div className="liquid liquid-strong flex animate-pop items-center gap-2 rounded-full py-2 pl-2 pr-5 shadow-float">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-b from-sun/80 to-sun text-[20px]">🔥</span>
            <span className="text-[17px] font-extrabold text-ink">{L(`${flash} in a row!`, `${flash} d’affilée !`)}</span>
          </div>
        </div>
      )}

      {/* Bottom: a floating glass sheet. Check, then the verdict. */}
      <footer className="safe-b-float fixed inset-x-3 z-20">
        <div className={`liquid liquid-strong mx-auto flex max-w-3xl flex-col gap-3 rounded-[32px] p-4 transition-colors duration-300 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${sheet}`}>
          {phase === 'answer' ? (
            <>
              <button type="button" onClick={() => { setAnswer(null); setPhase('wrong'); wrongCount.current += 1; if (ex) itemsOf(ex).forEach((it) => missed.current.add(it.id)); setSolved((n) => n + 1) }} disabled={!ex || ex.kind === 'match'} className="btn-glass hidden sm:inline-flex">
                {L('Skip', 'Passer')}
              </button>
              <button type="button" onClick={doCheck} disabled={!canCheck} className="btn-primary btn-lg w-full sm:w-auto sm:min-w-[200px]">{L('Check', 'Vérifier')}</button>
            </>
          ) : (
            <>
              <div className="flex animate-sheet-up items-center gap-3">
                <Mascot mood={phase === 'right' ? 'happy' : 'sad'} className="-my-3 h-16 w-16 shrink-0" />
                <div className={`min-w-0 ${phase === 'right' ? 'text-ok-deep' : 'text-bad-deep'}`}>
                  <p className="flex items-center gap-1.5 text-[21px] font-extrabold leading-tight">
                    {phase === 'right' ? <Check size={22} strokeWidth={3} /> : <X size={22} strokeWidth={3} />}
                    {phase === 'right' ? L(...praise) : L('Correct answer:', 'Bonne réponse :')}
                  </p>
                  {phase === 'wrong' && ex.kind !== 'match' && <p className="mt-0.5 text-[17px] font-bold">{solution(ex, ctx)}</p>}
                  {phase === 'wrong' && ex.kind !== 'match' && <p className="text-[13px] font-medium opacity-80">{ex.item[ctx.course]} = {ex.item[ctx.meaning]}</p>}
                  {ex.kind !== 'match' && <Speak text={ex.item[ctx.course]} code={ctx.course} size="sm" className="mt-1.5" />}
                  {note && <p className="mt-0.5 text-[14px] font-semibold">{note}</p>}
                </div>
              </div>
              <button type="button" onClick={next} className={`${phase === 'right' ? 'btn-ok' : 'btn-bad'} btn-lg w-full sm:w-auto sm:min-w-[200px]`}>{L('Continue', 'Continuer')}</button>
            </>
          )}
        </div>
      </footer>

      {/* Out of hearts */}
      {outOfHearts && ctx && !done && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-sea-ink/30 p-3 backdrop-blur-sm sm:place-items-center">
          <div className="liquid liquid-strong w-full max-w-md animate-sheet-up rounded-[34px] p-7 text-center">
            <Mascot mood="sad" className="mx-auto h-24 w-24" />
            <div className="mt-2 flex justify-center gap-1">{Array.from({ length: MAX_HEARTS }, (_, i) => <Heart key={i} size={24} className="text-ink/15" />)}</div>
            <h2 className="mt-3 text-[26px] font-extrabold text-sea-ink">{L('You ran out of hearts', 'Vous n’avez plus de cœurs')}</h2>
            <p className="mt-2 text-[14.5px] text-ink-soft">{L('Hearts come back over time. Practice earns one back straight away.', 'Les cœurs reviennent avec le temps. Une révision en redonne un tout de suite.')}</p>
            <div className="mt-6 grid gap-3">
              <button type="button" disabled={state.gems < REFILL_COST} onClick={refillHearts} className="btn-primary btn-lg">{L('Refill hearts', 'Recharger')} · <Gem size={16} />{REFILL_COST}</button>
              <button type="button" onClick={() => navigate('/learn/practice/mix', { replace: true })} className="btn-glass btn-lg">{L('Practise to earn hearts', 'Réviser pour gagner des cœurs')}</button>
              <button type="button" onClick={() => navigate('/learn')} className="btn text-ink-muted hover:text-ink">{L('Not now', 'Plus tard')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Quit? */}
      {quit && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-sea-ink/30 p-3 backdrop-blur-sm sm:place-items-center" onClick={() => setQuit(false)}>
          <div className="liquid liquid-strong w-full max-w-md animate-sheet-up rounded-[34px] p-7 text-center" onClick={(e) => e.stopPropagation()}>
            <Mascot mood="sad" className="mx-auto h-24 w-24" />
            <h2 className="mt-3 text-[26px] font-extrabold text-sea-ink">{L('Leave this lesson?', 'Quitter la leçon ?')}</h2>
            <p className="mt-2 text-[14.5px] text-ink-soft">{L('You’re doing well. If you leave now, this lesson’s progress will be lost.', 'Vous vous débrouillez bien. Si vous partez, la progression de cette leçon sera perdue.')}</p>
            <div className="mt-6 grid gap-3">
              <button type="button" onClick={() => setQuit(false)} className="btn-primary btn-lg" autoFocus>{L('Keep learning', 'Continuer')}</button>
              <button type="button" onClick={() => navigate('/learn')} className="btn text-bad-deep hover:bg-bad-soft">{L('End lesson', 'Arrêter')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
