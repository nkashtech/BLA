import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'
import { brand, nav } from '../content/site'
import { languageName, languages } from '../content/courses'
import { Backdrop, LangBadge, Logo, Mascot, ThemeSwitch } from './ui'
import { LangSwitch, useLang } from '../learn/lang'
import { useProgress } from '../learn/store'
import { useAuth } from '../learn/auth'

export default function Layout() {
  const { L, T, lang } = useLang()
  const { state } = useProgress()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const cta = state.course ? L('Continue learning', 'Continuer') : L('Start learning', 'Commencer')
  const ctaTo = state.course ? '/learn' : '/learn/start'

  return (
    <div className="relative flex min-h-screen flex-col">
      <Backdrop />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-on">
        {L('Skip to content', 'Aller au contenu')}
      </a>
      <header className="sticky top-0 z-50 px-3 pt-3">
        <div className={`liquid mx-auto flex h-[66px] max-w-6xl items-center justify-between gap-4 rounded-full pl-4 pr-2 transition-all duration-500 ease-premium ${scrolled ? 'liquid-strong shadow-float' : ''}`}>
          <Logo />
          <nav className="hidden items-center gap-0.5 xl:flex" aria-label={L('Main', 'Principal')}>
            {nav.map((n) => (
              <Link key={n.href} to={n.href} className="whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold text-ink-soft transition hover:bg-white/50 hover:text-sea-ink dark:hover:bg-white/10">
                {L(n.en, n.fr)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LangSwitch className="hidden sm:flex" />
            <ThemeSwitch className="hidden xl:flex" />
            {!user && <Link to="/login" className="hidden whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-bold text-sea-text transition hover:bg-white/50 dark:hover:bg-white/10 md:inline-flex">{L('Sign in', 'Connexion')}</Link>}
            <Link to={ctaTo} className="btn-primary btn-sm hidden sm:inline-flex">{cta}<ArrowRight size={15} /></Link>
            <button type="button" onClick={() => setOpen(true)} className="liquid grid h-11 w-11 shrink-0 place-items-center rounded-full xl:hidden" aria-label={L('Open menu', 'Ouvrir le menu')}>
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Phone menu */}
      <div className={`fixed inset-0 z-[60] xl:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-sea-ink/30 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} onClick={() => setOpen(false)} />
        <div className={`liquid liquid-strong absolute inset-y-3 right-3 flex w-[86%] max-w-sm flex-col rounded-[34px] p-6 transition-transform duration-500 ease-premium ${open ? 'translate-x-0' : 'translate-x-[110%]'}`}>
          <div className="flex items-center justify-between">
            <Logo compact />
            <button type="button" onClick={() => setOpen(false)} className="liquid grid h-11 w-11 place-items-center rounded-full" aria-label={L('Close menu', 'Fermer le menu')}><X size={20} /></button>
          </div>
          <nav className="mt-8 flex flex-col gap-1">
            {nav.map((n) => (
              <Link key={n.href} to={n.href} className="rounded-2xl px-4 py-3.5 text-[22px] font-extrabold text-sea-ink hover:bg-white/50 dark:hover:bg-white/10">{L(n.en, n.fr)}</Link>
            ))}
          </nav>
          <Mascot mood="happy" className="mx-auto mt-auto h-24 w-24" />
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between"><LangSwitch /><ThemeSwitch /></div>
            {!user && <Link to="/login" className="btn-glass w-full">{L('Sign in', 'Connexion')}</Link>}
            <Link to={ctaTo} className="btn-primary w-full">{cta}<ArrowRight size={16} /></Link>
          </div>
        </div>
      </div>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="liquid mx-3 mb-3 mt-20 rounded-[36px]">
        <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-ink-soft">
              {L('Short, calm daily lessons in six languages. Made for learners of Bethel House of God Academy and everyone else who wants to speak with more of the world.',
                'Des leçons quotidiennes courtes et paisibles dans six langues. Pour les élèves de Bethel House of God Academy et pour tous ceux qui veulent parler à plus de monde.')}
            </p>
          </div>
          <div>
            <h2 className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-sand-deep">{L('Courses', 'Cours')}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-[14px]">
              {languages.map((l) => (
                <li key={l.code} className="flex items-center gap-2 text-ink-soft"><LangBadge code={l.code} size={22} />{languageName(l.code, lang)}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-sand-deep">{L('Bethel family', 'Famille Bethel')}</h2>
            <ul className="mt-4 space-y-2 text-[14px] text-ink-soft">
              <li><a href={brand.parentUrl} target="_blank" rel="noreferrer" className="hover:text-sea-text">{brand.parent}</a></li>
              <li><Link to="/learn" className="hover:text-sea-text">{L('Your lessons', 'Vos leçons')}</Link></li>
              <li><Link to="/#bethel" className="hover:text-sea-text">{L('For schools', 'Pour les écoles')}</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-ink/[.07] py-5 text-center text-[12.5px] text-ink-muted">
          © {new Date().getFullYear()} {brand.name} · {T(brand.motto)}
        </div>
      </footer>
    </div>
  )
}
