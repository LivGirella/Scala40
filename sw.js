/* ---------------------------------------------------------------
   Service worker: tiene una copia dell'app per l'uso offline.
   Quando pubblichi una modifica, alza VERSION di uno (per esempio
   da v8 a v9) e metti lo stesso numero nei link ?v= di index.html:
   così i telefoni scaricano davvero il CSS e il JavaScript nuovi.
   ---------------------------------------------------------------- */
const VERSION = 'v8';
const CACHE = `scala40-${VERSION}`;

const FILE_BASE = [
  './',
  './index.html',
  './privacy.html',
  './css/style.css?v=8',
  './js/app.js?v=8',
  './js/regole.mjs',
  './js/statistiche.mjs',
  './js/archivio.js',
  './js/suoni.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.svg'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILE_BASE))
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((chiavi) => Promise.all(
        chiavi.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* Il banner "nuova versione" chiede il cambio: solo allora attivo. */
self.addEventListener('message', (evento) => {
  if (evento.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;

  // Solo GET e solo file nostri.
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;

  // Pagina: prima la rete (contenuti freschi), offline la copia.
  if (req.mode === 'navigate') {
    evento.respondWith(
      fetch(req)
        .then((res) => {
          // Aggiorna la copia dell'app solo quando si apre la pagina
          // principale: aprire privacy.html non deve sovrascrivere
          // index.html nella cache.
          const percorso = new URL(req.url).pathname;
          if (percorso.endsWith('/') || percorso.endsWith('/index.html')) {
            const copia = res.clone();
            caches.open(CACHE).then((c) => c.put('./index.html', copia));
          }
          return res;
        })
        .catch(() => caches.match(req).then((trovato) => trovato || caches.match('./index.html')))
    );
    return;
  }

  // File statici: prima la cache, poi la rete.
  evento.respondWith(
    caches.match(req).then((trovato) => {
      if (trovato) return trovato;
      return fetch(req).then((res) => {
        if (res.ok) {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
        }
        return res;
      });
    })
  );
});
