/* ---------------------------------------------------------------
   Effetti sonori costruiti dal telefono, senza file audio.
   Niente da scaricare, niente copyright, funziona anche offline.
   Si spengono dall'interruttore e la scelta resta memorizzata.
   ---------------------------------------------------------------- */

const CHIAVE = 'scala40-suoni';

let contesto = null;
let attivo = leggiPreferenza();
let rumore = null;

function leggiPreferenza() {
  try {
    return localStorage.getItem(CHIAVE) !== 'no';
  } catch {
    return true;
  }
}

export function suoniAttivi() {
  return attivo;
}

export function impostaSuoni(valore) {
  attivo = Boolean(valore);
  try {
    localStorage.setItem(CHIAVE, attivo ? 'si' : 'no');
  } catch {
    /* modalità privata: vale solo per questa sessione */
  }
  if (attivo) suona('tocco');
}

function audio() {
  if (!attivo || typeof window === 'undefined') return null;

  if (!contesto) {
    const Classe = window.AudioContext || window.webkitAudioContext;
    if (!Classe) return null;
    try {
      contesto = new Classe();
    } catch {
      return null;
    }
  }

  return contesto;
}

/** Da chiamare al primo tocco: sblocca l'audio su iPhone e Safari. */
export function sbloccaSuoni() {
  if (!attivo) return;
  const ac = audio();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

function conAudio(azione) {
  const ac = audio();
  if (!ac) return;

  if (ac.state === 'suspended') {
    ac.resume().then(() => azione(ac)).catch(() => {});
  } else {
    azione(ac);
  }
}

function tono(ac, { freq, durata, tipo = 'sine', volume = 0.12, quando = 0, scivola = null }) {
  const inizio = ac.currentTime + quando;
  const oscillatore = ac.createOscillator();
  const guadagno = ac.createGain();

  oscillatore.type = tipo;
  oscillatore.frequency.setValueAtTime(freq, inizio);
  if (scivola) {
    oscillatore.frequency.exponentialRampToValueAtTime(Math.max(scivola, 20), inizio + durata);
  }

  guadagno.gain.setValueAtTime(0.0001, inizio);
  guadagno.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), inizio + 0.008);
  guadagno.gain.exponentialRampToValueAtTime(0.0001, inizio + durata);

  oscillatore.connect(guadagno).connect(ac.destination);
  oscillatore.start(inizio);
  oscillatore.stop(inizio + durata + 0.03);
}

function bufferRumore(ac) {
  if (rumore) return rumore;

  const campioni = Math.floor(ac.sampleRate * 0.5);
  rumore = ac.createBuffer(1, campioni, ac.sampleRate);
  const dati = rumore.getChannelData(0);
  let seme = 20261206;

  for (let i = 0; i < campioni; i += 1) {
    seme = (seme * 16807) % 2147483647;
    dati[i] = (seme / 2147483647) * 2 - 1;
  }

  return rumore;
}

function soffio(ac, { durata = 0.06, volume = 0.06, freq = 1800, q = 1, quando = 0 }) {
  const inizio = ac.currentTime + quando;
  const sorgente = ac.createBufferSource();
  const filtro = ac.createBiquadFilter();
  const guadagno = ac.createGain();

  sorgente.buffer = bufferRumore(ac);
  filtro.type = 'bandpass';
  filtro.frequency.value = freq;
  filtro.Q.value = q;

  guadagno.gain.setValueAtTime(0.0001, inizio);
  guadagno.gain.exponentialRampToValueAtTime(volume, inizio + 0.01);
  guadagno.gain.exponentialRampToValueAtTime(0.0001, inizio + durata);

  sorgente.connect(filtro).connect(guadagno).connect(ac.destination);
  sorgente.start(inizio, 0, durata + 0.03);
}

const SUONI = {
  /* Carte mescolate: il rumore di apertura partita. */
  mescola(ac) {
    for (let i = 0; i < 7; i += 1) {
      soffio(ac, {
        durata: 0.05 + (i % 3) * 0.02,
        volume: 0.05,
        freq: 1400 + i * 190,
        q: 0.9,
        quando: i * 0.045
      });
    }
    tono(ac, { freq: 165, scivola: 92, durata: 0.16, tipo: 'sine', volume: 0.07, quando: 0.02 });
  },

  /* Una carta appoggiata sul tavolo. */
  carta(ac) {
    soffio(ac, { durata: 0.055, volume: 0.055, freq: 2400, q: 1.2 });
    tono(ac, { freq: 720, durata: 0.05, tipo: 'triangle', volume: 0.045 });
  },

  /* Il peso dei 100 punti. */
  penalita(ac) {
    tono(ac, { freq: 150, scivola: 70, durata: 0.32, tipo: 'sine', volume: 0.16 });
    tono(ac, { freq: 100, scivola: 65, durata: 0.3, tipo: 'triangle', volume: 0.07, quando: 0.02 });
    soffio(ac, { durata: 0.09, volume: 0.05, freq: 300, q: 0.7, quando: 0.01 });
  },

  /* Fanfara breve per chi vince. */
  vittoria(ac) {
    const note = [523.25, 659.25, 783.99, 1046.5];
    note.forEach((freq, indice) => {
      tono(ac, {
        freq,
        durata: 0.24,
        tipo: 'triangle',
        volume: 0.1,
        quando: indice * 0.13
      });
    });
    tono(ac, { freq: 1046.5, durata: 0.45, tipo: 'sine', volume: 0.055, quando: 0.52 });
    tono(ac, { freq: 783.99, durata: 0.45, tipo: 'sine', volume: 0.045, quando: 0.52 });
  },

  pareggio(ac) {
    tono(ac, { freq: 440, durata: 0.2, tipo: 'triangle', volume: 0.09 });
    tono(ac, { freq: 554.37, durata: 0.28, tipo: 'triangle', volume: 0.08, quando: 0.16 });
  },

  annulla(ac) {
    tono(ac, { freq: 620, scivola: 380, durata: 0.13, tipo: 'triangle', volume: 0.07 });
    tono(ac, { freq: 380, scivola: 240, durata: 0.14, tipo: 'sine', volume: 0.06, quando: 0.09 });
  },

  tocco(ac) {
    tono(ac, { freq: 520, durata: 0.035, tipo: 'sine', volume: 0.035 });
  }
};

export function suona(nome) {
  if (!attivo) return;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

  const funzione = SUONI[nome];
  if (!funzione) return;

  conAudio((ac) => {
    try {
      funzione(ac);
    } catch (errore) {
      console.warn('Suono non riprodotto:', errore);
    }
  });
}

/** Vibrazione breve, dove il telefono la supporta (Android). */
export function vibra(sequenza = 20) {
  if (!attivo) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(sequenza);
  } catch {
    /* niente vibrazione: pazienza */
  }
}
