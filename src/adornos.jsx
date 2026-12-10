import { useEffect, useState } from 'react';

// Adornos románticos dibujados a mano en SVG (sin imágenes externas).
// Las líneas en color de fondo "tallan" los pétalos para que la silueta se lea como una rosa real.

export function Rosa({ className = '', style, color = 'currentColor', corte = 'var(--bg)' }) {
  return (
    <svg className={className} style={style} viewBox="0 0 120 210" aria-hidden="true">
      {/* tallo y espinas */}
      <path d="M60 84 C57 118 66 152 55 206" fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M58.5 104 l-6 -3 l5.5 -1.2z M61.5 140 l6 -2.6 l-5 -1.8z M58 176 l-6 -2 l5.2 -2z" fill={color} />
      {/* hojas con nervio */}
      <path d="M60 122 C44 108 26 114 18 128 C34 136 50 134 60 122Z" fill={color} />
      <path d="M58 123 C46 121 34 124 24 128" fill="none" stroke={corte} strokeWidth="1.3" />
      <path d="M59 158 C76 142 94 148 102 162 C86 170 70 168 59 158Z" fill={color} />
      <path d="M61 159 C73 157 86 159 96 162" fill="none" stroke={corte} strokeWidth="1.3" />
      {/* sépalos */}
      <path d="M46 78 C52 84 56 86 60 92 C64 86 68 84 76 78 C68 80 64 82 60 84 C56 82 52 80 46 78Z" fill={color} />
      {/* flor */}
      <path d="M28 54 C22 34 36 14 60 16 C86 14 100 34 93 55 C88 74 74 86 60 86 C46 86 32 74 28 54Z" fill={color} />
      <g fill="none" stroke={corte} strokeLinecap="round">
        <path d="M40 50 C42 34 58 26 72 33" strokeWidth="2.6" />
        <path d="M46 59 C49 46 63 42 73 50 C78 55 74 64 66 64" strokeWidth="2.4" />
        <path d="M55 52 C58 48 64 49 64 54" strokeWidth="2" />
        <path d="M34 60 C40 74 58 80 80 68" strokeWidth="2.4" />
        <path d="M84 40 C90 48 89 58 84 64" strokeWidth="2.2" />
        <path d="M31 44 C30 38 32 32 36 28" strokeWidth="2" />
      </g>
    </svg>
  );
}

// Ramo ilustrado (se muestra si el regalo físico es un ramo y aún no subiste foto)
const Capullo = ({ x, y, r = 1, c1, c2 }) => (
  <g transform={`translate(${x} ${y}) scale(${r})`}>
    <path d="M-22 0 C-26 -18 -12 -32 0 -31 C14 -32 27 -18 22 0 C18 14 8 20 0 20 C-8 20 -18 14 -22 0Z" fill={c1} />
    <path d="M-12 -4 C-11 -16 2 -22 12 -15 M-8 4 C-4 -6 8 -7 12 0 C14 6 8 10 2 9 M-16 6 C-10 16 6 18 18 9" fill="none" stroke={c2} strokeWidth="2.2" strokeLinecap="round" />
  </g>
);

