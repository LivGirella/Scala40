/* ---------------------------------------------------------------
   Service worker: tiene una copia dell'app per l'uso offline.
   La versione è la stessa di VERSIONE_APP in js/app.js.
   A ogni modifica incrementa l'ultimo numero (1.1.2 → 1.1.3) e
   aggiorna i link ?v= in index.html e privacy.html: così i telefoni
   scaricano davvero il CSS e il JavaScript nuovi.
   ---------------------------------------------------------------- */
const VERSION = '1.1.3';
const CACHE = `scala40-v${VERSION}`;

const FILE_BASE = [
  './',
  './index.html',
  './privacy.html',
  './css/style.css?v=1.1.3',
  './js/app.js?v=1.1.3',
  './js/lingua.js',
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
  // "cache: reload" salta la cache HTTP: la copia offline nasce
  // sempre dai file appena pubblicati, anche se il browser aveva
  // una versione vecchia di privacy.html.
  evento.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all(
      FILE_BASE.map((url) => fetch(url, { cache: 'reload' })
        .then((risposta) => {
          if (!risposta.ok) {
            throw new Error(`Copia offline non riuscita: ${url}`);
          }
          return cache.put(url, risposta);
        }))
    ))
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
          // Aggiorna la copia della pagina aperta: index.html e
          // privacy.html restano separati, così aprire l'informativa
          // non sovrascrive l'app (e viceversa).
          const percorso = new URL(req.url).pathname;
          const chiave = percorso.endsWith('/') || percorso.endsWith('/index.html')
            ? './index.html'
            : percorso.endsWith('/privacy.html')
              ? './privacy.html'
              : null;

          if (chiave && res.ok) {
            const copia = res.clone();
            caches.open(CACHE).then((c) => c.put(chiave, copia));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then((trovato) => trovato || caches.match('./index.html')))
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
