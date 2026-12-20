// Bethel Lingua's service worker: the app opens and lessons work without a connection.
// Pages and the audio list: network first, the saved copy when offline. Files (scripts, styles, icons, audio clips):
// saved on first use. Clips carry a version in their address (?v=), so new recordings replace old ones.
// The API is never cached, and neither are requests for part of a file (Range), which only the network answers well.
const CACHE = 'lingua-v2'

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
}).catch(() => caches.match(key, { ignoreSearch: true }))

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api') || e.request.headers.has('range')) return
  if (e.request.mode === 'navigate') { e.respondWith(networkFirst(e.request, '/')); return }
  if (url.pathname === '/audio/manifest.json') { e.respondWith(networkFirst(e.request, '/audio/manifest.json')); return }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)) }
    return r
  })))
})
