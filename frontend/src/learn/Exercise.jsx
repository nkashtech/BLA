import { useEffect, useRef, useState } from 'react'
import { Mic } from 'lucide-react'
import { languageName } from '../content/courses'
import { Mascot } from '../components/ui'
import { useLang } from './lang'
import { closeness, hear, speak } from './speech'
import Speak from './Speak'

// The six kinds of exercise. Each is controlled: the lesson holds the answer, the exercise shows it and changes it.
// Props: ex, ctx ({ course, meaning, canSpeak }), answer, setAnswer, locked (after Check), result ('right' | 'wrong' | null).

// The question mark after a quoted word, left out when the quote already ends in one ("What is your name?").
const q = (t, space = '') => (/[?？]\s*$/.test(t) ? '' : `${space}?`)

function Title({ children, badge }) {
  return (
    <div>
      {badge && <p className="chip mb-2 !text-[11px] uppercase tracking-[0.16em] text-sand-deep">✦ {badge}</p>}
      <h1 className="text-[25px] font-extrabold leading-tight text-sea-ink sm:text-[32px]">{children}</h1>
    </div>
  )
}

// The Lingua mark with a speech bubble beside it, holding the prompt.
function Bubble({ children, speakText, code }) {
  return (
    <div className="flex items-end gap-2">
      <Mascot mood="sparkle" className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
      <div className="liquid liquid-strong relative mb-6 flex min-w-0 items-center gap-3 rounded-[26px] rounded-bl-md px-4 py-3.5">
        {speakText && <Speak text={speakText} code={code} auto size="sm" />}
        <span className="min-w-0 text-[18px] font-bold text-ink">{children}</span>
      </div>
    </div>
  )
}

const tileState = (id, answer, ex, locked, result) => {
  if (locked && id === ex.item.id) return 'tile-ok'
  if (locked && answer === id && result === 'wrong') return 'tile-bad'
  return answer === id ? 'tile-on' : ''
}

