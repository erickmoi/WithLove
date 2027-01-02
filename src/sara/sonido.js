// Música corta original para cada ambientación, sintetizada en el navegador (Web Audio).
// Sin archivos: cajita de música, piano, marimba y campanitas compuestas para la app.

let ctx = null;
let salida = null;

const ACTIVO = 'adviento-sonido';
export const sonidoActivo = () => localStorage.getItem(ACTIVO) !== 'no';
export const guardarSonido = (si) => localStorage.setItem(ACTIVO, si ? 'si' : 'no');

// Un solo <audio> para las canciones subidas: se "desbloquea" con el toque y luego puede sonar solo.
let audioEl = null;
let silencioURL = null;
function silencio() {
  if (silencioURL) return silencioURL;
  const n = 2205;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const txt = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  txt(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); txt(36, 'data'); v.setUint32(40, n * 2, true);
  silencioURL = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  return silencioURL;
}
export function audioCompartido() {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'auto';
    audioEl.setAttribute('playsinline', '');
  }
  return audioEl;
}

// Debe llamarse dentro de un toque (iPhone solo permite audio tras un gesto).
export function desbloquearSonido() {
  try {
    const a = audioCompartido();
    if (a.paused && (!a.src || a.dataset.silencio)) {
      a.src = silencio();
      a.dataset.silencio = '1';
      a.play().then(() => a.pause()).catch(() => {});
    }
  } catch { /* nada */ }
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // suena aunque el iPhone esté en silencio (iOS 17+)
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      // salida con un poco de eco para que suene "en sala"
      const maestro = ctx.createGain();
      maestro.gain.value = 0.22;
      const eco = ctx.createDelay();
      eco.delayTime.value = 0.28;
      const retorno = ctx.createGain();
      retorno.gain.value = 0.28;
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 2600;
      maestro.connect(ctx.destination);
      maestro.connect(eco);
      eco.connect(filtro);
      filtro.connect(retorno);
      retorno.connect(eco);
      retorno.connect(ctx.destination);
      salida = maestro;
    }
    if (ctx.state === 'suspended') ctx.resume();
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.start(0);
  } catch {
    /* sin audio: la app sigue igual */
  }
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

const TIMBRES = {
  cajita: { parciales: [[1, 1], [2, 0.35], [3.01, 0.12]], ataque: 0.004, caida: 1.3 },
  piano: { parciales: [[1, 1], [2, 0.4], [3, 0.15], [4, 0.06]], ataque: 0.006, caida: 2.2 },
  marimba: { parciales: [[1, 1], [3.9, 0.25], [9.2, 0.05]], ataque: 0.003, caida: 0.6 },
  campana: { parciales: [[1, 1], [2.76, 0.4], [5.4, 0.2], [8.9, 0.08]], ataque: 0.003, caida: 2.6 },
  pad: { parciales: [[1, 0.6], [2, 0.2], [0.5, 0.3]], ataque: 0.5, caida: 3.2 },
};

function nota(midi, t, dur, timbre, vol = 1, destino) {
  const T = TIMBRES[timbre];
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5 * vol, t + T.ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, T.caida));
  g.connect(destino);
  const osc = T.parciales.map(([mult, amp]) => {
    const o = ctx.createOscillator();
    const ga = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = hz(midi) * mult;
    ga.gain.value = amp;
    o.connect(ga);
    ga.connect(g);
    o.start(t);
    o.stop(t + Math.max(dur, T.caida) + 0.05);
    return o;
  });
  return osc;
}

// Partituras: [nota MIDI o null, duración en tiempos]. Todas compuestas para esta app.
const ARPEGIO = (acordes, patron, tiempo = 0.5) => acordes.flatMap((a) => patron.map((i) => [a[i], tiempo]));

