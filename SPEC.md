# Spec: Scala 40 — Segnapunti

## Obiettivo

Un segnapunti da tavolo per **Scala 40 giocato in due**, che si usa dal telefono
mentre si gioca. Deve togliere di mezzo carta e penna: tenere i totali, dire chi
è il mazziere, quanto manca ai 501 e permettere di sospendere la partita e
riprenderla anche dopo giorni.

Utente: l'utente e la sua ragazza, due persone, un telefono appoggiato sul
tavolo. Successo = una mano si segna in meno di 10 secondi, senza errori, e
riaprendo l'app la partita è esattamente dove era.

## Assunzioni (da confermare)

1. Si gioca in **due**, ognuno per sé.
2. **Si perde alla soglia scelta** (201, 501 o 1001; default 501). La
   federazione usa di solito 100/200, qui è una regola di casa.
3. A fine mano si segnano i **punti delle carte rimaste in mano**: chi non ha
   chiuso (chi "paga") somma quei punti; chi ha chiuso resta a 0.
4. Il mazziere passa al giocatore successivo dopo ogni mano (senso orario).
5. I dati stanno sul telefono; non c'è server né sincronizzazione.
6. La lingua è l'italiano.
7. Ogni giocatore ha un'immagine: un'emoji giocosa oppure una foto scelta
   dalla galleria. La foto viene ridotta e salvata solo sul telefono.

## Storie utente e criteri di accettazione

**US1 — Vedere la partita a colpo d'occhio**
Apro l'app e vedo: i due nomi, il totale di ciascuno, quanto manca a 501, chi è
il mazziere, quante mani sono state giocate.
- I numeri si leggono da mezzo metro, anche con poca luce.
- Chi è più vicino a 501 è evidenziato (è quello che sta perdendo).

**US2 — Segnare una mano in fretta**
Tocco "Segna mano", scelgo chi ha **pagato** la mano (chi non ha chiuso),
inserisco i suoi punti con un tastierino grande e salvo.
- Chi ha chiuso è l'altro e il suo punteggio per quella mano va a 0.
- Scorciatoie rapide per i valori tipici (0, 5, 10, 25, 50, 100).
- Dopo il salvataggio i totali si aggiornano subito e il mazziere passa all'altro.

**US3 — Correggere un errore**
Posso annullare l'ultima mano e posso correggere il mazziere toccandolo.

**US4 — Fine partita**
Quando un giocatore arriva o supera 501 la partita finisce con un messaggio
chiaro: chi ha perso e con quanti punti. Da lì posso iniziare una nuova partita.
- Se superano 501 entrambi nella stessa mano, perde chi ha più punti.

**US5 — Riprendere dopo giorni**
Chiudo l'app, spengo il telefono, la riapro il giorno dopo: stessa partita,
stessi totali, stesso mazziere, stessa cronologia.

**US6 — Non perdere i dati**
Posso esportare un backup JSON e reimportarlo. Posso vedere l'elenco delle
partite finite con il risultato.

**US7 — Ognuno con la sua faccia**
Ogni giocatore ha un'immagine accanto al nome, come i profili di Netflix.
- Toccando l'immagine si apre una scelta: una griglia di emoji giocose
  (animali, carte, simboli) oppure "Usa una foto".
- La foto viene ritagliata quadrata, ridotta a 256×256 e salvata sul telefono.
- L'immagine resta dopo il riavvio e viaggia dentro il backup.
- Chi è in vantaggio (meno punti) ha una piccola corona accanto all'immagine.
- Se non c'è immagine si vedono le iniziali del nome su un cerchio colorato.

**US8 — Suoni da tavolo**
L'app risponde con piccoli effetti sonori, senza file scaricati:
- all'inizio di una partita: rumore di carte mescolate;
- quando si salva una mano: un tocco di carta;
- quando qualcuno paga la penalità dei 100: un tono basso da "peso";
- a fine partita: una piccola fanfara per chi vince;
- annullando una mano: un tono che scende.
Un interruttore nell'intestazione (e nelle impostazioni) spegne tutto, anche
la vibrazione, e la scelta resta memorizzata sul telefono.

**US9 — Capire come sta andando**
Apro la pagina **Statistiche** e vedo, senza contare a mano: quante partite
sono finite, quante mani, il distacco medio, le percentuali di vittorie, la
classifica, i record e l'andamento delle ultime partite.
- Contano solo le partite finite davvero; interrotte e in corso sono indicate
  a parte e non entrano nei conti.
- I nomi uguali (maiuscole e spazi) sono la stessa persona.
- Se non c'è ancora nessuna partita finita, la pagina spiega cosa servirà.
- Tutto è calcolato sul telefono: nessun dato esce.

## Stack tecnico

- HTML + CSS + JavaScript vanilla, nessuna dipendenza, nessuna build.
- Base: `pwa-starter` (manifest, service worker, icone, backup, safe area).
- Dati: IndexedDB, un archivio `partite`; la partita in corso è quella con
  `stato: "in corso"`.
- Logica pura separata in `js/regole.mjs` e `js/statistiche.mjs`, testabile
  con Node.
