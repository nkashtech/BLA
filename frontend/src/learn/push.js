import { LocalNotifications } from '@capacitor/local-notifications'
import { api } from './api'
import { isInstalled } from './install'

// Notifications that remind the learner to practise.
//   Website (and the installed web app): web push from the server, which knows whether today's lesson is done.
//     Needs an account. iPhones and iPads allow it only once the site is added to the Home Screen.
//   Android app: reminders scheduled on the phone itself for the next days, skipping days already practised.

export const native = typeof window !== 'undefined' && !!window.Capacitor?.isNativePlatform?.()
const ios = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent)

// 'ok' | 'unsupported' | 'ios-install' (an iPhone that must add the site to the Home Screen first)
export function webPushSupport() {
  if (typeof window === 'undefined' || native) return 'unsupported'
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return 'unsupported'
  if (!('PushManager' in window)) return ios && !isInstalled() ? 'ios-install' : 'unsupported'
  return 'ok'
}

const b64ToBytes = (b64) => {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}
async function registration() {
  return (await navigator.serviceWorker.getRegistration()) || navigator.serviceWorker.register('/sw.js')
}

// Whether this browser is subscribed now.
export async function webPushOn() {
  if (webPushSupport() !== 'ok' || Notification.permission !== 'granted') return false
  const reg = await navigator.serviceWorker.getRegistration()
  return !!(await reg?.pushManager.getSubscription())
}

// Asks for permission, subscribes this browser and tells the server. Throws with a message to show.
export async function enableWebPush(lang = 'en') {
  const { key } = await api('/push/key')
  if (!key) throw new Error(lang === 'fr' ? 'Les notifications ne sont pas encore prêtes sur le serveur.' : 'Notifications are not set up on the server yet.')
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') throw new Error(lang === 'fr' ? 'Les notifications sont bloquées. Autorisez-les dans les réglages du navigateur.' : 'Notifications are blocked. Allow them in your browser settings.')
  const reg = await registration()
  await navigator.serviceWorker.ready
  const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(key) })
  await api('/push/subscribe', { method: 'POST', body: { subscription: sub.toJSON(), lang } })
}

export async function disableWebPush() {
  const reg = await navigator.serviceWorker.getRegistration()
  const sub = await reg?.pushManager.getSubscription()
  if (!sub) return
  await api('/push/unsubscribe', { method: 'POST', body: { endpoint: sub.endpoint } }).catch(() => {})
  await sub.unsubscribe()
}

export const sendTestPush = (lang) => api('/push/test', { method: 'POST', body: { lang } })

// ---- Android app: reminders kept on the phone ----

const HELLO = { en: 'Hello', fr: 'Bonjour', ln: 'Mbote', es: 'Hola', sw: 'Jambo', pt: 'Olá' }
const DAYS_AHEAD = 7

// Schedules a reminder at `at` ('18:00') on each of the next days, skipping today when it is already done.
// Called on start-up and whenever a lesson ends, so the list always looks a week ahead.
export async function scheduleLocal({ at = '18:00', doneToday = false, streak = 0, course, lang = 'en' }) {
  if (!native) return
  const pending = await LocalNotifications.getPending().catch(() => ({ notifications: [] }))
  if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
  const [h, m] = at.split(':').map(Number)
  const hi = HELLO[course] || HELLO.en
  const list = []
  for (let i = doneToday ? 1 : 0; i <= DAYS_AHEAD; i++) {
    const when = new Date(); when.setDate(when.getDate() + i); when.setHours(h, m, 0, 0)
    if (when <= new Date()) continue
    const keep = i === 0 && streak > 1
    list.push({
      id: 1000 + i,
      title: lang === 'fr' ? (keep ? `🔥 Votre série de ${streak} jours vous attend` : `${hi} ! 👋`) : (keep ? `🔥 Your ${streak}-day streak is waiting` : `${hi}! 👋`),
      body: lang === 'fr' ? 'Une leçon de 5 minutes ?' : 'Time for a 5-minute lesson?',
      schedule: { at: when, allowWhileIdle: true },
    })
  }
  if (list.length) await LocalNotifications.schedule({ notifications: list })
}

export async function enableLocal() {
  const p = await LocalNotifications.requestPermissions()
  return p.display === 'granted'
}
export async function localOn() {
  if (!native) return false
  const p = await LocalNotifications.checkPermissions().catch(() => ({ display: 'denied' }))
  return p.display === 'granted'
}
export async function disableLocal() {
  const pending = await LocalNotifications.getPending().catch(() => ({ notifications: [] }))
  if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
}
