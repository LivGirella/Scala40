/* ---------------------------------------------------------------
   Archivio delle partite dentro il telefono (IndexedDB).
   Nessun server: questi dati non escono mai dal dispositivo.
   ---------------------------------------------------------------- */

const DB_NOME = 'scala40';
const DB_VERSIONE = 1;
const NEGOZIO = 'partite';

let dbInCorso = null;

function apriDB() {
  if (dbInCorso) return dbInCorso;

  dbInCorso = new Promise((ok, ko) => {
    const richiesta = indexedDB.open(DB_NOME, DB_VERSIONE);

    richiesta.onupgradeneeded = () => {
      const db = richiesta.result;
      if (!db.objectStoreNames.contains(NEGOZIO)) {
        const negozio = db.createObjectStore(NEGOZIO, { keyPath: 'id' });
        negozio.createIndex('aggiornata', 'aggiornata');
      }
    };

    richiesta.onsuccess = () => ok(richiesta.result);
    richiesta.onerror = () => ko(richiesta.error);
  });

  return dbInCorso;
}

function attendi(richiesta) {
  return new Promise((ok, ko) => {
    richiesta.onsuccess = () => ok(richiesta.result);
    richiesta.onerror = () => ko(richiesta.error);
  });
}

export async function leggiTutte() {
  const db = await apriDB();
  const voci = await attendi(db.transaction(NEGOZIO, 'readonly').objectStore(NEGOZIO).getAll());
  return voci.sort((a, b) => (Number(b.aggiornata) || 0) - (Number(a.aggiornata) || 0));
}

export async function salvaPartita(partita) {
  const db = await apriDB();
  await attendi(db.transaction(NEGOZIO, 'readwrite').objectStore(NEGOZIO).put(partita));
  return partita;
}

export async function eliminaPartita(id) {
  const db = await apriDB();
  await attendi(db.transaction(NEGOZIO, 'readwrite').objectStore(NEGOZIO).delete(id));
}

export async function sostituisciTutto(partite) {
  const db = await apriDB();
  const tx = db.transaction(NEGOZIO, 'readwrite');
  const negozio = tx.objectStore(NEGOZIO);

  negozio.clear();
  for (const partita of partite) negozio.put(partita);

  await new Promise((ok, ko) => {
    tx.oncomplete = () => ok();
    tx.onerror = () => ko(tx.error);
    tx.onabort = () => ko(tx.error || new Error('Operazione annullata'));
  });
}

export async function svuotaTutto() {
  const db = await apriDB();
  await attendi(db.transaction(NEGOZIO, 'readwrite').objectStore(NEGOZIO).clear());
}
