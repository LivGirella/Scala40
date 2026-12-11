# Scala 40 — guida semplice

Un segnapunti per giocare a Scala 40 **in due**, sullo stesso telefono.
Si installa come un'app (Android e iPhone), non passa da App Store o Play
Store e **non costa niente**.

Tutto quello che scrivete resta dentro il telefono: nomi, foto, partite.
Nessun account, nessun server, nessuna pubblicità.

---

## 1. Come si usa

1. Apri l'app e tocca **Inizia una partita**.
2. Scrivi i due nomi (massimo 20 lettere). Tocca l'immagine accanto al nome per
   scegliere un'emoji oppure **una foto dalla galleria**.
3. Scegli **si perde a**: 201, 501 (consigliato) o 1001.
4. Lascia accesa la **penalità dei 100** se giocate con quella regola.
5. Tocca **Inizia a giocare**.

Da quel momento:

- La striscia dorata su un giocatore indica il **mazziere**.
- La corona 👑 indica chi è **in vantaggio** (chi ha meno punti).
- **Segna la mano**: scegli **chi ha pagato** (cioè chi non ha chiuso), poi
  scrivi i punti rimasti in mano a lui. Chi ha chiuso prende 0. Se chi paga
  **non ha aperto**, accendi l'interruttore: paga 100.
- Dopo ogni mano il mazziere passa all'altro e la partita viene salvata.
- **Annulla ultima mano** torna indietro di una mano (anche il mazziere).
- **Mani giocate** apre lo storico: chi ha chiuso, i punti, il mazziere.

La partita si può chiudere e riaprire dopo giorni: riprende da dove era.

Per ripassare le regole, in fondo alla schermata iniziale c'è **regole del
gioco**; lo stesso collegamento è nelle impostazioni.

### La lingua

Sotto il titolo ci sono due bandiere, **IT** e **EN**: tocca quella che vuoi e
l'app parla subito quella lingua, in ogni schermata. La stessa scelta è anche
nelle impostazioni, alla voce **Lingua**. La lingua scelta resta memorizzata sul
telefono: alla riapertura ritrovi quella.

### La privacy

Nelle impostazioni, alla voce **Privacy**, c'è una frase e il link **Leggi
l'informativa**: apre una pagina leggibile su GitHub. Un piccolo link
**Privacy** in fondo alla pagina porta all'informativa pubblicata con l'app.

### Le statistiche

In alto a destra c'è l'icona del grafico (la stessa voce è in fondo alla
pagina). Si apre il bilancio delle partite:

- **Partite finite**: quante partite sono arrivate davvero alla soglia.
- **Mani giocate**, **distacco medio** fra i due punteggi e partite interrotte.
- **Vittorie e sconfitte** di ogni giocatore, con percentuale e media punti.
- **Il distacco** delle ultime partite, con una barra per ogni partita.
- **Classifica**: prima la percentuale di vittorie, poi il numero di vittorie.
- **Record**: vittoria più netta, più sofferta, partita più lunga, serie migliore.

Contano solo le partite **finite**. Le partite interrotte e quelle ancora in
corso restano fuori dai conti; le interrotte si vedono solo come numero.
I giocatori si riconoscono dal nome: “Anna”, “anna” e “ Anna ” sono la stessa
persona, e si vedono la grafia e l'immagine più recenti.

### Chi vince

Si perde quando si **arriva o si supera** la soglia scelta. Chi ha meno punti
vince. Se arrivano alla soglia tutti e due, perde chi ha più punti; a pari
punti è pareggio.

Chi chiude la mano prende **0 punti**; l'altro prende i punti delle carte
rimaste. Con la penalità attiva, chi non ha aperto prende **100 punti** invece
delle carte.

### Quanto valgono le carte rimaste

- **2–10**: il numero scritto sulla carta.
- **J, Q, K** (figure): **10** punti.
- **Asso**: **11** punti in mano; vale 1 solo dentro una scala A-2-3.
- **Jolly**: **25** punti in mano.

Per **aprire** la prima volta servono almeno **40 punti** di combinazioni o
sequenze calate sul tavolo. Chi non ha ancora aperto e cala tutte le carte in
una volta ha "chiuso in mano": anche questa è una chiusura valida.

La Federazione Italiana Scala 40 usa di solito 100 o 200 punti di uscita (si
esce a 101 o 201). L'app lascia scegliere 201, 501 o 1001: è la vostra regola
di casa.

> Nota: l'app usa la variante semplice "chi non ha aperto paga 100". Il
> regolamento federale prevede anche altre varianti (per esempio il raddoppio
> nella chiusura in mano); qui non sono applicate.

---

## 2. I suoni

Ci sono effetti sonori per mescolo, carte, penalità, annulla e fine partita.
Sono costruiti dal telefono: non si scarica niente e funzionano anche offline.

- L'altoparlante in alto a destra accende e spegne i suoni.
- La scelta resta memorizzata anche dopo aver chiuso l'app.
- Su Android c'è anche una breve vibrazione.
- Su iPhone la vibrazione non è disponibile nelle app web.

---

## 3. Backup: la cosa più importante

I dati stanno **solo nel telefono**, in un archivio del browser. Se cancelli i
dati del browser o cambi telefono, senza backup si perdono.

**La regola delle tre copie:**

1. I dati sul telefono (automatico).
2. Un backup esportato ogni tanto: **Esporta backup** → si scarica un file
   `scala40-backup-AAAA-MM-GG.json`.
3. Quel file lo metti nella tua cartella **OneDrive o Google Drive**.

Dentro il file ci sono anche le foto dei giocatori. Il backup si può
reimportare con **Importa backup**: sostituisce tutto quello che c'è nel
telefono, quindi leggilo bene prima di confermare.