- Test: `node --test tests/regole.test.mjs` e
  `node --test tests/statistiche.test.mjs`.

## Modello dati

```js
partita = {
  id: 1,
  creata: 1765000000000,
  aggiornata: 1765000000000,
  stato: "in corso" | "finita",
  soglia: 501,
  mazziere: "p1",
  giocatori: [
    { id: "p1", nome: "Giocatore 1", avatar: { tipo: "emoji", valore: "🦊" } },
    { id: "p2", nome: "Giocatore 2", avatar: { tipo: "foto", valore: "data:image/jpeg;base64,..." } }
  ],
  mani: [
    { n: 1, chiuso: "p1", punti: { p1: 0, p2: 37 }, quando: 1765000000000 }
  ]
}
```

- `avatar` può mancare (si usano le iniziali) e non supera mai i 48 KB.
- I totali non si salvano: si ricalcolano dalle mani, così non possono
  divergere.

## Comandi

```bash
# sviluppo
python -m http.server 8000          # poi http://localhost:8000

# test della logica
node --test tests/regole.test.mjs
node --test tests/statistiche.test.mjs

# icone (dopo aver cambiato il disegno)
python tools/make-icons.py
```

## Struttura del progetto

```text
scala40/
  index.html
  css/style.css
  js/regole.mjs        → funzioni pure: totali, mazziere, esito, formattazione
  js/statistiche.mjs   → funzioni pure: classifica, percentuali, distacchi, record
  js/archivio.js       → IndexedDB: leggi/salva partite
  js/app.js            → interfaccia e stato
  tests/regole.test.mjs
  tests/statistiche.test.mjs
  sw.js
  manifest.webmanifest
  icons/
  GUIDA.md
```

## Stile di codice

```js
// Nomi in italiano, funzioni piccole, nessuna classe.
export function totaleMano(mano, giocatore) {
  return Number(mano.punti[giocatore]) || 0;
}

export function esitoPartita(punti, soglia) {
  const fuori = Object.entries(punti).filter(([, p]) => p >= soglia);
  if (fuori.length === 0) return null;
  fuori.sort((a, b) => b[1] - a[1]);
  return { perdente: fuori[0][0], pari: fuori.length > 1 && fuori[0][1] === fuori[1][1] };
}
```
- 2 spazi, punto e virgola, `const`/`let`, nessun `var`.
- Testi dell'interfaccia in italiano, codici e nomi delle funzioni in italiano.

## Strategia di test

- **Unitari** (`node --test`): somma dei totali, soglia raggiunta, doppio 501,
  rotazione del mazziere con 2 giocatori, "mancano X punti" mai negativo,
  validazione dei punteggi (numeri interi ≥ 0, massimo 500 per mano).
- **Manuali nel browser**: segnare 3 mani, ricaricare, annullare, arrivare a
  501, esportare e reimportare, installare sul telefono.
- Ogni bug corretto aggiunge prima un test che lo riproduce.

## Confini

- **Sempre**: test verdi prima di dire "fatto"; dati salvati a ogni modifica;
  funzionare offline; testi leggibili e pulsanti ≥ 44 px.
- **Chiedere prima**: cambiare la regola dei 501, aggiungere suoni, aggiungere
  sincronizzazione fra telefoni, cambiare i nomi in modo permanente.
- **Mai**: inventare punti non inseriti, cancellare una partita senza conferma,
  usare un server o servizi esterni, salvare dati personali fuori dal telefono.

## Criteri di successo

- [ ] Si segna una mano in meno di 10 secondi, con una sola schermata.
- [ ] I totali sono sempre corretti e sopravvivono al riavvio dell'app.
- [ ] Il mazziere è sempre visibile e cambia da solo dopo ogni mano.
- [ ] A 501 la partita finisce e dice chi ha perso.
- [ ] Annulla ultima mano funziona anche dopo un riavvio.
- [ ] Backup esporta e reimporta senza perdere mani.
- [ ] Ogni giocatore può scegliere emoji o foto; l'immagine resta dopo il riavvio.
- [ ] I suoni si sentono nei momenti giusti e si spengono del tutto con un tocco.
- [ ] Le statistiche contano solo le partite finite, riconoscono i nomi uguali
      e mostrano classifica, percentuali, distacchi e record.
- [ ] L'informativa privacy è raggiungibile dalle impostazioni, in italiano e
      inglese, e spiega che i dati restano sul dispositivo.
- [ ] Installabile su Android e iPhone, funziona offline.
- [ ] Test della logica tutti verdi, zero errori in console.

## Decisioni prese (6 dicembre 2026)

1. **Nomi**: liberi, si scelgono al primo avvio e si cambiano quando vuoi.
2. **Penalità dei 100**: attiva. Chi non ha aperto e non ha chiuso paga 100 punti
   al posto dei punti delle carte. Si può spegnere nelle impostazioni.
3. **Soglia**: scelta fra 201, 501 e 1001. Default 501.
4. **Immagini**: emoji o foto, sempre solo sul telefono.
5. **Suoni**: effetti sintetizzati, attivi di default, spegnibili con un tocco.
   Nessun file audio scaricato e nessun servizio esterno.

