// Tracé website offline shell (user, Dec 30: open with no signal). Built only for `--mode web`; vite.config.ts fills
// in VERSION and FILES. Only this site's own files are cached here: packs and map tiles keep their own caches.
const VERSION = 'trace-efcc7dea6ec2'
const FILES = ["./assets/fraunces-latin-600-normal-BFCDtZfi.woff2","./assets/fraunces-latin-ext-600-normal-BtzmzP0X.woff2","./assets/fraunces-vietnamese-600-normal-BjlAJixd.woff2","./assets/index-CjpMyPOp.js","./assets/index-Dk0w94fr.css","./assets/inter-cyrillic-400-normal-obahsSVq.woff2","./assets/inter-cyrillic-600-normal-CWCymEST.woff2","./assets/inter-cyrillic-ext-400-normal-BQZuk6qB.woff2","./assets/inter-cyrillic-ext-600-normal-Dfes3d0z.woff2","./assets/inter-greek-400-normal-B4URO6DV.woff2","./assets/inter-greek-600-normal-plRanbMR.woff2","./assets/inter-greek-ext-400-normal-DGGRlc-M.woff2","./assets/inter-greek-ext-600-normal-DRtmH8MT.woff2","./assets/inter-latin-400-normal-C38fXH4l.woff2","./assets/inter-latin-600-normal-LgqL8muc.woff2","./assets/inter-latin-ext-400-normal-C1nco2VV.woff2","./assets/inter-latin-ext-600-normal-D2bJ5OIk.woff2","./assets/inter-vietnamese-400-normal-DMkecbls.woff2","./assets/inter-vietnamese-600-normal-Cc8MFFhd.woff2","./assets/web-BYLKg0oA.js","./assets/web-Dgu1gGUz.js"]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll([new Request('./', { cache: 'reload' }), ...FILES])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})

const page = async (req) => {
  // The newest page when the network answers soon; the saved one on a weak or missing signal.
  const cache = await caches.open(VERSION)
  // GitHub Pages lets browsers keep the page 10 minutes: always ask again, so a new build shows on the next open.
  const net = fetch(req, { cache: 'no-cache' }).then((res) => {
    if (res.ok) cache.put('./', res.clone())
    return res
  })
  const saved = await cache.match('./')
  if (!saved) return net
  return Promise.race([net.catch(() => saved), new Promise((r) => setTimeout(() => r(saved), 3500))])
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return
  if (req.mode === 'navigate') return e.respondWith(page(req))
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone()))
          return res
        }),
    ),
  )
})
