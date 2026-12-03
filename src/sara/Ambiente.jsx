import { useMemo } from 'react';

// Ambientaciones del regalo: partículas que caen + guirnalda ilustrada arriba.
// Todo es SVG/CSS propio, liviano y respeta "reducir movimiento".
export const AMBIENTES = [
  { id: 'clasico', nombre: 'Clásico', desc: 'Papel y lacre' },
  { id: 'flores', nombre: 'Florido', desc: 'Pétalos que caen' },
  { id: 'corazones', nombre: 'Romántico', desc: 'Corazones flotando' },
  { id: 'estrellas', nombre: 'Noche de estrellas', desc: 'Cielo que brilla' },
  { id: 'navidad', nombre: 'Navidad', desc: 'Nieve y acebo' },
  { id: 'anonuevo', nombre: 'Año nuevo', desc: 'Confeti dorado' },
];

const POR_DEFECTO = { 1: 'flores', 16: 'navidad', 23: 'anonuevo' };
export const ambienteDe = (n, elegido) => elegido || POR_DEFECTO[n] || 'clasico';

const CANTIDAD = { flores: 16, corazones: 12, estrellas: 26, navidad: 28, anonuevo: 30 };
const COLORES_CONFETI = ['#d6ac78', '#b7797c', '#f3e7dc', '#7a1f2b', '#e9c46a'];

function Particula({ tipo, i }) {
  const s = useMemo(() => {
    const r = (a, b) => a + Math.random() * (b - a);
    return {
      left: `${r(-5, 100)}%`,
      animationDelay: `${r(-12, 0)}s`,
      animationDuration: `${tipo === 'estrellas' ? r(2, 5) : r(7, 14)}s`,
      top: tipo === 'estrellas' ? `${r(0, 100)}%` : undefined,
      '--giro': `${r(-220, 220)}deg`,
      '--vaiven': `${r(-40, 40)}px`,
      '--tam': `${tipo === 'estrellas' ? r(2, 4) : tipo === 'navidad' ? r(4, 9) : r(10, 18)}px`,
      '--color': tipo === 'anonuevo' ? COLORES_CONFETI[i % COLORES_CONFETI.length] : undefined,
    };
  }, [tipo, i]);

  if (tipo === 'flores') {
    return (
      <svg className="particula petalo" style={s} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 1 C15 5 17 11 10 19 C3 11 5 5 10 1Z" fill={i % 3 ? 'var(--amb-petalo)' : 'var(--amb-petalo2)'} />
        <path d="M10 4 L10 15" stroke="#ffffff55" strokeWidth="0.8" />
      </svg>
    );
  }
  if (tipo === 'corazones') {
    return (
      <svg className="particula flotar" style={s} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.8 3.7 4.2 7.3C19.5 16.4 12 21 12 21z" fill="var(--amb-acento)" opacity=".55" />
      </svg>
    );
  }
  return <span className={`particula ${tipo === 'estrellas' ? 'brillo' : tipo === 'navidad' ? 'nieve' : 'confeti'}`} style={s} aria-hidden="true" />;
}

export function Particulas({ tipo }) {
  if (!CANTIDAD[tipo]) return null;
  return (
    <div className="particulas" aria-hidden="true">
      {Array.from({ length: CANTIDAD[tipo] }, (_, i) => <Particula key={i} tipo={tipo} i={i} />)}
    </div>
  );
}

// Flor de cinco pétalos dibujada a mano (SVG)
const Flor = ({ x, y, r = 1, color, centro = '#e9c46a', giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${r})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="0" cy="-7" rx="5" ry="7.5" fill={color} transform={`rotate(${a})`} />
    ))}
    <circle r="3.6" fill={centro} />
  </g>
);
const Hoja = ({ x, y, giro, escala = 1 }) => (
  <path d="M0 0 C6 -6 14 -6 20 0 C14 6 6 6 0 0Z" fill="var(--amb-hoja)" transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`} />
);

export function Guirnalda({ tipo }) {
  if (tipo === 'flores') {
    return (
      <svg className="guirnalda" viewBox="0 0 360 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path d="M-10 18 C60 48 120 8 180 30 C240 52 300 10 370 26" fill="none" stroke="var(--amb-hoja)" strokeWidth="2" />
        <Hoja x={20} y={26} giro={-20} /><Hoja x={96} y={24} giro={200} escala={0.9} /><Hoja x={150} y={26} giro={-35} />
        <Hoja x={214} y={40} giro={160} /><Hoja x={280} y={22} giro={-15} escala={0.9} /><Hoja x={330} y={20} giro={190} />
        <Flor x={46} y={30} color="var(--amb-petalo)" giro={10} />
        <Flor x={122} y={22} r={0.8} color="var(--amb-petalo2)" giro={30} />
        <Flor x={180} y={32} r={1.25} color="var(--amb-petalo)" />
        <Flor x={244} y={40} r={0.85} color="var(--amb-petalo2)" giro={-20} />
        <Flor x={312} y={22} color="var(--amb-petalo)" giro={45} />
        <circle cx="84" cy="34" r="2.6" fill="var(--amb-petalo2)" /><circle cx="272" cy="30" r="2.4" fill="var(--amb-petalo)" />
      </svg>
    );
  }
  if (tipo === 'navidad') {
    const acebo = (x, y, g) => (
      <g transform={`translate(${x} ${y}) rotate(${g})`} key={`${x}`}>
        <path d="M0 0 c4-6 10-4 12-10 c2 6 8 4 12 10 c-4 2-6 6-12 6 c-6 0-8-4-12-6z" fill="#3f6b4a" transform="rotate(-25)" />
        <path d="M0 0 c4-6 10-4 12-10 c2 6 8 4 12 10 c-4 2-6 6-12 6 c-6 0-8-4-12-6z" fill="#2f5a3b" transform="rotate(205)" />
        <circle cx="2" cy="-2" r="3.4" fill="#a3242f" /><circle cx="-4" cy="2" r="3" fill="#b8323c" />
      </g>
    );
    return (
      <svg className="guirnalda" viewBox="0 0 360 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path d="M-10 14 C80 40 160 6 220 26 C280 44 320 14 370 20" fill="none" stroke="#d6ac78" strokeWidth="1.5" strokeDasharray="2 5" />
        {[[40, 24, 0], [140, 20, 20], [230, 30, -10], [320, 20, 15]].map(([x, y, g]) => acebo(x, y, g))}
      </svg>
    );
  }
  return null;
}
