import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SOGLIE,
  EMOJI,
  FOTO_MASSIMA,
  nuovaPartita,
  nuovaPartitaDa,
  normalizzaSoglia,
  nomePulito,
  punteggioPulito,
  avatarValido,
  puntiDellaMano,
  totali,
  mancante,
  inVantaggio,
  esitoPartita,
  conMano,
  annullaUltimaMano,
  sanificaPartita,
  altroGiocatore
} from '../js/regole.mjs';

/* ---------------------------------------------------------------
   Aiuti: partite costruite a mano, per provare i conti senza UI.
   ---------------------------------------------------------------- */

function partitaConPunti(soglia, punti1, punti2) {
  const partita = nuovaPartita({ adesso: 1, id: `prova-${soglia}-${punti1}-${punti2}`, soglia });

  if (punti2 > 0) {
    partita.mani.push({
      n: 1,
      chiuso: 'p1',
      nonAperti: [],
      punti: { p1: 0, p2: punti2 },
      mazziere: 'p1',
      quando: 1
    });
  }

  if (punti1 > 0) {
    partita.mani.push({
      n: partita.mani.length + 1,
      chiuso: 'p2',
      nonAperti: [],
      punti: { p1: punti1, p2: 0 },
      mazziere: 'p2',
      quando: 2
    });
  }

  return partita;
}

/* ---------------------------------------------------------------
   Partita nuova
   ---------------------------------------------------------------- */

test('una partita nuova parte pulita, a 501, con due giocatori', () => {
  const partita = nuovaPartita({ adesso: 1000, id: 'p-prova', nome1: '  Anna  ', nome2: '' });

  assert.equal(partita.id, 'p-prova');
  assert.equal(partita.creata, 1000);
  assert.equal(partita.aggiornata, 1000);
  assert.equal(partita.stato, 'in corso');
  assert.equal(partita.soglia, 501);
  assert.equal(partita.penalita100, true);
  assert.equal(partita.mazziere, 'p1');
  assert.deepEqual(partita.mani, []);
  assert.equal(partita.giocatori.length, 2);
  assert.equal(partita.giocatori[0].nome, 'Anna');
  assert.equal(partita.giocatori[1].nome, 'Giocatore 2');
  assert.deepEqual(partita.giocatori[0].avatar, { tipo: 'emoji', valore: '🦊' });
});

test('la penalità si può spegnere e il mazziere si può scegliere', () => {
  const partita = nuovaPartita({ adesso: 1, soglia: 201, penalita100: false, mazziere: 'p2' });

  assert.equal(partita.soglia, 201);
  assert.equal(partita.penalita100, false);
  assert.equal(partita.mazziere, 'p2');
});

test('le soglie ammesse sono solo 201, 501 e 1001', () => {
  assert.deepEqual(SOGLIE, [201, 501, 1001]);
  assert.equal(normalizzaSoglia(201), 201);
  assert.equal(normalizzaSoglia('1001'), 1001);
  assert.equal(normalizzaSoglia(100), 501);
  assert.equal(normalizzaSoglia('boh'), 501);
  assert.equal(normalizzaSoglia(undefined), 501);
});

test('i nomi vengono ripuliti e tagliati a 20 caratteri', () => {
  assert.equal(nomePulito('  Marco   Rossi '), 'Marco Rossi');
  assert.equal(nomePulito(''), 'Giocatore');
  assert.equal(nomePulito(null), 'Giocatore');
  assert.equal(nomePulito('x'.repeat(30)), 'x'.repeat(20));
  assert.equal(nomePulito('   ', 'Ripiego'), 'Ripiego');
});

test('i punteggi accettano solo interi fra 0 e 999', () => {
  assert.equal(punteggioPulito(0), 0);
  assert.equal(punteggioPulito(25), 25);
  assert.equal(punteggioPulito('25'), 25);
  assert.equal(punteggioPulito(-1), null);
  assert.equal(punteggioPulito(1.5), null);
  assert.equal(punteggioPulito('dieci'), null);
  assert.equal(punteggioPulito(''), null);
  assert.equal(punteggioPulito(null), null);
  assert.equal(punteggioPulito(1000), null);
});

