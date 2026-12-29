import { useEffect, useRef, useState } from 'react';
import { X, Wind, Send, Pencil, Check } from 'lucide-react';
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

// Viento: intensidad 0–1 y dirección; se sopla manteniendo presionado o deslizando el dedo sobre la rama
function useViento() {
  const [v, setV] = useState({ fuerza: 0, dir: 1 });
  const soplando = useRef(false);
  const acumulado = useRef(0);
  const [completo, setCompleto] = useState(false);
  const ultimoSonido = useRef(0);
  useEffect(() => {
    const t = setInterval(() => {
      setV((x) => {
        const fuerza = soplando.current ? Math.min(1, x.fuerza + 0.09) : Math.max(0, x.fuerza - 0.05);
        if (fuerza > 0.25) {
          acumulado.current += 0.1 * fuerza;
          const ahora = Date.now();
          if (ahora - ultimoSonido.current > 380) { ultimoSonido.current = ahora; sonidoPapel(); }
        }
        if (acumulado.current > 2.6 && !completo) { setCompleto(true); sonidoCampanas(); navigator.vibrate?.([20, 40, 20]); }
        return fuerza === x.fuerza ? x : { ...x, fuerza };
      });
    }, 100);
    return () => clearInterval(t);
  }, [completo]);
  const parar = () => { soplando.current = false; };
  // Se deja de soplar al soltar en cualquier parte de la pantalla (no al salir del botón)
  const empezar = () => {
    soplando.current = true; navigator.vibrate?.(8);
    const fin = () => { parar(); ['pointerup', 'pointercancel', 'blur'].forEach((ev) => window.removeEventListener(ev, fin)); };
    ['pointerup', 'pointercancel', 'blur'].forEach((ev) => window.addEventListener(ev, fin));
  };
  const rafaga = (dir, fuerza) => setV((x) => ({ dir, fuerza: Math.max(x.fuerza, Math.min(1, fuerza)) }));
  return { ...v, empezar, parar, rafaga, completo };
}

