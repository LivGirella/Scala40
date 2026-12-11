/* ---------------------------------------------------------------
   Le parole dell'app, in italiano e in inglese.
   Il dizionario è puro testo: nessun dato della partita (nomi,
   punteggi, foto) esce dal telefono. La scelta della lingua resta
   in localStorage, come quella dei suoni.
   ---------------------------------------------------------------- */

const CHIAVE = 'scala40-lingua';

export const LINGUE = ['it', 'en'];

/* Sigle e nomi mostrati nel selettore. */
export const NOMI = {
  it: { sigla: 'IT', nome: 'Italiano' },
  en: { sigla: 'EN', nome: 'English' }
};

/* I segnaposto {cosi} vengono riempiti da testo(). */
export const TESTI = {
  it: {
    /* --- App e testata --- */
    'app.titolo': 'Scala 40 — Segnapunti',
    'app.descrizione': 'Segnapunti per Scala 40 in due: mani, mazziere, soglia 201/501/1001, penalità dei 100 e partite che riprendono dopo giorni.',
    'aria.statistiche': 'Statistiche',
    'aria.suoni.spegni': 'Spegni i suoni',
    'aria.suoni.accendi': 'Accendi i suoni',
    'titolo.suoni': 'Suoni',
    'aria.impostazioni': 'Impostazioni',
    'lingua.etichetta': 'Lingua',
    'lingua.italiano': 'Italiano',
    'lingua.inglese': 'Inglese',

    /* --- Avvisi di sistema --- */
    'avviso.ios': 'Per installarla: tocca <strong>Condividi</strong> in Safari, poi <strong>Aggiungi alla schermata Home</strong>.',
    'avviso.file': 'Stai aprendo il file con doppio clic. Per farla funzionare serve un indirizzo web: leggi <strong>GUIDA.md</strong>, punto 3.',
    'noscript': 'Per usare il segnapunti serve JavaScript attivo.',

    /* --- Schermata iniziale --- */
    'benvenuto.titolo': 'Pronti a giocare?',
    'benvenuto.inizia': 'Inizia una partita',
    'benvenuto.statistiche': 'Guarda le statistiche',
    'benvenuto.regole': 'regole del gioco',
    'benvenuto.ultima.interrotta': 'Ultima partita interrotta',
    'benvenuto.ultima.vinta': 'Ultima partita: ha vinto {nome}',
    'benvenuto.ultima.pareggio': 'Ultima partita: pareggio',
    'parola.giocatore': 'Giocatore',

    /* --- Tavolo --- */
    'gioco.aria': 'Partita in corso',
    'gioco.segna': 'Segna la mano',
    'gioco.nuova': 'Nuova partita',
    'gioco.annulla': 'Annulla ultima mano',
    'gioco.info.soglia': 'Si perde a {n}',
    'gioco.info.mano': 'Mano {n}',
    'gioco.info.finita': 'Partita finita',
    'giocatore.mazziere': 'mazziere',
    'giocatore.soglia.raggiunta': 'soglia raggiunta',
    'giocatore.mancano': 'mancano {n}',
    'giocatore.in.vantaggio': 'In vantaggio',
    'aria.cambia.immagine': "Cambia l'immagine di {nome}",
    'aria.cambia.nome': 'Cambia il nome di {nome}',

    /* --- Esito --- */
    'esito.pareggio': 'Pareggio',
    'esito.vittoria': 'Ha vinto {nome}',
    'esito.banda.pareggio': 'Entrambi a {n} punti.',
    'esito.banda.dettaglio': '{nome} ha {n} punti (si perde a {soglia}).',
    'esito.dettaglio.pareggio': 'Entrambi a {n} punti. Si perde a {soglia}.',
    'esito.dettaglio.vittoria': '{nome} ha {n} punti. Si perde a {soglia}.',
    'esito.occhiello': 'Partita finita',
    'esito.nuova': 'Nuova partita',
    'esito.torna': 'Torna al tavolo',

    /* --- Storico delle mani --- */
    'storico.titolo': 'Mani giocate',
    'storico.vuoto': 'Ancora nessuna mano. La prima è la più emozionante.',
    'storico.mano': 'Mano {n}',
    'storico.chiuso': 'Ha chiuso {nome}',
    'storico.pagato': '{nome} ha pagato',
    'storico.non.aperto': 'non ha aperto (+100)',
    'storico.mazziere': 'mazziere {nome}',

    /* --- Statistiche --- */
    'stat.occhiello': 'Il bilancio',
    'stat.titolo': 'Statistiche',
    'stat.filtro': 'Solo partite finite',
    'stat.vuoto.titolo': 'La classifica si apre a fine partita',
    'stat.vuoto.testo': 'Appena una partita arriva alla soglia, qui compaiono vittorie, distacchi e record. Le partite interrotte restano fuori dai conti.',
    'stat.vuoto.torna': 'Torna al tavolo',
    'stat.riepilogo.partite': 'Partite finite',
    'stat.riepilogo.mani': 'Mani giocate',
    'stat.riepilogo.distacco': 'Distacco medio',
    'stat.riepilogo.interrotte': 'Partite interrotte',
    'stat.vittorie.titolo': 'Vittorie e sconfitte',
    'stat.vittorie.nota': 'Percentuali sulle partite finite',
    'stat.distacco.titolo': 'Il distacco',
    'stat.distacco.nota': 'Quanto hanno separato i due punteggi',
    'stat.distacco.media': 'Media',
    'stat.distacco.massimo': 'Più ampio',
    'stat.distacco.ultimo': 'Ultimo',
    'stat.distacco.ultime8': 'Le ultime 8 partite finite, dalla più recente.',
    'stat.distacco.tutte': 'Tutte le partite finite, dalla più recente.',
    'stat.distacco.aria': 'distacco di {n} punti',
    'stat.classifica.titolo': 'Classifica',
    'stat.classifica.nota': 'Per percentuale di vittorie',
    'stat.tabella.giocatore': 'Giocatore',
    'stat.tabella.partite': 'Partite',
    'stat.record.titolo': 'Record del tavolo',
    'stat.record.nota': 'Le partite che restano in memoria',
    'stat.record.netta': 'Vittoria più netta',
    'stat.record.sofferta': 'Vittoria più sofferta',
    'stat.record.lunga': 'Partita più lunga',
    'stat.record.serie': 'Serie più lunga',
    'stat.record.nessuna.vittoria': 'Ancora nessuna vittoria.',
    'stat.record.nessuna.mano': 'Ancora nessuna mano.',
    'stat.record.nessuna.serie': 'Ancora nessuna serie.',
    'stat.record.serie.dettaglio': '{nome}',
    'stat.metodo.titolo': 'Come contano queste statistiche',
    'stat.metodo.p1': 'Entrano nei conti solo le partite <strong>finite</strong>: quelle in cui almeno un giocatore ha raggiunto la soglia. Le partite interrotte e quelle ancora in corso restano fuori.',
    'stat.metodo.p2': 'I giocatori sono riconosciuti dal nome: “Anna”, “anna” e “ Anna ” sono la stessa persona. La percentuale è <strong>vittorie ÷ partite finite</strong>, arrotondata. La classifica ordina prima la percentuale, poi il numero di vittorie.',
    'stat.metodo.p3': 'Il distacco è la differenza assoluta fra i due punteggi finali. Il migliore è chi guida la classifica; l\'ultimo è chi la chiude.',
    'stat.privacy': 'Tutto calcolato sul telefono. Nessun dato esce da qui.',
    'stat.ruolo.posto': '{n}° posto',
    'stat.ruolo.testa': 'In testa',
    'stat.ruolo.recuperare': 'Da recuperare',
    'stat.striscia.fila': 'di fila',
    'stat.media.punti': 'punti di media',
    'stat.barra.su': 'su',
    'stat.sigla.v': 'V',
    'stat.sigla.s': 'S',
    'stat.sigla.p': 'P',

    /* --- Parole al plurale --- */
    'parola.partita': 'partita',
    'parola.partite': 'partite',
    'parola.mano': 'mano',
    'parola.mani': 'mani',
    'parola.vittoria': 'vittoria',
    'parola.vittorie': 'vittorie',
    'parola.sconfitta': 'sconfitta',
    'parola.sconfitte': 'sconfitte',
    'parola.pareggio': 'pareggio',
    'parola.pareggi': 'pareggi',
    'parola.punti': 'punti',

    /* --- Piede --- */
    'piede.statistiche': 'Statistiche',
    'piede.esporta': 'Esporta backup',
    'piede.importa': 'Importa backup',
    'piede.privacy': 'Privacy',
    'piede.versione': 'Versione',

    /* --- Nuova partita --- */
    'inizio.occhiello': 'Nuova partita',
    'inizio.titolo': 'Chi gioca?',
    'inizio.nota': "La partita in corso finirà nell'archivio. Nessun punto va perso.",
    'inizio.giocatori': 'Giocatori',
    'inizio.avatar1.aria': "Scegli l'immagine del primo giocatore",
    'inizio.avatar2.aria': "Scegli l'immagine del secondo giocatore",
    'inizio.nome1.aria': 'Nome del primo giocatore',
    'inizio.nome2.aria': 'Nome del secondo giocatore',
    'inizio.nome1.placeholder': 'Giocatore 1',
    'inizio.nome2.placeholder': 'Giocatore 2',
    'inizio.soglia': 'Si perde a',
    'inizio.soglia.aria': 'Soglia di sconfitta',
    'inizio.penalita': 'Penalità dei 100',
    'inizio.penalita.nota': 'Chi non ha aperto paga 100 punti invece delle carte.',
    'inizio.avvia': 'Inizia a giocare',

    /* --- Mano --- */
    'mano.occhiello': 'Mano {n} · mazziere {nome}',
    'mano.titolo': 'Chi ha pagato la mano?',
    'mano.nota': 'Chi ha chiuso prende <strong>0 punti</strong>. Tocca chi ha <strong>pagato</strong> la mano (chi non ha chiuso): i punti che scrivi sono i suoi, quelli delle carte rimaste in mano.',
    'mano.paga.ruolo': 'paga · prende i punti',
    'mano.chiuso.ruolo': 'ha chiuso · 0 punti',
    'mano.punti.etichetta': 'Punti rimasti in mano a {nome}',
    'mano.punti.chiudi': '{nome} ha chiuso e prende 0 punti.',
    'mano.punti.chi.paga': 'chi paga',
    'mano.punti.l.altro': "l'altro",
    'mano.non.aperto': 'Non ha aperto',
    'mano.non.aperto.nota': 'Paga 100 punti invece delle carte.',
    'mano.chips.unita': 'punti',
    'mano.chips.gruppo': 'Punteggi rapidi',
    'mano.salva': 'Salva la mano',
    'mano.chips.aria': '{n} punti',
    'mano.errore.paga': 'Tocca chi ha pagato la mano.',
    'mano.errore.punti': 'Scrivi un numero intero fra 0 e 999.',

    /* --- Impostazioni --- */
    'imp.occhiello': 'La vostra partita',
    'imp.titolo': 'Impostazioni',
    'imp.giocatori': 'Giocatori',
    'imp.soglia': 'Si perde a',
    'imp.penalita': 'Penalità dei 100',
    'imp.suoni': 'Effetti sonori',
    'imp.suoni.nota': 'Carte, penalità, annulla e fanfara finale.',
    'imp.lingua': 'Lingua',
    'imp.partite.passate': 'Partite passate',
    'imp.regole': 'Regole',
    'imp.regole.link': 'Scala 40 su Wikipedia',
    'imp.regole.nota': 'Regole ufficiali, varianti e valore delle carte.',
    'imp.privacy': 'Privacy',
    'imp.privacy.testo': 'Nessun account, nessun server: i dati restano sul telefono.',
    'imp.privacy.link': "Leggi l'informativa",
    'imp.backup': 'Backup',
    'imp.esporta': 'Esporta',
    'imp.importa': 'Importa',
    'imp.backup.nota': 'Il file va in OneDrive o Drive. Anche le foto viaggiano dentro.',
    'imp.installa': 'Installa sul telefono',
    'imp.nuova': 'Nuova partita',

    /* --- Archivio --- */
    'arch.occhiello': 'Il vostro storico',
    'arch.titolo': 'Partite passate',
    'arch.vuoto': 'Nessuna partita passata. Per ora.',
    'arch.chiudi': 'Chiudi',
    'arch.vince': 'Vince {nome}',
    'arch.interrotta': 'Interrotta',
    'arch.dettaglio': '{nome1} {punti1} · {nome2} {punti2} · si perde a {soglia}',
    'arch.elimina.aria': 'Elimina la partita del {data}',
    'arch.elimina.conferma': 'Eliminare la partita del {data}?',

    /* --- Immagine del giocatore --- */
    'avatar.occhiello': "L'immagine",
    'avatar.titolo': 'Immagine di {nome}',
    'avatar.griglia': 'Emoji',
    'avatar.usa': 'Usa {emoji}',
    'avatar.oppure': 'oppure',
    'avatar.foto': 'Usa una foto',
    'avatar.foto.nota': 'La foto viene ridotta e resta solo su questo telefono.',
    'avatar.errore.leggi': 'Non riesco a leggere questa foto.',
    'avatar.errore.heic': "Questa foto non si riesce a leggere. Se è HEIC, scegline un'altra o scattala dall'app.",
    'avatar.errore.tipo': 'Scegli un file immagine (JPG, PNG, WEBP...).',
    'avatar.errore.grande': 'La foto è troppo grande (massimo 15 MB).',
    'avatar.errore.leggi2': "Questa foto non si riesce a leggere. Provane un'altra.",
    'avatar.errore.complessa': 'La foto resta troppo grande. Provane una più semplice.',

    /* --- Aggiornamento --- */
    'banner.testo': 'È pronta una nuova versione.',
    'banner.ricarica': 'Ricarica',

    /* --- Messaggi in basso --- */
    'avviso.salva': 'Non riesco a salvare. Riprova.',
    'avviso.leggi': 'Non riesco a leggere i dati salvati.',
    'avviso.buona.partita': 'Buona partita! Mazziere: {nome}.',
    'avviso.prepara': 'Non riesco a preparare la nuova partita.',
    'avviso.penalita': 'Penalità: 100 punti.',
    'avviso.mano.segnata': 'Mano {n} segnata. Mazziere: {nome}.',
    'avviso.annullata': 'Ultima mano annullata.',
    'avviso.nome': 'Nome aggiornato.',
    'avviso.soglia.finita': 'Con la soglia {n} la partita è finita.',
    'avviso.eliminata': "Partita eliminata dall'archivio.",
    'avviso.non.elimino': 'Non riesco a eliminare la partita.',
    'avviso.esportata': '{n} partita esportata. Salva il file in OneDrive o Drive.',
    'avviso.esportate': '{n} partite esportate. Salva il file in OneDrive o Drive.',
    'avviso.esporta.ko': 'Esportazione non riuscita.',
    'avviso.importa.vuoto': 'Il file non contiene partite valide.',
    'avviso.importa.conferma': "Il backup contiene {n} {parola}. Sostituisco tutto quello che c'è ora?",
    'avviso.importate': 'Importate {n} {parola}.',
    'avviso.importa.ko': 'Importazione non riuscita: il file non è un backup valido.',
    'avviso.suoni.accesi': 'Suoni accesi.',
    'avviso.suoni.spenti': 'Suoni spenti.',
    'avviso.installata': 'App installata. La trovi nella schermata Home.',
    'avviso.conferma.nuova': "La partita in corso ({n} mani) finisce nell'archivio. Iniziare la nuova?",
    'avviso.mano.ko': 'Non riesco a salvare la mano.'
  },

  en: {
    /* --- App and header --- */
    'app.titolo': 'Scala 40 — Scorekeeper',
    'app.descrizione': 'Two-player Scala 40 scorekeeper: hands, dealer, 201/501/1001 threshold, 100-point penalty and games you can pick up days later.',
    'aria.statistiche': 'Statistics',
    'aria.suoni.spegni': 'Turn sounds off',
    'aria.suoni.accendi': 'Turn sounds on',
    'titolo.suoni': 'Sounds',
    'aria.impostazioni': 'Settings',
    'lingua.etichetta': 'Language',
    'lingua.italiano': 'Italian',
    'lingua.inglese': 'English',

    /* --- System notices --- */
    'avviso.ios': 'To install it: tap <strong>Share</strong> in Safari, then <strong>Add to Home Screen</strong>.',
    'avviso.file': 'You are opening the file by double-clicking it. It needs a web address to work: see <strong>GUIDA.md</strong>, step 3.',
    'noscript': 'The scorekeeper needs JavaScript enabled.',

    /* --- Welcome screen --- */
    'benvenuto.titolo': 'Ready to play?',
    'benvenuto.inizia': 'Start a game',
    'benvenuto.statistiche': 'See the statistics',
    'benvenuto.regole': 'game rules',
    'benvenuto.ultima.interrotta': 'Last game unfinished',
    'benvenuto.ultima.vinta': 'Last game: {nome} won',
    'benvenuto.ultima.pareggio': 'Last game: draw',
    'parola.giocatore': 'Player',

    /* --- Table --- */
    'gioco.aria': 'Game in progress',
    'gioco.segna': 'Record the hand',
    'gioco.nuova': 'New game',
    'gioco.annulla': 'Undo last hand',
    'gioco.info.soglia': 'Lose at {n}',
    'gioco.info.mano': 'Hand {n}',
    'gioco.info.finita': 'Game over',
    'giocatore.mazziere': 'dealer',
    'giocatore.soglia.raggiunta': 'threshold reached',
    'giocatore.mancano': '{n} to go',
    'giocatore.in.vantaggio': 'Leading',
    'aria.cambia.immagine': "Change {nome}'s picture",
    'aria.cambia.nome': "Change {nome}'s name",

    /* --- Result --- */
    'esito.pareggio': 'Draw',
    'esito.vittoria': '{nome} wins',
    'esito.banda.pareggio': 'Both on {n} points.',
    'esito.banda.dettaglio': '{nome} has {n} points (the limit is {soglia}).',
    'esito.dettaglio.pareggio': 'Both on {n} points. The limit is {soglia}.',
    'esito.dettaglio.vittoria': '{nome} has {n} points. The limit is {soglia}.',
    'esito.occhiello': 'Game over',
    'esito.nuova': 'New game',
    'esito.torna': 'Back to the table',

    /* --- Hand history --- */
    'storico.titolo': 'Hands played',
    'storico.vuoto': 'No hands yet. The first one is the most exciting.',
    'storico.mano': 'Hand {n}',
    'storico.chiuso': '{nome} went out',
    'storico.pagato': '{nome} paid',
    'storico.non.aperto': 'did not open (+100)',
    'storico.mazziere': 'dealer {nome}',

    /* --- Statistics --- */
    'stat.occhiello': 'The record',
    'stat.titolo': 'Statistics',
    'stat.filtro': 'Finished games only',
    'stat.vuoto.titolo': 'The standings open when a game ends',
    'stat.vuoto.testo': 'As soon as a game reaches the threshold, wins, gaps and records appear here. Unfinished games stay out of the count.',
    'stat.vuoto.torna': 'Back to the table',
    'stat.riepilogo.partite': 'Finished games',
    'stat.riepilogo.mani': 'Hands played',
    'stat.riepilogo.distacco': 'Average gap',
    'stat.riepilogo.interrotte': 'Unfinished games',
    'stat.vittorie.titolo': 'Wins and losses',
    'stat.vittorie.nota': 'Percentages over finished games',
    'stat.distacco.titolo': 'The gap',
    'stat.distacco.nota': 'How far apart the two scores were',
    'stat.distacco.media': 'Average',
    'stat.distacco.massimo': 'Widest',
    'stat.distacco.ultimo': 'Latest',
    'stat.distacco.ultime8': 'The last 8 finished games, newest first.',
    'stat.distacco.tutte': 'All finished games, newest first.',
    'stat.distacco.aria': 'gap of {n} points',
    'stat.classifica.titolo': 'Standings',
    'stat.classifica.nota': 'By win percentage',
    'stat.tabella.giocatore': 'Player',
    'stat.tabella.partite': 'Games',
    'stat.record.titolo': 'Table records',
    'stat.record.nota': 'The games worth remembering',
    'stat.record.netta': 'Biggest win',
    'stat.record.sofferta': 'Narrowest win',
    'stat.record.lunga': 'Longest game',
    'stat.record.serie': 'Longest streak',
    'stat.record.nessuna.vittoria': 'No wins yet.',
    'stat.record.nessuna.mano': 'No hands yet.',
    'stat.record.nessuna.serie': 'No streak yet.',
    'stat.record.serie.dettaglio': '{nome}',
    'stat.metodo.titolo': 'How these statistics work',
    'stat.metodo.p1': 'Only <strong>finished</strong> games count: those where at least one player reached the threshold. Unfinished games and games still in progress stay out.',
    'stat.metodo.p2': 'Players are recognised by name: “Anna”, “anna” and “ Anna ” are the same person. The percentage is <strong>wins ÷ finished games</strong>, rounded. The standings sort by percentage first, then by number of wins.',
    'stat.metodo.p3': "The gap is the absolute difference between the two final scores. The best is whoever leads the standings; the last is whoever closes it.",
    'stat.privacy': 'All computed on the phone. No data leaves it.',
    'stat.ruolo.posto': 'Place {n}',
    'stat.ruolo.testa': 'Leading',
    'stat.ruolo.recuperare': 'Catching up',
    'stat.striscia.fila': 'in a row',
    'stat.media.punti': 'points on average',
    'stat.barra.su': 'out of',
    'stat.sigla.v': 'W',
    'stat.sigla.s': 'L',
    'stat.sigla.p': 'D',

    /* --- Plural words --- */
    'parola.partita': 'game',
    'parola.partite': 'games',
    'parola.mano': 'hand',
    'parola.mani': 'hands',
    'parola.vittoria': 'win',
    'parola.vittorie': 'wins',
    'parola.sconfitta': 'loss',
    'parola.sconfitte': 'losses',
    'parola.pareggio': 'draw',
    'parola.pareggi': 'draws',
    'parola.punti': 'points',

    /* --- Footer --- */
    'piede.statistiche': 'Statistics',
    'piede.esporta': 'Export backup',
    'piede.importa': 'Import backup',
    'piede.privacy': 'Privacy',
    'piede.versione': 'Version',

    /* --- New game --- */
    'inizio.occhiello': 'New game',
    'inizio.titolo': 'Who is playing?',
    'inizio.nota': 'The game in progress will move to the archive. No points are lost.',
    'inizio.giocatori': 'Players',
    'inizio.avatar1.aria': "Choose the first player's picture",
    'inizio.avatar2.aria': "Choose the second player's picture",
    'inizio.nome1.aria': "First player's name",
    'inizio.nome2.aria': "Second player's name",
    'inizio.nome1.placeholder': 'Player 1',
    'inizio.nome2.placeholder': 'Player 2',
    'inizio.soglia': 'Lose at',
    'inizio.soglia.aria': 'Losing threshold',
    'inizio.penalita': '100-point penalty',
    'inizio.penalita.nota': 'Whoever did not open pays 100 points instead of the cards.',
    'inizio.avvia': 'Start playing',

    /* --- Hand --- */
    'mano.occhiello': 'Hand {n} · dealer {nome}',
    'mano.titolo': 'Who paid the hand?',
    'mano.nota': 'Whoever went out takes <strong>0 points</strong>. Tap who <strong>paid</strong> the hand (the other player): the points you enter are theirs, from the cards left in hand.',
    'mano.paga.ruolo': 'pays · takes the points',
    'mano.chiuso.ruolo': 'went out · 0 points',
    'mano.punti.etichetta': "Points left in {nome}'s hand",
    'mano.punti.chiudi': '{nome} went out and takes 0 points.',
    'mano.punti.chi.paga': 'the paying player',
    'mano.punti.l.altro': 'the other player',
    'mano.non.aperto': 'Did not open',
    'mano.non.aperto.nota': 'Pays 100 points instead of the cards.',
    'mano.chips.unita': 'points',
    'mano.chips.gruppo': 'Quick scores',
    'mano.salva': 'Save the hand',
    'mano.chips.aria': '{n} points',
    'mano.errore.paga': 'Tap who paid the hand.',
    'mano.errore.punti': 'Enter a whole number from 0 to 999.',

    /* --- Settings --- */
    'imp.occhiello': 'Your game',
    'imp.titolo': 'Settings',
    'imp.giocatori': 'Players',
    'imp.soglia': 'Lose at',
    'imp.penalita': '100-point penalty',
    'imp.suoni': 'Sound effects',
    'imp.suoni.nota': 'Cards, penalties, undo and the final fanfare.',
    'imp.lingua': 'Language',
    'imp.partite.passate': 'Past games',
    'imp.regole': 'Rules',
    'imp.regole.link': 'Scala 40 on Wikipedia',
    'imp.regole.nota': 'Official rules, variants and card values.',
    'imp.privacy': 'Privacy',
    'imp.privacy.testo': 'No account, no server: your data stays on the phone.',
    'imp.privacy.link': 'Read the privacy notice',
    'imp.backup': 'Backup',
    'imp.esporta': 'Export',
    'imp.importa': 'Import',
    'imp.backup.nota': 'Save the file to OneDrive or Drive. Pictures travel inside it too.',
    'imp.installa': 'Install on phone',
    'imp.nuova': 'New game',

    /* --- Archive --- */
    'arch.occhiello': 'Your history',
    'arch.titolo': 'Past games',
    'arch.vuoto': 'No past games. Yet.',
    'arch.chiudi': 'Close',
    'arch.vince': '{nome} wins',
    'arch.interrotta': 'Unfinished',
    'arch.dettaglio': '{nome1} {punti1} · {nome2} {punti2} · the limit is {soglia}',
    'arch.elimina.aria': 'Delete the game of {data}',
    'arch.elimina.conferma': 'Delete the game of {data}?',

    /* --- Player picture --- */
    'avatar.occhiello': 'The picture',
    'avatar.titolo': "{nome}'s picture",
    'avatar.griglia': 'Emoji',
    'avatar.usa': 'Use {emoji}',
    'avatar.oppure': 'or',
    'avatar.foto': 'Use a photo',
    'avatar.foto.nota': 'The photo is resized and stays only on this phone.',
    'avatar.errore.leggi': "I can't read this photo.",
    'avatar.errore.heic': "This photo can't be read. If it is HEIC, pick another one or take it from the app.",
    'avatar.errore.tipo': 'Choose an image file (JPG, PNG, WEBP...).',
    'avatar.errore.grande': 'The photo is too large (15 MB maximum).',
    'avatar.errore.leggi2': "This photo can't be read. Try another one.",
    'avatar.errore.complessa': 'The photo is still too large. Try a simpler one.',

    /* --- Update --- */
    'banner.testo': 'A new version is ready.',
    'banner.ricarica': 'Reload',

    /* --- Toast messages --- */
    'avviso.salva': "Can't save. Try again.",
    'avviso.leggi': "Can't read the saved data.",
    'avviso.buona.partita': 'Have fun! Dealer: {nome}.',
    'avviso.prepara': "Can't start the new game.",
    'avviso.penalita': 'Penalty: 100 points.',
    'avviso.mano.segnata': 'Hand {n} recorded. Dealer: {nome}.',
    'avviso.annullata': 'Last hand undone.',
    'avviso.nome': 'Name updated.',
    'avviso.soglia.finita': 'At a threshold of {n} the game is over.',
    'avviso.eliminata': 'Game deleted from the archive.',
    'avviso.non.elimino': "Can't delete the game.",
    'avviso.esportata': '{n} game exported. Save the file to OneDrive or Drive.',
    'avviso.esportate': '{n} games exported. Save the file to OneDrive or Drive.',
    'avviso.esporta.ko': 'Export failed.',
    'avviso.importa.vuoto': 'The file has no valid games.',
    'avviso.importa.conferma': 'The backup has {n} {parola}. Replace everything there is now?',
    'avviso.importate': 'Imported {n} {parola}.',
    'avviso.importa.ko': 'Import failed: the file is not a valid backup.',
    'avviso.suoni.accesi': 'Sounds on.',
    'avviso.suoni.spenti': 'Sounds off.',
    'avviso.installata': "App installed. You'll find it on your Home screen.",
    'avviso.conferma.nuova': 'The game in progress ({n} hands) moves to the archive. Start the new one?',
    'avviso.mano.ko': "Can't save the hand."
  }
};

