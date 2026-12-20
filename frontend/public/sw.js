// Bethel Lingua's service worker: the app opens and lessons work without a connection.
// Pages and the audio list: network first, the saved copy when offline. Files (scripts, styles, icons, audio clips):
// saved on first use. Clips carry a version in their address (?v=), so new recordings replace old ones.
// The API is never cached, and neither are requests for part of a file (Range), which only the network answers well.
const CACHE = 'lingua-v3'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/manifest.webmanifest', '/icon-192.png', '/audio/manifest.json']).catch(() => {})))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))))
  self.clients.claim()
})

const networkFirst = (req, key = req) => fetch(req).then((r) => {
  if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(key, copy)) }
  return r
}).catch(() => caches.match(key, { ignoreSearch: true }).then((hit) => hit || offline()))

// When there is no connection and no saved copy, a short page says so (instead of the browser's error).
const offline = () => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bethel Lingua</title><body style="font-family:system-ui;text-align:center;padding:3rem 1rem;color:#1d3a52"><h1>You are offline</h1><p>Check your connection and try again.</p><button onclick="location.reload()">Try again</button></body>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api') || e.request.headers.has('range')) return
  if (e.request.mode === 'navigate') { e.respondWith(networkFirst(e.request, '/')); return }
  if (url.pathname === '/audio/manifest.json') { e.respondWith(networkFirst(e.request, '/audio/manifest.json')); return }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)) }
    return r
  }).catch(() => Response.error())))
})

// ---- Push notifications (reminders from the server; see backend/lib/push.js) ----
self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data ? e.data.json() : {} } catch { d = { body: e.data && e.data.text() } }
  e.waitUntil(self.registration.showNotification(d.title || 'Bethel Lingua', {
    body: d.body || '',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: d.tag || 'lingua',
    renotify: false,
    data: { url: d.url || '/learn' },
  }))
})

// Tapping a notification opens the app (or brings an open tab to the front).
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const url = new URL(e.notification.data?.url || '/learn', self.location.origin).href
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.startsWith(self.location.origin))
    if (open) { open.focus(); return open.navigate(url).catch(() => {}) }
    return self.clients.openWindow(url)
  }))
})
