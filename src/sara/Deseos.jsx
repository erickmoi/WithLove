import { useState } from 'react';
import { X, Wind, Send } from 'lucide-react';
import { sonidoTic, sonidoPop, sonidoAcierto, sonidoCampanas, sonidoPapel } from './sonido.js';

// ===== Día 20 · 29 dic · Rama de los deseos 2027: tiras de papel para Erick y para los dos =====

const PAPELES = ['#ffd6d6', '#ffe8a8', '#cdeccf', '#cfe2ff', '#e6d4ff', '#ffd9b8'];
const LISTAS = {
  erick: {
    t: 'Para ti, Erick', e: '🙋‍♂️', pista: 'Lo que quieres que mejore o que haga más en 2027',
    ideas: ['🗣️ Que me escuches más', '📱 Menos celular cuando estamos juntos', '💌 Más detallitos sorpresa', '⏰ Más puntualidad', '🧘 Más paciencia', '😴 Que descanses y te cuides'],
  },
  nosotros: {
    t: 'Para nosotros', e: '💞', pista: 'Lo que deseas que hagamos o mejoremos juntos',
    ideas: ['✈️ Viajar más', '🍽️ Una cita al mes', '💰 Ahorrar juntos', '🏃 Ejercicio juntos', '🗨️ Hablar las cosas con calma', '🎬 Noches de película'],
  },
};
const MAX = 8;

function leer(pedido = '') {
  const r = { erick: [], nosotros: [] };
  pedido.split(' || ').forEach((parte) => {
    const k = parte.startsWith('Para Erick: ') ? 'erick' : parte.startsWith('Para nosotros: ') ? 'nosotros' : null;
    if (!k) return;
    parte.slice(parte.indexOf(': ') + 2).split(' ; ').filter(Boolean).forEach((t, i) => r[k].push({ t, c: PAPELES[(i + (k === 'nosotros' ? 3 : 0)) % PAPELES.length], id: `${k}${i}` }));
  });
  return r;
}

