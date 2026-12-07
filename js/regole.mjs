/* ---------------------------------------------------------------
   Regole del Scala 40 a due, senza browser e senza database.
   Qui non si tocca la pagina: solo conti, così si possono provare.
   ---------------------------------------------------------------- */

export const SOGLIE = [201, 501, 1001];
export const SOGLIA_PREDEFINITA = 501;
export const PENALITA_100 = 100;
export const PUNTEGGIO_MASSIMO = 999;
export const NOME_MASSIMO = 20;
export const FOTO_MASSIMA = 65000;

export const EMOJI = [
  '🦊', '🐼', '🐱', '🐶', '🦁', '🐸', '🐙', '🦄',
  '🐷', '🐵', '🐰', '🐯', '🦉', '🐻', '🐨', '🦝',
  '🐢', '🐧', '🦋', '🐝', '🃏', '🎴', '♠️', '♥️',
  '♦️', '♣️', '🎲', '🏆', '👑', '🔥', '🍀', '🚀',
  '🌙', '⭐', '🍕', '🍦', '☕', '🎩', '🦸', '🧙'
];

const GIOCATORI = ['p1', 'p2'];
const STATI = ['in corso', 'finita', 'abbandonata'];

export function altroGiocatore(id) {
  return id === 'p1' ? 'p2' : 'p1';
}

export function normalizzaSoglia(valore) {
  const numero = Number(valore);
  return SOGLIE.includes(numero) ? numero : SOGLIA_PREDEFINITA;
}

export function nomePulito(nome, ripiego = 'Giocatore') {
  const testo = typeof nome === 'string'
    ? nome.replace(/\s+/g, ' ').trim()
    : '';
  const tagliato = [...testo].slice(0, NOME_MASSIMO).join('');
  return tagliato || ripiego;
}

export function punteggioPulito(valore) {
  if (valore === '' || valore === null || valore === undefined) return null;
  const numero = Number(valore);
  if (!Number.isInteger(numero)) return null;
  if (numero < 0 || numero > PUNTEGGIO_MASSIMO) return null;
  return numero;
}

export function avatarValido(avatar) {
  if (!avatar || typeof avatar !== 'object') return null;

  if (avatar.tipo === 'emoji' && typeof avatar.valore === 'string') {
    const valore = avatar.valore.trim();
    if (valore && [...valore].length <= 8) {
      return { tipo: 'emoji', valore };
    }
  }

  if (avatar.tipo === 'foto' && typeof avatar.valore === 'string') {
    const giustaForma = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(avatar.valore);
    if (giustaForma && avatar.valore.length <= FOTO_MASSIMA) {
      return { tipo: 'foto', valore: avatar.valore };
    }
  }

  return null;
}

