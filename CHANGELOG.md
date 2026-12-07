# Note di versione / Release notes

[Italiano](#italiano) · [English](#english)

---

## Italiano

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
