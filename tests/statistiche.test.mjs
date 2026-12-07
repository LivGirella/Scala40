import test from 'node:test';
import assert from 'node:assert/strict';

import { nuovaPartita } from '../js/regole.mjs';
import { calcolaStatistiche, chiaveNome } from '../js/statistiche.mjs';

/* ---------------------------------------------------------------
   Aiuti: partite finite costruite a mano, senza browser.
   ---------------------------------------------------------------- */

function partitaFinita({
  id,
  data = 1000,
  soglia = 501,
  nome1 = 'Anna',
  nome2 = 'Bruno',
  avatar1,
  avatar2,
  punti1,
  punti2
}) {
  const partita = nuovaPartita({
    id,
    adesso: data,
    soglia,
    nome1,
    nome2,
    avatar1,
    avatar2
  });

  if (punti2 > 0) {
    partita.mani.push({
      n: 1,
      chiuso: 'p1',
      nonAperti: [],
      punti: { p1: 0, p2: punti2 },
      mazziere: 'p1',
      quando: data
    });
  }

  if (punti1 > 0) {
    partita.mani.push({
      n: partita.mani.length + 1,
      chiuso: 'p2',
      nonAperti: [],
      punti: { p1: punti1, p2: 0 },
      mazziere: 'p2',
      quando: data
    });
  }

  partita.stato = 'finita';
  partita.aggiornata = data;
  return partita;
}

function quattroPartite() {
  return [
    partitaFinita({ id: 'a', data: 1000, punti1: 501, punti2: 210 }),
    partitaFinita({ id: 'b', data: 2000, punti1: 300, punti2: 501 }),
    partitaFinita({ id: 'c', data: 3000, punti1: 520, punti2: 520 }),
    partitaFinita({ id: 'd', data: 4000, punti1: 501, punti2: 600 })
  ];
}

/* ---------------------------------------------------------------
   Base
   ---------------------------------------------------------------- */

test('senza partite le statistiche sono vuote, non rotte', () => {
  const stat = calcolaStatistiche([]);

  assert.equal(stat.partiteFinite, 0);
  assert.equal(stat.partiteInterrotte, 0);
  assert.equal(stat.partiteInCorso, 0);
  assert.equal(stat.maniGiocate, 0);
  assert.equal(stat.pareggi, 0);
  assert.deepEqual(stat.giocatori, []);
  assert.equal(stat.distacco.media, 0);
  assert.equal(stat.distacco.massimo, null);
  assert.equal(stat.distacco.minimo, null);
  assert.equal(stat.distacco.ultimo, null);
  assert.equal(stat.record.vittoriaNetta, null);
  assert.equal(stat.record.partitaPiuLunga, null);
  assert.equal(stat.record.serieMigliore, null);
  assert.equal(stat.record.vittoriaSofferta, null);
});

test('input sporco non fa esplodere il calcolo', () => {
  const stat = calcolaStatistiche([null, 'boh', {}, { stato: 'finita' }]);

  assert.equal(stat.partiteFinite, 0);
  assert.equal(stat.partiteScartate, 2);
  assert.deepEqual(stat.giocatori, []);
});

test('conta partite finite, interrotte e in corso separatamente', () => {
  const finita = partitaFinita({ id: 'f', punti1: 501, punti2: 200 });
  const interrotta = partitaFinita({ id: 'i', punti1: 100, punti2: 200 });
  interrotta.stato = 'abbandonata';
  const inCorso = partitaFinita({ id: 'c', punti1: 100, punti2: 200 });
  inCorso.stato = 'in corso';

  const stat = calcolaStatistiche([finita, interrotta, inCorso]);

  assert.equal(stat.partiteFinite, 1);
  assert.equal(stat.partiteInterrotte, 1);
  assert.equal(stat.partiteInCorso, 1);
  assert.equal(stat.maniGiocate, 2);
  assert.equal(stat.giocatori.length, 2);
});

