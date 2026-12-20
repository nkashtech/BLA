import { Download, Smartphone } from 'lucide-react'
import toast from 'react-hot-toast'
import { Mascot } from '../components/ui'
import { useLang } from './lang'
import { isInstalled, useInstall } from './install'

export const APK = '/downloads/bethel-lingua.apk'

// Get Bethel Lingua on an Android phone: install it straight from the browser, or download the APK.
export default function GetApp({ className = '' }) {
  const { L } = useLang()
  const { canInstall, install } = useInstall()
  if (isInstalled()) return null
  return (
    <section className={`liquid liquid-navy relative flex flex-col items-center gap-5 overflow-hidden rounded-[32px] p-6 text-center sm:flex-row sm:text-left ${className}`}>
      <span aria-hidden="true" className="absolute -bottom-16 -right-10 h-56 w-56 rounded-full bg-sea/40 blur-3xl" />
      <img src="/icon-192.png" alt="" className="relative h-20 w-20 shrink-0 rounded-[24px] shadow-float" />
      <div className="relative min-w-0 flex-1">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] opacity-70">Android</p>
        <h2 className="mt-1 text-[22px] font-extrabold leading-tight">{L('Get the Bethel Lingua app', 'Téléchargez l’app Bethel Lingua')}</h2>
        <p className="mt-1 text-[13.5px] opacity-80">{L('Learn offline, straight from your home screen.', 'Apprenez hors ligne, depuis votre écran d’accueil.')}</p>
      </div>
      <div className="relative flex w-full shrink-0 flex-col gap-2 sm:w-auto">
        {canInstall && (
          <button type="button" onClick={async () => { if (await install()) toast.success(L('Installed! Find Lingua on your home screen.', 'Installée ! Retrouvez Lingua sur votre écran d’accueil.')) }} className="btn bg-white text-[#1F405C] shadow-float hover:-translate-y-0.5">
            <Smartphone size={17} />{L('Install app', 'Installer l’app')}
          </button>
        )}
        <a href={APK} download className="btn border border-white/40 bg-white/10 text-white hover:bg-white/20 dark:text-[#0A141E] dark:border-black/20">
          <Download size={17} />{L('Download APK', 'Télécharger l’APK')}
        </a>
      </div>
      <Mascot mood="happy" className="absolute -left-4 -top-4 hidden h-14 w-14 -rotate-12 sm:block" />
    </section>
  )
}
