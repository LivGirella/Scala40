# Note di versione / Release notes

[Italiano](#italiano) · [English](#english)

---

## Italiano

### 1.1.3 — 11 dicembre 2026

- **Due lingue, italiano e inglese**: l'app è tradotta per intero, con due
  bandiere (IT / EN) sotto il titolo in ogni schermata e la stessa scelta nelle
  impostazioni. La lingua scelta resta memorizzata sul telefono.
- **Schermata iniziale più essenziale**: tolti il testo di presentazione e la
  nota sul telefono, il pulsante per iniziare è ora un quadrato al centro, e il
  link in basso dice semplicemente “regole del gioco”.
- **Privacy in poche righe**: nelle impostazioni restano una frase e il link
  alla pagina leggibile su GitHub (`PRIVACY.md`); un piccolo link “Privacy” nel
  piede porta all'informativa pubblicata.
- **Archivio sempre aggiornato**: la partita appena finita compare subito fra
  le partite passate, anche senza ricaricare la pagina.
- **Dettagli rifiniti**: statistiche più chiare (“punti di media”, “1 vittoria
  di fila”), archivio con la data breve, testo del risultato più naturale.
- Versione **1.1.3** in app, service worker e link `?v=`; `js/lingua.js` entra
  nella copia offline; 52 test verdi (8 nuovi sul dizionario delle lingue).

### 1.1.2 — 7 dicembre 2026

- **Correzione della copia offline**: il service worker scarica i file
  ignorando la cache HTTP all'installazione, così `privacy.html` non resta
  ferma alla versione vecchia.
- La pagina privacy aperta online aggiorna la propria copia offline; la
  navigazione offline trova la pagina giusta anche con parametri nell'URL.
- Versione allineata a **1.1.2** in app, manifest del service worker e link
  `?v=`.

### 1.1.1 — 7 dicembre 2026

- Aggiunto il **README bilingue** (italiano/inglese) con funzioni, privacy,
  struttura, test, fork e guida per aggiungere una lingua.
- Aggiunta l'**informativa privacy bilingue**: `privacy.html` pubblicata e
  collegata dalle impostazioni dell'app, `PRIVACY.md` come sorgente Markdown.
- Aggiunti `_config.yml` per GitHub Pages, `robots.txt`, `.editorconfig` e
  `.gitignore`; pubblicati anche `GUIDA.md`, `SPEC.md`, `tasks/`, `tests/` e
  `tools/`.
- **Service worker 1.1.1**: `privacy.html` entra nella copia offline; la
  navigazione offline serve la pagina richiesta e non sovrascrive più
  `index.html` quando si apre l'informativa.
- Verificati 44 test, 28 file nel repository, zero errori console e Lighthouse
  1.0 su accessibilità, best practice e SEO.

### 1.0.0 — 6 dicembre 2026

- Prima versione: segnapunti per due, soglie 201/501/1001, penalità dei 100,
  mazziere automatico, annulla, storico, avatar con emoji o foto, suoni
  sintetizzati, backup JSON, statistiche e uso offline come PWA.

---

## English

### 1.1.3 — 11 December 2026

- **Two languages, Italian and English**: the whole app is translated, with two
  flags (IT / EN) under the title on every screen and the same choice in
  settings. The chosen language is remembered on the phone.
- **A leaner start screen**: the presentation line and the note about the phone
  are gone, the start button is now a square in the middle, and the bottom link
  simply reads “game rules”.
- **Privacy in a few lines**: settings now show one sentence and a link to the
  readable page on GitHub (`PRIVACY.md`); a small “Privacy” link in the footer
  opens the published notice.
- **An always-current archive**: a game that just ended appears among past games
  right away, without reloading the page.
- **Polished details**: clearer statistics (“points on average”, “1 win in a
  row”), short dates in the archive, more natural result wording.
- Version **1.1.3** in the app, the service worker, and the `?v=` URLs;
  `js/lingua.js` is part of the offline copy; 52 green tests (8 new ones for the
  language dictionary).

### 1.1.2 — 7 December 2026

- **Offline copy fix**: the service worker downloads files bypassing the HTTP
  cache at install time, so `privacy.html` no longer stays on the old version.
- Opening the privacy page online refreshes its offline copy; offline
  navigation finds the right page even with URL parameters.
- Version aligned to **1.1.2** in the app, the service worker cache, and the
  `?v=` URLs.

### 1.1.1 — 7 December 2026

- Added a **bilingual README** (Italian/English) covering features, privacy,
  structure, tests, forks, and how to add a language.
- Added the **bilingual privacy notice**: `privacy.html` is published and
  linked from the app settings, with `PRIVACY.md` as the Markdown source.
- Added `_config.yml` for GitHub Pages, `robots.txt`, `.editorconfig`, and
  `.gitignore`; also published `GUIDA.md`, `SPEC.md`, `tasks/`, `tests/`, and
  `tools/`.
- **Service worker 1.1.1**: `privacy.html` is available offline; offline
  navigation serves the requested page and no longer overwrites `index.html`
  when the notice is opened.
- Verified 44 tests, 28 files in the repository, no console errors, and
  Lighthouse 1.0 for accessibility, best practices, and SEO.

### 1.0.0 — 6 December 2026

- First release: two-player scorekeeper, 201/501/1001 thresholds, 100-point
  penalty, automatic dealer, undo, history, emoji or photo avatars, synthesized
  sounds, JSON backup, statistics, and offline PWA use.