Su iPhone, dopo *Esporta backup* si apre la condivisione: scegli **Salva su
File** e poi la cartella del drive. Su Android il file finisce in *Download*.

Una cartella OneDrive/Drive va benissimo come **magazzino**, ma non è un sito:
per avere un indirizzo web serve un hosting (vedi punto 5).

---

## 4. Vederla e provarla

### Sul computer

Non basta il doppio clic su `index.html`: così l'app non funziona e non si può
installare. Serve un piccolo server. Apri il terminale nella cartella
`scala40` e scrivi:

```bash
python -m http.server 8000
```

Poi apri il browser su **http://localhost:8000**.

Per fermarlo: `Ctrl + C` nel terminale.

### Sul telefono, senza pubblicare

Serve un indirizzo **https**, altrimenti il telefono non attiva l'app
installabile. Il modo gratuito più semplice è un tunnel Cloudflare:

```bash
winget install Cloudflare.cloudflared
cloudflared tunnel --url http://localhost:8000
```

Il programma stampa un indirizzo tipo `https://qualcosa.trycloudflare.com`:
aprilo sul telefono, **con il PC acceso**. Va bene per provare, non per l'uso
quotidiano.

> Aprire `http://192.168.x.x:8000` dal telefono mostra la grafica ma **non**
> attiva l'installazione, perché non è una connessione sicura.

---

## 5. Installarla davvero (gratis)

L'app è già online, gratis, su GitHub Pages:

- sito: <https://livgirella.github.io/Scala40/>
- repository: <https://github.com/LivGirella/Scala40>

Per aggiornarla basta inviare le modifiche sul ramo `main`: GitHub Pages
ricostruisce il sito da solo. Le istruzioni qui sotto servono se vuoi rifare
tutto da zero o pubblicare una copia tua.

### GitHub Pages (consigliato per iniziare)

Serve un account GitHub (gratuito). Il sito sarà pubblico: va benissimo,
perché i dati restano sul telefono.

1. Su github.com: **New repository** → nome `scala40` → **Public** → Create.
2. **Add file → Upload files** → trascina *il contenuto* della cartella
   (`index.html`, `css/`, `js/`, `icons/`, `sw.js`, `manifest.webmanifest`),
   non la cartella stessa → **Commit changes**.
3. **Settings → Pages** → *Source*: `Deploy from a branch` → Branch `main`,
   cartella `/ (root)` → **Save**.
4. Dopo uno o due minuti l'indirizzo è
   `https://tuonome.github.io/scala40/`.

### Installazione sul telefono

**Android (Chrome):** apri l'indirizzo → menu `⋮` → *Installa app* (o
*Aggiungi alla schermata Home*). Dentro l'app compare anche un pulsante
**Installa sul telefono** nelle impostazioni.

**iPhone (Safari, obbligatorio):** apri l'indirizzo → icona **Condividi** →
*Aggiungi alla schermata Home* → *Aggiungi*. Su iPhone installare l'app è
anche ciò che impedisce a Safari di cancellare i dati dopo 7 giorni di non uso.

Se vuoi che entri solo chi dici tu, la strada gratuita è **Cloudflare Pages +
Cloudflare Access** (piano Zero Trust gratuito). È più lunga da configurare.

---

## 6. Aggiornare l'app

La versione dell'app è scritta in **due punti che devono restare uguali**:
`VERSIONE_APP` in `js/app.js` e `VERSION` in `sw.js`. A ogni modifica
incrementa l'ultimo numero: `1.1.2` → `1.1.3` → `1.1.4` e così via. Poi:

1. aggiorna lo stesso numero nei link `?v=` di `index.html` e `privacy.html`;
2. annota i cambiamenti in **`CHANGELOG.md`** (note di versione);
3. ripubblica.

Così i telefoni si accorgono della novità, scaricano CSS e JavaScript nuovi e
mostrano il banner **Ricarica**. Senza questi passaggi il telefono continua a
usare la copia vecchia, anche se sul sito c'è quella nuova.

---

## 7. Se qualcosa non funziona

| Problema | Cosa fare |
|---|---|
| Doppio clic e non succede niente | Serve il server: `python -m http.server 8000` |
| Non compare "Installa" su Android | Controlla di essere su `https` e ricarica due volte |
| Su iPhone non trovo "Aggiungi alla Home" | Devi usare Safari, non Chrome |
| Vedo ancora la versione vecchia | Incrementa `VERSIONE_APP` in `js/app.js` e `VERSION` in `sw.js`, aggiorna i link `?v=`, ricarica due volte |
| I dati sono spariti | Navigazione privata o pulizia dati del browser: recupera dal backup |
| La foto non si carica | Se è HEIC, scegline un'altra o scattala dall'app |
| Il fondo è tagliato su iPhone | Deve esserci `100dvh` e `env(safe-area-inset-bottom)` |
| Dopo la pubblicazione vedo 404 | I percorsi devono essere relativi (`./...`), non assoluti (`/...`) |

---

## 8. Cose che non fa (meglio saperlo prima)

- **Non va su App Store / Play Store.**
- **Non sincronizza da sola fra due telefoni.** Senza server si passa dal
  backup.
- **Non manda notifiche push.**
- **Non conserva i dati per sempre da sola.** Il backup è un'abitudine.
- **Non usa cookie, analytics o pubblicità.** L'informativa privacy, in
  italiano e inglese, è nella pagina **Privacy** delle impostazioni.
- **Non serve la connessione** dopo la prima apertura: l'app funziona offline.

---

*Ultimo aggiornamento: 7 dicembre 2026*
