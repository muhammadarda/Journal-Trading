// Naikkan angka versi setiap kali file aplikasi diubah agar cache diperbarui.
const VERSI = 'jurnal-xau-v2';
const FILE = [
  './', './index.html', './manifest.webmanifest', './logo.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-48.png', './icons/icon.svg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(n => n !== VERSI).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // GitHub API selalu lewat jaringan
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r).then(res => {
        const salinan = res.clone();
        caches.open(VERSI).then(c => c.put('./index.html', salinan));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok) { const salinan = res.clone(); caches.open(VERSI).then(c => c.put(r, salinan)); }
      return res;
    }))
  );
});
