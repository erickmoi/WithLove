import { memoria } from './memoria.js';
import { useEffect, useMemo, useState } from 'react';
import { TextoEscrito } from '../adornos.jsx';
import { sonidoPop } from './sonido.js';

// Separa el mensaje en razones: una por línea ("1. Tu risa", "- Tu forma de…").
// Si la primera línea termina en ":" se usa como saludo.
// La descripción (texto fuera del frasco) es lo que va antes de:
//   · una línea con "---", o
//   · la primera línea numerada ("1.", "1)", "1 -"), si las razones están numeradas.
// Si no hay ninguna de las dos, solo una primera línea que termine en ":" se usa como saludo.
const NUMERADA = /^\d+\s*[.)\-:–]\s*/;
export function partirRazones(texto = '') {
  const lineas = texto.split('\n').map((l) => l.trim()).filter(Boolean);
  let intro = [];
  let resto = lineas;
  const sep = lineas.findIndex((l) => /^-{3,}$/.test(l));
  const primeraNum = lineas.findIndex((l) => NUMERADA.test(l));
  if (sep >= 0) { intro = lineas.slice(0, sep); resto = lineas.slice(sep + 1); }
  else if (primeraNum > 0) { intro = lineas.slice(0, primeraNum); resto = lineas.slice(primeraNum); }
  else if (lineas[0]?.endsWith(':')) { intro = [lineas[0]]; resto = lineas.slice(1); }
  const razones = resto.map((l) => l.replace(/^(\d+\s*[.)\-:–]|[-•*♥❤️])\s*/u, '').trim()).filter(Boolean);
  return { intro, razones };
}

const POS = [[38, 64], [58, 70], [78, 63], [46, 52], [68, 52], [34, 40], [56, 38], [78, 42], [48, 26], [68, 24], [40, 74], [62, 80]];
const COLORES = ['#f6d0d4', '#fbe3b8', '#d9ecdf', '#e3dcf3', '#fde2cf'];

function Frasco({ quedan, total, sacando, onSacar }) {
  return (
    <button className={`frasco ${sacando ? 'sacudir' : ''}`} onClick={onSacar} disabled={!quedan} aria-label={quedan ? `Sacar una razón del frasco. Quedan ${quedan}` : 'El frasco está vacío'}>
      <svg viewBox="0 0 120 150" aria-hidden="true">
        {/* tapa y lazo */}
        <rect x="34" y="8" width="52" height="14" rx="4" fill="#c79a4a" />
        <rect x="30" y="20" width="60" height="8" rx="3" fill="#b0843a" />
        <path d="M60 30 C48 22 40 30 46 36 C50 40 58 36 60 32 C62 36 70 40 74 36 C80 30 72 22 60 30Z" fill="#b7505f" />
        {/* vidrio */}
        <path d="M32 30 H88 C96 40 100 54 100 70 V128 C100 138 92 144 82 144 H38 C28 144 20 138 20 128 V70 C20 54 24 40 32 30Z" fill="#ffffff55" stroke="#c9d6dc" strokeWidth="2" />
        {/* notitas dentro */}
        {Array.from({ length: total }, (_, i) => {
          const [x, y] = POS[i % POS.length];
          const dentro = i >= total - quedan;
          return (
            <g key={i} className={`notita-frasco ${dentro ? '' : 'fuera'}`} transform={`translate(${x + 6} ${y + 48}) rotate(${(i * 37) % 70 - 35})`}>
              <rect x="-9" y="-6" width="18" height="12" rx="2" fill={COLORES[i % COLORES.length]} stroke="#00000014" />
              <path d="M0 3.6c-2-1.5-3.6-2.9-3.6-4.5 0-1.1.9-2 2-2 .7 0 1.3.4 1.6 1 .3-.6.9-1 1.6-1 1.1 0 2 .9 2 2 0 1.6-1.6 3-3.6 4.5z" fill="#b7505f" />
            </g>
          );
        })}
        {/* brillo del vidrio */}
        <path d="M30 60 C28 80 28 104 32 124" stroke="#ffffffcc" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M40 40 C36 46 34 52 33 56" stroke="#ffffffaa" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
      <span className="frasco-etiqueta">{quedan ? `${quedan} ${quedan === 1 ? 'razón' : 'razones'}` : '♥'}</span>
    </button>
  );
}

export default function Razones({ texto, n }) {
  const { intro, razones } = useMemo(() => partirRazones(texto), [texto]);
  const clave = `adviento-razones-${n}`;
  const [abiertas, setAbiertas] = useState(() => {
    try { return Math.min(razones.length, Number(memoria.getItem(clave)) || 0); } catch { return 0; }
  });
  const [sacando, setSacando] = useState(false);
  const total = razones.length;
  const quedan = total - abiertas;

  useEffect(() => { try { memoria.setItem(clave, String(abiertas)); } catch { /* nada */ } }, [abiertas]);

  if (total < 2) return <TextoEscrito texto={texto} className="mensaje" firma="Con amor, Erick" />;

  function sacar() {
    if (!quedan || sacando) return;
    setSacando(true);
    sonidoPop(abiertas);
    if (navigator.vibrate) navigator.vibrate(18);
    setTimeout(() => { setAbiertas((a) => a + 1); setSacando(false); }, 420);
  }

  const actual = abiertas > 0 ? abiertas - 1 : -1;

  return (
    <section className="razones" aria-label={`${total} razones para amarte`}>
      {intro.length > 0 && (
        <div className="razones-intro">
          {intro.map((l, i) => <p key={i} className={i === 0 && l.endsWith(':') ? 'razones-saludo' : undefined}>{l}</p>)}
        </div>
      )}
      <div className="razones-escena">
        <Frasco quedan={quedan} total={total} sacando={sacando} onSacar={sacar} />
        <div className="razones-lado">
          {actual >= 0 ? (
            <article key={actual} className="razon-grande" style={{ '--color': COLORES[actual % COLORES.length], '--giro': `${(actual % 2 ? 1 : -1) * (2 + (actual % 3))}deg` }}>
              <span className="razon-num">Nº {actual + 1}</span>
              <p>{razones[actual]}</p>
            </article>
          ) : (
            <p className="razones-pista">Toca el frasco<br />y saca tu primera razón ♥</p>
          )}
          <p className="razones-cuenta num" aria-live="polite">{abiertas} de {total}</p>
        </div>
      </div>
      {quedan > 0 && abiertas > 0 && <button className="enlace razones-todas" onClick={() => setAbiertas(total)}>Ver todas de una vez</button>}

      {abiertas > 1 && (
        <ol className="muro-razones">
          {razones.slice(0, abiertas).map((r, i) => (
            <li key={i} style={{ '--color': COLORES[i % COLORES.length], '--giro': `${((i * 53) % 9) - 4}deg`, animationDelay: `${Math.max(0, i - abiertas + 2) * 80}ms` }}>
              <span className="razon-num">Nº {i + 1}</span>
              {r}
            </li>
          ))}
        </ol>
      )}

      {quedan === 0 && (
        <div className="razones-final">
          <p>Estas son {total}… pero la verdad es que no me alcanzan los números.</p>
          <p className="firma-carta">Con amor, Erick</p>
          <button className="enlace" onClick={() => setAbiertas(0)}>Volver a llenar el frasco</button>
        </div>
      )}
    </section>
  );
}
