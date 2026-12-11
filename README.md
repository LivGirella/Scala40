# Scala 40 — Segnapunti / Scorekeeper

[Italiano](#italiano) · [English](#english)

**Online:** <https://livgirella.github.io/Scala40/>
**Repository:** <https://github.com/LivGirella/Scala40>
**Versione / Version:** 1.1.3 · [Note di versione / Release notes](CHANGELOG.md)

---

## Italiano

**Segnapunti offline per Scala 40 in due.** Si installa come app su Android e
iPhone, funziona senza rete e non manda i dati da nessuna parte.

### Funzioni

- Due giocatori, nome libero e avatar con emoji o foto.
- Soglie **201 / 501 / 1001** (predefinita 501), **penalità dei 100** e
  mazziere automatico.
- **Annulla ultima mano**, storico delle mani e partite che riprendono dopo
  giorni.
- **Statistiche**: partite finite, vittorie e sconfitte, percentuali,
  distacchi, classifica e record. Contano solo le partite concluse.
- **Suoni** sintetizzati con Web Audio e interruttore; nessun file audio
  scaricato.
- **Backup JSON** con le foto, esportabile e reimportabile.
- **PWA**: installabile, offline, dati solo sul dispositivo.
- **Due lingue, italiano e inglese**, con due bandiere sotto il titolo in ogni
  schermata: la scelta resta memorizzata sul telefono.
- Interfaccia essenziale: un pulsante quadrato per iniziare e la privacy in
  poche righe, con il testo completo su GitHub.

### Privacy e GDPR

- **Nessun account, nessun server dell'app, nessun database centrale.**
- Nomi, foto, punteggi e cronologia restano **solo sul dispositivo**
  (IndexedDB e localStorage). Non vengono inviati al gestore né a terzi.
- **L'app non usa cookie, analytics, pixel, pubblicità o profilazione.**
  Nessuna richiesta a CDN, font o servizi esterni durante l'uso.
- Il sito è ospitato da **GitHub Pages**: GitHub può registrare dati tecnici di
  connessione (ad esempio indirizzo IP, user agent, data e ora) per sicurezza e
  funzionamento, secondo la propria informativa. Questo riguarda l'accesso al
  sito, non i dati inseriti nell'app.
- I **backup JSON** sono creati dall'utente e salvati dove decide; contengono
  dati personali e vanno protetti come tali.
- Informativa completa, in italiano e inglese:
  **[privacy.html](https://livgirella.github.io/Scala40/privacy.html)**
  (sorgente: [PRIVACY.md](PRIVACY.md)).

### Installazione sul telefono

1. Apri <https://livgirella.github.io/Scala40/>.
2. **Android (Chrome):** menu `⋮` → **Installa app** (o **Aggiungi alla
   schermata Home**).
3. **iPhone (Safari):** **Condividi** → **Aggiungi alla schermata Home** →
   **Aggiungi**.

Su iPhone installa l'app e usa il backup: Safari può cancellare i dati dei siti
non installati dopo un periodo di inattività.

### Sviluppo locale

Serve Python per il server statico e Node per i test. Nessuna dipendenza da
installare.

```bash
cd scala40
python -m http.server 8000
```

Apri <http://localhost:8000>. Il doppio clic su `index.html` non basta: servono
`http://` o `https://` per il service worker.

Test:

```bash
node --test tests/regole.test.mjs
node --test tests/statistiche.test.mjs
node --test tests/lingua.test.mjs
```

Sono **52 test**: 30 sulle regole, 14 sulle statistiche e 8 sul dizionario delle
due lingue. Controllo di sintassi:

```bash
node --check js/app.js
node --check js/statistiche.mjs
node --check js/suoni.js
node --check js/archivio.js
node --check sw.js
```

### Pubblicare una modifica

Il sito è pubblicato da GitHub Pages sul ramo `main`: non serve caricare i file
a mano. Dopo aver verificato i test:

```bash
git add -A
git commit -m "docs: aggiorna la documentazione"
git push origin main
```

GitHub Pages ricostruisce da solo in uno o due minuti. Se cambi HTML, CSS o
JavaScript, segui questo ordine:

1. incrementa `VERSIONE_APP` in `js/app.js` e `VERSION` in `sw.js`
   (per esempio `1.1.2` → `1.1.3`);
2. aggiorna lo stesso numero nei link `?v=` di `index.html` e `privacy.html`;
3. aggiungi la voce in [`CHANGELOG.md`](CHANGELOG.md) con i cambiamenti;
4. esegui i test e pubblica.

Così i telefoni scaricano i file nuovi e chi legge il repository sa cosa è
cambiato.

### Struttura

| File | Contenuto |
|---|---|
| `index.html` | Struttura, dialoghi e testi (con `data-i18n*` per le due lingue) |
| `privacy.html` | Informativa privacy bilingue, pubblicata sul sito |
| `css/style.css` | Grafica e layout responsive |
| `js/lingua.js` | Dizionario italiano/inglese, lingua scelta e plurali |
| `js/regole.mjs` | Regole pure: partita, mani, totali, esito, sanificazione backup |
| `js/statistiche.mjs` | Statistiche pure: classifica, percentuali, distacchi, record |
| `js/archivio.js` | IndexedDB: lettura e scrittura delle partite |
| `js/suoni.js` | Effetti sintetizzati con Web Audio |
| `js/app.js` | Interfaccia, eventi, avatar, backup, statistiche |
| `sw.js` | Cache offline e aggiornamenti |
| `manifest.webmanifest` | Configurazione PWA |
| `tests/` | Test di regole, statistiche e dizionario delle lingue |
| `tools/make-icons.py` | Rigenera le icone con Pillow |
| `PRIVACY.md` | Sorgente Markdown dell'informativa |
| `CHANGELOG.md` | Note di versione bilingui |
| `_config.yml`, `.editorconfig` | Configurazione del sito e dello stile di codice |
| `robots.txt` | Regole per i motori di ricerca |
| `GUIDA.md`, `SPEC.md`, `tasks/` | Guida utente, specifica e piano |

### Note per chi mette mano al codice

- I totali **non** sono salvati: si ricalcolano sempre dalle mani (`totali`).
- La partita finisce quando un giocatore raggiunge la soglia: **quel giocatore
  perde**, l'altro vince.
- Le statistiche contano solo le partite `finita` con un esito valido; quelle
  interrotte e in corso restano fuori.
- Quando pubblichi una modifica, incrementa `VERSIONE_APP` in `js/app.js` e
  `VERSION` in `sw.js` (`1.1.2` → `1.1.3`), aggiorna i link `?v=` in
  `index.html` e `privacy.html` e annota la novità in `CHANGELOG.md`: così i
  telefoni scaricano davvero i file nuovi.
- Niente framework, niente build, niente dipendenze: HTML, CSS e JavaScript
  puri.

### Contribuire, fork e nuove lingue

Fork e pull request sono benvenuti. Per modifiche grandi, apri prima una Issue
per concordare l'approccio.

**Aggiungere una lingua** è utile ma richiede un piccolo refactor: oggi i testi
sono dentro `index.html` e `js/app.js`, non in un file di traduzioni. Una strada
possibile:

1. Fai un fork e crea un branch, ad esempio `lingua-en`.
2. Estrai i testi in `js/testi.js` con una struttura `{ it: {...}, en: {...} }`.
3. Sostituisci i testi fissi con `t('chiave')` e aggiungi un selettore della
   lingua nelle impostazioni, salvando la scelta.
4. Aggiorna `lang` nel manifest e, se serve, la formattazione di date e numeri.
5. Aggiungi un test che controlli che ogni chiave esista in tutte le lingue.
6. Verifica offline, su schermo piccolo e con i 52 test verdi; allega qualche
   screenshot alla pull request.

Non inserire dati personali, backup o foto reali nel repository: usa dati di
prova.

### Licenza

Al momento non è associata una licenza esplicita. Il repository è pubblico e i
fork sono benvenuti; per riutilizzi che vanno oltre il fork o per contribuire,
apri una Issue.

### Crediti

Nessuna libreria o asset esterno: icone generate localmente, suoni
sintetizzati, grafica CSS, font di sistema. Le regole di Scala 40 sono linkate a
Wikipedia.

---

## English

**Offline two-player Scala 40 scorekeeper.** Installable as an app on Android
and iPhone, works without a network, and never sends your data anywhere.

### Features

- Two players, free-form names, emoji or photo avatars.
- **201 / 501 / 1001** thresholds (default 501), **100-point penalty**, and an
  automatic dealer.
- **Undo last hand**, hand history, and games that resume days later.
- **Statistics**: finished games, wins and losses, percentages, score gaps,
  ranking, and records. Only completed games count.
- **Sound effects** generated with Web Audio and a toggle; no audio files
  downloaded.
- **JSON backup** including photos; export and re-import.
- **PWA**: installable, offline, data stored only on the device.
- **Two languages, Italian and English**, with two flags under the title on
  every screen; the choice is remembered on the phone.
- Minimal interface: one square start button and a short privacy note, with the
  full text on GitHub.

### Privacy and GDPR

- **No account, no app server, no central database.**
- Names, photos, scores, and history stay **on the device** (IndexedDB and
  localStorage). They are not sent to the maintainer or to third parties.
- **The app does not use cookies, analytics, pixels, advertising, or
  profiling.** No CDN, font, or external service requests while using it.
- The site is hosted on **GitHub Pages**: GitHub may log technical connection
  data (for example IP address, user agent, date and time) for security and
  operation, under its own privacy statement. This concerns access to the site,
  not the data entered in the app.
- **JSON backups** are created by the user and saved wherever they choose; they
  contain personal data and must be protected accordingly.
- Full privacy notice in Italian and English:
  **[privacy.html](https://livgirella.github.io/Scala40/privacy.html)**
  (source: [PRIVACY.md](PRIVACY.md)).

### Install on your phone

1. Open <https://livgirella.github.io/Scala40/>.
2. **Android (Chrome):** menu `⋮` → **Install app** (or **Add to Home
   screen**).
3. **iPhone (Safari):** **Share** → **Add to Home Screen** → **Add**.

On iPhone, install the app and keep a backup: Safari may delete data for
non-installed sites after a period of inactivity.

### Local development

You need Python for the static server and Node for the tests. No dependencies
to install.

```bash
cd scala40
python -m http.server 8000
```

Open <http://localhost:8000>. Opening `index.html` directly is not enough: the
service worker needs `http://` or `https://`.

Tests:

```bash
node --test tests/regole.test.mjs
node --test tests/statistiche.test.mjs
node --test tests/lingua.test.mjs
```

**52 tests**: 30 for the rules, 14 for statistics, and 8 for the bilingual
dictionary. Syntax check:

```bash
node --check js/app.js
node --check js/statistiche.mjs
node --check js/suoni.js
node --check js/archivio.js
node --check sw.js
```

### Publishing a change

The site is published by GitHub Pages from the `main` branch: no manual upload
needed. After the tests pass:

```bash
git add -A
git commit -m "docs: update documentation"
git push origin main
```

GitHub Pages rebuilds automatically in one or two minutes. If you change HTML,
CSS, or JavaScript, follow this order:

1. bump `VERSIONE_APP` in `js/app.js` and `VERSION` in `sw.js`
   (for example `1.1.2` → `1.1.3`);
2. update the same number in the `?v=` URLs in `index.html` and
   `privacy.html`;
3. add an entry to [`CHANGELOG.md`](CHANGELOG.md) describing the changes;
4. run the tests and publish.

This makes phones fetch the new files and tells repository readers what
changed.

### Structure

| File | Contents |
|---|---|
| `index.html` | Markup, dialogs, and copy (with `data-i18n*` for both languages) |
| `privacy.html` | Bilingual privacy notice, published on the site |
| `css/style.css` | Visual design and responsive layout |
| `js/lingua.js` | Italian/English dictionary, chosen language, plurals |
| `js/regole.mjs` | Pure rules: game, hands, totals, outcome, backup sanitizing |
| `js/statistiche.mjs` | Pure statistics: ranking, percentages, gaps, records |
| `js/archivio.js` | IndexedDB: read and write games |
| `js/suoni.js` | Web Audio sound effects |
| `js/app.js` | UI, events, avatars, backup, statistics |
| `sw.js` | Offline cache and updates |
| `manifest.webmanifest` | PWA configuration |
| `tests/` | Rules, statistics, and language dictionary tests |
| `tools/make-icons.py` | Regenerate icons with Pillow |
| `PRIVACY.md` | Markdown source of the privacy notice |
| `CHANGELOG.md` | Bilingual release notes |
| `_config.yml`, `.editorconfig` | Site configuration and code style |
| `robots.txt` | Search engine rules |
| `GUIDA.md`, `SPEC.md`, `tasks/` | User guide, specification, and plan |

### Notes for contributors

- Totals are **not stored**: they are always recalculated from the hands
  (`totali`).
- A game ends when a player reaches the threshold: **that player loses**, the
  other wins.
- Statistics count only `finita` games with a valid outcome; abandoned and
  in-progress games are excluded.
- When publishing a change, bump `VERSIONE_APP` in `js/app.js` and `VERSION`
  in `sw.js` (`1.1.2` → `1.1.3`), update the `?v=` URLs in `index.html` and
  `privacy.html`, and add an entry to `CHANGELOG.md`: this makes phones fetch
  the new files.
- No framework, no build step, no dependencies: plain HTML, CSS, and
  JavaScript.

### Contributing, forks, and new languages

Forks and pull requests are welcome. For large changes, please open an Issue
first to agree on the approach.

**Adding a language** is useful but needs a small refactor: today the strings
live in `index.html` and `js/app.js`, not in a translation file. A possible
path:

1. Fork the repository and create a branch, for example `lang-en`.
2. Extract the strings into `js/testi.js` with a `{ it: {...}, en: {...} }`
   structure.
3. Replace hard-coded strings with `t('key')` and add a language selector in
   Settings, persisting the choice.
4. Update `lang` in the manifest and, if needed, date and number formatting.
5. Add a test that every key exists in every language.
6. Test offline, on a small screen, and with all 52 tests green; attach a few
   screenshots to the pull request.

Do not commit personal data, backups, or real photos: use test data.

### License

No explicit license has been chosen yet. The repository is public and forks are
welcome; for reuse beyond forking or to contribute, please open an Issue.

### Credits

No external libraries or assets: locally generated icons, synthesized sounds,
CSS artwork, system fonts. Scala 40 rules are linked to Wikipedia.
