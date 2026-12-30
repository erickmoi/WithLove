import { memoria } from './memoria.js';
import { useEffect, useRef, useState } from 'react';
import { sonidoCampanas, sonidoPop, sonidoAplausos, sonidoTic } from './sonido.js';
import { FuegosArtificiales } from './Nochebuena.jsx';

// ===== Día 23 · 1 ene · 12 uvas, 12 campanadas: 12 cosas que quiero contigo en 2027 =====

export const QUIERO_DEFECTO = [
  'Despertar contigo muchos domingos sin prisa',
  'Conocer un lugar nuevo juntos',
  'Reírnos hasta que nos duela la panza',
  'Cocinar algo rico (aunque se nos queme)',
  'Ver el atardecer en la playa',
  'Seguir haciéndote sentir la más querida',
  'Celebrar tus logros como si fueran míos',
  'Bailar contigo aunque no sepamos',
  'Cuidarte cuando estés cansada',
  'Hacer realidad al menos uno de tus sueños',
  'Llenar este año de fotos nuestras',
  'Llegar al próximo 31 de diciembre más enamorados',
];
export function partirUvas(texto = '') {
  const items = [];
  const nota = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*quiero\s*:\s*(.+)$/i);
    if (m) items.push(m[1].trim()); else nota.push(l);
  });
  const lista = items.length ? items : QUIERO_DEFECTO;
  return { quiero: Array.from({ length: 12 }, (_, i) => lista[i] || QUIERO_DEFECTO[i]), nota: nota.join('\n').trim() };
}

const guardado = (k) => { try { return Number(memoria.getItem(k)) || 0; } catch { return 0; } };
const guardar = (k, v) => { try { memoria.setItem(k, String(v)); } catch { /* nada */ } };
// posiciones de las 12 uvas en el racimo
const RACIMO = [[60, 20], [84, 20], [108, 22], [48, 42], [72, 42], [96, 42], [120, 44], [60, 64], [84, 64], [108, 66], [72, 86], [96, 86]];

export default function DoceUvas({ quiero = QUIERO_DEFECTO, n = 23 }) {
  const clave = `adviento-uvas-${n}`;
  const [comidas, setComidas] = useState(() => Math.min(12, guardado(clave)));
  const [mordida, setMordida] = useState(-1);
  const [auto, setAuto] = useState(false);
  const [fuegos, setFuegos] = useState(false);
  const [brindis, setBrindis] = useState(0);
  const t = useRef(null);
  const todas = comidas >= 12;

  function comer() {
    setComidas((c) => {
      if (c >= 12) return c;
      const k = c + 1;
      setMordida(c); setTimeout(() => setMordida(-1), 500);
      sonidoCampanas(); setTimeout(() => sonidoPop(c % 8), 120); navigator.vibrate?.(14);
      guardar(clave, k);
      if (k === 12) { setTimeout(() => { setFuegos(true); sonidoAplausos(1); }, 700); setAuto(false); }
      return k;
    });
  }
  useEffect(() => {
    if (!auto) return undefined;
    t.current = setInterval(comer, 1100);
    return () => clearInterval(t.current);
  }, [auto]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="uvas-escena">
      <div className="reloj-campanadas" aria-hidden="true">
        <span className="campanada-num" key={comidas}>{todas ? '¡2027!' : comidas ? `${comidas}ª campanada` : '12 campanadas'}</span>
        <div className="campanas-fila">{Array.from({ length: 12 }, (_, i) => <i key={i} className={i < comidas ? 'sono' : ''} style={{ '--i': i }} />)}</div>
      </div>
      <div className="copa-uvas">
        <svg viewBox="0 0 180 150" role="group" aria-label={`Racimo de uvas: ${12 - comidas} por comer`}>
          <path d="M90 2c0 8-2 12-6 14" stroke="#6b8f4e" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M92 8c10-8 26-6 30 2-10 6-22 6-30-2z" fill="#8bb26a" />
          {RACIMO.map(([x, y], i) => (
            <g key={i} className={`uva ${i < comidas ? 'comida' : ''} ${mordida === i ? 'mordiendo' : ''} ${i === comidas && !todas ? 'siguiente' : ''}`}>
              <circle cx={x} cy={y + 24} r="13" fill="url(#uvaG)" />
              <ellipse cx={x - 4} cy={y + 19} rx="3.5" ry="2.4" fill="#fff" opacity=".55" />
            </g>
          ))}
          <defs><radialGradient id="uvaG" cx=".35" cy=".3"><stop offset="0" stopColor="#d9c3ff" /><stop offset=".5" stopColor="#8a4fd1" /><stop offset="1" stopColor="#4b1f84" /></radialGradient></defs>
        </svg>
        {!todas && <button className="btn-uva" onClick={comer} disabled={auto}>🍇 Comer la uva {comidas + 1}</button>}
        {!todas && comidas === 0 && <button className="btn-uva secundario" onClick={() => { sonidoTic(); setAuto(true); }}>🔔 Que suenen las 12 campanadas</button>}
      </div>

      <ol className="lista-quiero">
        {quiero.map((q, i) => (
          <li key={i} className={i < comidas ? 'revelado' : ''} style={{ '--i': i }}>
            <span className="num-uva">{i + 1}</span>
            <span className="texto-quiero">{i < comidas ? q : '· · ·'}</span>
          </li>
        ))}
      </ol>

      {todas && (
        <div className="brindis">
          <p className="brindis-titulo">¡Feliz 2027, mi amor!</p>
          <button className={`copas ${brindis ? 'chocan' : ''}`} key={brindis} onClick={() => { sonidoCampanas(); navigator.vibrate?.(20); setBrindis((b) => b + 1); }} aria-label="Brindar">
            <span className="copa c1" aria-hidden="true">🥂</span>
            <span className="chispa-brindis" aria-hidden="true">✨</span>
          </button>
          <p className="brindis-pista">Toca las copas para brindar · <button className="link-fuegos" onClick={() => setFuegos(true)}>ver fuegos otra vez</button></p>
        </div>
      )}
      {fuegos && <FuegosArtificiales texto="¡Feliz 2027, mi amor!" onFin={() => setFuegos(false)} />}
    </div>
  );
}
