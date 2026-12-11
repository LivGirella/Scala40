# Task — Scala 40 Segnapunti

Stato: **completato il 7 dicembre 2026** (restyling e statistiche compresi).

## Fase 1 — Fondamenta
- [x] T1 Logica pura + test (`js/regole.mjs`, `tests/regole.test.mjs`)
  - 30 test verdi su totali, penalità, esito, mazziere, nomi, backup.
  - Verifica: `node --test tests/regole.test.mjs`
- [x] T2 Archivio IndexedDB (`js/archivio.js`)
  - Salva, legge, sostituisce, elimina; una sola partita in corso.

## Fase 2 — Gioco
- [x] T3 Schermata principale
  - Due giocatori, totali, mancante, corona, mazziere visibile.
- [x] T4 Segna mano
  - Chi ha chiuso va a 0, penalità 100 opzionale, salvataggio unico,
    mazziere che ruota.
- [x] T5 Fine partita
  - A soglia la partita si chiude e dice chi ha perso; 201/501/1001 provate.
- [x] T6 Annulla ultima mano
  - Totali e mazziere tornano indietro, anche dopo ricarica.

## Fase 3 — Identità e dati
- [x] T7 Impostazioni e primo avvio
  - Nomi liberi, soglia 201/501/1001, penalità on/off.
- [x] T8 Avatar emoji + foto
  - Emoji o foto ritagliata, ridotta, persistente e dentro il backup.
- [x] T9 Storico mani e partite finite
  - Mani, chi ha chiuso, penalità, mazziere; archivio delle partite finite.
- [x] T10 Backup export/import
  - File JSON con le foto; import con conferma e sostituzione totale.
- [x] T11 Suoni sintetizzati + interruttore
  - Mescolo, carta, penalità, annulla, fanfara; spenti restano spenti.

## Fase 4 — Telefono
- [x] T12 Manifest, service worker, icone, GUIDA.md
  - Icone generate con Pillow, offline verificato, zero errori console.

## Fase 5 — Restyling e statistiche (7 dicembre 2026)
- [x] T13 Nuova identità visiva
  - Palette nebbia/carta/salvia/burro/arancio/malva, titoli serif, carte avorio.
- [x] T14 Testata pulita e semi agli angoli
  - Tolti badge Online, riga dei semi e sottotitolo; un seme per angolo.
  - Collegamenti a Wikipedia nella schermata iniziale e nelle impostazioni.
- [x] T15 Modulo statistiche puro
  - `js/statistiche.mjs` + 14 test: conteggi, percentuali, nomi uguali,
    avatar recenti, distacchi, strisce e record.
- [x] T16 Pagina Statistiche
  - Riepilogo, schede giocatore, distacchi con barre, classifica, record,
    metodo, stato vuoto e ritorno al tavolo (anche con Esc).
- [x] T17 Coerenza dell'app
  - Icone e favicon nuovi, manifest aggiornato, service worker `v7`,
    statistiche nella cache offline, documentazione aggiornata.

## Fase 6 — Pubblicazione e privacy (7 dicembre 2026)
- [x] T18 README bilingue, informativa privacy e configurazione
  - README italiano/inglese con funzioni, privacy, fork e aggiunta di lingue.
  - `privacy.html` pubblicata e collegata dalle impostazioni; `PRIVACY.md`
    come sorgente Markdown.
  - `_config.yml`, `.editorconfig`, `.gitignore`; repository GitHub e
    GitHub Pages collegati.
- [x] T19 Versioni e note di versione
  - `VERSIONE_APP` e `VERSION` allineati a `1.1.2`; a ogni modifica si
    incrementa l'ultimo numero.
  - Service worker `v1.1.2`, privacy nella cache offline aggiornata a ogni
    apertura e navigazione offline corretta (anche con parametri nell'URL).
  - `CHANGELOG.md` bilingue; procedure aggiornate in README e GUIDA.

## Fase 7 — Due lingue e schermata più semplice (11 dicembre 2026)
- [x] T20 Italiano e inglese in tutta l'app
  - Dizionario unico `js/lingua.js` (IT/EN) con segnaposto e plurali.
  - Due bandiere IT / EN sotto il titolo in ogni schermata e nelle impostazioni;
    lingua salvata in `localStorage` e ripresa al riavvio.
  - Testi fissi tradotti con `data-i18n*`, testi dinamici con `testo()` e
    `plurale()`, date con `Intl.DateTimeFormat` nella lingua scelta.
  - 8 test nuovi in `tests/lingua.test.mjs` (52 test verdi in tutto).
- [x] T21 Schermata iniziale essenziale
  - Tolte la frase di presentazione e la nota sul telefono.
  - Pulsante "Inizia una partita" quadrato e centrato.
  - Link in basso ridotto a "regole del gioco".
- [x] T22 Privacy breve
  - Impostazioni: una frase e il link alla pagina leggibile su GitHub
    (`PRIVACY.md`); link "Privacy" nel piede verso `privacy.html`.
- [x] T23 Rifiniture
  - Archivio aggiornato subito dopo la fine della partita.
  - Statistiche: "punti di media", "1 vittoria di fila"; data breve
    nell'ultima partita e nell'archivio; risultato più naturale in inglese.
  - Versione `1.1.3`, service worker aggiornato, `js/lingua.js` nella cache.

## Verifiche fatte
- [x] Partita completa nel browser: nomi, foto, mani, penalità, mazziere,
      501 e 201, esito, annulla, storico, rinomina, cambio soglia.
- [x] Persistenza dopo ricarica e con il server spento (service worker).
- [x] Backup esportato (con foto), modificato e reimportato.
- [x] Suoni spenti/riaccesi e preferenza conservata dopo il ricarico.
- [x] Layout 390×844 verificato con rendering mobile.
- [x] 44 test verdi (30 regole + 14 statistiche) e sintassi dei moduli.
- [x] Correzione 6 dicembre: il dialogo chiede **chi ha pagato** la mano e i
      punti vanno a lui; chi ha chiuso resta a 0. Provati 10 punti e penalità.
- [x] Statistiche verificate nel browser con partite finite, interrotte e in
      corso, nomi uguali, percentuali, classifica, distacchi e record.
- [x] Nuova grafica verificata su desktop e a 390×844, zero errori console.
- [x] 11 dicembre: app verificata in italiano e in inglese nel browser (schermata
      iniziale, nuova partita, tavolo, mano, esito, statistiche, archivio,
      impostazioni, avatar), lingua ricordata dopo la ricarica, copia offline
      con il server spento, zero errori console; 52 test verdi.

## Da fare per pubblicarla
- [x] Caricare i file su GitHub Pages o Cloudflare Pages (vedi `GUIDA.md`).
  - Fatto: <https://livgirella.github.io/Scala40/>.
- [ ] Installare sul telefono e fare un backup di prova.