## Decisioni prese (7 dicembre 2026)

1. **Nuova identità visiva**: sfondo nebbia `#dae6ea`, carte avorio, inchiostro
   `#080908`, salvia `#a7c8b5`, burro `#f2e6a0`, arancio `#fdba5c`, malva
   `#8f6e76`. Titoli e numeri in serif; un seme in ogni angolo dello schermo.
2. **Testata pulita**: tolti il badge "Online", la riga decorativa dei semi
   sopra il titolo e il sottotitolo "Segnapunti per due".
3. **Statistiche**: pagina dedicata con riepilogo, schede giocatore, distacchi,
   classifica, record e nota sul metodo. Contano solo le partite finite; i
   giocatori si riconoscono dal nome normalizzato. Logica pura in
   `js/statistiche.mjs` con 14 test.
4. **Regole a portata di mano**: collegamento alla pagina Wikipedia di Scala 40
   nella schermata iniziale e nelle impostazioni.
5. **Cache**: il service worker passa alla versione `v7`; CSS e JavaScript
   hanno lo stesso numero in `index.html` (`?v=7`) per forzare il ricambio
   anche sui telefoni con la copia vecchia.

## Decisioni prese (7 dicembre 2026, pubblicazione)

1. **Repository pubblico**: il progetto è pubblicato su
   <https://github.com/LivGirella/Scala40> e il sito su
   <https://livgirella.github.io/Scala40/>. Gli aggiornamenti passano da un
   `git push` sul ramo `main`; GitHub Pages ricostruisce da solo.
2. **README bilingue**: italiano e inglese, con funzioni, privacy, struttura,
   test, istruzioni per il fork e per aggiungere una lingua. I test e gli
   strumenti di sviluppo sono pubblicati perché chi fa un fork possa
   verificarli.
3. **Privacy**: `privacy.html` è la pagina pubblicata e collegata dalle
   impostazioni dell'app; `PRIVACY.md` è il sorgente Markdown. Copre dati
   locali, log tecnici di GitHub Pages, cookie, conservazione, diritti GDPR,
   minori e backup. Nessun dato personale dell'utente è nel repository.
4. **Configurazione**: `_config.yml` descrive il sito GitHub Pages e tiene
   fuori dalla pubblicazione i documenti di sviluppo; `robots.txt` indica ai
   motori di ricerca di seguire il sito; `.editorconfig` fissa UTF-8, LF e
   indentazione per chi contribuisce.
5. **Versioni e cache**: la versione dell'app è `1.1.3` ed è scritta in
   `VERSIONE_APP` (`js/app.js`) e `VERSION` (`sw.js`). A ogni modifica si
   incrementa l'ultimo numero (`1.1.3` → `1.1.4` → `1.1.5`), si aggiornano i
   link `?v=` in `index.html` e `privacy.html` e si aggiunge la voce in
   `CHANGELOG.md`. `privacy.html` entra nella copia offline. La navigazione
   offline serve la pagina richiesta e non sovrascrive più `index.html` quando
   si apre l'informativa.
6. **Note di versione**: `CHANGELOG.md` bilingue elenca per ogni versione i
   cambiamenti; README e GUIDA spiegano la procedura di incremento.

## Decisioni prese (11 dicembre 2026, due lingue)

1. **Due lingue**: italiano e inglese, con due bandiere (IT / EN) sotto il
   titolo in ogni schermata e la stessa scelta nelle impostazioni. La
   preferenza è salvata in `localStorage` (`scala40-lingua`); senza preferenza
   si parte dall'italiano, ma un telefono in inglese apre l'app in inglese.
2. **Un solo dizionario**: tutti i testi stanno in `js/lingua.js` (`TESTI.it` e
   `TESTI.en`), con segnaposto `{nome}` e plurali per chiave. `testo()` torna la
   chiave se manca la frase, così un errore si vede subito. `index.html` usa
   `data-i18n`, `data-i18n-html`, `data-i18n-aria`, `data-i18n-title`,
   `data-i18n-placeholder`; i testi dinamici passano da `testo()` e `plurale()`.
3. **Schermata iniziale essenziale**: tolte la frase di presentazione e la nota
   "Tutto resta sul tuo telefono"; il pulsante per iniziare è un quadrato
   (~168 px) al centro; il link in basso dice "regole del gioco".
4. **Privacy breve**: nelle impostazioni una sola frase e il link a
   `PRIVACY.md` su GitHub (pagina leggibile, fuori dall'app); un link "Privacy"
   nel piede porta a `privacy.html`. Meno testo tecnico nella struttura.
5. **Archivio sempre aggiornato**: la partita appena finita è mostrata subito
   fra le partite passate, senza ricaricare la pagina.
6. **Test**: `tests/lingua.test.mjs` verifica chiavi uguali, frasi non vuote,
   segnaposto coerenti, interpolazione, ripiego sulla chiave, plurali e codici
   di lingua validi. Totale 52 test verdi.
