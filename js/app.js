/* ---------------------------------------------------------------
   Scala 40 — segnapunti per due.
   Interfaccia, mani, mazziere, avatar, suoni e backup.
   I dati vivono solo in questo telefono (IndexedDB).
   ---------------------------------------------------------------- */
'use strict';

import {
  EMOJI,
  FOTO_MASSIMA,
  SOGLIA_PREDEFINITA,
  altroGiocatore,
  annullaUltimaMano,
  conMano,
  esitoPartita,
  inVantaggio,
  mancante,
  nomePulito,
  normalizzaSoglia,
  nuovaPartita,
  puntiDellaMano,
  punteggioPulito,
  sanificaPartita,
  totali
} from './regole.mjs';

import {
  leggiTutte,
  salvaPartita as salvaPartitaDB,
  eliminaPartita,
  sostituisciTutto
} from './archivio.js';

import {
  suona,
  vibra,
  suoniAttivi,
  impostaSuoni,
  sbloccaSuoni
} from './suoni.js';

import { calcolaStatistiche } from './statistiche.mjs';

const VERSIONE_APP = '1.1.2';
const $ = (selettore) => document.querySelector(selettore);

const stato = {
  partita: null,
  archivio: [],
  ultima: null,
  bozza: null,
  avatarTarget: null,
  mano: null,
  storicoAperto: false,
  vista: 'tavolo'
};

const dialogInizio = $('#dialog-inizio');
const dialogMano = $('#dialog-mano');
const dialogEsito = $('#dialog-esito');
const dialogImpostazioni = $('#dialog-impostazioni');
const dialogArchivio = $('#dialog-archivio');
const dialogAvatar = $('#dialog-avatar');
const bannerAggiorna = $('#banner-aggiorna');

let timerAvviso = null;
let ricaricato = false;
let inAttesaRicarica = false;

/* --- Aiuti ------------------------------------------------------ */

function nomeDi(partita, id) {
  return partita.giocatori.find((g) => g.id === id)?.nome || 'Giocatore';
}

function dataLunga(ms) {
  return new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(ms));
}

function dataPerFile() {
  const oggi = new Date();
  const due = (n) => String(n).padStart(2, '0');
  return `${oggi.getFullYear()}-${due(oggi.getMonth() + 1)}-${due(oggi.getDate())}`;
}

function dataBreve(ms) {
  const data = new Date(ms);
  const opzioni = { day: 'numeric', month: 'short' };

  if (data.getFullYear() !== new Date().getFullYear()) {
    opzioni.year = 'numeric';
  }

  return new Intl.DateTimeFormat('it-IT', opzioni).format(data);
}

function plurale(n, singolare, plurale) {
  return `${n} ${n === 1 ? singolare : plurale}`;
}

function avvisa(messaggio) {
  const elemento = $('#avviso');
  elemento.textContent = messaggio;
  elemento.hidden = false;
  elemento.classList.remove('entra');
  void elemento.offsetWidth;
  elemento.classList.add('entra');

  clearTimeout(timerAvviso);
  timerAvviso = setTimeout(() => {
    elemento.hidden = true;
  }, 3800);
}

function riempiAvatar(elemento, avatar) {
  elemento.textContent = '';

  if (!avatar) {
    elemento.textContent = '🙂';
    return;
  }

  if (avatar.tipo === 'foto') {
    const immagine = document.createElement('img');
    immagine.src = avatar.valore;
    immagine.alt = '';
    elemento.append(immagine);
    return;
  }

  elemento.textContent = avatar.valore;
}

async function scrivi(partita) {
  try {
    await salvaPartitaDB(partita);
    return true;
  } catch (errore) {
    console.error(errore);
    avvisa('Non riesco a salvare. Riprova.');
    return false;
  }
}

/* --- Lettura dati ---------------------------------------------- */

async function ricarica() {
  try {
    const tutte = await leggiTutte();
    const inCorso = tutte.filter((p) => p.stato === 'in corso');

    stato.partita = inCorso[0] || null;
    stato.archivio = tutte.filter((p) => p.id !== stato.partita?.id);
    stato.ultima = tutte[0] || null;

    disegna();
  } catch (errore) {
    console.error(errore);
    avvisa('Non riesco a leggere i dati salvati.');
  }
}

function configurazioneDa(partita) {
  const g1 = partita?.giocatori?.find((g) => g.id === 'p1');
  const g2 = partita?.giocatori?.find((g) => g.id === 'p2');

  return {
    nome1: g1?.nome || 'Giocatore 1',
    avatar1: g1?.avatar || { tipo: 'emoji', valore: '🦊' },
    nome2: g2?.nome || 'Giocatore 2',
    avatar2: g2?.avatar || { tipo: 'emoji', valore: '🐼' },
    soglia: partita?.soglia || SOGLIA_PREDEFINITA,
    penalita100: partita ? partita.penalita100 !== false : true
  };
}

/* --- Disegno schermata principale ------------------------------ */

function disegna() {
  const partita = stato.partita;
  const statistiche = stato.vista === 'statistiche';

  $('#statistiche').hidden = !statistiche;
  $('#benvenuto').hidden = statistiche || Boolean(partita);
  $('#gioco').hidden = statistiche || !partita;
  $('#sezione-storico').hidden = statistiche || !partita;
  $('#apri-statistiche').setAttribute('aria-pressed', String(statistiche));
  $('#statistiche-piede').textContent = statistiche ? 'Torna al tavolo' : 'Statistiche';

  if (statistiche) {
    disegnaStatistiche();
    return;
  }

  if (!partita) {
    $('#banda-esito').hidden = true;
    disegnaUltimaPartita();
    return;
  }

  disegnaGiocatori(partita);
  disegnaInfo(partita);
  disegnaEsito(partita);
  disegnaStorico(partita);
  aggiornaScorciatoiaStatistiche();
}

function aggiornaScorciatoiaStatistiche() {
  const finite = stato.archivio.some((p) => p.stato === 'finita');
  $('#statistiche-benvenuto').hidden = !finite;
}

function disegnaUltimaPartita() {
  const elemento = $('#ultima-partita');
  const ultima = stato.archivio[0];

  aggiornaScorciatoiaStatistiche();

  if (!ultima) {
    elemento.hidden = true;
    return;
  }

  const esito = esitoPartita(ultima);
  let testo = `Ultima partita interrotta · ${dataLunga(ultima.aggiornata)}`;

  if (esito?.tipo === 'vittoria') {
    testo = `Ultima partita: ha vinto ${nomeDi(ultima, esito.vincitore)} · ${dataLunga(ultima.aggiornata)}`;
  } else if (esito?.tipo === 'pareggio') {
    testo = `Ultima partita: pareggio · ${dataLunga(ultima.aggiornata)}`;
  }

  elemento.textContent = testo;
  elemento.hidden = false;
}

