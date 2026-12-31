// Bộ đọc chữ xin tệp .traineddata.gz; ở đây tệp đó được ghi dạng chữ (.txt) vì nhiều nơi đặt trang không nhận đuôi .gz.
const goc = self.fetch.bind(self)
self.fetch = async (u, o) => {
  const m = String(u).match(/^(.*)\.traineddata\.gz$/)
  if (!m) return goc(u, o)
  const r = await goc(m[1] + '.txt', o)
  return r.ok ? new Response(Uint8Array.from(atob(await r.text()), (c) => c.charCodeAt(0))) : r
}
importScripts('worker.min.js')
