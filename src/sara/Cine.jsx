import { useMemo, useState } from 'react';
import { TextoEscrito } from '../adornos.jsx';
import { fechaCorta } from '../ui.jsx';
import { sonidoPop } from './sonido.js';

// ===== Día de cine =====
// En el mensaje, las líneas "Película: …", "Hora: …", "Cine: …", "Fecha: …", "Sala: …" o "Asientos: …"
// van al boleto. Todo lo demás es la nota.
const CAMPO = /^(pel[ií]cula|hora|cine|lugar|fecha|d[ií]a|sala|asientos?)\s*:\s*(.+)$/i;
const CLAVE = { pelicula: 'pelicula', película: 'pelicula', hora: 'hora', cine: 'cine', lugar: 'cine', fecha: 'fecha', dia: 'fecha', día: 'fecha', sala: 'sala', asiento: 'asientos', asientos: 'asientos' };

export function partirCine(texto = '') {
  const datos = {};
  const nota = [];
  texto.split('\n').forEach((l) => {
    const m = l.trim().match(CAMPO);
    if (m) datos[CLAVE[m[1].toLowerCase()]] = m[2].trim();
    else nota.push(l);
  });
  return { datos, nota: nota.join('\n').trim() };
}

// Teatro: el telón se abre, corre la cuenta regresiva de película antigua y aparece el estreno
export function TelonCine() {
  return (
    <div className="telon-cine" aria-label="Se abre el telón: esta noche, tú y yo" role="img">
      <div className="marco-cine">
        <div className="haz" aria-hidden="true" />
        <div className="pantalla-cine" aria-hidden="true">
          <div className="cuenta-cine">
            <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#f3e7dc55" strokeWidth="1.5" /><circle cx="50" cy="50" r="31" fill="none" stroke="#f3e7dc33" strokeWidth="1" /><path d="M50 4 V96 M4 50 H96" stroke="#f3e7dc33" strokeWidth="1" /><circle className="barrido" cx="50" cy="50" r="20" fill="none" stroke="#f3e7dc30" strokeWidth="40" pathLength="100" /></svg>
            <span>3</span><span>2</span><span>1</span>
          </div>
          <div className="estreno">
            <small>Esta noche</small>
            <strong>tú &amp; yo</strong>
            <svg viewBox="0 0 24 24" width="22"><path d="M12 21.6C6.6 17.5 2 13.6 2 8.6 2 5.4 4.5 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.5 3 22 5.4 22 8.6c0 5-4.6 8.9-10 13z" fill="#e8a3ad" /></svg>
          </div>
        </div>
        <div className="cortina izq" aria-hidden="true" />
        <div className="cortina der" aria-hidden="true" />
        <div className="cenefa" aria-hidden="true" />
      </div>
      {/* butacas: dos cabecitas juntas en primera fila */}
      <svg className="butacas" viewBox="0 -12 300 68" aria-hidden="true">
        {[18, 62, 106, 194, 238, 282].map((x) => <rect key={x} x={x - 18} y="26" width="36" height="30" rx="9" fill="var(--cine-butaca)" />)}
        <rect x="128" y="26" width="44" height="30" rx="9" fill="var(--cine-butaca)" />
        <g className="pareja">
          <circle cx="140" cy="18" r="10" fill="var(--cine-silueta)" /><path d="M126 40 C126 28 154 28 154 40 Z" fill="var(--cine-silueta)" />
          <circle cx="160" cy="17" r="10.5" fill="var(--cine-silueta)" /><path d="M146 40 C146 27 174 27 174 40 Z" fill="var(--cine-silueta)" />
          <path className="latido" d="M150 2c-3.2-2.4-5.8-4.6-5.8-7.2 0-1.9 1.5-3.3 3.3-3.3 1.1 0 2 .6 2.5 1.4.5-.8 1.4-1.4 2.5-1.4 1.8 0 3.3 1.4 3.3 3.3 0 2.6-2.6 4.8-5.8 7.2z" fill="#e8a3ad" />
        </g>
      </svg>
    </div>
  );
}