let linguaCorrente = leggiPreferenza();

function leggiPreferenza() {
  try {
    const salvata = localStorage.getItem(CHIAVE);
    if (LINGUE.includes(salvata)) return salvata;
  } catch {
    /* modalità privata: nessuna preferenza salvata */
  }

  try {
    if (typeof navigator !== 'undefined' && /^en\b/i.test(navigator.language || '')) {
      return 'en';
    }
  } catch {
    /* niente navigatore: resta l'italiano */
  }

  return 'it';
}

export function lingua() {
  return linguaCorrente;
}

export function locale() {
  return linguaCorrente === 'en' ? 'en-GB' : 'it-IT';
}

export function impostaLingua(codice) {
  if (!LINGUE.includes(codice)) return linguaCorrente;

  linguaCorrente = codice;

  try {
    localStorage.setItem(CHIAVE, codice);
  } catch {
    /* vale solo per questa sessione */
  }

  return linguaCorrente;
}

/* Traduce una chiave. Se manca, torna la chiave stessa: così un
   errore si vede subito invece di mostrare una frase vuota. */
export function testo(chiave, valori) {
  const dizionario = TESTI[linguaCorrente] || TESTI.it;
  let frase = dizionario[chiave];

  if (frase === undefined) frase = TESTI.it[chiave];
  if (frase === undefined) return chiave;
  if (!valori) return frase;

  return frase.replace(/\{(\w+)\}/g, (intero, nome) => (
    Object.prototype.hasOwnProperty.call(valori, nome) ? String(valori[nome]) : intero
  ));
}

/* "1 mano", "3 mani" — e in inglese "1 hand", "3 hands". */
export function plurale(n, chiaveSingolare, chiavePlurale) {
  return `${n} ${testo(n === 1 ? chiaveSingolare : chiavePlurale)}`;
}
