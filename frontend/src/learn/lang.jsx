import { createContext, useContext, useEffect, useMemo, useState } from 'react'

// English / French, as on Bethel Academy. Strings are written in both languages where they are used: L('Start', 'Commencer').
// The site language is also the language meanings are shown in during lessons.
const LangContext = createContext({ lang: 'en', setLang: () => {}, L: (en) => en })
export const useLang = () => useContext(LangContext)

const read = () => {
  try {
    const saved = localStorage.getItem('blLang')
    if (saved) return saved === 'fr' ? 'fr' : 'en'
    return navigator.language?.startsWith('fr') ? 'fr' : 'en'
  } catch { return 'en' }
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(read)
  useEffect(() => {
    try { localStorage.setItem('blLang', lang) } catch { /* private mode */ }
    document.documentElement.lang = lang
  }, [lang])
  const value = useMemo(() => ({ lang, setLang, L: (en, fr) => (lang === 'fr' && fr ? fr : en), T: (o) => (o ? o[lang] ?? o.en : '') }), [lang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function LangSwitch({ className = '' }) {
  const { lang, setLang } = useLang()
  return (
    <div role="radiogroup" aria-label="Language / Langue" className={`liquid flex items-center rounded-full p-1 text-[12px] font-extrabold ${className}`}>
      {['en', 'fr'].map((l) => (
        <button
          key={l} type="button" role="radio" aria-checked={lang === l} onClick={() => setLang(l)}
          className={`relative z-10 rounded-full px-2.5 py-1.5 uppercase transition ${lang === l ? 'bg-primary text-primary-on shadow-soft' : 'text-ink-muted hover:text-sea-ink'}`}
        >{l}</button>
      ))}
    </div>
  )
}