function disegnaGiocatori(partita) {
  const contenitore = $('#giocatori');
  contenitore.textContent = '';

  const punti = totali(partita);
  const vantaggio = inVantaggio(partita);
  const esito = esitoPartita(partita);

  for (const giocatore of partita.giocatori) {
    const carta = document.createElement('article');
    carta.className = 'giocatore';

    const eMazziere = partita.stato === 'in corso' && partita.mazziere === giocatore.id;

    if (eMazziere) carta.classList.add('e-mazziere');
    if (esito && esito.vincitore === giocatore.id) carta.classList.add('vincitore');
    if (esito && esito.perdente === giocatore.id) carta.classList.add('perdente');

    const avatarBox = document.createElement('div');
    avatarBox.className = 'avatar-box';

    const avatar = document.createElement('button');
    avatar.type = 'button';
    avatar.className = 'avatar';
    avatar.setAttribute('aria-label', `Cambia l'immagine di ${giocatore.nome}`);
    riempiAvatar(avatar, giocatore.avatar);
    avatar.addEventListener('click', () => apriAvatar('partita', giocatore.id));
    avatarBox.append(avatar);

    if (!esito && vantaggio === giocatore.id) {
      const corona = document.createElement('span');
      corona.className = 'corona';
      corona.textContent = '👑';
      corona.title = 'In vantaggio';
      corona.setAttribute('aria-hidden', 'true');
      avatarBox.append(corona);
    }

    const info = document.createElement('div');
    info.className = 'giocatore-info';

    const nome = document.createElement('button');
    nome.type = 'button';
    nome.className = 'nome-giocatore';
    nome.textContent = giocatore.nome;
    nome.setAttribute('aria-label', `Cambia il nome di ${giocatore.nome}`);
    nome.addEventListener('click', () => apriImpostazioni(giocatore.id));

    const sotto = document.createElement('p');
    sotto.className = 'sotto-nome';

    const pezzi = [];
    if (eMazziere) pezzi.push('mazziere');
    const mancano = mancante(punti[giocatore.id], partita.soglia);
    pezzi.push(mancano === 0 ? 'soglia raggiunta' : `mancano ${mancano}`);
    sotto.textContent = pezzi.join(' · ');

    if (eMazziere) sotto.classList.add('mazziere-attivo');

    info.append(nome, sotto);

    const puntiBox = document.createElement('div');
    puntiBox.className = 'punti-giocatore';

    const numero = document.createElement('span');
    numero.className = 'numero';
    numero.textContent = String(punti[giocatore.id]);

    const soglia = document.createElement('span');
    soglia.className = 'soglia';
    soglia.textContent = `/ ${partita.soglia}`;

    puntiBox.append(numero, soglia);

    const barra = document.createElement('div');
    barra.className = 'barra-rischio';
    const riempimento = document.createElement('span');
    riempimento.style.width = `${Math.min(100, Math.round((punti[giocatore.id] / partita.soglia) * 100))}%`;
    barra.append(riempimento);

    if (!esito && mancano <= 100 && mancano > 0) carta.classList.add('in-pericolo');
    if (mancano === 0) carta.classList.add('a-soglia');

    carta.append(avatarBox, info, puntiBox, barra);
    contenitore.append(carta);
  }
}

function disegnaInfo(partita) {
  $('#info-soglia').textContent = `Si perde a ${partita.soglia}`;
  $('#info-mano').textContent = partita.stato === 'in corso'
    ? `Mano ${partita.mani.length + 1}`
    : `Partita finita · ${partita.mani.length} mani`;
}

function disegnaEsito(partita) {
  const banda = $('#banda-esito');
  const esito = esitoPartita(partita);

  if (!esito) {
    banda.hidden = true;
    banda.textContent = '';
    $('#segna-mano').hidden = false;
    $('#nuova-partita').hidden = true;
    $('#annulla-mano').disabled = partita.mani.length === 0;
    return;
  }

  banda.hidden = false;
  banda.textContent = '';

  const titolo = document.createElement('p');
  titolo.className = 'banda-titolo';

  const dettaglio = document.createElement('p');
  dettaglio.className = 'banda-dettaglio';

  if (esito.tipo === 'pareggio') {
    titolo.textContent = 'Pareggio';
    dettaglio.textContent = `Entrambi a ${esito.punti.p1} punti.`;
  } else {
    titolo.textContent = `Ha vinto ${nomeDi(partita, esito.vincitore)}`;
    dettaglio.textContent = `${nomeDi(partita, esito.perdente)} ha ${esito.punti[esito.perdente]} punti (si perde a ${partita.soglia}).`;
  }

  banda.append(titolo, dettaglio);

  $('#segna-mano').hidden = true;
  $('#nuova-partita').hidden = false;
  $('#annulla-mano').disabled = partita.mani.length === 0;
}

function disegnaStorico(partita) {
  const lista = $('#storico');
  const vuoto = $('#storico-vuoto');
  const intestazione = $('#mostra-storico');

  $('#conteggio-mani').textContent = String(partita.mani.length);
  vuoto.hidden = partita.mani.length > 0;
  lista.hidden = !stato.storicoAperto;
  intestazione.setAttribute('aria-expanded', String(stato.storicoAperto));
  $('#freccia-storico').textContent = stato.storicoAperto ? '▴' : '▾';

  lista.textContent = '';

  for (const mano of [...partita.mani].reverse()) {
    const voce = document.createElement('li');

    const riga = document.createElement('div');
    riga.className = 'riga-su';

    const numero = document.createElement('span');
    numero.className = 'mano-n';
    numero.textContent = `Mano ${mano.n}`;

    const punti = document.createElement('span');
    punti.className = 'punti-mano';
    punti.textContent = `${puntiDellaMano(partita, mano, 'p1')} · ${puntiDellaMano(partita, mano, 'p2')}`;
    punti.title = `${nomeDi(partita, 'p1')} · ${nomeDi(partita, 'p2')}`;

    riga.append(numero, punti);

    const dettaglio = document.createElement('div');
    dettaglio.className = 'dettaglio';

    let testo = `Ha chiuso ${nomeDi(partita, mano.chiuso)} · ${nomeDi(partita, altroGiocatore(mano.chiuso))} ha pagato`;
    if (mano.nonAperti && mano.nonAperti.length > 0 && partita.penalita100 !== false) {
      testo += ` · non ha aperto (+100)`;
    }
    testo += ` · mazziere ${nomeDi(partita, mano.mazziere || 'p1')}`;
    dettaglio.textContent = testo;

    voce.append(riga, dettaglio);
    lista.append(voce);
  }
}

/* --- Statistiche ----------------------------------------------- */