export function RamoIlustrado({ className = '' }) {
  const p = ['#e8a3ad', '#c45d70', '#f3c6c9', '#d98292', '#b7505f'];
  return (
    <svg className={className} viewBox="0 0 240 230" role="img" aria-label="Ilustración de un ramo de rosas">
      {/* hojas de fondo */}
      {[[60, 92, -40], [180, 92, 40], [92, 60, -15], [150, 58, 18], [120, 50, 0]].map(([x, y, g], i) => (
        <path key={i} d="M0 0 C-10 -22 -4 -42 0 -54 C4 -42 10 -22 0 0Z" fill={i % 2 ? '#7f9e7a' : '#94b28e'} transform={`translate(${x} ${y + 20}) rotate(${g})`} />
      ))}
      {/* rosas */}
      <Capullo x={82} y={98} r={1.05} c1={p[0]} c2="#f8e1e3" />
      <Capullo x={158} y={98} r={1.05} c1={p[3]} c2="#f7d4d9" />
      <Capullo x={120} y={78} r={1.2} c1={p[1]} c2="#f1b9c2" />
      <Capullo x={100} y={128} r={0.95} c1={p[2]} c2="#fdf0f1" />
      <Capullo x={142} y={128} r={0.95} c1={p[4]} c2="#eaa6b1" />
      {/* florecitas de relleno */}
      {[[60, 126], [184, 124], [120, 142], [70, 70], [172, 68]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="0" cy="-4.5" r="3.6" fill="#fdf6f0" transform={`rotate(${a})`} />)}<circle r="2.4" fill="#e9c46a" /></g>
      ))}
      {/* papel kraft */}
      <path d="M46 132 L120 226 L194 132 C170 148 150 152 120 152 C90 152 70 148 46 132Z" fill="#d8b98f" />
      <path d="M46 132 L120 226 L104 150 C82 148 62 142 46 132Z" fill="#c9a679" />
      <path d="M194 132 L120 226 L136 150 C158 148 178 142 194 132Z" fill="#e3c7a1" />
      {/* lazo */}
      <path d="M120 186 C104 172 90 176 92 188 C94 198 108 196 120 188 C132 196 146 198 148 188 C150 176 136 172 120 186Z" fill="#7a1f2b" />
      <path d="M116 188 L106 214 L114 210 L118 216 L120 190 Z M124 188 L134 214 L126 210 L122 216 L120 190Z" fill="#7a1f2b" />
      <circle cx="120" cy="188" r="5" fill="#962b39" />
    </svg>
  );
}

export function Separador() {
  return (
    <div className="separador" aria-hidden="true">
      <span />
      <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 21.6C6.6 17.5 2 13.6 2 8.6 2 5.4 4.5 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.5 3 22 5.4 22 8.6c0 5-4.6 8.9-10 13z" fill="currentColor" /></svg>
      <span />
    </div>
  );
}

// Sobre con carta asomándose (regalo físico de días de carta sin foto)
export function CartaIlustrada({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 240 190" role="img" aria-label="Ilustración de una carta en su sobre">
      <rect x="30" y="70" width="180" height="110" rx="6" fill="#e9d9c2" />
      <g className="carta-asoma">
        <rect x="46" y="18" width="148" height="120" rx="3" fill="#fffaf2" stroke="#e3d2b8" />
        {[40, 56, 72, 88, 104].map((y, i) => <path key={y} d={`M60 ${y} C90 ${y - 4} 120 ${y + 4} ${i === 4 ? 140 : 180} ${y}`} fill="none" stroke="#3a4f86" strokeOpacity=".55" strokeWidth="1.6" strokeLinecap="round" />)}
        <path d="M150 120c-3-2.3-5.6-4.4-5.6-7 0-1.7 1.3-3 3-3 1.1 0 2.1.6 2.6 1.5.5-.9 1.5-1.5 2.6-1.5 1.7 0 3 1.3 3 3 0 2.6-2.6 4.7-5.6 7z" fill="#b7505f" />
      </g>
      <path d="M30 76 L120 136 L210 76 L210 174 Q210 180 204 180 L36 180 Q30 180 30 174Z" fill="#f2e6d3" />
      <path d="M30 180 L104 124 M210 180 L136 124" stroke="#e0ccae" strokeWidth="1.5" />
      <path d="M120 152c-7-5.3-13-10-13-16 0-3.9 3.1-7 7-7 2.6 0 4.8 1.4 6 3.4 1.2-2 3.4-3.4 6-3.4 3.9 0 7 3.1 7 7 0 6-6 10.7-13 16z" fill="#7a1f2b" />
      <path d="M120 147c-4-3-7.4-5.8-7.4-9.2" fill="none" stroke="#ffffff55" strokeWidth="1.2" strokeDasharray="1.6 1.4" />
    </svg>
  );
}