test('una partita segnata finita ma sotto soglia non entra nei conti', () => {
  const strana = partitaFinita({ id: 's', punti1: 100, punti2: 50 });

  const stat = calcolaStatistiche([strana]);

  assert.equal(stat.partiteFinite, 0);
  assert.equal(stat.partiteScartate, 1);
  assert.deepEqual(stat.giocatori, []);
});

/* ---------------------------------------------------------------
   Vittorie, sconfitte, percentuali
   ---------------------------------------------------------------- */

test('vittorie, sconfitte, pareggi e percentuali vengono contati bene', () => {
  const stat = calcolaStatistiche(quattroPartite());

  assert.equal(stat.partiteFinite, 4);
  assert.equal(stat.pareggi, 1);

  const anna = stat.giocatori.find((g) => g.nome === 'Anna');
  const bruno = stat.giocatori.find((g) => g.nome === 'Bruno');

  assert.equal(anna.partite, 4);
  assert.equal(anna.vittorie, 2);
  assert.equal(anna.sconfitte, 1);
  assert.equal(anna.pareggi, 1);
  assert.equal(anna.percentuale, 50);
  assert.equal(anna.puntiFatti, 501 + 300 + 520 + 501);
  assert.equal(anna.puntiSubiti, 210 + 501 + 520 + 600);

  assert.equal(bruno.vittorie, 1);
  assert.equal(bruno.sconfitte, 2);
  assert.equal(bruno.pareggi, 1);
  assert.equal(bruno.percentuale, 25);
});

test('la classifica mette davanti chi vince di più', () => {
  const stat = calcolaStatistiche(quattroPartite());

  assert.equal(stat.giocatori[0].nome, 'Anna');
  assert.equal(stat.giocatori[1].nome, 'Bruno');
  assert.equal(stat.giocatori[0].posizione, 1);
  assert.equal(stat.giocatori[1].posizione, 2);
});

test('i giocatori si riconoscono dal nome, ignorando maiuscole e spazi', () => {
  const partite = [
    partitaFinita({ id: 'a', data: 1000, nome1: '  anna ', nome2: 'Bruno', punti1: 200, punti2: 501 }),
    partitaFinita({ id: 'b', data: 2000, nome1: 'Anna', nome2: 'Bruno', punti1: 300, punti2: 501 })
  ];

  const stat = calcolaStatistiche(partite);
  const anna = stat.giocatori.filter((g) => chiaveNome(g.nome) === 'anna');

  assert.equal(anna.length, 1);
  assert.equal(anna[0].partite, 2);
  assert.equal(anna[0].vittorie, 2);
  assert.equal(anna[0].percentuale, 100);
});

test('avatar e grafia più recenti sono quelli mostrati in classifica', () => {
  const partite = [
    partitaFinita({
      id: 'a',
      data: 1000,
      nome1: 'anna',
      avatar1: { tipo: 'emoji', valore: '🐱' },
      punti1: 501,
      punti2: 200
    }),
    partitaFinita({
      id: 'b',
      data: 2000,
      nome1: 'Anna',
      avatar1: { tipo: 'emoji', valore: '🦊' },
      punti1: 501,
      punti2: 300
    })
  ];

  const anna = calcolaStatistiche(partite).giocatori.find((g) => chiaveNome(g.nome) === 'anna');

  assert.equal(anna.nome, 'Anna');
  assert.deepEqual(anna.avatar, { tipo: 'emoji', valore: '🦊' });
  assert.equal(anna.ultimaVolta, 2000);
});

/* ---------------------------------------------------------------
   Distacco
   ---------------------------------------------------------------- */

test('il distacco medio, massimo, minimo e ultimo sono corretti', () => {
  const stat = calcolaStatistiche(quattroPartite());

  assert.equal(stat.distacco.media, 148);
  assert.equal(stat.distacco.massimo.valore, 291);
  assert.equal(stat.distacco.massimo.id, 'a');
  assert.equal(stat.distacco.minimo.valore, 0);
  assert.equal(stat.distacco.minimo.id, 'c');
  assert.equal(stat.distacco.ultimo.valore, 99);
  assert.equal(stat.distacco.ultimo.id, 'd');
  assert.equal(stat.distacco.partite.length, 4);
});