// Una rama con hojas y las tiras colgando (se mecen; con "viento" se mecen fuerte)
function Rama({ tiras, onQuitar, viento, titulo }) {
  return (
    <div className={`rama-deseos ${viento ? 'viento' : ''}`}>
      <svg className="rama-svg" viewBox="0 0 340 46" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-4 22 C80 8 170 30 344 14" stroke="#6b8f4e" strokeWidth="7" strokeLinecap="round" fill="none" />
        {[40, 120, 200, 290].map((x) => <rect key={x} x={x} y={14} width="3" height="12" fill="#55753d" rx="1" />)}
        {[[24, 14, -30], [96, 18, 20], [160, 22, -24], [232, 14, 26], [312, 10, -20], [62, 24, 140], [270, 22, 150]].map(([x, y, r], i) => (
          <path key={i} className="hoja-bambu" style={{ animationDelay: `${i * 0.3}s` }} d={`M${x} ${y} q16 -10 34 -2 q-16 10 -34 2z`} fill="#8bb26a" transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </svg>
      <ul className="tiras" aria-label={titulo}>
        {tiras.length === 0 && <li className="tira-vacia">Aquí van a colgar tus deseos ✨</li>}
        {tiras.map((d, i) => (
          <li key={d.id} className="tira" style={{ '--c': d.c, '--i': i, '--r': `${(i % 2 ? 1 : -1) * (2 + (i % 3))}deg` }}>
            <span className="hilo" aria-hidden="true" />
            <span className="papel">{d.t}</span>
            {onQuitar && <button className="tira-quitar" onClick={() => onQuitar(d.id)} aria-label={`Quitar: ${d.t}`}><X size={12} /></button>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function RamaDeseos({ canje, onCanjear, vistaPrevia }) {
  const previos = leer(canje?.pedido);
  const [deseos, setDeseos] = useState(previos);
  const [lista, setLista] = useState('erick');
  const [texto, setTexto] = useState('');
  const [color, setColor] = useState(0);
  const [enviado, setEnviado] = useState(!!canje?.pedido);
  const [viento, setViento] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const L = LISTAS[lista];
  const total = deseos.erick.length + deseos.nosotros.length;

  function atar(t = texto) {
    const limpio = t.trim().replace(/ ; | \|\| /g, ', ');
    if (!limpio || deseos[lista].length >= MAX) return;
    sonidoPapel(); setTimeout(() => sonidoPop(deseos[lista].length), 250); navigator.vibrate?.(10);
    setDeseos((d) => ({ ...d, [lista]: [...d[lista], { t: limpio, c: PAPELES[color], id: `${lista}${Date.now()}` }] }));
    setTexto(''); setColor((c) => (c + 1) % PAPELES.length);
  }
  function soplar() {
    sonidoPapel(); setTimeout(sonidoPapel, 300); navigator.vibrate?.([10, 40, 10]);
    setViento(true); setTimeout(() => setViento(false), 2200);
  }
  async function mandar() {
    setEnviando(true); setError('');
    const parte = (k, nombre) => (deseos[k].length ? `${nombre}: ${deseos[k].map((x) => x.t).join(' ; ')}` : '');
    const pedido = [parte('erick', 'Para Erick'), parte('nosotros', 'Para nosotros')].filter(Boolean).join(' || ');
    try {
      await onCanjear({ pedido, cambiar: true });
      sonidoAcierto(); setTimeout(sonidoCampanas, 400); navigator.vibrate?.([20, 40, 20]);
      setEnviado(true); setTimeout(soplar, 1400);
    } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }

  if (enviado) {
    return (
      <div className="deseos-2027 enviado">
        <p className="deseos-titulo">Mis deseos para 2027</p>
        {['erick', 'nosotros'].map((k) => deseos[k].length > 0 && (
          <section key={k} className="deseos-bloque">
            <p className="deseos-sub"><span aria-hidden="true">{LISTAS[k].e}</span> {LISTAS[k].t}</p>
            <Rama tiras={deseos[k]} viento={viento} titulo={LISTAS[k].t} />
          </section>
        ))}
        <button className="btn-viento" onClick={soplar}><Wind size={16} aria-hidden="true" /> Soplar el viento</button>
        <div className="deseos-respuesta">
          <p>Los leí todos. Cada uno es una tarea que tomo en serio: los voy a ir cumpliendo durante el año, uno por uno.</p>
          <p className="deseos-firma">— Erick</p>
          <span className="sello-deseos" aria-hidden="true">Recibido<br />♥</span>
        </div>
        <button className="btn btn-borde btn-chico" onClick={() => { sonidoTic(); setEnviado(false); }}>Agregar o cambiar deseos</button>
      </div>
    );
  }

  return (
    <div className="deseos-2027">
      <p className="deseos-titulo">Escribe tus deseos 2027</p>
      <p className="deseos-intro">Escribe cada deseo en un papelito y átalo a la rama. Puedes escribir para mí y para los dos.</p>
      <div className="deseos-pestanas" role="tablist">
        {Object.entries(LISTAS).map(([k, v]) => (
          <button key={k} role="tab" aria-selected={lista === k} className={lista === k ? 'activa' : ''} onClick={() => { sonidoTic(); setLista(k); }}>
            <span aria-hidden="true">{v.e}</span> {v.t} {deseos[k].length > 0 && <b>{deseos[k].length}</b>}
          </button>
        ))}
      </div>
      <p className="deseos-pista" key={lista}>{L.pista}</p>
      <Rama tiras={deseos[lista]} viento={viento} titulo={L.t} onQuitar={(id) => { sonidoTic(); setDeseos((d) => ({ ...d, [lista]: d[lista].filter((x) => x.id !== id) })); }} />
      <div className="papel-nuevo" style={{ '--c': PAPELES[color] }}>
        <textarea className="papel-texto" rows={2} maxLength={110} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="En 2027 deseo que…" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); atar(); } }} />
        <div className="papel-colores" role="radiogroup" aria-label="Color del papel">
          {PAPELES.map((c, i) => <button key={c} role="radio" aria-checked={color === i} aria-label={`Papel ${i + 1}`} className={color === i ? 'activo' : ''} style={{ '--c': c }} onClick={() => setColor(i)} />)}
        </div>
        <button className="btn-atar" disabled={!texto.trim() || deseos[lista].length >= MAX} onClick={() => atar()}>🎋 Atar a la rama</button>
      </div>
      <div className="ideas-deseo">
        <span>¿Sin ideas? Toca una:</span>
        {L.ideas.map((x) => <button key={x} disabled={deseos[lista].some((d) => d.t === x)} onClick={() => atar(x)}>{x}</button>)}
      </div>
      <button className="btn btn-deseos ancho" disabled={!total || enviando} onClick={mandar}><Send size={16} aria-hidden="true" /> {total ? (enviando ? 'Enviando…' : `Mandarle mis ${total} deseo${total === 1 ? '' : 's'} a Erick`) : 'Ata al menos un deseo'}</button>
      {error && <p className="error">{error}</p>}
      {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
    </div>
  );
}