test('gli avatar accettano emoji brevi e foto piccole', () => {
  assert.deepEqual(avatarValido({ tipo: 'emoji', valore: '🦊' }), { tipo: 'emoji', valore: '🦊' });
  assert.deepEqual(avatarValido({ tipo: 'emoji', valore: ' ♥️ ' }), { tipo: 'emoji', valore: '♥️' });
  assert.equal(avatarValido({ tipo: 'emoji', valore: '' }), null);
  assert.equal(avatarValido({ tipo: 'altro', valore: 'x' }), null);
  assert.equal(avatarValido(null), null);

  const foto = { tipo: 'foto', valore: `data:image/jpeg;base64,${'A'.repeat(100)}` };
  assert.deepEqual(avatarValido(foto), foto);

  const troppoGrande = {
    tipo: 'foto',
    valore: `data:image/jpeg;base64,${'A'.repeat(FOTO_MASSIMA)}`
  };
  assert.equal(avatarValido(troppoGrande), null);

  const finta = { tipo: 'foto', valore: 'https://esempio.it/foto.jpg' };
  assert.equal(avatarValido(finta), null);
});

test('inizia con le emoji giocose, senza doppioni', () => {
  assert.ok(EMOJI.length >= 24);
  assert.equal(new Set(EMOJI).size, EMOJI.length);
});

/* ---------------------------------------------------------------
   Mani e totali
   ---------------------------------------------------------------- */

test('una mano aggiunge i punti, ruota il mazziere e conserva chi ha chiuso', () => {
  const partita = nuovaPartita({ adesso: 1, id: 'p', nome1: 'A', nome2: 'B' });
  const dopo = conMano(partita, { chiuso: 'p1', punti: { p1: 0, p2: 35 }, quando: 2000 });

  assert.equal(dopo.mani.length, 1);
  assert.deepEqual(dopo.mani[0].punti, { p1: 0, p2: 35 });
  assert.equal(dopo.mani[0].chiuso, 'p1');
  assert.equal(dopo.mani[0].n, 1);
  assert.equal(dopo.mani[0].mazziere, 'p1');
  assert.equal(dopo.mazziere, 'p2');
  assert.equal(dopo.stato, 'in corso');
  assert.equal(dopo.aggiornata, 2000);
});

test('chi chiude prende zero, anche se per errore è segnato come non aperto', () => {
  const partita = nuovaPartita({ adesso: 1 });
  const dopo = conMano(partita, {
    chiuso: 'p1',
    nonAperti: ['p1'],
    punti: { p2: 40 }
  });

  assert.deepEqual(dopo.mani[0].nonAperti, []);
  assert.equal(puntiDellaMano(dopo, dopo.mani[0], 'p1'), 0);
  assert.equal(puntiDellaMano(dopo, dopo.mani[0], 'p2'), 40);
});

test('chi non ha aperto paga 100, anche dopo aver spento la penalità', () => {
  const partita = nuovaPartita({ adesso: 1 });
  const dopo = conMano(partita, { chiuso: 'p1', nonAperti: ['p2'], punti: { p2: 0 } });

  assert.deepEqual(dopo.mani[0].nonAperti, ['p2']);
  assert.equal(dopo.mani[0].punti.p2, 0);
  assert.equal(puntiDellaMano(dopo, dopo.mani[0], 'p2'), 100);

  const senzaPenalita = { ...dopo, penalita100: false };
  assert.equal(puntiDellaMano(senzaPenalita, dopo.mani[0], 'p2'), 0);
});

test('senza penalità restano i punti delle carte', () => {
  const partita = nuovaPartita({ adesso: 1, penalita100: false });
  const dopo = conMano(partita, { chiuso: 'p1', punti: { p2: 40 } });

  assert.equal(puntiDellaMano(dopo, dopo.mani[0], 'p2'), 40);
});

test('non si può salvare una mano senza chi ha chiuso o con punti sbagliati', () => {
  const partita = nuovaPartita({ adesso: 1 });

  assert.throws(() => conMano(partita, {}), /Scegli chi ha chiuso/);
  assert.throws(
    () => conMano(partita, { chiuso: 'p1', punti: { p2: -5 } }),
    /Punteggio non valido/
  );
  assert.throws(
    () => conMano(partita, { chiuso: 'p1', punti: { p2: '' } }),
    /Punteggio non valido/
  );
});

