import { useEffect, useRef, useState } from 'react';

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
const Capullo = ({ x, y, r = 1, c1, c2, d = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${r})`}>
    <g className="pieza" style={{ '--d': `${d}s` }}>
      <path d="M-22 0 C-26 -18 -12 -32 0 -31 C14 -32 27 -18 22 0 C18 14 8 20 0 20 C-8 20 -18 14 -22 0Z" fill={c1} />
      <path d="M-12 -4 C-11 -16 2 -22 12 -15 M-8 4 C-4 -6 8 -7 12 0 C14 6 8 10 2 9 M-16 6 C-10 16 6 18 18 9" fill="none" stroke={c2} strokeWidth="2.2" strokeLinecap="round" />
    </g>
  </g>
);

export function RamoIlustrado({ className = '' }) {
  const p = ['#e8a3ad', '#c45d70', '#f3c6c9', '#d98292', '#b7505f'];
  return (
    <svg className={className} viewBox="0 0 240 230" role="img" aria-label="Ilustración de un ramo de rosas">
      {/* hojas de fondo */}
      {[[60, 92, -40], [180, 92, 40], [92, 60, -15], [150, 58, 18], [120, 50, 0]].map(([x, y, g], i) => (
        <g key={i} transform={`translate(${x} ${y + 20}) rotate(${g})`}><path className="pieza" style={{ '--d': `${0.35 + i * 0.12}s` }} d="M0 0 C-10 -22 -4 -42 0 -54 C4 -42 10 -22 0 0Z" fill={i % 2 ? '#7f9e7a' : '#94b28e'} /></g>
      ))}
      {/* rosas */}
      <Capullo x={82} y={98} r={1.05} c1={p[0]} c2="#f8e1e3" d={1.0} />
      <Capullo x={158} y={98} r={1.05} c1={p[3]} c2="#f7d4d9" d={1.25} />
      <Capullo x={120} y={78} r={1.2} c1={p[1]} c2="#f1b9c2" d={1.5} />
      <Capullo x={100} y={128} r={0.95} c1={p[2]} c2="#fdf0f1" d={1.75} />
      <Capullo x={142} y={128} r={0.95} c1={p[4]} c2="#eaa6b1" d={2.0} />
      {/* florecitas de relleno */}
      {[[60, 126], [184, 124], [120, 142], [70, 70], [172, 68]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><g className="pieza" style={{ '--d': `${2.2 + i * 0.1}s` }}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="0" cy="-4.5" r="3.6" fill="#fdf6f0" transform={`rotate(${a})`} />)}<circle r="2.4" fill="#e9c46a" /></g></g>
      ))}
      {/* papel kraft */}
      <g className="pieza-papel">
      <path d="M46 132 L120 226 L194 132 C170 148 150 152 120 152 C90 152 70 148 46 132Z" fill="#d8b98f" />
      <path d="M46 132 L120 226 L104 150 C82 148 62 142 46 132Z" fill="#c9a679" />
      <path d="M194 132 L120 226 L136 150 C158 148 178 142 194 132Z" fill="#e3c7a1" />
      </g>
      {/* lazo */}
      <g className="pieza" style={{ '--d': '2.8s' }}>
      <path d="M120 186 C104 172 90 176 92 188 C94 198 108 196 120 188 C132 196 146 198 148 188 C150 176 136 172 120 186Z" fill="#7a1f2b" />
      <path d="M116 188 L106 214 L114 210 L118 216 L120 190 Z M124 188 L134 214 L126 210 L122 216 L120 190Z" fill="#7a1f2b" />
      <circle cx="120" cy="188" r="5" fill="#962b39" />
      </g>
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
export function TextoEscrito({ texto, className = '', firma, posdata }) {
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
      {completo && posdata && <p className="posdata">{posdata}</p>}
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

// Activa las animaciones solo cuando el elemento aparece en pantalla (así Sara las ve al bajar).
export function AlVerse({ children, className = '' }) {
  const ref = useRef();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return setVisible(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`al-verse ${visible ? 'visible' : ''} ${className}`}>{children}</div>;
}

// Contador animado de días juntos (aniversario)
export function ContadorJuntos({ desde, hasta }) {
  const total = Math.round((new Date(`${hasta}T12:00:00Z`) - new Date(`${desde}T12:00:00Z`)) / 864e5);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!(total > 0)) return;
    const t0 = performance.now();
    let id;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / 2400);
      setN(Math.round(total * (1 - (1 - k) ** 3)));
      if (k < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [total]);
  if (!(total > 0)) return null;
  return (
    <div className="contador-juntos" aria-label={`${total} días juntos`}>
      <svg className="contador-corazon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.6C6.6 17.5 2 13.6 2 8.6 2 5.4 4.5 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.5 3 22 5.4 22 8.6c0 5-4.6 8.9-10 13z" /></svg>
      <strong className="num" aria-hidden="true">{n}</strong>
      <span aria-hidden="true">días juntos <em>y contando…</em></span>
    </div>
  );
}

// Florecita para esquinas de tarjetas
const Florecita = ({ x, y, r = 1, c }) => (
  <g transform={`translate(${x} ${y}) scale(${r})`}>
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-6" rx="4.2" ry="6.4" fill={c} transform={`rotate(${a})`} />)}
    <circle r="3" fill="#e9c46a" />
  </g>
);
export function EsquinaFloral({ className = '' }) {
  return (
    <svg className={`esquina-floral ${className}`} viewBox="0 0 90 90" aria-hidden="true">
      <path d="M6 84 C10 50 30 24 84 8" fill="none" stroke="#8fae8b" strokeWidth="1.6" />
      <path d="M22 52 C12 46 10 36 14 30 C22 34 26 42 22 52Z M44 30 C40 20 44 12 50 10 C54 18 52 26 44 30Z" fill="#94b28e" />
      <Florecita x={14} y={72} r={1.1} c="#e8a3ad" />
      <Florecita x={34} y={40} r={0.8} c="#f3c6c9" />
      <Florecita x={66} y={16} r={1} c="#d98292" />
      <circle cx="54" cy="34" r="2.4" fill="#e8a3ad" /><circle cx="26" cy="60" r="2" fill="#f3c6c9" />
    </svg>
  );
}

// Estampilla con matasellos (cartas)
export function SelloPostal({ fecha }) {
  const f = fecha ? new Date(`${fecha}T12:00:00Z`).toLocaleDateString('es-SV', { day: 'numeric', month: 'short', timeZone: 'UTC' }).replace('.', '').toUpperCase() : '';
  return (
    <svg className="sello-postal" viewBox="0 0 120 92" aria-hidden="true">
      <g className="estampilla">
        <rect x="6" y="6" width="62" height="76" fill="#fffaf2" stroke="#e3d2b8" strokeWidth="1" />
        {Array.from({ length: 9 }, (_, i) => <circle key={`a${i}`} cx={6 + i * 7.75} cy="6" r="2.6" fill="var(--amb-fondo, #fbf4e6)" />)}
        {Array.from({ length: 9 }, (_, i) => <circle key={`b${i}`} cx={6 + i * 7.75} cy="82" r="2.6" fill="var(--amb-fondo, #fbf4e6)" />)}
        {Array.from({ length: 10 }, (_, i) => <circle key={`c${i}`} cx="6" cy={6 + i * 8.4} r="2.6" fill="var(--amb-fondo, #fbf4e6)" />)}
        {Array.from({ length: 10 }, (_, i) => <circle key={`d${i}`} cx="68" cy={6 + i * 8.4} r="2.6" fill="var(--amb-fondo, #fbf4e6)" />)}
        <rect x="12" y="12" width="50" height="52" fill="#f3c6c9" />
        <path d="M37 54c-8-6-14.5-11.6-14.5-18.2 0-4.5 3.5-8 8-8 2.8 0 5.2 1.4 6.5 3.6 1.3-2.2 3.7-3.6 6.5-3.6 4.5 0 8 3.5 8 8 0 6.6-6.5 12.2-14.5 18.2z" fill="#b7505f" />
        <text x="37" y="76" textAnchor="middle" fontSize="7" fill="#7a1f2b" fontFamily="Atkinson Hyperlegible, sans-serif" letterSpacing=".8">CORREO DEL AMOR</text>
      </g>
      <g className="matasellos" fill="none" stroke="#33497f" strokeOpacity=".7">
        <circle cx="74" cy="44" r="22" strokeWidth="1.6" />
        <circle cx="74" cy="44" r="17" strokeWidth=".8" />
        <text x="74" y="42" textAnchor="middle" fontSize="7.5" fill="#33497f" fillOpacity=".8" stroke="none" fontFamily="Atkinson Hyperlegible, sans-serif">{f}</text>
        <text x="74" y="51" textAnchor="middle" fontSize="6" fill="#33497f" fillOpacity=".8" stroke="none" fontFamily="Atkinson Hyperlegible, sans-serif">2026</text>
        {[0, 6, 12, 18].map((d) => <path key={d} d={`M92 ${36 + d} C100 ${32 + d} 108 ${40 + d} 118 ${36 + d}`} strokeWidth="1.4" />)}
      </g>
    </svg>
  );
}

// Esquinas caligráficas para la carta
export function Floritura({ className = '' }) {
  return (
    <svg className={`floritura ${className}`} viewBox="0 0 80 40" aria-hidden="true">
      <path d="M2 36 C10 10 30 4 44 14 C54 22 46 34 38 28 C32 23 40 14 50 16 C62 18 70 10 78 2" fill="none" stroke="var(--amb-tinta)" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M60 14c-1.6-1.2-3-2.3-3-3.7 0-.9.7-1.6 1.6-1.6.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.9 0 1.6.7 1.6 1.6 0 1.4-1.4 2.5-3 3.7z" fill="#b7505f" />
    </svg>
  );
}

// Lacre de cierre con inicial
export function Lacre({ letra = 'S' }) {
  return (
    <div className="lacre" aria-hidden="true">
      <svg viewBox="0 0 60 60"><path d="M30 4 C40 2 48 8 52 14 C58 18 58 28 56 34 C58 42 52 50 44 52 C38 58 26 58 20 54 C10 54 4 46 4 38 C0 30 4 20 10 16 C14 8 22 4 30 4Z" fill="#7a1f2b" /><circle cx="30" cy="30" r="17" fill="none" stroke="#ffffff40" strokeWidth="1.2" strokeDasharray="2 2" /></svg>
      <span>{letra}</span>
    </div>
  );
}

// Pétalos que caen y se quedan abajo, como un camino
export function PilaPetalos() {
  return (
    <div className="pila-petalos" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" style={{ left: `${(i * 37) % 96}%`, '--d': `${(i % 11) * 0.35}s`, '--g': `${(i * 47) % 180 - 90}deg`, '--y': `${(i * 13) % 26}px` }}>
          <path d="M10 1 C15 5 17 11 10 19 C3 11 5 5 10 1Z" fill={i % 3 ? '#e8a3ad' : '#f3c6c9'} />
        </svg>
      ))}
    </div>
  );
}

// Reloj del amor: las agujas dan vueltas (el tiempo vuela) y se detienen en el corazón de las 12.
export function RelojAmor() {
  return (
    <div className="reloj-amor" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="94" fill="var(--amb-esfera)" stroke="var(--amb-oro)" strokeWidth="5" />
        <circle cx="100" cy="100" r="84" fill="none" stroke="var(--amb-oro)" strokeOpacity=".4" strokeWidth="1" />
        {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? 'M100 18 V22' : 'M100 17 V27'} stroke="var(--amb-tinta)" strokeOpacity={i % 5 ? 0.35 : 0.8} strokeWidth={i % 5 ? 1 : 2.2} transform={`rotate(${i * 6} 100 100)`} />)}
        {[3, 6, 9].map((h) => <text key={h} x="100" y="44" textAnchor="middle" fontSize="15" fill="var(--amb-tinta)" fontFamily="Fraunces, serif" fontStyle="italic" transform={`rotate(${h * 30} 100 100) rotate(${-h * 30} 100 38)`}>{h}</text>)}
        <path className="reloj-corazon" d="M100 50c-6.4-4.8-11.8-9.3-11.8-14.6 0-3.6 2.9-6.4 6.4-6.4 2.3 0 4.3 1.2 5.4 3 1.1-1.8 3.1-3 5.4-3 3.5 0 6.4 2.8 6.4 6.4 0 5.3-5.4 9.8-11.8 14.6z" fill="#b7505f" />
        <text x="100" y="140" textAnchor="middle" fontSize="11" letterSpacing="2" fill="var(--amb-tinta)" fontFamily="IBM Plex Mono, monospace">24 H · TUYAS</text>
        <g className="reloj-hora"><path d="M100 100 V62" stroke="var(--amb-tinta)" strokeWidth="6" strokeLinecap="round" /></g>
        <g className="reloj-min"><path d="M100 100 V40" stroke="var(--amb-tinta)" strokeWidth="3.4" strokeLinecap="round" /></g>
        <g className="reloj-seg"><path d="M100 112 V34" stroke="#b7505f" strokeWidth="1.4" /><circle cx="100" cy="34" r="3" fill="#b7505f" /></g>
        <circle cx="100" cy="100" r="6" fill="var(--amb-oro)" /><circle cx="100" cy="100" r="2.4" fill="var(--amb-tinta)" />
      </svg>
    </div>
  );
}

const fechaLarga = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-SV', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const hoyISO = () => new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10);

// Vale dorado por un día entero; Sara elige la fecha (y qué quiere hacer) y queda reservada.
export function ValeDia({ eleccion: inicial, onReservar, vistaPrevia }) {
  const [eleccion, setEleccion] = useState(inicial || null);
  const [editando, setEditando] = useState(!inicial);
  const [fecha, setFecha] = useState(inicial?.fecha || '');
  const [deseos, setDeseos] = useState(inicial?.deseos || '');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const faltan = eleccion ? Math.round((new Date(`${eleccion.fecha}T12:00:00Z`) - new Date(`${hoyISO()}T12:00:00Z`)) / 864e5) : null;

  async function reservar(e) {
    e.preventDefault();
    if (!fecha) return setError('Elige un día en el calendario');
    setEnviando(true); setError('');
    try {
      const r = await onReservar({ fecha, deseos });
      setEleccion(r.eleccion || { fecha, deseos });
      setEditando(false);
    } catch (err) { setError(err.message); } finally { setEnviando(false); }
  }

  return (
    <div className={`vale ${eleccion && !editando ? 'reservado' : ''}`}>
      <div className="vale-cuerpo">
        <p className="vale-serie">Nº 001 · VÁLIDO DIC 2026 — DIC 2027</p>
        <p className="vale-titulo">Vale por<br /><em>un día entero</em><br />para ti</p>
        <ul className="vale-incluye">
          <li>Tú eliges el día</li><li>Tú eliges el plan</li><li>Yo me encargo de todo</li>
        </ul>
        {eleccion && !editando ? (
          <div className="vale-confirmado">
            <p className="vale-dia">{fechaLarga(eleccion.fecha)}</p>
            <p className="vale-falta">{faltan > 1 ? `Faltan ${faltan} días` : faltan === 1 ? '¡Es mañana!' : faltan === 0 ? '¡Es hoy! ♥' : 'Ya lo vivimos ♥'}</p>
            {eleccion.deseos && <p className="vale-deseos">“{eleccion.deseos}”</p>}
            <button className="enlace" onClick={() => setEditando(true)}>Cambiar fecha</button>
          </div>
        ) : (
          <form className="vale-form" onSubmit={reservar}>
            <label className="campo">¿Qué día quieres que sea tuyo?
              <input className="input num" type="date" min={hoyISO()} max="2027-12-31" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
            </label>
            <label className="campo">¿Qué te gustaría hacer? (opcional)
              <textarea className="input" rows={2} maxLength={500} value={deseos} onChange={(e) => setDeseos(e.target.value)} placeholder="Desayuno en la cama, playa, películas…" />
            </label>
            {error && <p className="error">{error}</p>}
            <button className="btn btn-vino ancho" disabled={enviando}>{enviando ? 'Reservando…' : 'Reservar mi día'}</button>
            {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: 0 }}>Vista previa: no se guarda.</p>}
          </form>
        )}
      </div>
      <div className="vale-talon" aria-hidden="true">
        <span>ADMITE 1</span><strong>SARA</strong><span>♥</span>
      </div>
      {eleccion && !editando && <div className="vale-sello" aria-hidden="true">RESERVADO</div>}
    </div>
  );
}

// Escena de spa: piedras apiladas, vela con llama, vapor, eucalipto y lavanda.
export function EscenaSpa() {
  return (
    <div className="escena-spa" aria-hidden="true">
      <svg viewBox="0 0 260 170">
        <ellipse cx="130" cy="160" rx="110" ry="7" fill="#00000012" />
        {/* toalla enrollada */}
        <g transform="translate(26 118)"><rect x="0" y="0" width="64" height="34" rx="17" fill="#f4ede3" stroke="#e2d6c4" /><circle cx="17" cy="17" r="12" fill="#efe5d6" stroke="#e2d6c4" /><circle cx="17" cy="17" r="6" fill="none" stroke="#e2d6c4" /><rect x="34" y="4" width="4" height="26" fill="#cfe0d4" /></g>
        {/* piedras */}
        <ellipse cx="130" cy="146" rx="40" ry="13" fill="#6f7d78" />
        <ellipse cx="130" cy="124" rx="31" ry="11" fill="#8a9792" />
        <ellipse cx="130" cy="105" rx="23" ry="9" fill="#a5b0ab" />
        <ellipse cx="130" cy="89" rx="15" ry="7" fill="#c0c8c4" />
        <path d="M112 142 C120 138 140 138 150 142" stroke="#ffffff30" strokeWidth="2" fill="none" />
        {/* hojitas de eucalipto */}
        <g className="spa-ramita"><path d="M150 82 C170 60 180 40 200 30" stroke="#7f9e8a" strokeWidth="1.6" fill="none" />
          {[[160, 68, 9], [172, 52, 8], [186, 40, 7], [198, 31, 6]].map(([x, y, r], i) => <circle key={i} cx={x + (i % 2 ? 8 : -6)} cy={y} r={r} fill={i % 2 ? '#9dbca8' : '#b4cfbe'} />)}</g>
        {/* vela */}
        <g transform="translate(206 104)">
          <rect x="-14" y="0" width="28" height="44" rx="5" fill="#fbf4ea" stroke="#eadfcd" />
          <ellipse cx="0" cy="1" rx="14" ry="4" fill="#f3e9d9" />
          <path d="M0 -2 V-8" stroke="#5a463a" strokeWidth="1.4" />
          <path className="llama" d="M0 -26 C6 -18 6 -12 0 -8 C-6 -12 -6 -18 0 -26Z" fill="#f6b44b" />
          <path className="llama" d="M0 -20 C3 -15 3 -12 0 -10 C-3 -12 -3 -15 0 -20Z" fill="#fff1b8" />
          <circle className="halo" cx="0" cy="-16" r="18" fill="#ffd98a33" />
        </g>
        {/* lavanda */}
        <g transform="translate(72 110)">
          <path d="M0 0 C-2 -30 -4 -50 -8 -70" stroke="#7f9e8a" strokeWidth="1.4" fill="none" />
          {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={-4 - i * 0.6 + (i % 2 ? 3 : -3)} cy={-40 - i * 4.5} rx="2.6" ry="3.6" fill="#a993cf" />)}
          <path d="M6 0 C6 -26 10 -44 14 -60" stroke="#7f9e8a" strokeWidth="1.4" fill="none" />
          {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={12 + (i % 2 ? 3 : -3)} cy={-34 - i * 4.5} rx="2.4" ry="3.4" fill="#bba8dc" />)}
        </g>
        {/* vapor */}
        {[0, 1, 2].map((i) => <path key={i} className="vapor" style={{ animationDelay: `${i * 1.1}s` }} d={`M${118 + i * 12} 78 C${112 + i * 12} 64 ${126 + i * 12} 56 ${118 + i * 12} 40`} stroke="#9fb3ad" strokeWidth="2.4" strokeLinecap="round" fill="none" />)}
      </svg>
    </div>
  );
}

const fechaCanje = (ms) => new Date(ms).toLocaleDateString('es-SV', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/El_Salvador' });

// Vale de masaje: se cobra cuando ella quiera (queda registrado para Erick)
export function ValeMasaje({ canje: inicial, onCanjear, vistaPrevia }) {
  const [canje, setCanje] = useState(inicial || null);
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  async function cobrar() {
    setEnviando(true); setError('');
    try { const r = await onCanjear(); setCanje(r.canje || { at: Date.now() }); setConfirmando(false); } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }
  return (
    <div className={`vale-spa ${canje ? 'canjeado' : ''}`}>
      <div className="vale-spa-cuerpo">
        <p className="vale-spa-serie">Nº 007 · SPA DE ERICK · ♥</p>
        <p className="vale-spa-vale">Vale por</p>
        <p className="vale-spa-titulo">un masaje gratis</p>
        <span className="vale-spa-linea" />
        <p className="vale-spa-cobrar">Cobrar cuando tú lo desees</p>
        <p className="vale-spa-letra">Para: Sara · Sin fecha de vencimiento · Incluye aceites, velitas y todo mi cariño</p>
        {canje ? (
          <p className="vale-spa-hecho">Canjeado el {fechaCanje(canje.at)} 💆‍♀️</p>
        ) : confirmando ? (
          <div className="vale-spa-confirmar">
            <p>¿Lo cobras ahora? Erick recibirá tu pedido.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-spa" onClick={cobrar} disabled={enviando}>{enviando ? 'Enviando…' : 'Sí, lo quiero'}</button>
              <button className="btn btn-borde" onClick={() => setConfirmando(false)}>Todavía no</button>
            </div>
          </div>
        ) : (
          <button className="btn btn-spa ancho" onClick={() => setConfirmando(true)}>Cobrar mi masaje</button>
        )}
        {error && <p className="error">{error}</p>}
        {vistaPrevia && !canje && <p className="muted" style={{ fontSize: 12, margin: 0 }}>Vista previa: no se guarda.</p>}
      </div>
      <div className="vale-spa-talon" aria-hidden="true"><span>ADMITE 1</span><svg viewBox="0 0 24 24" width="22"><path d="M12 21.6C6.6 17.5 2 13.6 2 8.6 2 5.4 4.5 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.5 3 22 5.4 22 8.6c0 5-4.6 8.9-10 13z" fill="#b7505f" /></svg><span>SARA</span></div>
      {canje && <div className="vale-sello sello-canje" aria-hidden="true">CANJEADO</div>}
    </div>
  );
}