function apriStatistiche() {
  stato.vista = 'statistiche';
  disegna();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function tornaAlTavolo() {
  stato.vista = 'tavolo';
  disegna();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function tutteLePartite() {
  const partite = [...stato.archivio];
  if (stato.partita) partite.push(stato.partita);
  return partite;
}

function descriviStriscia(striscia) {
  if (!striscia) return '';

  if (striscia.tipo === 'vittoria') {
    return `${plurale(striscia.n, 'vittoria', 'vittorie')} di fila`;
  }

  if (striscia.tipo === 'sconfitta') {
    return `${plurale(striscia.n, 'sconfitta', 'sconfitte')} di fila`;
  }

  return plurale(striscia.n, 'pareggio', 'pareggi');
}

function disegnaStatistiche() {
  const stat = calcolaStatistiche(tutteLePartite());
  const vuoto = stat.partiteFinite === 0;

  $('#stat-vuoto').hidden = !vuoto;
  $('#stat-contenuto').hidden = vuoto;

  if (vuoto) return;

  $('#stat-partite').textContent = String(stat.partiteFinite);
  $('#stat-mani').textContent = String(stat.maniGiocate);
  $('#stat-distacco-medio').textContent = String(stat.distacco.media);
  $('#stat-interrotte').textContent = String(stat.partiteInterrotte);

  disegnaStatGiocatori(stat);
  disegnaStatDistacco(stat);
  disegnaStatClassifica(stat);
  disegnaStatRecord(stat);
}

function disegnaStatGiocatori(stat) {
  const contenitore = $('#stat-giocatori');
  contenitore.textContent = '';

  stat.giocatori.forEach((giocatore, indice) => {
    const carta = document.createElement('article');
    carta.className = 'stat-giocatore';

    if (giocatore.posizione === 1) carta.classList.add('primo');
    if (stat.giocatori.length > 1 && indice === stat.giocatori.length - 1) {
      carta.classList.add('ultimo');
    }

    const testa = document.createElement('div');
    testa.className = 'stat-giocatore-testa';

    const avatar = document.createElement('span');
    avatar.className = 'avatar';
    riempiAvatar(avatar, giocatore.avatar);

    const testi = document.createElement('div');
    testi.className = 'stat-giocatore-testi';

    const nome = document.createElement('p');
    nome.className = 'stat-giocatore-nome';
    nome.textContent = giocatore.nome;

    let ruolo = `${giocatore.posizione}° posto`;

    if (stat.giocatori.length > 1 && giocatore.posizione === 1) {
      ruolo = 'In testa';
    } else if (stat.giocatori.length > 1 && giocatore.posizione === stat.giocatori.length) {
      ruolo = 'Da recuperare';
    }

    const striscia = descriviStriscia(giocatore.striscia);
    if (striscia) ruolo += ` · ${striscia}`;

    const ruoloElemento = document.createElement('p');
    ruoloElemento.className = 'stat-giocatore-ruolo';
    ruoloElemento.textContent = ruolo;

    testi.append(nome, ruoloElemento);

    const percento = document.createElement('p');
    percento.className = 'stat-percento';
    percento.textContent = String(giocatore.percentuale);

    const unita = document.createElement('small');
    unita.textContent = '%';
    percento.append(unita);

    testa.append(avatar, testi, percento);

    const barra = document.createElement('div');
    barra.className = 'stat-barra';
    barra.setAttribute('role', 'img');
    barra.setAttribute(
      'aria-label',
      `${giocatore.nome}: ${plurale(giocatore.vittorie, 'vittoria', 'vittorie')}, ` +
      `${plurale(giocatore.sconfitte, 'sconfitta', 'sconfitte')}, ` +
      `${plurale(giocatore.pareggi, 'pareggio', 'pareggi')} su ` +
      `${plurale(giocatore.partite, 'partita', 'partite')}`
    );

    const vittorie = document.createElement('span');
    vittorie.className = 'vittorie';
    vittorie.style.width = `${(giocatore.vittorie / giocatore.partite) * 100}%`;

    const pareggi = document.createElement('span');
    pareggi.className = 'pareggi';
    pareggi.style.width = `${(giocatore.pareggi / giocatore.partite) * 100}%`;

    const sconfitte = document.createElement('span');
    sconfitte.className = 'sconfitte';
    sconfitte.style.width = `${(giocatore.sconfitte / giocatore.partite) * 100}%`;

    barra.append(vittorie, pareggi, sconfitte);

    const conteggi = document.createElement('div');
    conteggi.className = 'stat-conteggi';

    for (const [sigla, valore] of [
      ['V', giocatore.vittorie],
      ['S', giocatore.sconfitte],
      ['P', giocatore.pareggi]
    ]) {
      const voce = document.createElement('span');
      const forte = document.createElement('strong');
      forte.textContent = String(valore);
      voce.append(forte, ` ${sigla}`);
      conteggi.append(voce);
    }

    const media = document.createElement('span');
    const forteMedia = document.createElement('strong');
    forteMedia.textContent = String(giocatore.mediaPunti);
    media.append(forteMedia, ' media punti');
    conteggi.append(media);

    carta.append(testa, barra, conteggi);
    contenitore.append(carta);
  });
}

function disegnaStatDistacco(stat) {
  const sintesi = $('#stat-distacco-sintesi');
  sintesi.textContent = '';

  const voci = [
    ['Media', stat.distacco.media],
    ['Più ampio', stat.distacco.massimo?.valore ?? 0],
    ['Ultimo', stat.distacco.ultimo?.valore ?? 0]
  ];

  for (const [etichetta, valore] of voci) {
    const dato = document.createElement('div');
    dato.className = 'stat-sintesi-dato';

    const nome = document.createElement('span');
    nome.textContent = etichetta;

    const numero = document.createElement('strong');
    numero.textContent = String(valore);

    dato.append(nome, numero);
    sintesi.append(dato);
  }

  const contenitore = $('#stat-distacchi');
  contenitore.textContent = '';

  const ultime = stat.distacco.partite.slice(0, 8);
  const massimo = Math.max(1, ...ultime.map((partita) => partita.distacco));

  for (const partita of ultime) {
    const riga = document.createElement('div');
    riga.className = 'stat-distacco';

    const meta = document.createElement('div');
    meta.className = 'stat-distacco-meta';

    const nomi = document.createElement('span');
    nomi.className = 'stat-distacco-nomi';
    nomi.textContent = `${partita.nomi.p1} · ${partita.nomi.p2}`;

    const data = document.createElement('span');
    data.className = 'stat-distacco-data';
    data.textContent = dataBreve(partita.data);

    meta.append(nomi, data);

    const punteggi = document.createElement('p');
    punteggi.className = 'stat-distacco-punteggi';
    punteggi.textContent =
      `${partita.nomi.p1} ${partita.punti.p1} · ${partita.nomi.p2} ${partita.punti.p2}`;

    const linea = document.createElement('div');
    linea.className = 'stat-distacco-riga';

    const track = document.createElement('div');
    track.className = 'stat-distacco-track';

    const riempimento = document.createElement('span');
    riempimento.style.width = `${Math.max(3, (partita.distacco / massimo) * 100)}%`;
    track.append(riempimento);

    const valore = document.createElement('span');
    valore.className = 'stat-distacco-punti';
    valore.textContent = String(partita.distacco);
    valore.setAttribute('aria-label', `distacco di ${partita.distacco} punti`);

    linea.append(track, valore);
    riga.append(meta, punteggi, linea);
    contenitore.append(riga);
  }

  $('#stat-distacchi-nota').textContent = stat.distacco.partite.length > 8
    ? 'Le ultime 8 partite finite, dalla più recente.'
    : 'Tutte le partite finite, dalla più recente.';
}

function disegnaStatClassifica(stat) {
  const corpo = $('#stat-classifica');
  corpo.textContent = '';

  stat.giocatori.forEach((giocatore, indice) => {
    const riga = document.createElement('tr');

    if (giocatore.posizione === 1) riga.classList.add('prima');
    if (stat.giocatori.length > 1 && indice === stat.giocatori.length - 1) {
      riga.classList.add('ultima');
    }

    const posizione = document.createElement('td');
    const pallino = document.createElement('span');
    pallino.className = 'stat-pos';
    pallino.textContent = String(giocatore.posizione);
    posizione.append(pallino);

    const chi = document.createElement('td');
    const cella = document.createElement('div');
    cella.className = 'stat-giocatore-cella';

    const avatar = document.createElement('span');
    avatar.className = 'avatar';
    riempiAvatar(avatar, giocatore.avatar);

    const nome = document.createElement('span');
    nome.textContent = giocatore.nome;

    cella.append(avatar, nome);
    chi.append(cella);

    const valori = [
      giocatore.partite,
      giocatore.vittorie,
      giocatore.sconfitte,
      giocatore.pareggi,
      `${giocatore.percentuale}%`
    ];

    riga.append(posizione, chi);

    for (const valore of valori) {
      const cellaValore = document.createElement('td');
      cellaValore.textContent = String(valore);
      riga.append(cellaValore);
    }

    corpo.append(riga);
  });
}

function cartaRecord(etichetta, valore, dettaglio, accento = false) {
  const carta = document.createElement('div');
  carta.className = 'stat-record-carta';

  if (accento) carta.classList.add('accento');

  const sopra = document.createElement('span');
  sopra.className = 'stat-record-etichetta';
  sopra.textContent = etichetta;

  const forte = document.createElement('strong');
  forte.className = 'stat-record-valore';
  forte.textContent = valore;

  const sotto = document.createElement('span');
  sotto.className = 'stat-record-dettaglio';
  sotto.textContent = dettaglio;

  carta.append(sopra, forte, sotto);
  return carta;
}

function disegnaStatRecord(stat) {
  const contenitore = $('#stat-record');
  contenitore.textContent = '';

  const { vittoriaNetta, vittoriaSofferta, partitaPiuLunga, serieMigliore } = stat.record;

  if (vittoriaNetta) {
    const p = vittoriaNetta;
    contenitore.append(cartaRecord(
      'Vittoria più netta',
      `${p.valore} punti`,
      `${p.nomi[p.vincitore]} ${p.punti[p.vincitore]} · ` +
        `${p.nomi[p.perdente]} ${p.punti[p.perdente]} · ${dataBreve(p.data)}`,
      true
    ));
  } else {
    contenitore.append(cartaRecord('Vittoria più netta', '—', 'Ancora nessuna vittoria.'));
  }

  if (vittoriaSofferta) {
    const p = vittoriaSofferta;
    contenitore.append(cartaRecord(
      'Vittoria più sofferta',
      `${p.valore} punti`,
      `${p.nomi[p.vincitore]} ${p.punti[p.vincitore]} · ` +
        `${p.nomi[p.perdente]} ${p.punti[p.perdente]} · ${dataBreve(p.data)}`
    ));
  } else {
    contenitore.append(cartaRecord('Vittoria più sofferta', '—', 'Ancora nessuna vittoria.'));
  }

  if (partitaPiuLunga) {
    const p = partitaPiuLunga;
    contenitore.append(cartaRecord(
      'Partita più lunga',
      plurale(p.mani, 'mano', 'mani'),
      `${p.nomi.p1} · ${p.nomi.p2} · ${dataBreve(p.data)}`
    ));
  } else {
    contenitore.append(cartaRecord('Partita più lunga', '—', 'Ancora nessuna mano.'));
  }

  if (serieMigliore) {
    contenitore.append(cartaRecord(
      'Serie più lunga',
      `${serieMigliore.n} di fila`,
      `${serieMigliore.nome} · vittorie consecutive`
    ));
  } else {
    contenitore.append(cartaRecord('Serie più lunga', '—', 'Ancora nessuna serie.'));
  }
}

/* --- Scelta immagine ------------------------------------------- */

function avatarCorrente() {
  const target = stato.avatarTarget;
  if (!target) return null;

  if (target.tipo === 'partita') {
    return stato.partita?.giocatori.find((g) => g.id === target.id)?.avatar || null;
  }

  return target.id === 'p1' ? stato.bozza?.avatar1 : stato.bozza?.avatar2;
}

function disegnaEmoji() {
  const corrente = avatarCorrente();
  const griglia = $('#griglia-emoji');
  griglia.textContent = '';

  for (const emoji of EMOJI) {
    const bottone = document.createElement('button');
    bottone.type = 'button';
    bottone.textContent = emoji;
    bottone.setAttribute('aria-label', `Usa ${emoji}`);
    bottone.setAttribute('aria-pressed', String(corrente?.tipo === 'emoji' && corrente.valore === emoji));

    if (corrente?.tipo === 'emoji' && corrente.valore === emoji) {
      bottone.classList.add('scelto');
    }

    bottone.addEventListener('click', () => impostaAvatar({ tipo: 'emoji', valore: emoji }));
    griglia.append(bottone);
  }
}

function apriAvatar(tipo, id) {
  if (tipo === 'bozza') {
    if (!stato.bozza) return;
    leggiBozzaDalForm();
  } else if (!stato.partita) {
    return;
  }

  stato.avatarTarget = { tipo, id };

  const nome = tipo === 'partita'
    ? nomeDi(stato.partita, id)
    : (id === 'p1' ? stato.bozza.nome1 : stato.bozza.nome2);

  $('#avatar-titolo').textContent = `Immagine di ${nome}`;
  $('#errore-avatar').hidden = true;
  $('#errore-avatar').textContent = '';

  disegnaEmoji();

  if (!dialogAvatar.open) dialogAvatar.showModal();
}

async function impostaAvatar(avatar) {
  const target = stato.avatarTarget;
  if (!target) return;

  if (target.tipo === 'partita') {
    if (!stato.partita) return;
    const giocatore = stato.partita.giocatori.find((g) => g.id === target.id);
    if (!giocatore) return;

    giocatore.avatar = avatar;
    stato.partita.aggiornata = Date.now();

    if (!(await scrivi(stato.partita))) return;

    disegna();
    disegnaImpostazioni();
  } else {
    if (!stato.bozza) return;
    if (target.id === 'p1') stato.bozza.avatar1 = avatar;
    else stato.bozza.avatar2 = avatar;
    aggiornaAvatarBozza();
  }

  dialogAvatar.close();
  suona('tocco');
}

function aggiornaAvatarBozza() {
  if (!stato.bozza) return;
  riempiAvatar($('#avatar-inizio-p1'), stato.bozza.avatar1);
  riempiAvatar($('#avatar-inizio-p2'), stato.bozza.avatar2);
}

/* --- Foto ------------------------------------------------------- */

function caricaImmagine(file) {
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(file);
    const immagine = new Image();

    immagine.onload = () => {
      URL.revokeObjectURL(url);
      ok(immagine);
    };

    immagine.onerror = () => {
      URL.revokeObjectURL(url);
      ko(new Error('Questa foto non si riesce a leggere. Se è HEIC, scegline un\'altra o scattala dall\'app.'));
    };

    immagine.src = url;
  });
}