test('i totali sommano tutte le mani', () => {
  const partita = nuovaPartita({ adesso: 1 });
  let dopo = conMano(partita, { chiuso: 'p1', punti: { p2: 30 } });
  dopo = conMano(dopo, { chiuso: 'p2', punti: { p1: 20 } });

  assert.deepEqual(totali(dopo), { p1: 20, p2: 30 });
});

test('i punti mancanti non scendono mai sotto zero', () => {
  assert.equal(mancante(0, 501), 501);
  assert.equal(mancante(400, 501), 101);
  assert.equal(mancante(501, 501), 0);
  assert.equal(mancante(620, 501), 0);
  assert.equal(mancante(100, 250), 401);
});

test('è in vantaggio chi ha meno punti, e in parità nessuno', () => {
  assert.equal(inVantaggio(nuovaPartita({ adesso: 1 })), null);
  assert.equal(inVantaggio(partitaConPunti(501, 20, 30)), 'p1');
  assert.equal(inVantaggio(partitaConPunti(501, 40, 30)), 'p2');
  assert.equal(inVantaggio(partitaConPunti(501, 30, 30)), null);
});

/* ---------------------------------------------------------------
   Esito
   ---------------------------------------------------------------- */

test('sotto soglia la partita continua', () => {
  assert.equal(esitoPartita(partitaConPunti(501, 300, 400)), null);
});

test('chi arriva alla soglia perde e l\'altro vince', () => {
  const esito = esitoPartita(partitaConPunti(501, 501, 200));

  assert.equal(esito.tipo, 'vittoria');
  assert.equal(esito.perdente, 'p1');
  assert.equal(esito.vincitore, 'p2');
  assert.equal(esito.soglia, 501);
});

test('a 201 la partita finisce subito a 201', () => {
  const partita = conMano(
    nuovaPartita({ adesso: 1, soglia: 201 }),
    { chiuso: 'p1', punti: { p2: 201 } }
  );

  assert.equal(partita.stato, 'finita');
  assert.equal(esitoPartita(partita).perdente, 'p2');
});

test('se superano la soglia in due, perde chi ha più punti', () => {
  const esito = esitoPartita(partitaConPunti(501, 510, 520));

  assert.equal(esito.perdente, 'p2');
  assert.equal(esito.vincitore, 'p1');
});

test('se superano la soglia in due con gli stessi punti, è pareggio', () => {
  const esito = esitoPartita(partitaConPunti(501, 510, 510));

  assert.equal(esito.tipo, 'pareggio');
  assert.equal(esito.perdente, null);
  assert.equal(esito.vincitore, null);
});

test('una partita finita non accetta altre mani', () => {
  const finita = conMano(
    nuovaPartita({ adesso: 1, soglia: 201 }),
    { chiuso: 'p1', punti: { p2: 210 } }
  );

  assert.throws(
    () => conMano(finita, { chiuso: 'p1', punti: { p2: 10 } }),
    /non è in corso/
  );
});

/* ---------------------------------------------------------------
   Annulla
   ---------------------------------------------------------------- */

test('annulla toglie l\'ultima mano e rimette il mazziere giusto', () => {
  let partita = nuovaPartita({ adesso: 1, id: 'p', nome1: 'A', nome2: 'B' });
  partita = conMano(partita, { chiuso: 'p1', punti: { p2: 30 }, quando: 1000 });
  partita = conMano(partita, { chiuso: 'p2', punti: { p1: 20 }, quando: 2000 });

  const dopo = annullaUltimaMano(partita, 3000);

  assert.equal(dopo.mani.length, 1);
  assert.equal(dopo.mazziere, 'p2');
  assert.equal(dopo.aggiornata, 3000);
  assert.deepEqual(totali(dopo), { p1: 0, p2: 30 });
});

test('annulla riapre una partita appena finita', () => {
  const finita = conMano(
    nuovaPartita({ adesso: 1, soglia: 201 }),
    { chiuso: 'p1', punti: { p2: 210 } }
  );

  const riaperta = annullaUltimaMano(finita, 4000);

  assert.equal(riaperta.stato, 'in corso');
  assert.equal(riaperta.mani.length, 0);
  assert.equal(riaperta.mazziere, 'p1');
  assert.equal(riaperta.aggiornata, 4000);
});

test('annulla senza mani non cambia nulla', () => {
  const partita = nuovaPartita({ adesso: 1 });
  assert.equal(annullaUltimaMano(partita), partita);
});

/* ---------------------------------------------------------------
   Nuova partita da una precedente
   ---------------------------------------------------------------- */

