import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Gift } from 'lucide-react';
import { sonidoPapel, sonidoAcierto, sonidoCampanas, sonidoAplausos, sonidoTic } from './sonido.js';
import { partirPrefijos, conEmoji } from './prefijos.js';

// ===== Día 28 · 6 ene · Día de Reyes: la rosca que se corta y el niño escondido =====

export const REBANADAS_DEFECTO = [
  '👑 Eres la reina de mi año',
  '⭐ Que 2027 te traiga todo lo que sueñas',
  '🍫 Vale por un chocolate caliente conmigo',
  '💛 Gracias por ser mi lugar favorito',
  '🐫 Los Reyes dicen que te portaste increíble',
  '✨ Un deseo para ti: que nunca te falte la risa',
  '🤗 Un abrazo con sabor a rosca',
];
export const PREMIO_REYES_DEFECTO = '🎁 Una salida a comer lo que tú quieras | Te salió el niño: ¡tú decides el plan!';
export const partirReyes = (texto) => {
  const r = partirPrefijos(texto, ['Rebanada', 'Premio']);
  return { rebanadas: (r.Rebanada.length ? r.Rebanada : REBANADAS_DEFECTO).slice(0, 9).map((l) => conEmoji(l, '⭐')), premio: conEmoji(r.Premio[0] || PREMIO_REYES_DEFECTO, '🎁'), nota: r.nota };
};

const ATES = ['#d7263d', '#2e933c', '#f4a259', '#d7263d', '#2e933c', '#f4a259', '#d7263d', '#2e933c', '#f4a259', '#d7263d'];

function Confeti() {
  const [p] = useState(() => Array.from({ length: 60 }, (_, i) => ({ x: Math.random() * 100, d: Math.random() * 0.6, r: Math.random() * 360, c: ['#e2b23f', '#d7263d', '#2e933c', '#ffffff', '#5b3fa0'][i % 5], s: 6 + Math.random() * 8 })));
  return createPortal(<div className="confeti-viaje" aria-hidden="true">{p.map((q, i) => <i key={i} style={{ left: `${q.x}%`, animationDelay: `${q.d}s`, background: q.c, width: q.s, height: q.s * 0.45, '--r': `${q.r}deg` }} />)}</div>, document.body);
}

