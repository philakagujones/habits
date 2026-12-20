// Keep the current and previous app shell available during an update.
// Personal check-ins live in localStorage. Never cache API or OAuth responses.
const STATIC = 'habits-static-v2'
const SHELL = 'habits-dynamic-v2'

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const response = await fetch('/', { cache: 'reload' })
      if (!response.ok || response.redirected) throw Error('Shell unavailable')
      const html = await response.clone().text()
      const assets = [
        ...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1])),
      ]
      if (!assets.length) throw Error('Missing application assets')
      const cache = await caches.open(STATIC)
      await cache.addAll(assets)
      await (await caches.open(SHELL)).put('/', response)
    })(),
  )
})

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC)
        const hit = await cache.match(req)
        if (hit) return hit
        const response = await fetch(req)
        if (response.ok) await cache.put(req, response.clone()).catch(() => {})
        return response
      })(),
    )
  } else if (req.mode === 'navigate' && url.pathname === '/' && !url.search) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(SHELL)
        try {
          const response = await fetch(req)
          if (response.ok && !response.redirected) await cache.put('/', response.clone()).catch(() => {})
          return response
        } catch {
          return (await cache.match('/')) || Response.error()
        }
      })(),
    )
  }
})