const PIEZAS = {
  // Vals de cajita de música, para el aniversario
  flores: {
    bpm: 132, timbre: 'cajita',
    melodia: [[76, 1], [79, 1], [84, 1], [83, 2], [79, 1], [81, 1], [84, 1], [88, 1], [86, 2], [84, 1], [83, 1], [81, 1], [79, 1], [77, 2], [79, 1],
      [76, 1], [79, 1], [84, 1], [88, 2], [86, 1], [84, 1], [83, 1], [81, 1], [79, 3], [76, 1], [77, 1], [79, 1], [84, 6]],
    bajo: { timbre: 'cajita', vol: 0.45, notas: [[48, 3], [55, 3], [53, 3], [55, 3], [48, 3], [57, 3], [53, 3], [55, 3], [48, 3], [52, 3], [53, 3], [55, 3], [48, 6]] },
  },
  // Piano suave en La menor → Do, para leer una carta
  carta: {
    bpm: 84, timbre: 'piano',
    melodia: [[null, 4], [76, 2], [74, 1], [72, 1], [71, 3], [72, 1], [74, 4], [72, 2], [71, 1], [69, 1], [67, 3], [69, 1], [72, 4], [76, 2], [79, 2], [77, 3], [76, 1], [74, 2], [72, 6]],
    bajo: { timbre: 'piano', vol: 0.5, notas: ARPEGIO([[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [48, 52, 55], [48, 52, 55]], [0, 1, 2, 1], 1) },
  },
  // Canción de cuna en marimba, tierna y tranquila
  tratamiento: {
    bpm: 108, timbre: 'marimba',
    melodia: [[72, 1], [76, 1], [79, 1], [81, 1], [79, 2], [76, 2], [74, 1], [76, 1], [79, 1], [76, 1], [72, 4], [74, 1], [76, 1], [79, 1], [84, 1], [81, 2], [79, 2], [76, 1], [74, 1], [72, 1], [74, 1], [72, 6]],
    bajo: { timbre: 'pad', vol: 0.35, notas: [[48, 8], [53, 8], [48, 8], [55, 4], [48, 6]] },
  },
  corazones: {
    bpm: 120, timbre: 'cajita',
    melodia: [[79, 1], [81, 1], [83, 1], [86, 3], [84, 1], [83, 1], [81, 1], [79, 3], [76, 1], [79, 1], [81, 1], [83, 2], [81, 1], [79, 6]],
    bajo: { timbre: 'cajita', vol: 0.4, notas: [[55, 3], [52, 3], [48, 3], [50, 3], [55, 6]] },
  },
  estrellas: {
    bpm: 72, timbre: 'campana',
    melodia: [[84, 2], [88, 2], [91, 2], [86, 2], [84, 2], [79, 2], [81, 4], [84, 2], [86, 2], [88, 2], [91, 2], [93, 4], [91, 6]],
    bajo: { timbre: 'pad', vol: 0.4, notas: [[48, 8], [45, 8], [53, 8], [48, 6]] },
  },
  navidad: {
    bpm: 112, timbre: 'campana',
    melodia: [[79, 1], [79, 1], [84, 2], [83, 1], [81, 1], [79, 2], [76, 1], [77, 1], [79, 2], [84, 2], [86, 1], [84, 1], [83, 1], [81, 1], [79, 4], [84, 6]],
    bajo: { timbre: 'piano', vol: 0.4, notas: [[48, 4], [53, 4], [48, 4], [55, 4], [48, 6]] },
  },
  anonuevo: {
    bpm: 128, timbre: 'campana',
    melodia: [[72, 1], [76, 1], [79, 1], [84, 2], [79, 1], [84, 1], [88, 2], [91, 2], [89, 1], [88, 1], [86, 1], [84, 4], [96, 4]],
    bajo: { timbre: 'piano', vol: 0.45, notas: [[48, 4], [53, 4], [55, 4], [48, 6]] },
  },
  // Un día para ti: cajita de música con tic-tac de reloj
  tiempo: {
    bpm: 104, timbre: 'cajita',
    melodia: [[79, 1], [84, 1], [86, 1], [88, 2], [86, 1], [84, 1], [83, 1], [84, 2], [79, 2], [81, 1], [83, 1], [84, 1], [86, 2], [88, 1], [91, 3], [88, 1], [86, 1], [84, 6]],
    bajo: { timbre: 'marimba', vol: 0.25, notas: Array.from({ length: 30 }, (_, i) => [i % 2 ? 91 : 96, 1]) },
  },
  clasico: {
    bpm: 100, timbre: 'cajita',
    melodia: [[72, 1], [76, 1], [79, 2], [77, 1], [76, 1], [74, 2], [76, 1], [79, 1], [84, 4]],
    bajo: { timbre: 'cajita', vol: 0.4, notas: [[48, 4], [53, 4], [48, 6]] },
  },
};

// ---------- Compositor: una melodía distinta para cada día (misma día → misma melodía) ----------
function azar(semilla) {
  let t = semilla >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const ESCALA = [0, 2, 4, 5, 7, 9, 11];
const PROGRESIONES = [[0, 5, 3, 4], [0, 3, 5, 4], [0, 4, 5, 3], [5, 3, 0, 4], [0, 2, 3, 4], [0, 5, 1, 4], [3, 4, 0, 5], [0, 1, 3, 4]];
const RITMOS = [[1, 1, 1, 1], [2, 1, 1], [1, 1, 2], [1.5, 0.5, 2], [1, 0.5, 0.5, 2], [2, 2], [1, 1, 1, 0.5, 0.5], [0.5, 0.5, 1, 2]];
const TIMBRE_AMB = { frasco: 'cajita', rasca: 'marimba', reyes: 'campana', final: 'campana', premios: 'campana', radio: 'piano', deseos: 'cajita', pedicura: 'cajita', salon: 'campana', planes: 'cajita', cafe: 'piano', gatitos: 'marimba', cuando: 'piano', cercanos: 'cajita', anio: 'piano', trivia: 'marimba', cine: 'marimba', gracias: 'cajita', playlist: 'piano', masaje: 'campana', razones: 'piano', flores: 'cajita', carta: 'piano', tratamiento: 'marimba', tiempo: 'cajita', estrellas: 'campana', navidad: 'campana', nochebuena: 'campana', anonuevo: 'campana', corazones: 'cajita' };
// Días cuya pieza fue escrita a mano para su ambientación
const FIRMA = { 1: 'flores', 2: 'carta', 4: 'tratamiento', 5: 'tiempo', 16: 'navidad', 23: 'anonuevo' };

function componer(n, ambiente) {
  const r = azar(n * 7919 + 17);
  const elegir = (xs) => xs[Math.floor(r() * xs.length)];
  const timbre = TIMBRE_AMB[ambiente] || ['cajita', 'piano', 'marimba', 'campana'][n % 4];
  const tonica = 60 + [0, 2, -3, 5, -5, 7, -1][n % 7];
  const grado = (m) => tonica + 12 + ESCALA[((m % 7) + 7) % 7] + 12 * Math.floor(m / 7);
  const prog = [...elegir(PROGRESIONES), ...elegir(PROGRESIONES)];
  const ritmosFrase = [elegir(RITMOS), elegir(RITMOS)];
  const melodia = [];
  const bajo = [];
  let m = elegir([2, 4, 4, 7]);
  prog.forEach((d, compas) => {
    const ultimo = compas === prog.length - 1;
    const ritmo = ultimo ? [4] : ritmosFrase[compas % 2];
    const tonosAcorde = [d, d + 2, d + 4, d + 7];
    ritmo.forEach((dur, k) => {
      if (ultimo) m = 7;
      else if (k === 0) m = tonosAcorde.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
      else m = Math.max(0, Math.min(10, m + elegir([-1, 1, 1, -2, 2, 0, -1])));
      melodia.push([grado(m), dur]);
    });
    const raiz = tonica - 12 + ESCALA[d % 7];
    bajo.push([raiz, 1], [raiz + 7, 1], [raiz + 12, 1], [raiz + 7, 1]);
  });
  bajo.push([tonica - 12, 2]);
  const lento = ambiente === 'masaje' ? 0.62 : ambiente === 'gracias' ? 0.8 : 1; // el spa va más calmado
  return { bpm: Math.round((84 + Math.floor(r() * 36)) * lento), timbre, melodia, bajo: { timbre: timbre === 'campana' ? 'pad' : timbre, vol: 0.38, notas: bajo } };
}

// Reproduce la música del día. Devuelve una función para detenerla.
export function tocarAmbiente(ambiente, n = 0) {
  const p = n && FIRMA[n] !== ambiente ? componer(n, ambiente) : PIEZAS[ambiente] || componer(n || 1, ambiente);
  if (!p || !ctx || !salida || !sonidoActivo()) return () => {};
  if (ctx.state === 'suspended') ctx.resume();
  window.dispatchEvent(new Event('musica-regalo')); // pausa la canción de fondo
  const bus = ctx.createGain();
  bus.gain.value = 1;
  bus.connect(salida);
  const pulso = 60 / p.bpm;
  const inicio = ctx.currentTime + 0.15;
  const programar = (lista, timbre, vol) => {
    let t = inicio;
    lista.forEach(([n, d]) => {
      if (n != null) nota(n, t, d * pulso, timbre, vol, bus);
      t += d * pulso;
    });
  };
  programar(p.melodia, p.timbre, 1);
  if (p.bajo) programar(p.bajo.notas, p.bajo.timbre, p.bajo.vol);
  let parado = false;
  return () => {
    if (parado) return;
    parado = true;
    const t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setValueAtTime(bus.gain.value, t);
    bus.gain.linearRampToValueAtTime(0, t + 0.6);
    setTimeout(() => bus.disconnect(), 800);
  };
}

// Campanita corta al romper el sello
export function sonidoSello() {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime + 0.05;
  [[84, 0], [88, 0.09], [91, 0.18], [96, 0.3]].forEach(([n, d]) => nota(n, t + d, 0.6, 'campana', 0.5, salida));
}

// "Pop" suave al sacar una nota del frasco: sube un poquito de tono con cada razón
export function sonidoPop(k = 0) {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime + 0.02;
  const escala = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98];
  nota(escala[k % escala.length], t, 0.3, 'marimba', 0.7, salida);
  nota(escala[k % escala.length] + 12, t + 0.07, 0.3, 'cajita', 0.35, salida);
}

// Zumbido de cinta al rebobinar o adelantar
export function sonidoRebobinar(atras = true) {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(atras ? 900 : 300, t);
  o.frequency.exponentialRampToValueAtTime(atras ? 260 : 1100, t + 1.1);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05, t + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 0.8;
  o.connect(f); f.connect(g); g.connect(salida);
  o.start(t); o.stop(t + 1.25);
  nota(84, t + 1.2, 0.2, 'marimba', 0.5, salida); // clic al detenerse
}

// ===== Concurso (trivia) =====
export function sonidoAcierto() {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime + 0.02;
  [76, 80, 83, 88].forEach((m, i) => nota(m, t + i * 0.08, 0.45, 'marimba', 0.8, salida));
  nota(100, t + 0.34, 0.6, 'cajita', 0.3, salida);
}
export function sonidoFallo() {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime;
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 900;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.08, t + 0.03);
  g.gain.setValueAtTime(0.08, t + 0.42);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  [110, 116.5].forEach((hz) => {
    const o = ctx.createOscillator();
    o.type = 'sawtooth'; o.frequency.value = hz;
    o.connect(f); o.start(t); o.stop(t + 0.62);
  });
  f.connect(g); g.connect(salida);
}
export function sonidoTic() {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime + 0.01;
  nota(84, t, 0.18, 'cajita', 0.5, salida);
  nota(91, t + 0.06, 0.22, 'cajita', 0.4, salida);
}
// Fanfarria + aplausos (ruido en ráfagas). Con pocos aciertos, una fanfarria más modesta.
export function sonidoAplausos(pct = 1) {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime + 0.05;
  const fanfarria = pct >= 0.7 ? [72, 76, 79, 84, 79, 84] : [72, 76, 79, 76];
  fanfarria.forEach((m, i) => { nota(m, t + i * 0.13, i === fanfarria.length - 1 ? 0.9 : 0.25, 'marimba', 0.9, salida); nota(m - 12, t + i * 0.13, 0.3, 'piano', 0.4, salida); });
  const largo = 2.4;
  const buf = ctx.createBuffer(1, ctx.sampleRate * largo, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let k = 0; k < d.length; k++) {
    const s = k / ctx.sampleRate;
    const palmas = Math.max(0, Math.sin(s * 70 + Math.sin(s * 13) * 3)) ** 6; // ráfagas irregulares
    d[k] = (Math.random() * 2 - 1) * (0.35 + palmas) * Math.min(1, s * 3) * Math.max(0, 1 - s / largo);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.value = pct >= 0.4 ? 0.12 : 0.06;
  src.connect(f); f.connect(g); g.connect(salida);
  src.start(t + 0.5);
}

// ===== Navidad =====
export function sonidoCampanas() {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime + 0.02;
  [88, 91, 95, 100, 95, 100, 103].forEach((m, i) => nota(m, t + i * 0.11, 0.9, 'campana', 0.55, salida));
}
// Papel de regalo que se rasga: ráfaga de ruido corta y filtrada
export function sonidoPapel() {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime;
  const largo = 0.32;
  const buf = ctx.createBuffer(1, ctx.sampleRate * largo, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let k = 0; k < d.length; k++) {
    const s = k / ctx.sampleRate;
    d[k] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.25) * Math.max(0, 1 - s / largo);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'highpass'; f.frequency.value = 1400;
  const g = ctx.createGain();
  g.gain.value = 0.16;
  src.connect(f); f.connect(g); g.connect(salida);
  src.start(t);
}

// ===== Gatitos: ronroneo (ruido grave que pulsa ~24 veces por segundo) y miau =====
export function sonidoRonroneo(segundos = 1.6) {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime;
  const buf = ctx.createBuffer(1, ctx.sampleRate * segundos, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let k = 0; k < d.length; k++) {
    const s = k / ctx.sampleRate;
    const pulso = 0.5 + 0.5 * Math.sin(2 * Math.PI * 24 * s);
    const envol = Math.min(1, s * 4) * Math.min(1, (segundos - s) * 3);
    d[k] = (Math.random() * 2 - 1) * pulso ** 2 * envol;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 260;
  const g = ctx.createGain();
  g.gain.value = 0.5;
  src.connect(f); f.connect(g); g.connect(salida);
  src.start(t);
}
export function sonidoMiau() {
  if (!ctx || !salida || !sonidoActivo()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(520, t);
  o.frequency.linearRampToValueAtTime(820, t + 0.18);
  o.frequency.linearRampToValueAtTime(480, t + 0.55);
  f.type = 'bandpass'; f.Q.value = 3;
  f.frequency.setValueAtTime(900, t);
  f.frequency.linearRampToValueAtTime(1600, t + 0.2);
  f.frequency.linearRampToValueAtTime(700, t + 0.55);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  o.connect(f); f.connect(g); g.connect(salida);
  o.start(t); o.stop(t + 0.62);
}
