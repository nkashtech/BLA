import { useEffect, useState } from 'react'

// "Install app": Chrome on Android (and desktop) offers to install the site as an app. We keep that offer
// and show our own button for it. Inside the Android app, or once installed, there is nothing to offer.
let deferred = null
const subs = new Set()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; subs.forEach((f) => f()) })
  window.addEventListener('appinstalled', () => { deferred = null; subs.forEach((f) => f()) })
}

// An Android phone or tablet in a browser (not inside our own app): where the app can be installed.
export const isAndroid = () => typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent || '')

export const isInstalled = () => typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || !!window.Capacitor?.isNativePlatform?.())

export function useInstall() {
  const [, tick] = useState(0)
  useEffect(() => { const f = () => tick((n) => n + 1); subs.add(f); return () => subs.delete(f) }, [])
  return {
    canInstall: !!deferred && !isInstalled(),
    install: async () => { if (!deferred) return false; deferred.prompt(); const { outcome } = await deferred.userChoice; deferred = null; return outcome === 'accepted' },
  }
}