// Numbers 1 to 4 pick an option, as on a desktop keyboard.
function useNumberKeys(options, setAnswer, locked) {
  useEffect(() => {
    const on = (e) => {
      if (locked || e.target.tagName === 'INPUT') return
      const n = Number(e.key)
      if (n >= 1 && n <= options.length) setAnswer(options[n - 1].id)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [options, setAnswer, locked])
}

function Picture({ ex, ctx, answer, setAnswer, locked, result }) {
  const { L } = useLang()
  useNumberKeys(ex.options, setAnswer, locked)
  return (
    <>
      <Title badge={ex.id.endsWith('r') ? null : L('New word', 'Nouveau mot')}>{L(`Which one is “${ex.item[ctx.meaning]}”${q(ex.item[ctx.meaning])}`, `Lequel est « ${ex.item[ctx.meaning]} »${q(ex.item[ctx.meaning], ' ')}`)}</Title>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {ex.options.map((o, i) => (
          <button
            key={o.id} type="button" disabled={locked}
            onClick={() => { setAnswer(o.id); if (ctx.canSpeak) speak(o[ctx.course], ctx.course) }}
            className={`tile flex flex-col items-center gap-3 px-3 pb-4 pt-6 ${tileState(o.id, answer, ex, locked, result)} ${i === 2 ? 'col-span-2 sm:col-span-1' : ''}`}
          >
            <span className="text-[58px] leading-none drop-shadow-[0_8px_10px_rgb(var(--shadow)/.18)] sm:text-[66px]">{o.emoji}</span>
            <span className="text-[16px] font-bold">{o[ctx.course]}</span>
            <span className="absolute left-3 top-3 hidden h-6 w-6 place-items-center rounded-lg bg-ink/[.06] text-[11px] font-bold text-ink-muted sm:grid">{i + 1}</span>
          </button>
        ))}
      </div>
    </>
  )
}

function Options({ ex, lang, answer, setAnswer, locked, result, onPick }) {
  useNumberKeys(ex.options, setAnswer, locked)
  return (
    <div className="mt-8 grid gap-3">
      {ex.options.map((o, i) => (
        <button
          key={o.id} type="button" disabled={locked} onClick={() => { setAnswer(o.id); onPick?.(o) }}
          className={`tile flex items-center gap-4 px-4 py-4 text-left text-[17px] font-semibold ${tileState(o.id, answer, ex, locked, result)}`}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-ink/[.06] text-[12px] font-extrabold opacity-70">{i + 1}</span>
          {o[lang]}
        </button>
      ))}
    </div>
  )
}

function Choice({ ex, ctx, ...p }) {
  const { L } = useLang()
  if (ex.dir === 't2m') {
    return (
      <>
        <Title>{L('What does this mean?', 'Qu’est-ce que cela veut dire ?')}</Title>
        <div className="mt-6"><Bubble speakText={ctx.canSpeak ? ex.item[ctx.course] : null} code={ctx.course}>{ex.item[ctx.course]}</Bubble></div>
        <Options ex={ex} lang={ctx.meaning} {...p} />
      </>
    )
  }
  return (
    <>
      <Title>{L(`How do you say “${ex.item[ctx.meaning]}”${q(ex.item[ctx.meaning])}`, `Comment dit-on « ${ex.item[ctx.meaning]} »${q(ex.item[ctx.meaning], ' ')}`)}</Title>
      <Options ex={ex} lang={ctx.course} {...p} onPick={(o) => ctx.canSpeak && speak(o[ctx.course], ctx.course)} />
    </>
  )
}

function Listen({ ex, ctx, ...p }) {
  const { L } = useLang()
  return (
    <>
      <Title>{L('What do you hear?', 'Qu’entendez-vous ?')}</Title>
      <div className="mt-8 flex items-end justify-center gap-4">
        <Mascot mood="wow" className="hidden h-24 w-24 sm:block" />
        <Speak text={ex.item[ctx.course]} code={ctx.course} size="lg" auto className="items-end" />
      </div>
      <Options ex={ex} lang={ctx.course} {...p} />
    </>
  )
}

function Build({ ex, ctx, answer, setAnswer, locked }) {
  const { L, lang } = useLang()
  const picked = answer || []
  const used = new Set(picked.map((t) => t.key))
  const toLang = ex.dir === 'm2t' ? ctx.course : ctx.meaning
  const fromText = ex.dir === 'm2t' ? ex.item[ctx.meaning] : ex.item[ctx.course]
  const add = (t) => { if (!locked) { setAnswer([...picked, t]); if (ex.dir === 'm2t' && ctx.canSpeak) speak(t.text, ctx.course) } }
  const remove = (t) => { if (!locked) setAnswer(picked.filter((x) => x.key !== t.key)) }
  // Backspace takes back the last tile.
  useEffect(() => {
    const on = (e) => { if (e.key === 'Backspace' && !locked && picked.length) setAnswer(picked.slice(0, -1)) }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [picked, locked, setAnswer])
  return (
    <>
      <Title>{L('Translate into', 'Traduisez en')} {lang === 'fr' ? languageName(toLang, 'fr').toLowerCase() : languageName(toLang, 'en')}</Title>
      <div className="mt-6"><Bubble speakText={ex.dir === 't2m' && ctx.canSpeak ? fromText : null} code={ctx.course}>{fromText}</Bubble></div>
      {/* Answer lines */}
      <div className="mt-4 flex min-h-[124px] flex-wrap content-start gap-x-2 gap-y-[14px] pt-[6px] [background-image:repeating-linear-gradient(transparent_0_58px,rgb(var(--ink)/.12)_58px_60px)]">
        {picked.map((t) => (
          <button key={t.key} type="button" onClick={() => remove(t)} className="tile animate-pop !rounded-2xl px-4 py-2.5 text-[16px] font-semibold">{t.text}</button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {ex.tiles.map((t) => (
          <span key={t.key} className={`rounded-2xl ${used.has(t.key) ? 'bg-ink/[.07] shadow-[inset_0_2px_4px_rgb(var(--shadow)/.12)]' : ''}`}>
            <button
              type="button" disabled={used.has(t.key) || locked} onClick={() => add(t)}
              className={`tile !rounded-2xl px-4 py-2.5 text-[16px] font-semibold ${used.has(t.key) ? 'invisible' : ''}`}
            >{t.text}</button>
          </span>
        ))}
      </div>
    </>
  )
}

// Letters with accents that phone keyboards hide, for each language.
const EXTRA_KEYS = { fr: ['é', 'è', 'ê', 'à', 'ç', 'ô', 'î', 'û', '’'], es: ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'], pt: ['ã', 'õ', 'á', 'é', 'ê', 'ó', 'ç', 'í'] }

function TypeIt({ ex, ctx, answer, setAnswer, locked, result }) {
  const { L, lang } = useLang()
  const input = useRef(null)
  useEffect(() => { input.current?.focus({ preventScroll: true }) }, [ex.id])
  const keys = EXTRA_KEYS[ctx.course] || []
  const insert = (k) => {
    const el = input.current
    const v = answer || ''
    const s = el?.selectionStart ?? v.length
    const e = el?.selectionEnd ?? v.length
    setAnswer(v.slice(0, s) + k + v.slice(e))
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(s + k.length, s + k.length) })
  }
  return (
    <>
      <Title>{L('Write this in', 'Écrivez en')} {lang === 'fr' ? languageName(ctx.course, 'fr').toLowerCase() : languageName(ctx.course, 'en')}</Title>
      <div className="mt-6"><Bubble><span className="mr-2 text-[26px]">{ex.item.emoji}</span>{ex.item[ctx.meaning]}</Bubble></div>
      <input
        ref={input} value={answer || ''} onChange={(e) => setAnswer(e.target.value)} disabled={locked}
        lang={ctx.course} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
        placeholder={L(`Type in ${languageName(ctx.course, 'en')}`, `Écrivez en ${languageName(ctx.course, 'fr').toLowerCase()}`)}
        className={`input mt-6 min-h-[64px] !rounded-[22px] text-[19px] font-semibold ${result === 'right' ? '!bg-ok-soft ring-2 ring-ok' : result === 'wrong' ? '!bg-bad-soft ring-2 ring-bad' : ''}`}
      />
      {keys.length > 0 && !locked && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {keys.map((k) => (
            <button key={k} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(k)} className="tile h-11 min-w-11 !rounded-xl px-2 text-[16px] font-bold">{k}</button>
          ))}
        </div>
      )}
    </>
  )
}

// Tap one on the left and its partner on the right. Calls onDone(missedIds) when every pair is found.
function Match({ ex, ctx, onDone, locked }) {
  const { L } = useLang()
  const [left, setLeft] = useState(null)
  const [right, setRight] = useState(null)
  const [found, setFound] = useState([])
  const [miss, setMiss] = useState(null) // [leftId, rightId] flashing red
  const missed = useRef(new Set())

  useEffect(() => {
    if (!left || !right) return
    if (left === right) {
      setFound((f) => [...f, left])
      setLeft(null); setRight(null)
    } else {
      missed.current.add(left); missed.current.add(right)
      setMiss([left, right])
      const t = setTimeout(() => { setMiss(null); setLeft(null); setRight(null) }, 650)
      return () => clearTimeout(t)
    }
  }, [left, right])
  useEffect(() => { if (found.length === ex.pairs.length && !locked) onDone([...missed.current]) }, [found, ex.pairs.length, onDone, locked])

  const cls = (side, id) => {
    if (found.includes(id)) return 'tile-ok opacity-50'
    if (miss && miss[side === 'l' ? 0 : 1] === id) return 'tile-bad animate-shake'
    return (side === 'l' ? left : right) === id ? 'tile-on' : ''
  }
  const col = (side, list, lang) => (
    <div className="grid gap-3">
      {list.map((it) => (
        <button
          key={it.id} type="button" disabled={found.includes(it.id) || !!miss || locked}
          onClick={() => {
            if (side === 'l') { setLeft(it.id); if (ctx.canSpeak) speak(it[ctx.course], ctx.course) } else setRight(it.id)
          }}
          className={`tile min-h-[64px] px-3 py-3 text-[16px] font-semibold ${cls(side, it.id)}`}
        >{it[lang]}</button>
      ))}
    </div>
  )
  return (
    <>
      <Title>{L('Tap the matching pairs', 'Associez les paires')}</Title>
      <div className="mt-8 grid grid-cols-2 gap-4">
        {col('l', ex.left, ctx.course)}
        {col('r', ex.right, ctx.meaning)}
      </div>
    </>
  )
}


// Say it aloud: the browser listens, and the closest of its guesses is scored against the phrase.
function SayIt({ ex, ctx, answer, setAnswer, locked }) {
  const { L } = useLang()
  const [state, setState] = useState('idle') // idle | listening | error
  const [error, setError] = useState('')
  const target = ex.item[ctx.course]
  const listen = async () => {
    if (locked || state === 'listening') return
    setError(''); setState('listening')
    try {
      const guesses = await hear(ctx.course)
      const best = guesses.map((g) => [g, closeness(g, target)]).sort((a, b) => b[1] - a[1])[0]
      setAnswer({ heard: best[0], score: best[1] })
      setState('idle')
    } catch (err) {
      setState('error')
      setError(err.message === 'not-allowed' || err.message === 'service-not-allowed'
        ? L('Microphone access is blocked. Allow it in your browser settings, or skip for now.', 'Le micro est bloqué. Autorisez-le dans le navigateur, ou passez pour l’instant.')
        : L('We did not catch that. Tap the microphone and try again.', 'Nous n’avons pas bien entendu. Touchez le micro et réessayez.'))
    }
  }
  const score = answer?.score
  return (
    <>
      <Title>{L('Say this out loud', 'Dites-le à voix haute')}</Title>
      <div className="mt-6"><Bubble speakText={target} code={ctx.course}>{target}</Bubble></div>
      <div className="mt-6 flex flex-col items-center">
        <button
          type="button" onClick={listen} disabled={locked}
          aria-label={state === 'listening' ? L('Listening…', 'J’écoute…') : L('Tap and speak', 'Touchez et parlez')}
          className={`btn-primary relative h-28 w-28 !rounded-full !p-0 ${state === 'listening' ? 'scale-110' : ''}`}
        >
          {state === 'listening' && <><span className="absolute inset-0 animate-halo rounded-full bg-sea/50" /><span className="absolute inset-0 animate-halo rounded-full bg-sea/40 [animation-delay:.6s]" /></>}
          <Mic size={44} />
        </button>
        <p className="mt-4 text-[15px] font-bold text-ink-soft">{state === 'listening' ? L('Listening… speak now', 'J’écoute… parlez') : answer?.heard ? L('Tap to try again', 'Touchez pour réessayer') : L('Tap the microphone and speak', 'Touchez le micro et parlez')}</p>
        {answer?.heard && !answer.skip && (
          <div className="liquid mt-4 w-full rounded-[22px] p-4 text-center">
            <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink-muted">{L('We heard', 'Nous avons entendu')}</p>
            <p className="mt-1 text-[19px] font-bold text-ink">“{answer.heard}”</p>
            <div className="mx-auto mt-3 flex max-w-xs items-center gap-3">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/10"><div className={`h-full rounded-full ${score >= 0.6 ? 'bg-ok' : 'bg-sun'}`} style={{ width: `${Math.round(score * 100)}%` }} /></div>
              <span className="text-[14px] font-extrabold">{Math.round(score * 100)}%</span>
            </div>
          </div>
        )}
        {error && <p className="mt-3 rounded-2xl bg-bad-soft px-4 py-2.5 text-center text-[14px] font-semibold text-bad-deep">{error}</p>}
        {!locked && (
          <button type="button" onClick={() => setAnswer({ skip: true })} className="mt-4 text-[14px] font-bold text-sea-text hover:underline">
            {L('I can’t speak right now', 'Je ne peux pas parler maintenant')}
          </button>
        )}
      </div>
    </>
  )
}

export default function Exercise(props) {
  const C = { picture: Picture, choice: Choice, listen: Listen, build: Build, type: TypeIt, match: Match, speak: SayIt }[props.ex.kind]
  return C ? <C {...props} /> : null
}
