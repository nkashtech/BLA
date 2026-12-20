import { Link } from 'react-router-dom'
import { ArrowRight, Check, Flame, Heart, Volume2, X, Zap } from 'lucide-react'
import { home } from '../content/site'
import { languageName, languages, totalLessons, totalWords, units } from '../content/courses'
import { Bar, Icon, LangBadge, Mascot, Reveal } from '../components/ui'
import { useLang } from '../learn/lang'
import { useProgress } from '../learn/store'
import GetApp, { GetAppButton } from '../learn/GetApp'

// A phone showing a lesson, drawn in HTML so it stays sharp and follows the theme.
function PhoneMock() {
  const { L } = useLang()
  return (
    <div className="relative mx-auto w-[290px] sm:w-[320px]">
      <div className="absolute -inset-12 -z-10 rounded-full bg-sea-soft/70 blur-3xl" />
      <div className="liquid liquid-strong rounded-[3rem] p-2.5 shadow-pop">
        <div className="relative overflow-hidden rounded-[2.4rem] bg-canvas/80 p-4">
          <div className="mx-auto mb-4 h-6 w-24 rounded-full bg-ink/90" />
          <div className="liquid flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3">
            <span className="grid h-7 w-7 place-items-center rounded-full text-ink-muted"><X size={16} /></span>
            <Bar value={0.6} className="flex-1 !h-2.5" />
            <span className="flex items-center gap-1 text-[12px] font-extrabold text-bad-deep"><Heart size={14} className="fill-bad text-bad" />4</span>
          </div>
          <p className="chip mt-5 !text-[10px] uppercase tracking-[0.16em] text-sand-deep">✦ {L('New word', 'Nouveau mot')}</p>
          <h3 className="mt-2 text-[22px] font-extrabold leading-tight text-sea-ink">{L('Which one is “water”?', 'Lequel est « eau » ?')}</h3>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[['🍞', 'Mapa'], ['💧', 'Mai'], ['🐟', 'Mbisi']].map(([e, w], i) => (
              <div key={w} className={`tile grid place-items-center gap-1 px-1 pb-3 pt-4 text-center ${i === 1 ? 'tile-ok' : ''}`}>
                <span className="text-[32px] leading-none">{e}</span>
                <span className="text-[12.5px] font-bold">{w}</span>
              </div>
            ))}
          </div>
          <div className="liquid mt-5 rounded-[24px] !bg-ok-soft/80 p-3">
            <div className="flex items-center gap-2">
              <Mascot mood="happy" className="-my-2 h-12 w-12" />
              <p className="flex items-center gap-1 font-extrabold text-ok-deep"><Check size={16} strokeWidth={3} />{L('Well done!', 'Bravo !')}</p>
            </div>
            <div className="btn-ok mt-2 w-full !py-2.5 text-[14px]">{L('Continue', 'Continuer')}</div>
          </div>
        </div>
      </div>
      {/* Floating glass chips */}
      <div className="liquid absolute -left-28 -top-6 hidden animate-drift items-center gap-2 rounded-2xl px-3.5 py-2.5 sm:flex">
        <Flame size={20} className="fill-sun text-sun" /><span className="text-[13px] font-extrabold text-ink">{L('12-day streak', 'Série de 12 jours')}</span>
      </div>
      <div className="liquid absolute -right-24 top-[46%] hidden animate-drift items-center gap-2 rounded-2xl px-3.5 py-2.5 sm:flex" style={{ animationDelay: '-3s' }}>
        <Zap size={18} className="fill-sand text-sand-deep" /><span className="text-[13px] font-extrabold text-ink">+15 XP</span>
      </div>
      <div className="liquid absolute -bottom-8 -left-24 hidden animate-drift items-center gap-2 rounded-2xl px-3.5 py-2.5 sm:flex" style={{ animationDelay: '-5s' }}>
        <Volume2 size={18} className="text-sea-text" /><span className="font-accent text-[18px] font-semibold italic text-ink">Mbote!</span>
      </div>
      <Mascot mood="sparkle" className="absolute -right-16 -top-16 hidden h-24 w-24 rotate-12 drop-shadow-[0_12px_16px_rgb(31_64_92/.2)] sm:block" />
    </div>
  )
}

