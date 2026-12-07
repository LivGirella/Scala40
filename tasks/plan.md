# Piano: Scala 40 — Segnapunti

## Panoramica

PWA a due giocatori per segnare le mani di Scala 40: totali, mazziere, soglia
(201/501/1001), penalità dei 100, avatar, storico e ripresa dopo giorni. Tutto
in HTML/CSS/JS vanilla, dati in IndexedDB, nessun server.

## Decisioni di architettura

- **I totali non si salvano**: si ricalcolano dalle mani. Una sola fonte di
  verità, niente numeri che divergono.
- **La penalità dei 100 si applica al volo**: la mano salva i fatti (chi ha
  chiuso, chi non ha aperto, punti delle carte), non il risultato. Cambiando
  l'opzione, lo storico resta coerente.
- **Logica pura in `js/regole.mjs`**, testata con `node --test` senza browser.
- **Interfaccia in `js/app.js`**, DOM costruito con `textContent` (mai
  `innerHTML` con nomi inseriti dall'utente).
- **Avatar**: emoji di sistema oppure foto ridotta a 256×256 JPEG e salvata come
  data URL. Solo `data:image/...` accettati in importazione.
- **Un solo gioco in corso** alla volta; le partite finite restano in archivio.

## Elenco dei task

### Fase 1 — Fondamenta

- [x] Task 1: logica pura + test (`regole.mjs`, `tests/regole.test.mjs`)
- [x] Task 2: archivio IndexedDB (`archivio.js`) e modello partita

### Checkpoint A
- [x] `node --test tests/regole.test.mjs` verde (30 test)
- [x] Creazione, lettura e salvataggio di una partita funzionano

### Fase 2 — Gioco

- [x] Task 3: schermata principale (punteggi, mancante, corona, mazziere)
- [x] Task 4: segna mano (chiuso, penalità, validazione, rotazione mazziere)
- [x] Task 5: fine partita a soglia + nuova partita
- [x] Task 6: annulla ultima mano

### Checkpoint B
- [x] Una partita completa si gioca dall'inizio alla fine
- [x] Ricaricando la pagina lo stato è identico

### Fase 3 — Identità e dati

- [x] Task 7: impostazioni (nomi, soglia, penalità) e primo avvio
- [x] Task 8: avatar emoji + foto
- [x] Task 9: storico mani e partite finite
- [x] Task 10: backup export/import
- [x] Task 11: suoni sintetizzati e interruttore audio

### Checkpoint C
- [x] Avatar e nomi sopravvivono al riavvio
- [x] Backup esportato e reimportato senza perdite
- [x] Suoni attivi nei momenti giusti, silenzio totale da spenti

### Fase 4 — Telefono

- [x] Task 12: manifest, service worker, icone, guida

### Checkpoint finale
- [x] Installabile, offline, test verdi, zero errori console

## Rischi e rimedi

| Rischio | Impatto | Rimedio |
|---|---|---|
| Foto HEIC non leggibili su Chrome | Medio | Messaggio chiaro, invito a scegliere un'altra foto o scattarla dall'app |
| Backup troppo grande per le foto | Basso | Riduzione a 256 px e controllo < 65.000 caratteri per foto |
| Doppio tocco su "Salva mano" | Medio | Pulsante disabilitato durante il salvataggio |
| Dati persi cancellando il browser | Alto | Export/import + avviso nella guida |
| Safari cancella i dati dopo 7 giorni | Alto | Invito a installare l'app e a esportare il backup |

## Domande aperte

Nessuna: le tre decisioni (nomi, penalità, soglia) sono state prese il 6/12/2026.
