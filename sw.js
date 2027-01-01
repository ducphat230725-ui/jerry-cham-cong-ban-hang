/* Vỏ app (28/12): mở ngay bằng bản đã lưu trên máy (nhanh như app thường), đồng thời lấy bản mới ở nền.
   Trang tự so phiên bản với sw.js trên mạng: có bản mới thì tải lại đúng 1 lần. Mất mạng vẫn mở được. */
const V = 'jbh-e276d529fc';
const CORE = ['./', './index.html', './config.js', './manifest.json', './icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => fetch(new Request(u, { cache: 'reload' })).then(r => r.ok ? c.put(u, r) : null).catch(() => null))))) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const q = e.request; const u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || /sw\.js$/.test(u.pathname)) return;
  const nav = q.mode === 'navigate'; const key = nav ? './index.html' : q;
  const lay = () => fetch(nav ? new Request('./index.html', { cache: 'no-store' }) : new Request(q, { cache: 'no-store' })).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(key, c)) } return r });
  if (q.cache === 'reload' || q.cache === 'no-store') { e.respondWith(lay().catch(() => caches.match(key, { ignoreSearch: true }))); return }
  e.respondWith(caches.match(key, { ignoreSearch: nav }).then(r => { const moi = lay().catch(() => null); if (r) { e.waitUntil(moi); return r } return moi.then(x => x || caches.match('./index.html')) }));
});
