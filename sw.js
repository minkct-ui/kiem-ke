// Giữ ứng dụng trong máy để mở được khi mất mạng. Dữ liệu kiểm kê nằm ở IndexedDB, không ở đây.
const C = 'kiem-ke-1', FILES = ['./', './icon-192.png', './manifest.webmanifest']
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(FILES))) })
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then((c) => c.put('./', k))) } return r }).catch(() => caches.match('./')))
  // Bộ đọc chữ nặng khoảng 8 MB: chỉ giữ lại sau lần dùng đầu.
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok && e.request.url.includes('/ocr/')) { const k = n.clone(); e.waitUntil(caches.open(C).then((c) => c.put(e.request, k))) } return n })))
})
