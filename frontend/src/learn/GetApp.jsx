import { useState } from 'react'
import { Download, Smartphone, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { Mascot } from '../components/ui'
import { useLang } from './lang'
import { isAndroid, isInstalled, useInstall } from './install'

export const APK = '/downloads/bethel-lingua.apk'

// Install from Chrome when it offers to, otherwise download the APK. Returns the button to show.
function useGetApp() {
  const { L } = useLang()
  const { canInstall, install } = useInstall()
  if (canInstall) {
    return {
      label: L('Install app', 'Installer l’app'), Icon: Smartphone,
      props: { as: 'button', onClick: async () => { if (await install()) toast.success(L('Installed! Find Lingua on your home screen.', 'Installée ! Retrouvez Lingua sur votre écran d’accueil.')) } },
    }
  }
  return {
    label: L('Download app', 'Télécharger l’app'), Icon: Download,
    props: { as: 'a', href: APK, download: true, onClick: () => toast(L('When it has downloaded, open the file and allow Chrome to install it.', 'Une fois téléchargé, ouvrez le fichier et autorisez Chrome à l’installer.'), { duration: 7000 }) },
  }
}
function AppButton({ className, short = false, ...rest }) {
  const { L } = useLang()
  const { props, label, Icon } = useGetApp()
  const { as: Tag, ...p } = props
  const text = short ? (Tag === 'button' ? L('Install', 'Installer') : L('Get it', 'Obtenir')) : label
  return <Tag {...p} {...rest} className={className}><Icon size={16} />{text}</Tag>
}

// On Android phones in the browser: a slim banner at the top of the learning pages, until dismissed for 2 weeks.
const DISMISS = 'blAppBannerOff'
export function AppBanner() {
  const { L } = useLang()
  const [off, setOff] = useState(() => { try { return Date.now() < Number(localStorage.getItem(DISMISS) || 0) } catch { return false } })
  if (off || !isAndroid() || isInstalled()) return null
  const close = () => { try { localStorage.setItem(DISMISS, String(Date.now() + 14 * 864e5)) } catch { /* private mode */ } setOff(true) }
  return (
    <div className="liquid liquid-navy mb-4 flex items-center gap-3 rounded-[22px] py-2.5 pl-2.5 pr-2 lg:hidden">
      <img src="/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-[14px]" />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[14.5px] font-extrabold">{L('The Lingua app', 'L’app Lingua')}</span>
        <span className="block truncate text-[12px] opacity-75">{L('Android · works offline', 'Android · hors ligne')}</span>
      </span>
      <AppButton short className="btn btn-sm shrink-0 gap-1.5 bg-white !px-3.5 text-[#1F405C]" />
      <button type="button" onClick={close} className="grid h-8 w-8 shrink-0 place-items-center rounded-full opacity-70 hover:opacity-100" aria-label={L('Hide', 'Masquer')}><X size={16} /></button>
    </div>
  )
}

// A button for the home page's first screen, shown only on Android phones in the browser.
export function GetAppButton({ className = '' }) {
  if (!isAndroid() || isInstalled()) return null
  return <AppButton className={className} />
}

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