async function preparaFoto(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Scegli un file immagine (JPG, PNG, WEBP...).');
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error('La foto è troppo grande (massimo 15 MB).');
  }

  const immagine = await caricaImmagine(file);
  const larghezza = immagine.naturalWidth || immagine.width;
  const altezza = immagine.naturalHeight || immagine.height;
  const lato = Math.min(larghezza, altezza);

  if (!lato) {
    throw new Error('Questa foto non si riesce a leggere. Provane un\'altra.');
  }

  const sx = (larghezza - lato) / 2;
  const sy = (altezza - lato) / 2;

  const tela = document.createElement('canvas');
  tela.width = 256;
  tela.height = 256;
  const contesto = tela.getContext('2d');
  contesto.fillStyle = '#f7f1e1';
  contesto.fillRect(0, 0, 256, 256);
  contesto.drawImage(immagine, sx, sy, lato, lato, 0, 0, 256, 256);

  let qualita = 0.82;
  let dati = tela.toDataURL('image/jpeg', qualita);

  while (dati.length > FOTO_MASSIMA && qualita > 0.4) {
    qualita -= 0.1;
    dati = tela.toDataURL('image/jpeg', qualita);
  }

  if (dati.length > FOTO_MASSIMA) {
    tela.width = 192;
    tela.height = 192;
    const contesto2 = tela.getContext('2d');
    contesto2.fillStyle = '#f7f1e1';
    contesto2.fillRect(0, 0, 192, 192);
    contesto2.drawImage(immagine, sx, sy, lato, lato, 0, 0, 192, 192);
    dati = tela.toDataURL('image/jpeg', 0.7);
  }

  if (dati.length > FOTO_MASSIMA) {
    throw new Error('La foto resta troppo grande. Provane una più semplice.');
  }

  return { tipo: 'foto', valore: dati };
}

