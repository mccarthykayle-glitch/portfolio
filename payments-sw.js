// Lets the payment app open without internet. It never stores anything from GitHub's API.
const NAME = 'payments-2', FILES = ['payments.html', 'payments.js', 'payments.webmanifest', 'payments-180.png', 'payments-192.png', 'payments-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('payments-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !FILES.includes(u.pathname.split('/').pop())) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(u.pathname, copy))); } return r; }).catch(() => caches.match(u.pathname)));
});
