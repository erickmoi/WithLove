import { memoria } from './memoria.js';
import { useEffect, useMemo, useState } from 'react';
import { TextoEscrito } from '../adornos.jsx';
import { partirRazones } from './Razones.jsx';
import { sonidoPop } from './sonido.js';

// ===== Día de agradecimiento: farolitos =====
// Mismo formato que el frasco de razones: una línea por motivo, saludo antes de "1." o de "---".
// Cada farolito guarda un "gracias". Al tocarlo se enciende, sube al cielo y deja ver el motivo.

const CIELO = [[18, 14], [72, 10], [44, 22], [86, 26], [30, 32], [60, 8], [10, 30], [52, 36], [78, 40], [24, 6], [90, 12], [38, 44], [66, 24], [14, 46], [84, 46]];

function Farol({ encendido }) {
  return (
    <svg viewBox="0 0 40 52" aria-hidden="true">
      <defs>
        <radialGradient id="farol-luz" cx="50%" cy="70%" r="70%">
          <stop offset="0%" stopColor="#fff4cf" /><stop offset="45%" stopColor="#ffc46b" /><stop offset="100%" stopColor="#e97a3a" />
        </radialGradient>
      </defs>
      <path d="M8 4 H32 L37 42 C37 46 3 46 3 42 Z" fill={encendido ? 'url(#farol-luz)' : '#efe1cb'} stroke={encendido ? '#f6a85a' : '#cdb89a'} strokeWidth="1" />
      <path d="M14 4 L12 44 M20 4 V45 M26 4 L28 44" stroke={encendido ? '#f9b56688' : '#cdb89a99'} strokeWidth=".8" fill="none" />
      <path d="M8 4 H32" stroke={encendido ? '#d9893f' : '#b49a7a'} strokeWidth="2" strokeLinecap="round" />
      <path d="M20 31c-2.6-2-4.6-3.7-4.6-5.8 0-1.5 1.2-2.6 2.6-2.6.8 0 1.6.4 2 1.1.4-.7 1.2-1.1 2-1.1 1.4 0 2.6 1.1 2.6 2.6 0 2.1-2 3.8-4.6 5.8z" fill={encendido ? '#fff7e2' : '#d9a3a9'} />
      <path d="M12 46 L20 50 L28 46" stroke={encendido ? '#d9893f' : '#b49a7a'} strokeWidth="1.2" fill="none" />
      {encendido && <ellipse className="llamita" cx="20" cy="47" rx="2.2" ry="3" fill="#fff1b8" />}
    </svg>
  );
}

export default function Farolitos({ texto, n }) {
  const { intro, razones: todas } = useMemo(() => partirRazones(texto), [texto]);
  const razones = todas.slice(0, 20);
  const clave = `adviento-gracias-${n}`;
  const total = razones.length;
  const [encendidos, setEncendidos] = useState(() => {
    try { return Math.min(total, Number(memoria.getItem(clave)) || 0); } catch { return 0; }
  });
  const [ultimo, setUltimo] = useState(encendidos - 1);
  useEffect(() => { try { memoria.setItem(clave, String(encendidos)); } catch { /* nada */ } }, [encendidos]);

  if (total < 2) return <div className="nota-gracias"><TextoEscrito texto={texto} className="mensaje" firma="Con amor, Erick" /></div>;

  function encender(i) {
    if (i !== encendidos) return; // se encienden en orden: siempre el siguiente
    sonidoPop(i);
    if (navigator.vibrate) navigator.vibrate(14);
    setEncendidos(i + 1);
    setUltimo(i);
  }
  const quedan = total - encendidos;
  const enTierra = total;

  return (
    <section className="gracias" aria-label={`${total} motivos para darte las gracias`}>
      {intro.length > 0 && <div className="gracias-intro">{intro.map((l, i) => <p key={i}>{l}</p>)}</div>}

      <div className={`cielo-gracias ${quedan === 0 ? 'lleno' : ''}`}>
        <div className="luna-gracias" aria-hidden="true" />
        {Array.from({ length: enTierra }, (_, i) => {
          const arriba = i < encendidos;
          const [cx, cy0] = CIELO[i % CIELO.length];
          const cy = cy0 + Math.floor(i / CIELO.length) * 5;
          const quedanAbajo = total - encendidos;
          const j = i - encendidos; // posición entre los que siguen en el suelo
          const porFila = quedanAbajo > 8 ? Math.ceil(quedanAbajo / 2) : quedanAbajo;
          const fila = j >= porFila ? 1 : 0;
          const k = fila ? j - porFila : j;
          const enFila = fila ? quedanAbajo - porFila : porFila;
          const x = ((k + 0.5) / Math.max(1, enFila)) * 100;
          const siguiente = i === encendidos;
          return (
            <button
              key={i}
              className={`farolito ${arriba ? 'arriba' : ''} ${siguiente ? 'siguiente' : ''}`}
              style={{ left: `${arriba ? cx : x}%`, top: `${arriba ? cy : 70 + fila * 13}%`, '--d': `${(i % 5) * 0.4}s` }}
              onClick={() => encender(i)}
              disabled={!siguiente}
              aria-label={arriba ? `Gracias número ${i + 1}, ya encendido` : siguiente ? `Encender el gracias número ${i + 1}` : `Gracias número ${i + 1}`}
            >
              <span className="farolito-cuerpo"><Farol encendido={arriba} /></span>
            </button>
          );
        })}
        <div className="pasto-gracias" aria-hidden="true" />
      </div>

      <div className="gracias-lado" aria-live="polite">
        {ultimo >= 0 ? (
          <article key={ultimo} className="gracias-tarjeta">
            <span className="gracias-num">Gracias Nº {ultimo + 1}</span>
            <p>{razones[ultimo]}</p>
          </article>
        ) : (
          <p className="gracias-pista">Toca el farolito que brilla<br />y suéltalo al cielo</p>
        )}
        <p className="gracias-cuenta num">{encendidos} de {total} encendidos</p>
        {quedan > 0 && encendidos > 0 && <button className="enlace" onClick={() => { setEncendidos(total); setUltimo(total - 1); }}>Soltarlos todos</button>}
      </div>

      {quedan === 0 && (
        <div className="gracias-final">
          <p className="gracias-final-titulo">Gracias</p>
          <ol className="lista-gracias">{razones.map((r, i) => <li key={i} style={{ animationDelay: `${i * 70}ms` }}>{r}</li>)}</ol>
          <p className="gracias-final-cierre">Y, sobre todo, gracias por elegirme.</p>
          <p className="firma-carta">Con amor, Erick</p>
          <button className="enlace" onClick={() => { setEncendidos(0); setUltimo(-1); }}>Volver a empezar</button>
        </div>
      )}
    </section>
  );
}