export default function Home() {
  const { L, T, lang } = useLang()
  const { state } = useProgress()
  const go = state.course ? '/learn' : '/learn/start'

  return (
    <>
      {/* Hero */}
      <section className="relative">
        <div className="wrap grid items-center gap-14 pb-24 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
          <div className="animate-fade-up">
            <span className="chip text-sand-deep"><span className="h-2 w-2 rounded-full bg-ok" />{T(home.hero.eyebrow)}</span>
            <h1 className="mt-6 text-[40px] font-extrabold leading-[1.05] text-sea-ink [text-wrap:balance] sm:text-[52px] lg:text-[50px] xl:text-[60px]">
              {L('Speak with', 'Parlez au')} <span className="whitespace-nowrap font-accent text-[50px] font-semibold italic leading-none text-sea-text sm:text-[64px] lg:text-[62px] xl:text-[74px]">{L('the world,', 'monde,')}</span><br /> {L('one calm lesson', 'une leçon paisible')} <span className="whitespace-nowrap">{L('at a time', 'à la fois')}</span>
            </h1>
            <p className="lead mt-6 max-w-xl">{T(home.hero.sub)}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={go} className="btn-primary btn-lg">
                {state.course ? L('Continue learning', 'Continuer') : L('Start learning, free', 'Commencer gratuitement')}<ArrowRight size={18} />
              </Link>
              <a href="#languages" className="btn-glass btn-lg">{L('See the languages', 'Voir les langues')}</a>
              <GetAppButton className="btn-glass btn-lg" />
            </div>
            <div className="liquid mt-10 inline-flex items-center gap-4 rounded-full py-2 pl-2 pr-5">
              <div className="flex -space-x-2">
                {languages.map((l) => <LangBadge key={l.code} code={l.code} size={34} className="ring-2 ring-white/80 dark:ring-white/10" />)}
              </div>
              <p className="text-[13px] font-medium leading-snug text-ink-soft">
                <strong className="font-extrabold text-ink">{totalLessons} {L('lessons', 'leçons')} · {totalWords} {L('words', 'mots')}</strong><br />{L('in every course', 'dans chaque cours')}
              </p>
            </div>
          </div>
          <div className="animate-fade-up [animation-delay:150ms]"><PhoneMock /></div>
        </div>
      </section>

      {/* Languages */}
      <section id="languages" className="py-20">
        <div className="wrap">
          <Reveal className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">{L('Six courses', 'Six cours')}</span>
              <h2 className="h-section mt-3">{L('Which language will you', 'Quelle langue allez-vous')} <span className="font-accent font-semibold italic text-sea-text">{L('speak next?', 'parler ?')}</span></h2>
            </div>
            <Mascot mood="sparkle" className="hidden h-24 w-24 sm:block" />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {languages.map((l, i) => (
              <Reveal key={l.code} delay={i * 70}>
                <Link to={`/learn/start?lang=${l.code}`} className="liquid group flex h-full flex-col overflow-hidden rounded-[32px] p-6 transition duration-500 ease-premium hover:-translate-y-1.5 hover:shadow-pop">
                  <span aria-hidden="true" className="absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-30 blur-2xl transition-opacity duration-500 group-hover:opacity-60" style={{ background: l.tint }} />
                  <div className="relative flex items-center justify-between">
                    <LangBadge code={l.code} size={54} />
                    <span className="font-accent text-[34px] font-semibold italic text-sand-deep transition group-hover:text-sea-text">{l.hello}!</span>
                  </div>
                  <h3 className="relative mt-5 text-[26px] font-extrabold text-sea-ink">{languageName(l.code, lang)}</h3>
                  <p className="relative text-[13px] font-semibold text-ink-muted">{l.native} · {T(l.speakers)}</p>
                  <p className="relative mt-3 flex-1 text-[14.5px] leading-relaxed text-ink-soft">{T(l.blurb)}</p>
                  <span className="relative mt-5 inline-flex items-center gap-1.5 text-[14px] font-extrabold text-sea-text">
                    {state.courses[l.code] ? L('Continue', 'Continuer') : L('Start this course', 'Commencer ce cours')}
                    <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20">
        <div className="wrap">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">{L('How it works', 'Comment ça marche')}</span>
            <h2 className="h-section mt-3">{L('Four steps,', 'Quatre étapes,')} <span className="font-accent font-semibold italic text-sea-text">{L('five minutes a day', 'cinq minutes par jour')}</span></h2>
          </Reveal>
          <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {home.steps.map((s, i) => {
              const [title, text] = s[lang] || s.en
              return (
                <Reveal as="li" key={title} delay={i * 90} className="card overflow-hidden !p-6">
                  <span className="absolute -right-1 -top-5 text-[110px] font-extrabold leading-none text-ink/[.05]">{i + 1}</span>
                  <span className="liquid liquid-sea grid h-12 w-12 place-items-center rounded-2xl text-sea-text"><Icon name={s.icon} size={22} /></span>
                  <h3 className="relative mt-5 text-[19px] font-extrabold text-sea-ink">{title}</h3>
                  <p className="relative mt-2 text-[14.5px] leading-relaxed text-ink-soft">{text}</p>
                </Reveal>
              )
            })}
          </ol>
        </div>
      </section>

      {/* Features: a bento of glass */}
      <section id="features" className="py-20">
        <div className="wrap grid gap-4 lg:grid-cols-3">
          <Reveal className="liquid liquid-navy flex flex-col overflow-hidden rounded-[36px] p-8 lg:row-span-3">
            <span aria-hidden="true" className="absolute -bottom-20 -right-16 h-72 w-72 rounded-full bg-sea/50 blur-3xl" />
            <span className="relative text-[11.5px] font-extrabold uppercase tracking-[0.2em] opacity-70">{L('Why Lingua', 'Pourquoi Lingua')}</span>
            <h2 className="relative mt-3 text-[34px] font-extrabold leading-tight">{L('Six units in every course', 'Six unités dans chaque cours')}</h2>
            <ol className="relative mt-6 space-y-2">
              {units.map((u, i) => (
                <li key={u.id} className="flex items-center gap-3 rounded-2xl bg-white/10 px-3 py-2.5 dark:bg-black/10">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/15 dark:bg-black/10"><Icon name={u.icon} size={16} /></span>
                  <span className="text-[14px] font-semibold">{i + 1}. {T(u.title)}</span>
                </li>
              ))}
            </ol>
            <Mascot mood="cheer" className="relative mt-6 h-24 w-24 self-end" />
          </Reveal>
          {home.features.map((f, i) => {
            const [title, text] = f[lang] || f.en
            return (
              <Reveal key={title} delay={i * 70} className="card !p-6">
                <span className={`liquid grid h-12 w-12 place-items-center rounded-2xl ${i % 2 ? 'liquid-sand text-sand-deep' : 'liquid-sea text-sea-text'}`}><Icon name={f.icon} size={21} /></span>
                <h3 className="mt-4 text-[18px] font-extrabold text-sea-ink">{title}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{text}</p>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* Bethel Academy */}
      <section id="bethel" className="py-20">
        <div className="wrap">
          <Reveal className="liquid liquid-strong overflow-hidden rounded-[40px] px-6 py-12 sm:px-12">
            <span aria-hidden="true" className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sea-soft blur-3xl" />
            <span aria-hidden="true" className="absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-sand-soft blur-3xl" />
            <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
              <div>
                <span className="eyebrow">Bethel House of God Academy · Edubridge</span>
                <h2 className="mt-3 text-4xl font-extrabold leading-tight text-sea-ink sm:text-5xl">{T(home.bethel.title)}</h2>
                <p className="lead mt-4 max-w-xl">{T(home.bethel.text)}</p>
              </div>
              <ul className="space-y-3">
                {home.bethel.points.map((p) => (
                  <li key={p.en} className="liquid flex items-center gap-3 rounded-[22px] px-4 py-3.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-on"><Check size={17} strokeWidth={3} /></span>
                    <span className="font-bold text-ink">{T(p)}</span>
                    <span className="chip ml-auto !py-1 !text-[11px] uppercase tracking-wider text-sand-deep">{L('Soon', 'Bientôt')}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* The Android app */}
      <section id="app" className="pb-10">
        <Reveal className="wrap"><GetApp /></Reveal>
      </section>

      {/* Closing call */}
      <section className="pb-4 pt-10">
        <Reveal className="wrap text-center">
          <Mascot mood="cheer" className="mx-auto h-32 w-32 animate-drift" />
          <h2 className="h-section mx-auto mt-4 max-w-3xl">{L('Your first lesson takes', 'Votre première leçon prend')} <span className="font-accent font-semibold italic text-sea-text">{L('five minutes', 'cinq minutes')}</span></h2>
          <p className="lead mx-auto mt-4 max-w-xl">{L('No account needed to start. Your progress is saved on this device.', 'Pas besoin de compte pour commencer. Vos progrès sont enregistrés sur cet appareil.')}</p>
          <Link to={go} className="btn-primary btn-lg mt-8">{L('Start now', 'Commencer maintenant')}<ArrowRight size={18} /></Link>
        </Reveal>
      </section>
    </>
  )
}
