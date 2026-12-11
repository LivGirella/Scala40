import test from 'node:test';
import assert from 'node:assert/strict';

import {
  LINGUE,
  TESTI,
  impostaLingua,
  lingua,
  locale,
  plurale,
  testo
} from '../js/lingua.js';

/* ---------------------------------------------------------------
   Il dizionario deve restare completo in tutte e due le lingue:
   una chiave dimenticata mostrerebbe la chiave grezza nell'app.
   ---------------------------------------------------------------- */

const CHIAVI_IT = Object.keys(TESTI.it).sort();
const CHIAVI_EN = Object.keys(TESTI.en).sort();

test('italiano e inglese hanno le stesse chiavi', () => {
  assert.deepEqual(CHIAVI_EN, CHIAVI_IT);
});

test('nessuna frase è vuota', () => {
  for (const codice of LINGUE) {
    for (const [chiave, frase] of Object.entries(TESTI[codice])) {
      assert.equal(typeof frase, 'string', `${codice}/${chiave} non è testo`);
      assert.ok(frase.trim().length > 0, `${codice}/${chiave} è vuota`);
    }
  }
});

test('i segnaposto {x} coincidono nelle due lingue', () => {
  const segnaposto = (frase) => [...frase.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

  for (const chiave of CHIAVI_IT) {
    assert.deepEqual(
      segnaposto(TESTI.en[chiave]),
      segnaposto(TESTI.it[chiave]),
      `${chiave}: segnaposto diversi fra italiano e inglese`
    );
  }
});

test('testo() riempie i segnaposto', () => {
  impostaLingua('it');
  assert.equal(testo('gioco.info.mano', { n: 3 }), 'Mano 3');

  impostaLingua('en');
  assert.equal(testo('gioco.info.mano', { n: 3 }), 'Hand 3');
});

test('testo() lascia intatto un segnaposto senza valore', () => {
  impostaLingua('it');
  assert.equal(testo('gioco.info.mano'), 'Mano {n}');
  assert.equal(testo('gioco.info.mano', { altro: 1 }), 'Mano {n}');
});

test('una chiave sconosciuta torna la chiave stessa', () => {
  impostaLingua('it');
  assert.equal(testo('chiave.che.non.esiste'), 'chiave.che.non.esiste');
});

test('plurale() sceglie singolare e plurale', () => {
  impostaLingua('it');
  assert.equal(plurale(1, 'parola.mano', 'parola.mani'), '1 mano');
  assert.equal(plurale(4, 'parola.mano', 'parola.mani'), '4 mani');

  impostaLingua('en');
  assert.equal(plurale(1, 'parola.mano', 'parola.mani'), '1 hand');
  assert.equal(plurale(4, 'parola.mano', 'parola.mani'), '4 hands');
});

test('la lingua si cambia solo con un codice valido', () => {
  impostaLingua('it');

  assert.equal(impostaLingua('en'), 'en');
  assert.equal(lingua(), 'en');
  assert.equal(locale(), 'en-GB');

  assert.equal(impostaLingua('fr'), 'en');
  assert.equal(lingua(), 'en');

  impostaLingua('it');
  assert.equal(locale(), 'it-IT');
});