/* --- Nuova partita --------------------------------------------- */

function apriNuovaPartita() {
  const base = stato.partita && stato.partita.stato === 'in corso'
    ? stato.partita
    : (stato.partita || stato.ultima);

  stato.bozza = configurazioneDa(base);
  disegnaFormInizio();

  if (!dialogInizio.open) dialogInizio.showModal();
}

function disegnaFormInizio() {
  const bozza = stato.bozza || configurazioneDa(null);

  $('#nome1').value = bozza.nome1;
  $('#nome2').value = bozza.nome2;
  $('#penalita-inizio').checked = bozza.penalita100;

  riempiAvatar($('#avatar-inizio-p1'), bozza.avatar1);
  riempiAvatar($('#avatar-inizio-p2'), bozza.avatar2);

  for (const bottone of document.querySelectorAll('#dialog-inizio [data-soglia]')) {
    const scelto = Number(bottone.dataset.soglia) === bozza.soglia;
    bottone.classList.toggle('scelto', scelto);
    bottone.setAttribute('aria-pressed', String(scelto));
  }

  $('#nota-inizio').hidden = !(
    stato.partita &&
    stato.partita.stato === 'in corso' &&
    stato.partita.mani.length > 0
  );
}

function leggiBozzaDalForm() {
  if (!stato.bozza) return;
  stato.bozza.nome1 = nomePulito($('#nome1').value, 'Giocatore 1');
  stato.bozza.nome2 = nomePulito($('#nome2').value, 'Giocatore 2');
  stato.bozza.penalita100 = $('#penalita-inizio').checked;
}

async function iniziaPartita(evento) {
  evento.preventDefault();

  const nome1 = nomePulito($('#nome1').value, 'Giocatore 1');
  const nome2 = nomePulito($('#nome2').value, 'Giocatore 2');
  const soglia = normalizzaSoglia(stato.bozza?.soglia ?? SOGLIA_PREDEFINITA);
  const penalita100 = $('#penalita-inizio').checked;
  const vecchia = stato.partita;

  if (vecchia && vecchia.stato === 'in corso') {
    if (vecchia.mani.length > 0) {
      if (!confirm(`La partita in corso (${vecchia.mani.length} mani) finisce nell'archivio. Iniziare la nuova?`)) {
        return;
      }

      vecchia.stato = 'abbandonata';
      vecchia.aggiornata = Date.now();

      if (!(await scrivi(vecchia))) return;
    } else {
      try {
        await eliminaPartita(vecchia.id);
      } catch (errore) {
        console.error(errore);
        avvisa('Non riesco a preparare la nuova partita.');
        return;
      }
    }
  }

  const nuova = nuovaPartita({
    nome1,
    nome2,
    avatar1: stato.bozza?.avatar1,
    avatar2: stato.bozza?.avatar2,
    soglia,
    penalita100,
    mazziere: vecchia && vecchia.mazziere === 'p2' ? 'p2' : 'p1'
  });

  if (!(await scrivi(nuova))) return;

  dialogInizio.close();
  stato.bozza = null;
  stato.storicoAperto = false;
  stato.vista = 'tavolo';

  await ricarica();

  suona('mescola');
  avvisa(`Buona partita! Mazziere: ${nomeDi(nuova, nuova.mazziere)}.`);
}

/* --- Mano ------------------------------------------------------- */

function apriMano() {
  const partita = stato.partita;
  if (!partita || partita.stato !== 'in corso') return;

  stato.mano = { paga: null, punti: '0', nonAperto: false };

  $('#mano-occhiello').textContent = `Mano ${partita.mani.length + 1} · mazziere ${nomeDi(partita, partita.mazziere)}`;
  $('#errore-mano').hidden = true;
  $('#errore-mano').textContent = '';
  $('#punti-input').value = '0';
  $('#non-aperto').checked = false;
  $('#riga-non-aperto').hidden = partita.penalita100 === false;
  $('#pannello-punti').hidden = true;

  disegnaSceltePaga();

  if (!dialogMano.open) dialogMano.showModal();
}

function disegnaSceltePaga() {
  const contenitore = $('#scelte-chiuso');
  contenitore.textContent = '';

  if (!stato.partita || !stato.mano) return;

  for (const giocatore of stato.partita.giocatori) {
    const bottone = document.createElement('button');
    bottone.type = 'button';
    bottone.className = 'scelta-chiuso';
    bottone.setAttribute('role', 'radio');
    bottone.setAttribute('aria-checked', String(stato.mano.paga === giocatore.id));

    const avatar = document.createElement('span');
    avatar.className = 'avatar avatar-media';
    riempiAvatar(avatar, giocatore.avatar);

    const nome = document.createElement('span');
    nome.className = 'nome';
    nome.textContent = giocatore.nome;

    const ruolo = document.createElement('span');
    ruolo.className = 'ruolo';

    if (stato.mano.paga === giocatore.id) {
      ruolo.textContent = 'paga · prende i punti';
    } else if (stato.mano.paga) {
      ruolo.textContent = 'ha chiuso · 0 punti';
    }

    bottone.append(avatar, nome, ruolo);

    if (stato.mano.paga === giocatore.id) {
      const spunta = document.createElement('span');
      spunta.className = 'spunta';
      spunta.textContent = '✓';
      bottone.append(spunta);
    }

    bottone.addEventListener('click', () => {
      stato.mano.paga = giocatore.id;
      stato.mano.punti = '0';
      stato.mano.nonAperto = false;
      disegnaSceltePaga();
      aggiornaPannelloPunti();
      setTimeout(() => $('#punti-input').focus(), 40);
      suona('tocco');
    });

    contenitore.append(bottone);
  }
}

function disegnaChips() {
  const contenitore = $('#chips-punti');
  contenitore.textContent = '';

  if (!stato.mano) return;

  for (const valore of [0, 5, 10, 25, 50, 100]) {
    const bottone = document.createElement('button');
    bottone.type = 'button';
    bottone.textContent = String(valore);
    bottone.setAttribute('aria-label', `${valore} punti`);

    if (!stato.mano.nonAperto && Number(stato.mano.punti) === valore) {
      bottone.classList.add('scelto');
    }

    bottone.addEventListener('click', () => {
      stato.mano.punti = String(valore);
      stato.mano.nonAperto = false;
      $('#non-aperto').checked = false;
      aggiornaPannelloPunti();
      suona('tocco');
    });

    contenitore.append(bottone);
  }
}

