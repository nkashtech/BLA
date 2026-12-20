import { useEffect, useState } from 'react'
import { Snail, Volume2 } from 'lucide-react'
import { useLang } from './lang'
import { onSpeaking, preload, speak, speakKey, useCanSay } from './speech'

// The two pronunciation buttons, as on Duolingo: full speed, and slow (the snail).
// size: sm | md | lg. auto: play once when it appears. Hidden when there is no clip and no device voice for it.
export default function Speak({ text, code, size = 'md', auto = false, slow = true, className = '' }) {
  const { L } = useLang()
  const ok = useCanSay(text, code)
  const [playing, setPlaying] = useState(null)
  useEffect(() => onSpeaking(setPlaying), [])
  useEffect(() => { if (ok) preload(text, code) }, [ok, text, code])
  useEffect(() => {
    if (!auto || !ok) return
    const t = setTimeout(() => speak(text, code), 350)
    return () => clearTimeout(t)
  }, [auto, ok, text, code])
  if (!ok) return null
  const dims = { sm: ['h-9 w-9', 'h-9 w-9', 16, 15], md: ['h-11 w-11', 'h-11 w-11', 20, 18], lg: ['h-24 w-24 !rounded-[30px]', 'h-14 w-14 !rounded-[20px]', 38, 24] }[size]
  const btn = (isSlow) => {
    const on = playing === speakKey(text, isSlow)
    return (
      <button
        type="button" onClick={(e) => { e.stopPropagation(); speak(text, code, { slow: isSlow }) }}
        aria-label={isSlow ? L(`Play slowly: ${text}`, `Écouter lentement : ${text}`) : L(`Play: ${text}`, `Écouter : ${text}`)}
        className={`${isSlow ? 'btn-glass text-sea-text' : 'btn-primary'} relative shrink-0 !rounded-2xl !p-0 ${isSlow ? dims[1] : dims[0]} ${on ? 'scale-105' : ''}`}
      >
        {on && <span aria-hidden="true" className="absolute inset-0 animate-halo rounded-[inherit] bg-sea/40" />}
        {isSlow ? <Snail size={dims[3]} /> : <Volume2 size={dims[2]} className={on ? 'animate-pulse' : ''} />}
      </button>
    )
  }
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {btn(false)}
      {slow && btn(true)}
    </span>
  )
}
