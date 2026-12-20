import { useEffect, useState } from 'react'

// 'light' | 'dark' | 'system', remembered in this browser. public/theme.js applies it before first paint.
const read = () => {
  try { return localStorage.getItem('theme') || 'light' } catch { return 'light' }
}
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function apply(choice) {
  const dark = choice === 'dark' || (choice === 'system' && media().matches)
  document.documentElement.classList.toggle('dark', dark)
}

export function useTheme() {
  const [theme, setTheme] = useState(read)
  useEffect(() => {
    apply(theme)
    try { localStorage.setItem('theme', theme) } catch { /* private mode */ }
    if (theme !== 'system') return
    const m = media()
    const on = () => apply('system')
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [theme])
  return [theme, setTheme]
}
