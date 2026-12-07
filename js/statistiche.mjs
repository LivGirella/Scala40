/* ---------------------------------------------------------------
   Statistiche del tavolo, senza browser e senza database.
   Contano solo le partite finite davvero (oltre soglia).
   I giocatori si riconoscono dal nome, ignorando maiuscole e spazi.
   ---------------------------------------------------------------- */

import { esitoPartita, totali } from './regole.mjs';

export function chiaveNome(nome) {
  return String(nome ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('it-IT');
}

function partitaValida(partita) {
  if (!partita || typeof partita !== 'object') return false;
  if (!Array.isArray(partita.giocatori) || partita.giocatori.length < 2) return false;
  if (!Array.isArray(partita.mani)) return false;

  return partita.giocatori.some((g) => g && g.id === 'p1') &&
    partita.giocatori.some((g) => g && g.id === 'p2');
}

function datiGiocatore(partita, id) {
  const giocatore = partita.giocatori.find((g) => g && g.id === id);
  return {
    nome: String(giocatore?.nome || (id === 'p1' ? 'Giocatore 1' : 'Giocatore 2')),
    avatar: giocatore?.avatar || null
  };
}

function seriePiuLunga(risultati) {
  let migliore = 0;
  let corrente = 0;

  for (const risultato of risultati) {
    if (risultato === 'vittoria') {
      corrente += 1;
      if (corrente > migliore) migliore = corrente;
    } else {
      corrente = 0;
    }
  }

  return migliore > 0 ? { tipo: 'vittoria', n: migliore } : null;
}

function strisciaAttuale(risultati) {
  if (risultati.length === 0) return null;

  const tipo = risultati[risultati.length - 1];
  let n = 0;

  for (let i = risultati.length - 1; i >= 0 && risultati[i] === tipo; i -= 1) {
    n += 1;
  }

  return { tipo, n };
}

function creaGiocatore(chiave, dati, quando) {
  return {
    chiave,
    nome: dati.nome,
    avatar: dati.avatar,
    partite: 0,
    vittorie: 0,
    sconfitte: 0,
    pareggi: 0,
    puntiFatti: 0,
    puntiSubiti: 0,
    risultati: [],
    primaVolta: quando,
    ultimaVolta: quando,
    _avatarVolta: quando
  };
}

/* ---------------------------------------------------------------
   calcolaStatistiche(partite)

   Restituisce numeri pronti da mostrare:
   - partiteFinite / partiteInterrotte / partiteInCorso / partiteScartate
   - maniGiocate, pareggi
   - giocatori ordinati dal migliore al peggiore
   - distacco medio, massimo, minimo, ultimo e l'elenco delle partite
   - record: vittoria più netta, più sofferta, partita più lunga, serie migliore
   ---------------------------------------------------------------- */
export function calcolaStatistiche(partite) {
  const elenco = Array.isArray(partite) ? partite : [];

  const finite = [];
  let partiteInterrotte = 0;
  let partiteInCorso = 0;
  let partiteScartate = 0;

  for (const partita of elenco) {
    if (!partita || typeof partita !== 'object') continue;

    if (!partitaValida(partita)) {
      partiteScartate += 1;
      continue;
    }

    if (partita.stato === 'abbandonata') {
      partiteInterrotte += 1;
      continue;
    }

    if (partita.stato === 'in corso') {
      partiteInCorso += 1;
      continue;
    }

    if (partita.stato !== 'finita') {
      partiteScartate += 1;
      continue;
    }

    if (!esitoPartita(partita)) {
      partiteScartate += 1;
      continue;
    }

    finite.push(partita);
  }

  finite.sort((a, b) => (Number(a.aggiornata) || 0) - (Number(b.aggiornata) || 0));

  const perChiave = new Map();
  const partiteConDistacco = [];
  let maniGiocate = 0;
  let pareggi = 0;

  for (const partita of finite) {
    const punti = totali(partita);
    const esito = esitoPartita(partita);
    const data = Number(partita.aggiornata) || Number(partita.creata) || 0;
    const nomi = {
      p1: datiGiocatore(partita, 'p1').nome,
      p2: datiGiocatore(partita, 'p2').nome
    };
    const distacco = Math.abs(punti.p1 - punti.p2);

    maniGiocate += partita.mani.length;
    if (esito.tipo === 'pareggio') pareggi += 1;

    const record = {
      id: partita.id,
      data,
      soglia: partita.soglia,
      mani: partita.mani.length,
      nomi,
      punti,
      tipo: esito.tipo,
      vincitore: esito.vincitore,
      perdente: esito.perdente,
      distacco,
      valore: distacco
    };

    partiteConDistacco.push(record);

    const visti = new Set();

    for (const id of ['p1', 'p2']) {
      const dati = datiGiocatore(partita, id);
      const chiave = chiaveNome(dati.nome) || `giocatore-${id}`;
      const altro = id === 'p1' ? 'p2' : 'p1';

      let giocatore = perChiave.get(chiave);

      if (!giocatore) {
        giocatore = creaGiocatore(chiave, dati, data);
        perChiave.set(chiave, giocatore);
      } else if (data >= giocatore._avatarVolta) {
        giocatore.nome = dati.nome;
        giocatore.avatar = dati.avatar;
        giocatore._avatarVolta = data;
        giocatore.ultimaVolta = Math.max(giocatore.ultimaVolta, data);
      }

      if (visti.has(chiave)) continue;
      visti.add(chiave);

      giocatore.partite += 1;
      giocatore.puntiFatti += punti[id];
      giocatore.puntiSubiti += punti[altro];
      giocatore.primaVolta = Math.min(giocatore.primaVolta, data);
      giocatore.ultimaVolta = Math.max(giocatore.ultimaVolta, data);

      if (esito.tipo === 'pareggio') {
        giocatore.pareggi += 1;
        giocatore.risultati.push('pareggio');
      } else if (esito.vincitore === id) {
        giocatore.vittorie += 1;
        giocatore.risultati.push('vittoria');
      } else {
        giocatore.sconfitte += 1;
        giocatore.risultati.push('sconfitta');
      }
    }
  }

  const giocatori = [...perChiave.values()]
    .map((giocatore) => {
      const { _avatarVolta, risultati, ...pulito } = giocatore;

      return {
        ...pulito,
        percentuale: pulito.partite
          ? Math.round((pulito.vittorie / pulito.partite) * 100)
          : 0,
        mediaPunti: pulito.partite
          ? Math.round(pulito.puntiFatti / pulito.partite)
          : 0,
        mediaSubiti: pulito.partite
          ? Math.round(pulito.puntiSubiti / pulito.partite)
          : 0,
        striscia: strisciaAttuale(risultati),
        migliorStriscia: seriePiuLunga(risultati)
      };
    })
    .sort((a, b) => (
      b.percentuale - a.percentuale ||
      b.vittorie - a.vittorie ||
      b.partite - a.partite ||
      a.nome.localeCompare(b.nome, 'it-IT')
    ))
    .map((giocatore, indice) => ({ ...giocatore, posizione: indice + 1 }));

  const partiteRecenti = [...partiteConDistacco].reverse();
  const sommeDistacchi = partiteConDistacco.reduce((somma, p) => somma + p.distacco, 0);
  const massimo = partiteConDistacco.reduce(
    (scelto, p) => (!scelto || p.distacco > scelto.distacco ? p : scelto),
    null
  );
  const minimo = partiteConDistacco.reduce(
    (scelto, p) => (!scelto || p.distacco < scelto.distacco ? p : scelto),
    null
  );

  const vittorie = partiteConDistacco.filter((p) => p.tipo === 'vittoria');
  const vittoriaNetta = vittorie.reduce(
    (scelto, p) => (!scelto || p.distacco > scelto.distacco ? p : scelto),
    null
  );
  const vittoriaSofferta = vittorie
    .filter((p) => p.distacco > 0)
    .reduce(
      (scelto, p) => (!scelto || p.distacco < scelto.distacco ? p : scelto),
      null
    );
  const partitaPiuLunga = partiteConDistacco.reduce(
    (scelto, p) => (!scelto || p.mani > scelto.mani ? p : scelto),
    null
  );

  const serieMigliore = giocatori.reduce((scelta, giocatore) => {
    const serie = giocatore.migliorStriscia;
    if (!serie) return scelta;
    if (!scelta || serie.n > scelta.n) {
      return { chiave: giocatore.chiave, nome: giocatore.nome, n: serie.n };
    }
    return scelta;
  }, null);

  return {
    partiteFinite: finite.length,
    partiteInterrotte,
    partiteInCorso,
    partiteScartate,
    maniGiocate,
    pareggi,
    giocatori,
    distacco: {
      media: partiteConDistacco.length
        ? Math.round(sommeDistacchi / partiteConDistacco.length)
        : 0,
      massimo: massimo ? { ...massimo, valore: massimo.distacco } : null,
      minimo: minimo ? { ...minimo, valore: minimo.distacco } : null,
      ultimo: partiteRecenti[0] || null,
      partite: partiteRecenti
    },
    record: {
      vittoriaNetta: vittoriaNetta
        ? { ...vittoriaNetta, valore: vittoriaNetta.distacco }
        : null,
      vittoriaSofferta: vittoriaSofferta
        ? { ...vittoriaSofferta, valore: vittoriaSofferta.distacco }
        : null,
      partitaPiuLunga,
      serieMigliore
    },
    ultima: partiteRecenti[0] || null
  };
}