export default function RoscaReyes({ rebanadas = [], premio, canje, onCanjear, vistaPrevia }) {
  const total = rebanadas.length + 1; // una rebanada extra trae al niño
  const [nino] = useState(() => 2 + Math.floor(Math.random() * Math.max(1, total - 2))); // nunca en las dos primeras
  const [cortadas, setCortadas] = useState([]);
  const [cortando, setCortando] = useState(-1);
  const [ultima, setUltima] = useState(-1);
  const [confeti, setConfeti] = useState(false);
  const [reclamado, setReclamado] = useState(!!canje?.pedido);
  const [error, setError] = useState('');
  const salio = cortadas.includes(nino);
  // qué sorpresa va en cada rebanada (la del niño no tiene texto)
  const contenido = (k) => rebanadas[k < nino ? k : k - 1];

  function cortar(k) {
    if (cortadas.includes(k) || cortando >= 0) return;
    setCortando(k); sonidoTic(); navigator.vibrate?.(15);
    setTimeout(() => {
      sonidoPapel(); setCortando(-1); setUltima(k);
      setCortadas((c) => [...c, k]);
      if (k === nino) { sonidoCampanas(); setTimeout(() => sonidoAplausos(1), 250); navigator.vibrate?.([30, 60, 30, 60, 60]); setConfeti(true); setTimeout(() => setConfeti(false), 4200); }
    }, 750);
  }
  async function reclamar() {
    setError('');
    try { await onCanjear({ pedido: `Le salió el niño: ${premio.emoji} ${premio.texto}`, cambiar: true }); setReclamado(true); sonidoAcierto(); } catch (e) { setError(e.message); }
  }
  const R = 100; const r0 = 58; // radios exterior e interior de la rosca
  const arco = (k) => {
    const a0 = (k / total) * Math.PI * 2 - Math.PI / 2; const a1 = ((k + 1) / total) * Math.PI * 2 - Math.PI / 2;
    const p = (rad, a) => `${120 + Math.cos(a) * rad * 1.08} ${110 + Math.sin(a) * rad * 0.78}`;
    return `M${p(R, a0)} A${R * 1.08} ${R * 0.78} 0 0 1 ${p(R, a1)} L${p(r0, a1)} A${r0 * 1.08} ${r0 * 0.78} 0 0 0 ${p(r0, a0)} Z`;
  };
  const centroDe = (k) => { const a = ((k + 0.5) / total) * Math.PI * 2 - Math.PI / 2; return [120 + Math.cos(a) * 79 * 1.08, 110 + Math.sin(a) * 79 * 0.78, a]; };

  return (
    <div className="reyes">
      {confeti && <Confeti />}
      <p className="reyes-instr">Toca una rebanada para cortarla. En una de ellas se esconde <b>el niño</b>… ¡y a quien le sale, le toca premio! 👶</p>
      <div className="rosca-escena">
        <svg viewBox="0 0 240 220" className="rosca" role="group" aria-label={`Rosca de Reyes: ${total - cortadas.length} rebanadas por cortar`}>
          <ellipse cx="120" cy="196" rx="112" ry="18" fill="#00000018" />
          <ellipse cx="120" cy="112" rx="116" ry="88" fill="#f3e6d0" stroke="#d9c3a5" strokeWidth="2" />
          {Array.from({ length: total }, (_, k) => {
            const [cx, cy, a] = centroDe(k);
            const fuera = cortadas.includes(k);
            return (
              <g key={k} className={`rebanada ${fuera ? 'fuera' : ''} ${cortando === k ? 'cortando' : ''}`} style={{ '--dx': `${Math.cos(a) * 26}px`, '--dy': `${Math.sin(a) * 20}px` }}
                onClick={() => cortar(k)} role="button" tabIndex={0} aria-label={fuera ? 'Rebanada cortada' : `Cortar la rebanada ${k + 1}`} onKeyDown={(e) => { if (e.key === 'Enter') cortar(k); }}>
                <path d={arco(k)} fill="url(#pan)" stroke="#a8652a" strokeWidth="1.2" />
                <path d={`M${cx - 12} ${cy - 3} q12 -9 24 0`} stroke={ATES[k % ATES.length]} strokeWidth="5" strokeLinecap="round" fill="none" />
                {[0, 1, 2].map((s) => <circle key={s} cx={cx - 10 + s * 10} cy={cy + 6 + (s % 2) * 2} r="1.6" fill="#fffaf0" />)}
                {fuera && k === nino && <text x={cx} y={cy + 6} textAnchor="middle" fontSize="16">👶</text>}
              </g>
            );
          })}
          <defs><radialGradient id="pan" cx=".5" cy=".3"><stop offset="0" stopColor="#f0b36a" /><stop offset=".7" stopColor="#d88b3e" /><stop offset="1" stopColor="#b86d2c" /></radialGradient></defs>
          {cortando >= 0 && (() => { const [cx, cy] = centroDe(cortando); return <text x={cx + 18} y={cy - 14} fontSize="26" className="cuchillo">🔪</text>; })()}
        </svg>
      </div>
      <p className="reyes-cuenta">{salio ? '👑 ¡Te salió el niño!' : `${cortadas.length} de ${total} rebanadas cortadas`}</p>

      {ultima >= 0 && ultima !== nino && (
        <div className="sorpresa-rebanada" key={ultima}>
          <span aria-hidden="true">{contenido(ultima)?.emoji}</span>
          <p>{contenido(ultima)?.texto}</p>
        </div>
      )}
      {salio && (
        <div className="vale-reyes" key="nino">
          <p className="vr-nino" aria-hidden="true">👶</p>
          <p className="vr-titulo">¡Te salió el niño!</p>
          <p className="vr-premio"><span aria-hidden="true">{premio.emoji}</span> {premio.texto}</p>
          {premio.detalle && <p className="vr-detalle">{premio.detalle}</p>}
          {onCanjear && (reclamado
            ? <p className="pm-reclamado">✅ Premio reclamado. Los Reyes (o sea, Erick) ya lo saben 😉</p>
            : <button className="btn btn-reyes ancho" onClick={reclamar}><Gift size={16} aria-hidden="true" /> Reclamar mi premio</button>)}
          {error && <p className="error">{error}</p>}
          {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
        </div>
      )}
      {cortadas.length > 0 && (
        <ul className="rebanadas-lista">
          {cortadas.filter((k) => k !== nino).map((k) => <li key={k}><span aria-hidden="true">{contenido(k)?.emoji}</span> {contenido(k)?.texto}</li>)}
        </ul>
      )}
    </div>
  );
}