// Texto que se escribe solo, como tinta sobre papel. Tocar lo muestra completo.
export function TextoEscrito({ texto, className = '', firma }) {
  const reducido = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [n, setN] = useState(reducido ? texto.length : 0);
  useEffect(() => {
    if (n >= texto.length) return;
    const paso = Math.max(1, Math.ceil(texto.length / 260)); // ~7 s como máximo
    const id = setTimeout(() => setN((x) => Math.min(texto.length, x + paso)), 26);
    return () => clearTimeout(id);
  }, [n, texto]);
  const completo = n >= texto.length;
  return (
    <>
      <p className={className} onClick={() => setN(texto.length)} aria-label={texto} title={completo ? undefined : 'Toca para ver todo'}>
        <span aria-hidden="true">{texto.slice(0, n)}</span>
        {!completo && <span className="pluma-cursor" aria-hidden="true" />}
      </p>
      {completo && firma && <p className="firma-carta">{firma}</p>}
    </>
  );
}

// Cajita de tratamiento animada: la tapa se abre, sale el blíster y suben corazones.
export function CajitaTratamiento({ className = '' }) {
  return (
    <svg className={`cajita ${className}`} viewBox="0 0 240 220" role="img" aria-label="Ilustración de la cajita de tu tratamiento, con corazones">
      <g className="cajita-corazones">
        {[[96, 70, 0], [124, 56, 0.25], [150, 72, 0.5], [110, 46, 0.75]].map(([x, y, d], i) => (
          <path key={i} style={{ animationDelay: `${1.4 + d}s` }} transform={`translate(${x} ${y})`} d="M0 10c-4-3-7.5-5.8-7.5-9.2 0-2.3 1.8-4.1 4.1-4.1 1.4 0 2.6.7 3.4 1.8.8-1.1 2-1.8 3.4-1.8 2.3 0 4.1 1.8 4.1 4.1C7.5 4.2 4 7 0 10z" fill={i % 2 ? '#e8a3ad' : '#b7505f'} />
        ))}
      </g>
      <g className="cajita-blister">
        <rect x="78" y="74" width="84" height="64" rx="6" fill="#eef1f4" stroke="#c9d1da" />
        {[0, 1, 2].map((c) => [0, 1].map((f) => <ellipse key={`${c}${f}`} cx={96 + c * 24} cy={92 + f * 26} rx="9" ry="6" fill="#fff" stroke="#c9d1da" />))}
      </g>
      {/* caja */}
      <path d="M58 112 L182 112 L182 196 Q182 204 174 204 L66 204 Q58 204 58 196Z" fill="#fffaf5" stroke="#e3d6c6" strokeWidth="1.5" />
      <rect x="58" y="112" width="124" height="22" fill="#8fbfb0" />
      <rect x="58" y="134" width="124" height="4" fill="#e8a3ad" />
      <text x="120" y="164" textAnchor="middle" fontSize="13" fill="#5a463a" fontFamily="Gloock, serif">Tu tratamiento</text>
      <text x="120" y="182" textAnchor="middle" fontSize="9.5" fill="#7d6655" fontFamily="Atkinson Hyperlegible, sans-serif" letterSpacing="1.5">30 DÍAS · CON AMOR</text>
      <path d="M120 196c-3-2.3-5.6-4.4-5.6-7 0-1.7 1.3-3 3-3 1.1 0 2.1.6 2.6 1.5.5-.9 1.5-1.5 2.6-1.5 1.7 0 3 1.3 3 3 0 2.6-2.6 4.7-5.6 7z" fill="#b7505f" />
      {/* tapa */}
      <g className="cajita-tapa">
        <path d="M54 100 L186 100 L186 114 L54 114Z" fill="#7aa999" />
        <path d="M54 100 L186 100 L176 90 L64 90Z" fill="#a8cfc2" />
      </g>
    </svg>
  );
}
