const STATIC_CACHE = 'habits-static-v2'
const DYNAMIC_CACHE = 'habits-dynamic-v2'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k !== STATIC_CACHE && k !== DYNAMIC_CACHE)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  // Skip all caching on localhost — dev bundles are not content-hashed so
  // cache-first would serve stale code after every rebuild.
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return

  // Cache-first for Next.js static bundles (content-hashed in production)
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(cache =>
        cache.match(request).then(cached => {
          if (cached) return cached
          return fetch(request).then(response => {
            cache.put(request, response.clone())
            return response
          })
        })
      )
    )
    return
  }

  // Network-first for everything else; fall back to cache when offline
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok && request.mode === 'navigate') {
          caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, response.clone()))
        }
        return response
      })
      .catch(() => caches.match(request))
  )
})
