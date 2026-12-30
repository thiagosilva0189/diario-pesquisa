// Service worker: deixa o app funcionar sem internet.
// "Rede primeiro": com internet, busca sempre a versão mais nova dos arquivos (e guarda
// uma cópia); sem internet, usa a cópia guardada.
// A cada atualização do app, aumente o número do CACHE (agenda-v1 → agenda-v2...)
// para o celular trocar a cópia antiga pela nova.
const CACHE = "agenda-v12";   // v1: versão 1.0 · v2: 1.0.1 · v3: 1.0.2 · v4: 1.0.3 · v5: 1.0.4 · v6: 1.0.5 · v7: 1.1 · v8: 1.1.1 · v9: 1.1.2 · v10: 1.1.3 · v11: 1.1.4 · v12: 1.2
const ARQUIVOS = ["./", "index.html", "style.css", "js/app.js", "js/drive.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;   // Google (login e Drive) vai direto pela internet
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" })
      .then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request))
  );
});
