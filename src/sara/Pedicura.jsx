import { useRef, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { sonidoTic, sonidoPop, sonidoAcierto, sonidoCampanas } from './sonido.js';

// ===== Día 26 · 4 ene · Spa de pies: elegir esmalte, pintar las uñitas y canjear la pedicura =====

export const ESMALTES = [
  { id: 'coral', t: 'Coral', c: '#ff6f61' },
  { id: 'cereza', t: 'Rojo cereza', c: '#b3122e' },
  { id: 'chicle', t: 'Rosa chicle', c: '#ff8fc7' },
  { id: 'nude', t: 'Nude', c: '#e2b39a' },
  { id: 'lila', t: 'Lila', c: '#b79ce8' },
  { id: 'menta', t: 'Menta', c: '#7fdcbc' },
  { id: 'noche', t: 'Azul noche', c: '#28357f' },
  { id: 'dorado', t: 'Dorado glitter', c: '#d9b24c', glitter: true },
];
export const ESTILOS_DEFECTO = ['💅 Clásica, un solo color', '🤍 Francesa', '🌸 Con diseño', '✨ Con glitter', '🎁 Sorpréndeme'];

export function partirPedicura(texto = '') {
  const estilos = [];
  const nota = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*estilo\s*:\s*(.+)$/i);
    if (m) estilos.push(m[1].trim()); else nota.push(l);
  });
  return { estilos: estilos.length ? estilos : ESTILOS_DEFECTO, nota: nota.join('\n').trim() };
}

// Uñas (x, y, rx, ry) de cada pie: dedo gordo primero
const UNAS_IZQ = [[96, 52, 11, 9], [74, 40, 7, 6], [58, 42, 6, 5.4], [44, 48, 5.4, 4.8], [33, 58, 4.6, 4.2]];
const UNAS = [...UNAS_IZQ.map(([x, y, rx, ry]) => [x, y, rx, ry]), ...UNAS_IZQ.map(([x, y, rx, ry]) => [320 - x, y, rx, ry])];

