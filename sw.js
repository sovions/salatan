// Naikkan angka versi ini setiap kali file aplikasi diganti, supaya HP mengambil pembaruan.
const CACHE = "salatan-v10";
const ASSETS = ["./","index.html","app.html","style.css","app.js","react.min.js","react-dom.min.js","manifest.webmanifest","favicon.svg","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// Aset aplikasi: tampilkan dari cache dulu (cepat, bisa offline), lalu perbarui diam-diam.
// Permintaan ke situs lain (jadwal sholat Aladhan) tidak disentuh.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req)
        .then((res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })
        .catch(() => hit || caches.match("index.html"));
      e.waitUntil(net.catch(() => {}));
      return hit || net;
    })
  );
});