// Cubeta de palomitas: al tocarla revientan palomitas
export function Palomitas() {
  const [rafagas, setRafagas] = useState([]);
  const [veces, setVeces] = useState(0);
  function reventar() {
    const id = Date.now();
    const piezas = Array.from({ length: 7 }, (_, i) => ({ i, x: Math.round((Math.random() - 0.5) * 150), y: -60 - Math.round(Math.random() * 70), g: Math.round((Math.random() - 0.5) * 400), t: 14 + Math.round(Math.random() * 10), d: i * 35 }));
    setRafagas((r) => [...r.slice(-3), { id, piezas }]);
    setVeces((v) => v + 1);
    sonidoPop(veces + 2);
    setTimeout(() => sonidoPop(veces + 4), 90);
    if (navigator.vibrate) navigator.vibrate(12);
    setTimeout(() => setRafagas((r) => r.filter((x) => x.id !== id)), 1300);
  }
  return (
    <div className="palomitas-zona">
      <button className="cubeta" onClick={reventar} aria-label="Reventar palomitas">
        <svg viewBox="0 0 90 100" aria-hidden="true">
          {[[22, 26, 11], [36, 18, 12], [52, 20, 12], [66, 28, 11], [30, 34, 10], [46, 30, 11], [60, 36, 10]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? '#fff6e0' : '#f6e1b0'} stroke="#e9c46a66" />)}
          <path d="M12 38 H78 L70 96 H20 Z" fill="#fffaf2" />
          {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${12 + k * 13.2} 38 h6.6 l-1.6 58 h-5.2z`} fill="#b3202f" transform={`translate(${k * -0.6} 0)`} />)}
          <rect x="10" y="34" width="70" height="8" rx="3" fill="#b3202f" />
          <path d="M45 76c-4-3-7.2-5.8-7.2-9 0-2.3 1.8-4 4-4 1.4 0 2.6.7 3.2 1.8.6-1.1 1.8-1.8 3.2-1.8 2.2 0 4 1.7 4 4 0 3.2-3.2 6-7.2 9z" fill="#e9c46a" />
        </svg>
        {rafagas.map((r) => r.piezas.map((p) => (
          <span key={`${r.id}-${p.i}`} className="palomita-vuela" style={{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--g': `${p.g}deg`, '--t': `${p.t}px`, animationDelay: `${p.d}ms` }} />
        )))}
      </button>
      <small>{veces ? (veces < 6 ? '¡Pop! Otra vez…' : 'Guarda unas para la película 😄') : 'Toca las palomitas'}</small>
    </div>
  );
}

const fechaUso = (ms) => new Date(ms).toLocaleDateString('es-SV', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/El_Salvador' });

// Boleto para dos. Al usarlo se arranca el talón y Erick lo ve en Actividad.
export function BoletoCine({ datos = {}, fecha, n, canje: inicial, onCanjear, vistaPrevia }) {
  const [canje, setCanje] = useState(inicial || null);
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  async function usar() {
    setEnviando(true); setError('');
    try { const r = await onCanjear(); setCanje(r.canje || { at: Date.now() }); setConfirmando(false); } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }
  const barras = useMemo(() => Array.from({ length: 34 }, (_, i) => 1 + ((i * 7 + 3) % 4)), []);
  const filas = [
    ['Película', datos.pelicula || 'Tú eliges 🍿', 'ancha'],
    ['Fecha', datos.fecha || (fecha ? fechaCorta(fecha) : 'Hoy')],
    ['Hora', datos.hora || 'La que quieras'],
    ['Sala', datos.sala || String(n || 9).padStart(2, '0')],
    ['Asientos', datos.asientos || 'S ♥ E'],
  ];
  return (
    <div className={`boleto-cine ${canje ? 'usado' : ''}`}>
      <div className="boleto-cuerpo">
        <div className="boleto-cabeza">
          <span className="boleto-marca">{datos.cine ? 'Cine' : 'Cine de los dos'}</span>
          <span className="boleto-admite">ADMITE 2</span>
        </div>
        {datos.cine && <p className="boleto-cine-nombre">{datos.cine}</p>}
        <dl className="boleto-datos">
          {filas.map(([k, v, c]) => <div key={k} className={c}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="boleto-barras" aria-hidden="true">{barras.map((w, i) => <i key={i} style={{ width: w }} />)}</div>
        {canje ? (
          <p className="boleto-hecho">Usado el {fechaUso(canje.at)} · ¡que empiece la función! 🎬</p>
        ) : confirmando ? (
          <div className="boleto-confirmar">
            <p>¿Entramos a la sala? Erick recibirá el aviso.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-cine" onClick={usar} disabled={enviando}>{enviando ? 'Enviando…' : 'Sí, vamos'}</button>
              <button className="btn btn-borde" onClick={() => setConfirmando(false)}>Todavía no</button>
            </div>
          </div>
        ) : (
          <button className="btn btn-cine ancho" onClick={() => setConfirmando(true)}>Entrar a la sala</button>
        )}
        {error && <p className="error">{error}</p>}
        {vistaPrevia && !canje && <p className="muted" style={{ fontSize: 12, margin: 0 }}>Vista previa: no se guarda.</p>}
      </div>
      <div className="boleto-talon" aria-hidden="true">
        <span>Nº {String(n || 9).padStart(3, '0')}</span>
        <svg viewBox="0 0 24 24" width="20"><path d="M12 21.6C6.6 17.5 2 13.6 2 8.6 2 5.4 4.5 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.5 3 22 5.4 22 8.6c0 5-4.6 8.9-10 13z" fill="#b3202f" /></svg>
        <span>ADMIT TWO</span>
      </div>
      {canje && <div className="vale-sello sello-cine" aria-hidden="true">FUNCIÓN ♥</div>}
    </div>
  );
}

// Nota del día como créditos de película
export function NotaCine({ texto }) {
  if (!texto) return null;
  return (
    <div className="nota-cine">
      <p className="nota-cine-cabeza"><span>Una película de</span> Erick</p>
      <TextoEscrito texto={texto} className="mensaje" firma="Con amor, Erick" />
      <p className="nota-cine-pie">Protagonizada por <strong>Sara</strong> · Basada en una historia real</p>
    </div>
  );
}
