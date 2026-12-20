import { useEffect, useRef } from 'react'

// Six boxes for the emailed code. Typing moves along, Backspace moves back, pasting fills them all.
export default function CodeBoxes({ value, onChange, bad, disabled }) {
  const refs = useRef([])
  const set = (i, d) => {
    const digits = value.padEnd(6, ' ').split('')
    digits[i] = d
    onChange(digits.join('').replace(/\s+$/, ''))
  }
  const onKey = (i, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (value[i]) set(i, ' ')
      else if (i > 0) { set(i - 1, ' '); refs.current[i - 1]?.focus() }
    } else if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    else if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus()
  }
  const onInput = (i, e) => {
    const d = e.target.value.replace(/\D/g, '')
    if (!d) return
    if (d.length > 1) { onChange(d.slice(0, 6)); refs.current[Math.min(5, d.length)]?.focus(); return }
    set(i, d)
    if (i < 5) refs.current[i + 1]?.focus()
  }
  // Back to the first box at the start, and after a wrong code clears them.
  useEffect(() => { if (!value && !disabled) refs.current[0]?.focus() }, [value, disabled])
  return (
    <div className={`flex justify-center gap-2 sm:gap-3 ${bad ? 'animate-shake' : ''}`}>
      {Array.from({ length: 6 }, (_, i) => {
        const d = value[i]?.trim()
        return (
          <input
            key={i} ref={(el) => { refs.current[i] = el }} value={d || ''} disabled={disabled}
            onChange={(e) => onInput(i, e)} onKeyDown={(e) => onKey(i, e)} onFocus={(e) => e.target.select()}
            inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6} aria-label={`Digit ${i + 1}`}
            className={`liquid h-14 w-11 rounded-2xl text-center text-[24px] font-extrabold text-sea-ink outline-none transition focus:ring-4 focus:ring-sea/30 sm:h-16 ${d ? 'digit-in ring-2 ring-sea/60' : ''} ${bad ? '!ring-2 !ring-bad' : ''}`}
            style={{ width: 'min(11.5vw, 54px)' }}
          />
        )
      })}
    </div>
  )
}