function aggiornaPannelloPunti() {
  if (!stato.partita || !stato.mano || !stato.mano.paga) {
    $('#pannello-punti').hidden = true;
    return;
  }

  $('#pannello-punti').hidden = false;

  const paga = stato.mano.paga;
  const chiuso = altroGiocatore(paga);
  const chiPaga = stato.partita.giocatori.find((g) => g.id === paga);
  const chiChiude = stato.partita.giocatori.find((g) => g.id === chiuso);

  $('#punti-etichetta').textContent = `Punti rimasti in mano a ${chiPaga?.nome || 'chi paga'}`;
  $('#punti-chiudi').textContent = `${chiChiude?.nome || "l'altro"} ha chiuso e prende 0 punti.`;

  const input = $('#punti-input');
  input.value = stato.mano.nonAperto ? '100' : stato.mano.punti;
  input.disabled = stato.mano.nonAperto;
  $('#non-aperto').checked = stato.mano.nonAperto;

  disegnaChips();
}

async function salvaMano(evento) {
  evento.preventDefault();

  if (!stato.partita || stato.partita.stato !== 'in corso' || !stato.mano) return;
  if (!dialogMano.open || stato.salvataggioInCorso) return;

  const errore = $('#errore-mano');
  errore.hidden = true;
  errore.textContent = '';

  if (!stato.mano.paga) {
    errore.textContent = 'Tocca chi ha pagato la mano.';
    errore.hidden = false;
    return;
  }

  const paga = stato.mano.paga;
  const chiuso = altroGiocatore(paga);
  const valore = stato.mano.nonAperto ? 0 : Number(stato.mano.punti);

  if (!stato.mano.nonAperto && punteggioPulito(valore) === null) {
    errore.textContent = 'Scrivi un numero intero fra 0 e 999.';
    errore.hidden = false;
    return;
  }

  const bottone = $('#salva-mano');
  stato.salvataggioInCorso = true;
  bottone.disabled = true;

  try {
    const dopo = conMano(stato.partita, {
      chiuso,
      nonAperti: stato.mano.nonAperto ? [paga] : [],
      punti: { [paga]: valore },
      quando: Date.now()
    });

    if (!(await scrivi(dopo))) return;

    const eraPenalita = stato.mano.nonAperto;
    stato.partita = dopo;
    stato.mano = null;

    dialogMano.close();
    disegna();

    if (dopo.stato === 'finita') {
      const esito = esitoPartita(dopo);
      setTimeout(() => {
        apriEsito(dopo);
        suona(esito.tipo === 'pareggio' ? 'pareggio' : 'vittoria');
        vibra([20, 40, 20, 40, 60]);
      }, 320);
    } else if (eraPenalita) {
      suona('penalita');
      vibra([30, 45, 30]);
      avvisa('Penalità: 100 punti.');
    } else {
      suona('carta');
      avvisa(`Mano ${dopo.mani.length} segnata. Mazziere: ${nomeDi(dopo, dopo.mazziere)}.`);
    }
  } catch (erroreSalvataggio) {
    console.error(erroreSalvataggio);
    errore.textContent = erroreSalvataggio.message || 'Non riesco a salvare la mano.';
    errore.hidden = false;
  } finally {
    stato.salvataggioInCorso = false;
    bottone.disabled = false;
  }
}

async function annulla() {
  if (!stato.partita || stato.partita.mani.length === 0) return;
  if (stato.annullamentoInCorso) return;

  stato.annullamentoInCorso = true;

  try {
    const dopo = annullaUltimaMano(stato.partita, Date.now());
    if (!(await scrivi(dopo))) return;

    stato.partita = dopo;
    disegna();
    suona('annulla');
    avvisa('Ultima mano annullata.');
  } finally {
    stato.annullamentoInCorso = false;
  }
}

/* --- Risultato -------------------------------------------------- */

function apriEsito(partita) {
  const esito = esitoPartita(partita);
  if (!esito) return;

  const emoji = $('#esito-emoji');
  const titolo = $('#esito-titolo');
  const dettaglio = $('#esito-dettaglio');
  const punteggi = $('#esito-punteggi');

  punteggi.textContent = '';

  if (esito.tipo === 'pareggio') {
    emoji.textContent = '🤝';
    titolo.textContent = 'Pareggio';
    dettaglio.textContent = `Entrambi a ${esito.punti.p1} punti. Si perde a ${partita.soglia}.`;
  } else {
    emoji.textContent = '🏆';
    titolo.textContent = `Ha vinto ${nomeDi(partita, esito.vincitore)}`;
    dettaglio.textContent = `${nomeDi(partita, esito.perdente)} ha ${esito.punti[esito.perdente]} punti. Si perde a ${partita.soglia}.`;
  }

  for (const giocatore of partita.giocatori) {
    const riga = document.createElement('div');
    riga.className = 'esito-riga';

    if (esito.vincitore === giocatore.id) riga.classList.add('vince');

    const avatar = document.createElement('span');
    avatar.className = 'avatar';
    riempiAvatar(avatar, giocatore.avatar);

    const nome = document.createElement('span');
    nome.className = 'nome';
    nome.textContent = giocatore.nome;

    const punti = document.createElement('span');
    punti.className = 'punti';
    punti.textContent = String(esito.punti[giocatore.id]);

    riga.append(avatar, nome, punti);
    punteggi.append(riga);
  }

  if (!dialogEsito.open) dialogEsito.showModal();
}

/* --- Impostazioni ---------------------------------------------- */

function apriImpostazioni(focusId) {
  disegnaImpostazioni();

  if (!dialogImpostazioni.open) dialogImpostazioni.showModal();

  if (focusId) {
    setTimeout(() => {
      const input = $(`#nome-impostazioni-${focusId}`);
      if (input) {
        input.focus();
        input.select();
      }
    }, 80);
  }
}

function disegnaImpostazioni() {
  const partita = stato.partita && stato.partita.stato === 'in corso' ? stato.partita : null;

  $('#sezione-giocatori-impostazioni').hidden = !partita;
  $('#sezione-soglia-impostazioni').hidden = !partita;
  $('#riga-penalita-impostazioni').hidden = !partita;
  $('#nuova-partita-2').hidden = !partita;

  const contenitore = $('#impostazioni-giocatori');
  contenitore.textContent = '';

  if (partita) {
    for (const giocatore of partita.giocatori) {
      const riga = document.createElement('div');
      riga.className = 'giocatore-form';

      const avatar = document.createElement('button');
      avatar.type = 'button';
      avatar.className = 'avatar avatar-media';
      avatar.setAttribute('aria-label', `Cambia l'immagine di ${giocatore.nome}`);
      riempiAvatar(avatar, giocatore.avatar);
      avatar.addEventListener('click', () => apriAvatar('partita', giocatore.id));

      const etichetta = document.createElement('label');
      etichetta.className = 'campo';

      const nascosto = document.createElement('span');
      nascosto.className = 'nascosto';
      nascosto.textContent = `Nome di ${giocatore.nome}`;

      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 20;
      input.value = giocatore.nome;
      input.id = `nome-impostazioni-${giocatore.id}`;
      input.autocomplete = 'off';
      input.addEventListener('change', () => cambiaNome(giocatore.id, input.value));

      etichetta.append(nascosto, input);
      riga.append(avatar, etichetta);
      contenitore.append(riga);
    }
  }

  for (const bottone of document.querySelectorAll('#impostazioni-soglie button')) {
    const scelto = Boolean(partita) && Number(bottone.dataset.soglia) === partita.soglia;
    bottone.classList.toggle('scelto', scelto);
    bottone.setAttribute('aria-pressed', String(scelto));
  }

  $('#penalita-impostazioni').checked = partita ? partita.penalita100 !== false : true;
  $('#suoni-impostazioni').checked = suoniAttivi();
  $('#conteggio-archivio').textContent = String(stato.archivio.length);
}