// Una rama con hojas y las tiras colgando; el viento las mueve según su fuerza
function Rama({ tiras, onQuitar, onEditar, editando, viento, titulo, onVoltear, volteadas = [] }) {
  const ultimo = useRef(null);
  const fuerza = viento?.fuerza || 0;
  const estilo = { '--fuerza': fuerza, '--dir': viento?.dir || 1, '--amp': `${4 + fuerza * 24}deg`, '--vel': `${Math.max(0.28, 1.6 - fuerza * 1.3)}s` };
  function mover(e) {
    if (!viento) return;
    const x = e.clientX;
    if (ultimo.current !== null) {
      const dx = x - ultimo.current;
      if (Math.abs(dx) > 6) viento.rafaga(dx > 0 ? 1 : -1, Math.abs(dx) / 30);
    }
    ultimo.current = x;
  }
  return (
    <div className={`rama-deseos ${fuerza > 0.05 ? 'con-soplo' : ''}`} style={estilo} onPointerMove={mover} onPointerLeave={() => { ultimo.current = null; }}>
      <svg className="rama-svg" viewBox="0 0 340 46" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-4 22 C80 8 170 30 344 14" stroke="#6b8f4e" strokeWidth="7" strokeLinecap="round" fill="none" />
        {[40, 120, 200, 290].map((x) => <rect key={x} x={x} y={14} width="3" height="12" fill="#55753d" rx="1" />)}
        {[[24, 14, -30], [96, 18, 20], [160, 22, -24], [232, 14, 26], [312, 10, -20], [62, 24, 140], [270, 22, 150]].map(([x, y, r], i) => (
          <path key={i} className="hoja-bambu" style={{ animationDelay: `${i * 0.3}s` }} d={`M${x} ${y} q16 -10 34 -2 q-16 10 -34 2z`} fill="#8bb26a" transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </svg>
      {fuerza > 0.15 && (
        <div className="rafagas" aria-hidden="true">
          {['🍃', '🌸', '🍃', '✨', '🍃', '🌸', '🍃', '✨'].slice(0, 3 + Math.round(fuerza * 5)).map((e, i) => <i key={i} style={{ '--i': i, '--y': `${8 + ((i * 37) % 80)}%` }}>{e}</i>)}
          {Array.from({ length: 4 }, (_, i) => <b key={i} style={{ '--i': i, '--y': `${20 + i * 18}%` }} />)}
        </div>
      )}
      <ul className="tiras" aria-label={titulo}>
        {tiras.length === 0 && <li className="tira-vacia">Aquí van a colgar tus deseos ✨</li>}
        {tiras.map((d, i) => (
          <li key={d.id} className={`tira ${editando === d.id ? 'editando' : ''}`} style={{ '--c': d.c, '--i': i, '--r': `${(i % 2 ? 1 : -1) * (2 + (i % 3))}deg` }}>
            <span className="tira-cuerpo">
              <span className="hilo" aria-hidden="true" />
              {onEditar ? (
                <button className="papel" onClick={() => onEditar(d)} aria-label={`Editar: ${d.t}`}>{d.t}<small className="papel-lapiz" aria-hidden="true"><Pencil size={11} /></small></button>
              ) : onVoltear ? (
                <button className={`papel papel-voltea ${volteadas.includes(d.id) ? 'volteado' : ''}`} onClick={() => onVoltear(d.id)} aria-label={volteadas.includes(d.id) ? `${d.t}: prometido` : d.t}>
                  <span className="cara-papel frente">{d.t}</span>
                  <span className="cara-papel atras">💚<br />Prometido</span>
                </button>
              ) : <span className="papel">{d.t}</span>}
            </span>
            {onQuitar && <button className="tira-quitar" onClick={() => onQuitar(d.id)} aria-label={`Quitar: ${d.t}`}><X size={12} /></button>}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Botón para soplar: mantener presionado
function BotonSoplar({ viento }) {
  return (
    <div className="soplar-zona">
      <button className={`btn-viento ${viento.fuerza > 0.05 ? 'soplando' : ''}`}
        onPointerDown={(e) => { e.preventDefault(); viento.empezar(); }} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') viento.empezar(); }} onKeyUp={viento.parar}>
        <Wind size={18} aria-hidden="true" /> Mantén presionado para soplar
      </button>
      <div className="medidor-viento" aria-hidden="true"><span style={{ width: `${viento.fuerza * 100}%` }} /></div>
      <p className="soplar-pista">{viento.completo ? '¡Tus deseos ya viajaron con el viento! ✨' : 'También puedes deslizar el dedo sobre la rama'}</p>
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
  const viento = useViento();
  const [editando, setEditando] = useState(null);
  const [volteadas, setVolteadas] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const L = LISTAS[lista];
  const total = deseos.erick.length + deseos.nosotros.length;

  function atar(t = texto) {
    const limpio = t.trim().replace(/ ; | \|\| /g, ', ');
    if (editando) {
      if (!limpio) return;
      sonidoPop(2); navigator.vibrate?.(10);
      setDeseos((d) => ({ ...d, [lista]: d[lista].map((x) => (x.id === editando ? { ...x, t: limpio, c: PAPELES[color] } : x)) }));
      setEditando(null); setTexto('');
      return;
    }
    if (!limpio || deseos[lista].length >= MAX) return;
    sonidoPapel(); setTimeout(() => sonidoPop(deseos[lista].length), 250); navigator.vibrate?.(10);
    setDeseos((d) => ({ ...d, [lista]: [...d[lista], { t: limpio, c: PAPELES[color], id: `${lista}${Date.now()}` }] }));
    setTexto(''); setColor((c) => (c + 1) % PAPELES.length);
  }
  function editar(d) {
    sonidoTic();
    setEditando(d.id); setTexto(d.t); setColor(Math.max(0, PAPELES.indexOf(d.c)));
  }
  function soplar() { viento.rafaga(1, 0.8); }
  async function mandar() {
    setEnviando(true); setError('');
    const parte = (k, nombre) => (deseos[k].length ? `${nombre}: ${deseos[k].map((x) => x.t).join(' ; ')}` : '');
    const pedido = [parte('erick', 'Para Erick'), parte('nosotros', 'Para nosotros')].filter(Boolean).join(' || ');
    try {
      await onCanjear({ pedido, cambiar: true });
      sonidoAcierto(); setTimeout(sonidoCampanas, 400); navigator.vibrate?.([20, 40, 20]);
      setEnviado(true); setEditando(null); setTimeout(soplar, 1400);
    } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }

  if (enviado) {
    return (
      <div className="deseos-2027 enviado">
        <p className="deseos-titulo">Mis deseos para 2027</p>
        {['erick', 'nosotros'].map((k) => deseos[k].length > 0 && (
          <section key={k} className="deseos-bloque">
            <p className="deseos-sub"><span aria-hidden="true">{LISTAS[k].e}</span> {LISTAS[k].t}</p>
            <Rama tiras={deseos[k]} viento={viento} titulo={LISTAS[k].t} volteadas={volteadas} onVoltear={(id) => { sonidoPop(3); setVolteadas((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id])); }} />
          </section>
        ))}
        <p className="deseos-pista" style={{ marginTop: 4 }}>Toca un papelito para darle la vuelta</p>
        <BotonSoplar viento={viento} />
        {viento.completo && <div className="destellos-deseos" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i }}>{['✨', '⭐', '💫'][i % 3]}</i>)}</div>}
        <div className="deseos-respuesta">
          <p>Los leí todos. Cada uno es una tarea que tomo en serio: los voy a ir cumpliendo durante el año, uno por uno.</p>
          <p className="deseos-firma">— Erick</p>
          <span className="sello-deseos" aria-hidden="true">Recibido<br />♥</span>
        </div>
        <button className="btn btn-borde btn-chico" onClick={() => { sonidoTic(); setEnviado(false); }}><Pencil size={14} aria-hidden="true" /> Editar, agregar o quitar deseos</button>
      </div>
    );
  }

  return (
    <div className="deseos-2027">
      <p className="deseos-titulo">Escribe tus deseos 2027</p>
      <p className="deseos-intro">Escribe cada deseo en un papelito y átalo a la rama. Puedes escribir para mí y para los dos.</p>
      <div className="deseos-pestanas" role="tablist">
        {Object.entries(LISTAS).map(([k, v]) => (
          <button key={k} role="tab" aria-selected={lista === k} className={lista === k ? 'activa' : ''} onClick={() => { sonidoTic(); setLista(k); setEditando(null); setTexto(''); }}>
            <span aria-hidden="true">{v.e}</span> {v.t} {deseos[k].length > 0 && <b>{deseos[k].length}</b>}
          </button>
        ))}
      </div>
      <p className="deseos-pista" key={lista}>{L.pista}</p>
      <Rama tiras={deseos[lista]} viento={viento} titulo={L.t} editando={editando} onEditar={editar} onQuitar={(id) => { sonidoTic(); if (editando === id) { setEditando(null); setTexto(''); } setDeseos((d) => ({ ...d, [lista]: d[lista].filter((x) => x.id !== id) })); }} />
      {deseos[lista].length > 0 && <p className="deseos-editar-pista">{editando ? '✏️ Editando un papelito: cambia el texto o el color y guárdalo' : 'Toca un papelito para editarlo'}</p>}
      <div className="papel-nuevo" style={{ '--c': PAPELES[color] }}>
        <textarea className="papel-texto" rows={2} maxLength={110} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="En 2027 deseo que…" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); atar(); } }} />
        <div className="papel-colores" role="radiogroup" aria-label="Color del papel">
          {PAPELES.map((c, i) => <button key={c} role="radio" aria-checked={color === i} aria-label={`Papel ${i + 1}`} className={color === i ? 'activo' : ''} style={{ '--c': c }} onClick={() => setColor(i)} />)}
        </div>
        {editando ? (
          <div className="editar-botones">
            <button className="btn-atar" disabled={!texto.trim()} onClick={() => atar()}><Check size={16} aria-hidden="true" /> Guardar cambio</button>
            <button className="btn btn-borde btn-chico" onClick={() => { setEditando(null); setTexto(''); }}>Cancelar</button>
          </div>
        ) : (
          <button className="btn-atar" disabled={!texto.trim() || deseos[lista].length >= MAX} onClick={() => atar()}>🎋 Atar a la rama</button>
        )}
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