test('la rivincita conserva nomi, avatar, soglia e penalità', () => {
  const vecchia = nuovaPartita({
    adesso: 1,
    soglia: 1001,
    penalita100: false,
    nome1: 'Anna',
    nome2: 'Bruno',
    avatar1: { tipo: 'emoji', valore: '🐙' },
    avatar2: { tipo: 'emoji', valore: '👑' },
    mazziere: 'p2'
  });

  const nuova = nuovaPartitaDa(vecchia, 5000);

  assert.notEqual(nuova.id, vecchia.id);
  assert.equal(nuova.creata, 5000);
  assert.equal(nuova.soglia, 1001);
  assert.equal(nuova.penalita100, false);
  assert.equal(nuova.giocatori[0].nome, 'Anna');
  assert.equal(nuova.giocatori[0].avatar.valore, '🐙');
  assert.equal(nuova.giocatori[1].nome, 'Bruno');
  assert.equal(nuova.mazziere, 'p2');
  assert.deepEqual(nuova.mani, []);
  assert.equal(nuova.stato, 'in corso');
});

/* ---------------------------------------------------------------
   Backup: dati sporchi non devono rompere l'app
   ---------------------------------------------------------------- */

test('una partita salvata bene viene riletta senza perdite', () => {
  let partita = nuovaPartita({ adesso: 1000, id: 'buona', nome1: 'Anna', nome2: 'Bruno' });
  partita = conMano(partita, { chiuso: 'p1', punti: { p2: 35 }, quando: 2000 });

  const copia = sanificaPartita(JSON.parse(JSON.stringify(partita)));

  assert.equal(copia.id, 'buona');
  assert.equal(copia.giocatori[0].nome, 'Anna');
  assert.equal(copia.mani.length, 1);
  assert.deepEqual(totali(copia), { p1: 0, p2: 35 });
});

test('un backup senza due giocatori viene scartato', () => {
  assert.equal(sanificaPartita(null), null);
  assert.equal(sanificaPartita('ciao'), null);
  assert.equal(sanificaPartita({}), null);
  assert.equal(sanificaPartita({ giocatori: [{ id: 'p1', nome: 'Solo' }] }), null);
});

test('i dati sporchi del backup vengono corretti, non copiati', () => {
  const copia = sanificaPartita({
    id: '  x  ',
    stato: 'strano',
    soglia: 999,
    mazziere: 'p3',
    creata: 'non un numero',
    giocatori: [
      { id: 'p1', nome: '  Anna   ', avatar: { tipo: 'foto', valore: 'javascript:alert(1)' } },
      { id: 'p2', nome: 'x'.repeat(40), avatar: { tipo: 'emoji', valore: '🐼' } }
    ],
    mani: [
      { chiuso: 'p1', nonAperti: ['p1', 'p2', 'p3'], punti: { p1: 99, p2: 9999 }, mazziere: 'p9' }
    ]
  });

  assert.equal(copia.id, 'x');
  assert.equal(copia.stato, 'in corso');
  assert.equal(copia.soglia, 501);
  assert.equal(copia.mazziere, 'p1');
  assert.equal(copia.giocatori[0].nome, 'Anna');
  assert.deepEqual(copia.giocatori[0].avatar, { tipo: 'emoji', valore: '🦊' });
  assert.equal(copia.giocatori[1].nome.length, 20);
  assert.deepEqual(copia.mani[0].nonAperti, ['p2']);
  assert.equal(copia.mani[0].punti.p2, 0);
  assert.equal(copia.mani[0].punti.p1, 0);
  assert.equal(copia.mani[0].mazziere, 'p1');
});

test('un backup già oltre soglia viene segnato come finito', () => {
  const copia = sanificaPartita({
    id: 'oltre',
    soglia: 201,
    giocatori: [
      { id: 'p1', nome: 'A' },
      { id: 'p2', nome: 'B' }
    ],
    mani: [
      { chiuso: 'p1', punti: { p1: 0, p2: 250 } }
    ]
  });

  assert.equal(copia.stato, 'finita');
  assert.equal(esitoPartita(copia).perdente, 'p2');
});

test('altroGiocatore funziona nei due sensi', () => {
  assert.equal(altroGiocatore('p1'), 'p2');
  assert.equal(altroGiocatore('p2'), 'p1');
});