async function cambiaNome(id, valore) {
  if (!stato.partita) return;

  const giocatore = stato.partita.giocatori.find((g) => g.id === id);
  if (!giocatore) return;

  const nome = nomePulito(valore, id === 'p1' ? 'Giocatore 1' : 'Giocatore 2');

  if (nome === giocatore.nome) {
    const input = $(`#nome-impostazioni-${id}`);
    if (input) input.value = nome;
    return;
  }

  giocatore.nome = nome;
  stato.partita.aggiornata = Date.now();

  if (!(await scrivi(stato.partita))) return;

  disegna();
  disegnaImpostazioni();
  avvisa('Nome aggiornato.');
}

async function cambiaSoglia(valore) {
  if (!stato.partita) return;

  const soglia = normalizzaSoglia(valore);
  if (soglia === stato.partita.soglia) return;

  stato.partita.soglia = soglia;
  stato.partita.aggiornata = Date.now();

  if (stato.partita.stato === 'in corso' && esitoPartita(stato.partita)) {
    stato.partita.stato = 'finita';
  }

  if (!(await scrivi(stato.partita))) return;

  disegna();
  disegnaImpostazioni();
  suona('tocco');

  if (stato.partita.stato === 'finita') {
    avvisa(`Con la soglia ${soglia} la partita è finita.`);
  }
}

async function cambiaPenalita(attivo) {
  if (!stato.partita) return;

  stato.partita.penalita100 = Boolean(attivo);
  stato.partita.aggiornata = Date.now();

  if (stato.partita.stato === 'in corso' && esitoPartita(stato.partita)) {
    stato.partita.stato = 'finita';
  }

  if (!(await scrivi(stato.partita))) return;

  disegna();
  disegnaImpostazioni();
  suona('tocco');
}

/* --- Archivio partite ------------------------------------------ */

function apriArchivio() {
  disegnaArchivio();
  if (!dialogArchivio.open) dialogArchivio.showModal();
}

function disegnaArchivio() {
  const contenitore = $('#archivio-lista');
  contenitore.textContent = '';
  $('#archivio-vuoto').hidden = stato.archivio.length > 0;

  for (const partita of stato.archivio) {
    const esito = esitoPartita(partita);
    const punti = totali(partita);

    const riga = document.createElement('div');
    riga.className = 'archivio-riga';

    const testa = document.createElement('div');
    testa.className = 'riga-su';

    const data = document.createElement('span');
    data.className = 'archivio-data';
    data.textContent = dataLunga(partita.aggiornata);

    const risultato = document.createElement('span');
    risultato.className = 'archivio-esito';

    if (esito?.tipo === 'vittoria') {
      risultato.textContent = `Vince ${nomeDi(partita, esito.vincitore)}`;
    } else if (esito?.tipo === 'pareggio') {
      risultato.textContent = 'Pareggio';
    } else {
      risultato.textContent = `Interrotta · ${partita.mani.length} mani`;
    }

    testa.append(data, risultato);

    const dettaglio = document.createElement('p');
    dettaglio.className = 'archivio-dettaglio';
    dettaglio.textContent = `${partita.giocatori[0].nome} ${punti.p1} · ${partita.giocatori[1].nome} ${punti.p2} · si perde a ${partita.soglia}`;

    const elimina = document.createElement('button');
    elimina.type = 'button';
    elimina.className = 'elimina';
    elimina.textContent = '×';
    elimina.setAttribute('aria-label', `Elimina la partita del ${dataLunga(partita.aggiornata)}`);
    elimina.addEventListener('click', () => eliminaDalArchivio(partita));

    riga.append(testa, dettaglio, elimina);
    contenitore.append(riga);
  }
}

async function eliminaDalArchivio(partita) {
  if (!confirm(`Eliminare la partita del ${dataLunga(partita.aggiornata)}?`)) return;

  try {
    await eliminaPartita(partita.id);
    stato.archivio = stato.archivio.filter((p) => p.id !== partita.id);

    if (stato.ultima && stato.ultima.id === partita.id) {
      stato.ultima = stato.archivio[0] || null;
    }

    disegnaArchivio();
    disegnaImpostazioni();

    if (stato.vista === 'statistiche') {
      disegnaStatistiche();
    } else {
      disegnaUltimaPartita();
    }

    avvisa('Partita eliminata dall\'archivio.');
  } catch (errore) {
    console.error(errore);
    avvisa('Non riesco a eliminare la partita.');
  }
}

/* --- Backup ----------------------------------------------------- */

async function esportaBackup() {
  try {
    const partite = await leggiTutte();
    const contenuto = {
      app: 'scala40',
      versione: 1,
      esportato: new Date().toISOString(),
      partite
    };

    const blob = new Blob([JSON.stringify(contenuto, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);

    const collegamento = document.createElement('a');
    collegamento.href = url;
    collegamento.download = `scala40-backup-${dataPerFile()}.json`;
    document.body.append(collegamento);
    collegamento.click();
    collegamento.remove();

    setTimeout(() => URL.revokeObjectURL(url), 4000);

    avvisa(`${partite.length} ${partite.length === 1 ? 'partita esportata' : 'partite esportate'}. Salva il file in OneDrive o Drive.`);
  } catch (errore) {
    console.error(errore);
    avvisa('Esportazione non riuscita.');
  }
}

async function importaBackup(file) {
  try {
    const letto = JSON.parse(await file.text());
    const grezze = Array.isArray(letto)
      ? letto
      : (letto && Array.isArray(letto.partite) ? letto.partite : null);

    if (!grezze) throw new Error('Formato non riconosciuto');

    const perId = new Map();

    for (const grezza of grezze) {
      const pulita = sanificaPartita(grezza);
      if (!pulita) continue;

      const gia = perId.get(pulita.id);
      if (!gia || pulita.aggiornata > gia.aggiornata) perId.set(pulita.id, pulita);
    }

    const partite = [...perId.values()].sort((a, b) => b.aggiornata - a.aggiornata);

    if (partite.length === 0) {
      avvisa('Il file non contiene partite valide.');
      return;
    }

    const parola = partite.length === 1 ? 'partita' : 'partite';
    if (!confirm(`Il backup contiene ${partite.length} ${parola}. Sostituisco tutto quello che c'è ora?`)) {
      return;
    }

    let attivaTrovata = false;
    for (const partita of partite) {
      if (partita.stato !== 'in corso') continue;
      if (attivaTrovata) partita.stato = 'abbandonata';
      else attivaTrovata = true;
    }

    await sostituisciTutto(partite);
    await ricarica();

    disegnaImpostazioni();
    if (dialogArchivio.open) disegnaArchivio();

    avvisa(`Importate ${partite.length} ${parola}.`);
  } catch (errore) {
    console.error(errore);
    avvisa('Importazione non riuscita: il file non è un backup valido.');
  }
}

/* --- Suoni, rete, installazione -------------------------------- */

function aggiornaIconaSuoni() {
  const bottone = $('#interruttore-suoni');
  const attivo = suoniAttivi();
  bottone.setAttribute('aria-pressed', String(attivo));
  bottone.setAttribute('aria-label', attivo ? 'Spegni i suoni' : 'Accendi i suoni');
}

function eGiaInstallata() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
}

function eIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/* --- Service worker -------------------------------------------- */

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  function offriAggiornamento(nuovo) {
    inAttesaRicarica = true;
    bannerAggiorna.hidden = false;

    $('#aggiorna').onclick = () => {
      nuovo.postMessage('SKIP_WAITING');
      bannerAggiorna.hidden = true;
    };
  }

  function seguiNuovoWorker(worker) {
    if (!worker) return;

    if (worker.state === 'installed' && navigator.serviceWorker.controller) {
      offriAggiornamento(worker);
      return;
    }

    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) {
        offriAggiornamento(worker);
      }
    });
  }

  window.addEventListener('load', async () => {
    try {
      const registrazione = await navigator.serviceWorker.register('./sw.js', {
        updateViaCache: 'none'
      });

      seguiNuovoWorker(registrazione.waiting);
      seguiNuovoWorker(registrazione.installing);

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          registrazione.update().catch(() => {});
        }
      });

      registrazione.addEventListener('updatefound', () => {
        seguiNuovoWorker(registrazione.installing);
      });
    } catch (errore) {
      console.error('Service worker non registrato:', errore);
    }
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!inAttesaRicarica || ricaricato) return;
    ricaricato = true;
    location.reload();
  });
}

