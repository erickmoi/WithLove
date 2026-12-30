import { memoria } from './memoria.js';
import { useState } from 'react';
import { Gift, Sparkles } from 'lucide-react';
import { sonidoCampanas, sonidoPapel, sonidoAcierto, sonidoTic } from './sonido.js';

// ===== Día 16 · 25 dic · Nuestra Navidad =====

const LUCES = [
  [100, 74], [86, 96], [116, 98], [74, 122], [100, 120], [128, 124], [62, 148], [88, 146], [114, 150], [140, 146],
  [54, 174], [80, 172], [106, 176], [132, 172], [152, 176],
];
const COLOR_LUZ = ['#ffcf4d', '#ff5d6c', '#6fd3ff', '#9dff8a', '#ffa64d'];

// Árbol que Sara enciende tocando la estrella
export function ArbolNavidad({ n = 16 }) {
  const clave = `adviento-arbol-${n}`;
  const [encendido, setEncendido] = useState(() => { try { return memoria.getItem(clave) === '1'; } catch { return false; } });
  function encender() {
    if (encendido) { sonidoCampanas(); return; }
    sonidoCampanas();
    navigator.vibrate?.([20, 40, 20]);
    setEncendido(true);
    try { memoria.setItem(clave, '1'); } catch { /* nada */ }
  }
  return (
    <div className={`arbol-escena ${encendido ? 'encendido' : ''}`}>
      <button className="arbol-boton" onClick={encender} aria-label={encendido ? 'Árbol encendido. Tócalo para oír las campanas' : 'Toca la estrella para encender el árbol'}>
        <svg viewBox="0 0 200 240" aria-hidden="true">
          <ellipse cx="100" cy="226" rx="70" ry="8" fill="#0000001f" />
          <rect x="90" y="196" width="20" height="26" rx="3" fill="#7a4b2a" />
          <path d="M100 40 L150 110 H128 L166 164 H136 L178 206 H22 L64 164 H34 L72 110 H50 Z" fill="#2f6b45" />
          <path d="M100 40 L150 110 H128 L166 164 H136 L178 206 H100 Z" fill="#285c3b" />
          <path className="guirnalda-arbol" d="M68 104 Q100 120 132 104 M52 154 Q100 176 148 154 M40 196 Q100 214 160 196" fill="none" stroke="#e9c46a" strokeWidth="2.4" strokeLinecap="round" />
          {LUCES.map(([x, y], i) => (
            <circle key={i} className="luz-arbol" cx={x} cy={y} r="4.6" fill={COLOR_LUZ[i % COLOR_LUZ.length]} style={{ '--i': i, '--c': COLOR_LUZ[i % COLOR_LUZ.length] }} />
          ))}
          <g className="estrella-arbol" transform="translate(100 34)">
            <circle className="halo-estrella" r="22" fill="#ffd96a" />
            <path d="M0 -18 L5.3 -6 L18 -5.6 L8 2.6 L11.4 15 L0 8 L-11.4 15 L-8 2.6 L-18 -5.6 L-5.3 -6 Z" fill="#ffcf4d" stroke="#d99a2b" strokeWidth="1.4" />
          </g>
          <g transform="translate(36 204)"><rect width="28" height="20" rx="2" fill="#b8323c" /><rect x="12" width="4" height="20" fill="#e9c46a" /></g>
          <g transform="translate(138 200)"><rect width="30" height="24" rx="2" fill="#2f5aa8" /><rect x="13" width="4" height="24" fill="#f3e7dc" /><rect y="10" width="30" height="4" fill="#f3e7dc" /></g>
        </svg>
      </button>
      <p className="arbol-pista">{encendido ? '¡Feliz Navidad, mi amor! 🎄' : 'Toca la estrella para encender nuestro árbol'}</p>
    </div>
  );
}

// El regalo que se desenvuelve: moño → papel (3 jalones) → tapa → sorpresa
export function RegaloEnvuelto({ fisico, n = 16 }) {
  const clave = `adviento-regalo-${n}`;
  const [paso, setPaso] = useState(() => { try { return Number(memoria.getItem(clave)) || 0; } catch { return 0; } });
  const avanzar = (p) => { setPaso(p); try { memoria.setItem(clave, String(p)); } catch { /* nada */ } };
  const abierto = paso >= 5;
  function tocar() {
    if (abierto) return;
    navigator.vibrate?.(15);
    if (paso === 0) { sonidoTic(); avanzar(1); return; }       // se desata el moño
    if (paso < 4) { sonidoPapel(); avanzar(paso + 1); return; } // se rasga el papel
    sonidoAcierto(); setTimeout(sonidoCampanas, 350); avanzar(5); // se abre la tapa
  }
  const textos = ['Toca el moño para desatarlo', 'Ahora rompe el papel (jala 3 veces)', 'Un poco más…', '¡Ya casi!', 'Abre la caja', ''];
  return (
    <div className={`regalo-navidad paso-${paso}`}>
      {!abierto && (
        <button className="caja-regalo" onClick={tocar} aria-label={textos[paso]}>
          <span className="caja-base" aria-hidden="true" />
          <span className="caja-tapa" aria-hidden="true" />
          {[0, 1, 2].map((k) => <span key={k} className={`papel papel-${k} ${paso > k + 1 ? 'roto' : ''}`} aria-hidden="true" />)}
          <span className="liston-v" aria-hidden="true" />
          <span className="liston-h" aria-hidden="true" />
          <span className="mono" aria-hidden="true"><i /><i /><b /></span>
        </button>
      )}
      {!abierto && <p className="regalo-pista" key={paso}>{textos[paso]}</p>}
      {abierto && (
        <div className="regalo-sorpresa">
          <div className="destellos-regalo" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--a': `${i * 26}deg`, '--c': ['#ffcf4d', '#ff5d6c', '#6fd3ff', '#9dff8a'][i % 4] }} />)}</div>
          <p className="eyebrow">Tu regalo de Navidad</p>
          {fisico?.imagen && <img className="regalo-foto" src={fisico.imagen} alt="Tu regalo de Navidad" />}
          <p className="regalo-texto"><Gift size={20} aria-hidden="true" /> {fisico?.pista || 'Este no cabe en la pantalla: te lo doy en persona, con un abrazo bien largo.'}</p>
          <button className="btn btn-borde btn-chico" onClick={() => { sonidoTic(); avanzar(0); }}><Sparkles size={14} aria-hidden="true" /> Envolverlo otra vez</button>
        </div>
      )}
    </div>
  );
}