// Pies con uñitas que se pintan al tocarlas con el esmalte elegido
export function PiesSpa({ esmalte, setEsmalte }) {
  const [unas, setUnas] = useState(() => Array(10).fill(null));
  const [deco, setDeco] = useState(false);
  const [brillo, setBrillo] = useState(false);
  const [pincel, setPincel] = useState(null);
  const E = ESMALTES.find((x) => x.id === esmalte) || ESMALTES[0];
  function pintar(i) {
    sonidoTic(); navigator.vibrate?.(8);
    setPincel(i); setTimeout(() => setPincel(null), 380);
    setUnas((u) => u.map((x, k) => (k === i ? E.id : x)));
  }
  function pintarTodas() {
    UNAS.forEach((_, i) => setTimeout(() => pintar(i), i * 140));
    setTimeout(sonidoAcierto, 1500);
  }
  const listas = unas.filter(Boolean).length;
  return (
    <div className="spa-pies">
      <p className="eyebrow">Elige tu esmalte</p>
      <div className="esmaltes" role="radiogroup" aria-label="Color de esmalte">
        {ESMALTES.map((x, i) => (
          <button key={x.id} role="radio" aria-checked={esmalte === x.id} aria-label={x.t} className={`frasco ${esmalte === x.id ? 'activo' : ''} ${x.glitter ? 'glitter' : ''}`} style={{ '--c': x.c, '--i': i }} onClick={() => { sonidoPop(i); setEsmalte(x.id); }}>
            <span className="frasco-tapa" aria-hidden="true" />
            <span className="frasco-cuerpo" aria-hidden="true" />
          </button>
        ))}
      </div>
      <p className="esmalte-nombre" key={E.id}>{E.t}</p>
      <div className={`pies-escena ${brillo ? 'con-brillo' : ''}`}>
        <svg viewBox="0 0 320 200" role="group" aria-label="Tus pies: toca cada uña para pintarla">
          <defs>
            <linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfeee0" /><stop offset="1" stopColor="#8fd8c6" /></linearGradient>
            <pattern id="brillitos" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".9" fill="#fff" opacity=".9" /><circle cx="4.5" cy="4" r=".6" fill="#fff6c4" /></pattern>
          </defs>
          <ellipse cx="160" cy="176" rx="150" ry="22" fill="url(#agua)" opacity=".7" />
          {[0, 1].map((lado) => (
            <g key={lado} transform={lado ? 'translate(320 0) scale(-1 1)' : undefined}>
              <path d="M24 70c-2-18 8-30 20-32 10-14 30-22 50-20 18 2 26 14 24 30-2 20-6 44-4 70 2 22-8 46-34 48-30 2-50-20-52-44-2-20-2-36-4-52z" fill="#f5cdb6" stroke="#e2a98c" strokeWidth="1.6" />
              <path d="M40 120c10 8 30 10 46 4" stroke="#e2a98c" strokeWidth="1.4" fill="none" opacity=".6" />
            </g>
          ))}
          {UNAS.map(([x, y, rx, ry], i) => {
            const c = unas[i] ? ESMALTES.find((z) => z.id === unas[i]) : null;
            return (
              <g key={i} className={`una ${pincel === i ? 'pintando' : ''}`} onClick={() => pintar(i)} role="button" tabIndex={0} aria-label={`Uña ${i + 1}${c ? `, ${c.t}` : ''}`} onKeyDown={(e) => { if (e.key === 'Enter') pintar(i); }}>
                <ellipse cx={x} cy={y} rx={rx + 5} ry={ry + 5} fill="transparent" />
                <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={c ? c.c : '#fbe4d8'} stroke={c ? 'none' : '#e2a98c'} strokeWidth="1" style={{ transition: 'fill .35s' }} />
                {c?.glitter && <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#brillitos)" />}
                {c && <ellipse cx={x - rx * 0.35} cy={y - ry * 0.35} rx={rx * 0.3} ry={ry * 0.22} fill="#fff" opacity=".6" />}
                {deco && (i === 0 || i === 5) && c && <text x={x} y={y + 3} textAnchor="middle" fontSize="9" className="deco-flor">🌸</text>}
              </g>
            );
          })}
          {brillo && [[70, 30], [250, 30], [120, 90], [200, 90], [160, 40]].map(([x, y], i) => <path key={i} className="destello-pie" style={{ animationDelay: `${i * 0.3}s` }} d={`M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z`} fill="#fff6c4" />)}
        </svg>
      </div>
      <p className="pies-pista">{listas === 10 ? '¡Quedaron preciosas! 💖' : 'Toca cada uñita para pintarla'}</p>
      <div className="pies-botones">
        <button className="btn-spa" onClick={pintarTodas}>💅 Pintar todas</button>
        <button className={`btn-spa ${deco ? 'activo' : ''}`} aria-pressed={deco} onClick={() => { sonidoPop(); setDeco((d) => !d); }}>🌸 Florecita</button>
        <button className={`btn-spa ${brillo ? 'activo' : ''}`} aria-pressed={brillo} onClick={() => { sonidoCampanas(); setBrillo((b) => !b); }}>✨ Brillo</button>
        <button className="btn-spa" onClick={() => { sonidoTic(); setUnas(Array(10).fill(null)); }}>🧽 Quitar</button>
      </div>
    </div>
  );
}

// Tina de burbujas: tocar el agua suelta burbujas que suben y se revientan
export function TinaBurbujas() {
  const [burbujas, setBurbujas] = useState([]);
  const id = useRef(0);
  function soltar(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX ?? r.left + r.width / 2) - r.left) / r.width * 100;
    const nuevas = Array.from({ length: 6 }, () => ({ id: id.current++, x: x + (Math.random() * 24 - 12), s: 10 + Math.random() * 22, d: Math.random() * 0.3, t: 1.6 + Math.random() * 1.2 }));
    setBurbujas((b) => [...b.slice(-30), ...nuevas]);
    sonidoPop(Math.floor(Math.random() * 5));
    navigator.vibrate?.(6);
  }
  function reventar(bid, ev) { ev.stopPropagation(); sonidoPop(7); setBurbujas((b) => b.filter((x) => x.id !== bid)); }
  return (
    <div className="tina" onClick={soltar} role="button" tabIndex={0} aria-label="Tina de burbujas: toca el agua">
      <div className="tina-agua" aria-hidden="true"><span className="ola" /><span className="ola o2" /></div>
      {burbujas.map((b) => (
        <span key={b.id} className="burbuja-spa" style={{ left: `${b.x}%`, width: b.s, height: b.s, animationDelay: `${b.d}s`, animationDuration: `${b.t}s` }} onClick={(ev) => reventar(b.id, ev)} onAnimationEnd={() => setBurbujas((v) => v.filter((x) => x.id !== b.id))} />
      ))}
      <p className="tina-texto">🫧 Primero, un remojo de burbujas… tócalas</p>
    </div>
  );
}