test('ogni partita porta con sé nomi, punti, vincitore e data', () => {
  const stat = calcolaStatistiche(quattroPartite());
  const prima = stat.distacco.partite.find((p) => p.id === 'a');

  assert.equal(prima.nomi.p1, 'Anna');
  assert.equal(prima.nomi.p2, 'Bruno');
  assert.deepEqual(prima.punti, { p1: 501, p2: 210 });
  assert.equal(prima.vincitore, 'p2');
  assert.equal(prima.perdente, 'p1');
  assert.equal(prima.tipo, 'vittoria');
  assert.equal(prima.data, 1000);
});

/* ---------------------------------------------------------------
   Strisce
   ---------------------------------------------------------------- */

test('la striscia attuale guarda le ultime partite in ordine di data', () => {
  const partite = [
    partitaFinita({ id: '1', data: 1000, punti1: 200, punti2: 501 }),
    partitaFinita({ id: '2', data: 2000, punti1: 300, punti2: 501 }),
    partitaFinita({ id: '3', data: 3000, punti1: 501, punti2: 500 })
  ];

  const stat = calcolaStatistiche(partite);
  const anna = stat.giocatori.find((g) => g.nome === 'Anna');

  assert.deepEqual(anna.striscia, { tipo: 'sconfitta', n: 1 });
  assert.deepEqual(anna.migliorStriscia, { tipo: 'vittoria', n: 2 });
});

test('la serie migliore globale appartiene a chi ha vinto più di fila', () => {
  const partite = [
    partitaFinita({ id: '1', data: 1000, punti1: 200, punti2: 501 }),
    partitaFinita({ id: '2', data: 2000, punti1: 300, punti2: 501 }),
    partitaFinita({ id: '3', data: 3000, punti1: 500, punti2: 501 })
  ];

  const stat = calcolaStatistiche(partite);

  assert.equal(stat.record.serieMigliore.nome, 'Anna');
  assert.equal(stat.record.serieMigliore.n, 3);
});

/* ---------------------------------------------------------------
   Record
   ---------------------------------------------------------------- */

test('i record scelgono la vittoria più netta, la più sofferta e la partita più lunga', () => {
  const lunga = nuovaPartita({
    id: 'lunga',
    adesso: 5000,
    nome1: 'Anna',
    nome2: 'Bruno'
  });

  for (let i = 0; i < 5; i += 1) {
    lunga.mani.push({
      n: i + 1,
      chiuso: 'p1',
      nonAperti: [],
      punti: { p1: 0, p2: 110 },
      mazziere: i % 2 === 0 ? 'p1' : 'p2',
      quando: 5000 + i
    });
  }

  lunga.stato = 'finita';
  lunga.aggiornata = 5000;

  const stat = calcolaStatistiche([...quattroPartite(), lunga]);

  assert.equal(stat.record.vittoriaNetta.id, 'lunga');
  assert.equal(stat.record.vittoriaNetta.valore, 550);
  assert.equal(stat.record.vittoriaSofferta.id, 'd');
  assert.equal(stat.record.vittoriaSofferta.valore, 99);
  assert.equal(stat.record.partitaPiuLunga.id, 'lunga');
  assert.equal(stat.record.partitaPiuLunga.mani, 5);
});

/* ---------------------------------------------------------------
   Chiave nome
   ---------------------------------------------------------------- */

test('chiaveNome è stabile e tollerante', () => {
  assert.equal(chiaveNome('  Anna   Maria '), 'anna maria');
  assert.equal(chiaveNome('ANNA MARIA'), 'anna maria');
  assert.equal(chiaveNome(null), '');
});