/* --- Eventi ----------------------------------------------------- */

function collegaEventi() {
  $('#inizia').addEventListener('click', apriNuovaPartita);
  $('#segna-mano').addEventListener('click', apriMano);
  $('#nuova-partita').addEventListener('click', apriNuovaPartita);
  $('#annulla-mano').addEventListener('click', annulla);

  $('#mostra-storico').addEventListener('click', () => {
    stato.storicoAperto = !stato.storicoAperto;
    if (stato.partita) disegnaStorico(stato.partita);
  });

  $('#apri-impostazioni').addEventListener('click', () => apriImpostazioni());
  $('#apri-archivio').addEventListener('click', apriArchivio);

  $('#apri-statistiche').addEventListener('click', () => {
    if (stato.vista === 'statistiche') tornaAlTavolo();
    else apriStatistiche();
  });

  $('#statistiche-piede').addEventListener('click', () => {
    if (stato.vista === 'statistiche') tornaAlTavolo();
    else apriStatistiche();
  });
  $('#statistiche-benvenuto').addEventListener('click', apriStatistiche);
  $('#torna-tavolo').addEventListener('click', tornaAlTavolo);
  $('#stat-vuoto-tavolo').addEventListener('click', tornaAlTavolo);

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || stato.vista !== 'statistiche') return;
    if (document.querySelector('dialog[open]')) return;
    tornaAlTavolo();
  });

  $('#esporta').addEventListener('click', esportaBackup);
  $('#esporta-impostazioni').addEventListener('click', esportaBackup);
  $('#importa').addEventListener('click', () => $('#file').click());
  $('#importa-impostazioni').addEventListener('click', () => $('#file').click());

  $('#file').addEventListener('change', async (evento) => {
    const file = evento.target.files && evento.target.files[0];
    evento.target.value = '';
    if (file) await importaBackup(file);
  });

  $('#form-inizio').addEventListener('submit', iniziaPartita);
  $('#form-mano').addEventListener('submit', salvaMano);

  dialogMano.addEventListener('close', () => {
    if (!stato.salvataggioInCorso) stato.mano = null;
  });

  for (const bottone of document.querySelectorAll('#dialog-inizio [data-soglia]')) {
    bottone.addEventListener('click', () => {
      if (!stato.bozza) return;
      leggiBozzaDalForm();
      stato.bozza.soglia = normalizzaSoglia(bottone.dataset.soglia);
      disegnaFormInizio();
      suona('tocco');
    });
  }

  for (const bottone of document.querySelectorAll('#impostazioni-soglie button')) {
    bottone.addEventListener('click', () => cambiaSoglia(Number(bottone.dataset.soglia)));
  }

  $('#avatar-inizio-p1').addEventListener('click', () => apriAvatar('bozza', 'p1'));
  $('#avatar-inizio-p2').addEventListener('click', () => apriAvatar('bozza', 'p2'));

  $('#penalita-impostazioni').addEventListener('change', (evento) => {
    cambiaPenalita(evento.target.checked);
  });

  $('#suoni-impostazioni').addEventListener('change', (evento) => {
    impostaSuoni(evento.target.checked);
    aggiornaIconaSuoni();
    avvisa(suoniAttivi() ? 'Suoni accesi.' : 'Suoni spenti.');
  });

  $('#interruttore-suoni').addEventListener('click', () => {
    impostaSuoni(!suoniAttivi());
    aggiornaIconaSuoni();
    $('#suoni-impostazioni').checked = suoniAttivi();
    avvisa(suoniAttivi() ? 'Suoni accesi.' : 'Suoni spenti.');
  });

  $('#non-aperto').addEventListener('change', (evento) => {
    if (!stato.mano) return;
    stato.mano.nonAperto = evento.target.checked;
    aggiornaPannelloPunti();
  });

  $('#punti-input').addEventListener('input', (evento) => {
    if (!stato.mano) return;
    stato.mano.punti = evento.target.value;
    disegnaChips();
  });

  $('#esito-nuova').addEventListener('click', () => {
    dialogEsito.close();
    apriNuovaPartita();
  });

  $('#esito-chiudi').addEventListener('click', () => dialogEsito.close());

  $('#nuova-partita-2').addEventListener('click', () => {
    dialogImpostazioni.close();
    apriNuovaPartita();
  });

  $('#scegli-foto').addEventListener('click', () => $('#file-foto').click());

  $('#file-foto').addEventListener('change', async (evento) => {
    const file = evento.target.files && evento.target.files[0];
    evento.target.value = '';
    if (!file) return;

    const errore = $('#errore-avatar');
    errore.hidden = true;
    errore.textContent = '';

    try {
      const avatar = await preparaFoto(file);
      await impostaAvatar(avatar);
    } catch (erroreFoto) {
      console.error(erroreFoto);
      errore.textContent = erroreFoto.message || 'Non riesco a leggere questa foto.';
      errore.hidden = false;
    }
  });

  for (const bottone of document.querySelectorAll('[data-chiudi]')) {
    bottone.addEventListener('click', () => {
      const dialogo = document.getElementById(bottone.dataset.chiudi);
      if (dialogo && dialogo.open) dialogo.close();
    });
  }

  for (const dialogo of document.querySelectorAll('dialog.foglio')) {
    dialogo.addEventListener('click', (evento) => {
      if (evento.target === dialogo) dialogo.close();
    });
  }

  let promptInstallazione = null;

  window.addEventListener('beforeinstallprompt', (evento) => {
    evento.preventDefault();
    promptInstallazione = evento;
    $('#installa').hidden = false;
  });

  $('#installa').addEventListener('click', async () => {
    if (!promptInstallazione) return;
    promptInstallazione.prompt();
    await promptInstallazione.userChoice;
    promptInstallazione = null;
    $('#installa').hidden = true;
  });

  window.addEventListener('appinstalled', () => {
    $('#installa').hidden = true;
    avvisa('App installata. La trovi nella schermata Home.');
  });
}

document.addEventListener('pointerdown', sbloccaSuoni, { once: true, passive: true });

/* --- Avvio ------------------------------------------------------ */

function avvia() {
  $('#versione').textContent = VERSIONE_APP;
  $('#versione-2').textContent = VERSIONE_APP;

  aggiornaIconaSuoni();

  if (eIOS() && !eGiaInstallata()) {
    $('#suggerimento-ios').hidden = false;
  }

  if (location.protocol === 'file:') {
    $('#avviso-file').hidden = false;
  }

  collegaEventi();
  ricarica();
}

avvia();