// Vale de pedicura: color (del frasco elegido), estilo y masajito; llega a Actividad
export function ValePedicura({ esmalte, estilos = ESTILOS_DEFECTO, canje, onCanjear, vistaPrevia }) {
  const [estilo, setEstilo] = useState(null);
  const [masaje, setMasaje] = useState(true);
  const [hecho, setHecho] = useState(canje?.pedido || '');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const E = ESMALTES.find((x) => x.id === esmalte) || ESMALTES[0];
  async function reservar() {
    setEnviando(true); setError('');
    const pedido = [`Color: ${E.t}`, `Estilo: ${estilos[estilo]}`, `Masajito de pies: ${masaje ? 'sí' : 'no'}`].join(' · ');
    try { await onCanjear({ pedido, cambiar: true }); sonidoAcierto(); setTimeout(sonidoCampanas, 300); navigator.vibrate?.([20, 40, 20]); setHecho(pedido); } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }
  if (hecho) {
    return (
      <div className="vale-pedi hecho">
        <div className="vale-pedi-cabeza"><span>VALE</span><strong>Día de pedicura</strong><span>✿</span></div>
        <ul className="vale-pedi-lista">{hecho.split(' · ').map((x) => <li key={x}><Check size={14} aria-hidden="true" /> {x}</li>)}</ul>
        <p className="vale-pedi-pie">Yo invito y yo te llevo. Tú solo relájate 🦶💖</p>
        <div className="sello-pedi" aria-hidden="true">RESERVADO</div>
        <button className="btn btn-borde btn-chico" onClick={() => setHecho('')}>Cambiar mi elección</button>
      </div>
    );
  }
  return (
    <div className="vale-pedi">
      <div className="vale-pedi-cabeza"><span>VALE</span><strong>Día de pedicura</strong><span>✿</span></div>
      <p className="vale-pedi-color"><span className="gota" style={{ '--c': E.c }} aria-hidden="true" /> Color elegido: <strong>{E.t}</strong> <small>(cámbialo arriba en los frascos)</small></p>
      <p className="cafe-seccion" style={{ margin: '12px 0 8px' }}>¿Qué estilo quieres?</p>
      <div className="menu-chips">
        {estilos.map((s, i) => <button key={s} className={`menu-chip chip-pedi ${estilo === i ? 'activo' : ''}`} aria-pressed={estilo === i} onClick={() => { sonidoTic(); setEstilo(i); }}>{s}</button>)}
      </div>
      <label className="interruptor interruptor-pedi"><input type="checkbox" checked={masaje} onChange={(e) => setMasaje(e.target.checked)} /> Con masajito de pies incluido 🤲</label>
      <button className="btn btn-pedi ancho" disabled={estilo === null || enviando} onClick={reservar}><Sparkles size={16} aria-hidden="true" /> {estilo === null ? 'Elige un estilo' : enviando ? 'Reservando…' : 'Reservar mi pedicura'}</button>
      {error && <p className="error">{error}</p>}
      {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
    </div>
  );
}
