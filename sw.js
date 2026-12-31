// Giữ ứng dụng trong máy để mở được khi mất mạng. Dữ liệu kiểm kê nằm ở IndexedDB, không ở đây.
const C = 'kiem-ke-1', OWN = 'kiem-ke-ban-cai', FILES = ['./', './icon-192.png', './manifest.webmanifest']
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(FILES))) })
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
/** Bản cài bằng file cập nhật. Bản đã mở một lần mà không báo chạy được thì bỏ, quay về trang gốc. */
async function own() {
  const c = await caches.open(OWN), page = await c.match('ban-cai'); if (!page) return null
  const t = await c.match('thu'), s = t && await t.text()
  if (s === 'da-mo') { await caches.delete(OWN); return null }
  if (s) await c.put('thu', new Response('da-mo'))
  return page
}
async function open(e) {
  const mine = await own(); if (mine) return mine
  const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async (r) => { if (r.ok) await (await caches.open(C)).put('./', r.clone()); return r })
  e.waitUntil(net.catch(() => {}))
  const old = async () => (await caches.open(C)).match('./')
  // Sóng yếu: chờ tối đa 5 giây rồi mở bản đang có trong máy.
  const slow = new Promise((ok) => setTimeout(async () => { const r = await old(); if (r) ok(r) }, 5000))
  try { return await Promise.race([net, slow]) } catch { return (await old()) ?? Response.error() }
}
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  if (e.request.mode === 'navigate') return e.respondWith(open(e))
  if (/phien-ban\.json|\?ban=/.test(e.request.url)) return
  // Bộ đọc chữ nặng khoảng 8 MB: chỉ giữ lại sau lần dùng đầu.
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok && e.request.url.includes('/ocr/')) { const k = n.clone(); e.waitUntil(caches.open(C).then((c) => c.put(e.request, k))) } return n })))
})
// Bấm vào thông báo: đưa ứng dụng đang mở lên, đi tới đúng mục.
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const to = e.notification.data?.to || ''
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async (l) => { const c = l[0]; if (!c) return self.clients.openWindow('./' + to); await c.focus(); if (to) c.postMessage({ to }) }))
})