export function nuovaPartita(opzioni = {}) {
  const adesso = Number(opzioni.adesso) || Date.now();
  const id = typeof opzioni.id === 'string' && opzioni.id.trim()
    ? opzioni.id.trim()
    : `p${adesso}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    creata: adesso,
    aggiornata: adesso,
    stato: 'in corso',
    soglia: normalizzaSoglia(opzioni.soglia),
    penalita100: opzioni.penalita100 !== false,
    mazziere: opzioni.mazziere === 'p2' ? 'p2' : 'p1',
    giocatori: [
      {
        id: 'p1',
        nome: nomePulito(opzioni.nome1, 'Giocatore 1'),
        avatar: avatarValido(opzioni.avatar1) || { tipo: 'emoji', valore: '🦊' }
      },
      {
        id: 'p2',
        nome: nomePulito(opzioni.nome2, 'Giocatore 2'),
        avatar: avatarValido(opzioni.avatar2) || { tipo: 'emoji', valore: '🐼' }
      }
    ],
    mani: []
  };
}

export function nuovaPartitaDa(precedente, adesso = Date.now()) {
  const base = precedente && Array.isArray(precedente.giocatori) ? precedente : null;
  const trova = (id) => base
    ? base.giocatori.find((g) => g && g.id === id) || null
    : null;
  const g1 = trova('p1');
  const g2 = trova('p2');

  return nuovaPartita({
    adesso,
    nome1: g1 ? g1.nome : 'Giocatore 1',
    avatar1: g1 ? g1.avatar : null,
    nome2: g2 ? g2.nome : 'Giocatore 2',
    avatar2: g2 ? g2.avatar : null,
    soglia: base ? base.soglia : SOGLIA_PREDEFINITA,
    penalita100: base ? base.penalita100 !== false : true,
    mazziere: base && base.mazziere === 'p2' ? 'p2' : 'p1'
  });
}

export function puntiDellaMano(partita, mano, idGiocatore) {
  if (!mano || !mano.punti) return 0;
  if (mano.chiuso === idGiocatore) return 0;

  const nonAperto = Array.isArray(mano.nonAperti) &&
    mano.nonAperti.includes(idGiocatore);

  if (nonAperto && partita.penalita100 !== false) return PENALITA_100;

  const punti = punteggioPulito(mano.punti[idGiocatore]);
  return punti === null ? 0 : punti;
}

export function totali(partita) {
  const somma = { p1: 0, p2: 0 };
  if (!partita || !Array.isArray(partita.mani)) return somma;

  for (const mano of partita.mani) {
    for (const id of GIOCATORI) {
      somma[id] += puntiDellaMano(partita, mano, id);
    }
  }

  return somma;
}

export function mancante(punti, soglia) {
  return Math.max(0, normalizzaSoglia(soglia) - (Number(punti) || 0));
}

export function inVantaggio(partita) {
  const punti = totali(partita);
  if (punti.p1 === punti.p2) return null;
  return punti.p1 < punti.p2 ? 'p1' : 'p2';
}

export function esitoPartita(partita) {
  const punti = totali(partita);
  const soglia = normalizzaSoglia(partita && partita.soglia);
  const fuori = GIOCATORI.filter((id) => punti[id] >= soglia);

  if (fuori.length === 0) return null;

  if (fuori.length === 2 && punti.p1 === punti.p2) {
    return { tipo: 'pareggio', perdente: null, vincitore: null, punti, soglia };
  }

  const perdente = fuori.length === 1
    ? fuori[0]
    : (punti.p1 > punti.p2 ? 'p1' : 'p2');

  return {
    tipo: 'vittoria',
    perdente,
    vincitore: altroGiocatore(perdente),
    punti,
    soglia
  };
}

export function conMano(partita, dati = {}) {
  if (!partita || partita.stato !== 'in corso') {
    throw new Error('La partita non è in corso.');
  }

  const chiuso = dati.chiuso;
  if (chiuso !== 'p1' && chiuso !== 'p2') {
    throw new Error('Scegli chi ha chiuso la mano.');
  }

  const altro = altroGiocatore(chiuso);
  const nonAperti = Array.isArray(dati.nonAperti) && dati.nonAperti.includes(altro)
    ? [altro]
    : [];

  const punti = {
    [chiuso]: 0,
    [altro]: nonAperti.length
      ? 0
      : punteggioPulito(dati.punti ? dati.punti[altro] : null)
  };

  if (punti[altro] === null) {
    const nome = partita.giocatori.find((g) => g.id === altro)?.nome || 'l\'altro giocatore';
    throw new Error(`Punteggio non valido per ${nome}.`);
  }

  const quando = Number(dati.quando) || Date.now();
  const mano = {
    n: partita.mani.length + 1,
    chiuso,
    nonAperti,
    punti,
    mazziere: partita.mazziere === 'p2' ? 'p2' : 'p1',
    quando
  };

  const aggiornata = {
    ...partita,
    mani: [...partita.mani, mano],
    mazziere: altroGiocatore(mano.mazziere),
    aggiornata: quando
  };

  return esitoPartita(aggiornata)
    ? { ...aggiornata, stato: 'finita' }
    : aggiornata;
}

export function annullaUltimaMano(partita, adesso = Date.now()) {
  if (!partita || !Array.isArray(partita.mani) || partita.mani.length === 0) {
    return partita;
  }

  const mani = partita.mani.slice(0, -1);
  const ultima = partita.mani[partita.mani.length - 1];

  return {
    ...partita,
    mani,
    mazziere: ultima.mazziere === 'p2' ? 'p2' : 'p1',
    stato: 'in corso',
    aggiornata: adesso
  };
}

/* Ripulisce una partita che arriva da un backup: niente fiducia,
   solo i campi previsti e i valori ammessi. */
export function sanificaPartita(grezza) {
  if (!grezza || typeof grezza !== 'object') return null;

  const giocatori = Array.isArray(grezza.giocatori) ? grezza.giocatori : [];
  const g1 = giocatori.find((g) => g && g.id === 'p1') || giocatori[0];
  const g2 = giocatori.find((g) => g && g.id === 'p2') || giocatori[1];
  if (!g1 || !g2) return null;

  const creata = Number(grezza.creata) || Date.now();
  const id = typeof grezza.id === 'string' && grezza.id.trim()
    ? grezza.id.trim().slice(0, 80)
    : `p${creata}-${Math.random().toString(36).slice(2, 8)}`;

  const stato = STATI.includes(grezza.stato) ? grezza.stato : 'in corso';

  const mani = (Array.isArray(grezza.mani) ? grezza.mani : [])
    .slice(0, 5000)
    .map((m, indice) => {
      const chiuso = m && m.chiuso === 'p2' ? 'p2' : 'p1';
      const altro = altroGiocatore(chiuso);
      const nonAperti = Array.isArray(m && m.nonAperti) && m.nonAperti.includes(altro)
        ? [altro]
        : [];
      const puntiCarte = punteggioPulito(m && m.punti ? m.punti[altro] : null);

      return {
        n: indice + 1,
        chiuso,
        nonAperti,
        punti: { [chiuso]: 0, [altro]: puntiCarte === null ? 0 : puntiCarte },
        mazziere: m && m.mazziere === 'p2' ? 'p2' : 'p1',
        quando: Number(m && m.quando) || creata
      };
    });

  const partita = {
    id,
    creata,
    aggiornata: Number(grezza.aggiornata) || creata,
    stato,
    soglia: normalizzaSoglia(grezza.soglia),
    penalita100: grezza.penalita100 !== false,
    mazziere: grezza.mazziere === 'p2' ? 'p2' : 'p1',
    giocatori: [
      {
        id: 'p1',
        nome: nomePulito(g1.nome, 'Giocatore 1'),
        avatar: avatarValido(g1.avatar) || { tipo: 'emoji', valore: '🦊' }
      },
      {
        id: 'p2',
        nome: nomePulito(g2.nome, 'Giocatore 2'),
        avatar: avatarValido(g2.avatar) || { tipo: 'emoji', valore: '🐼' }
      }
    ],
    mani
  };

  if (partita.stato === 'in corso' && esitoPartita(partita)) {
    partita.stato = 'finita';
  }

  return partita;
}
