import { memoria } from './memoria.js';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Gift, Sparkles, Send } from 'lucide-react';
import { sonidoCampanas, sonidoTic, sonidoAcierto, sonidoPop, sonidoAplausos, sonidoPapel } from './sonido.js';

// ===== Día 15 · 24 dic · Nochebuena: cuenta a medianoche, chimenea con calcetín y regalo físico =====

const guardado = (k) => { try { return memoria.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { memoria.setItem(k, v); } catch { /* nada */ } };

// Las líneas "Sorpresa: …" del mensaje van dentro del calcetín; el resto es la carta
export function partirNochebuena(texto = '') {
  const sorpresas = [];
  const nota = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*sorpresa\s*:\s*(.+)$/i);
    if (m) sorpresas.push(m[1].trim()); else nota.push(l);
  });
  return { sorpresas, nota: nota.join('\n').trim() };
}

const COLORES = ['#ffcf4d', '#ff5d6c', '#6fd3ff', '#9dff8a', '#ffa64d', '#f2a6ff'];

export function FuegosArtificiales({ onFin, texto = "¡Feliz Navidad, mi amor!" }) {
  const [rafagas] = useState(() => Array.from({ length: 14 }, (_, i) => ({
    x: 14 + Math.random() * 72, y: 12 + Math.random() * 44, d: i * 0.26 + Math.random() * 0.15, c: COLORES[i % COLORES.length],
  })));
  useEffect(() => {
    const ts = rafagas.map((r, i) => setTimeout(() => sonidoPop(i), r.d * 1000));
    const fin = setTimeout(onFin, 4600);
    return () => { ts.forEach(clearTimeout); clearTimeout(fin); };
  }, [rafagas, onFin]);
  return createPortal(
    <div className="fuegos-capa" aria-hidden="true">
      {rafagas.map((r, i) => (
        <div key={i} className="fuego" style={{ left: `${r.x}%`, top: `${r.y}%`, '--c': r.c, animationDelay: `${r.d}s` }}>
          {Array.from({ length: 14 }, (_, k) => <i key={k} style={{ '--a': `${k * (360 / 14)}deg`, animationDelay: `${r.d}s` }} />)}
        </div>
      ))}
      <p className="fuegos-texto">{texto}</p>
    </div>,
    document.body,
  );
}

// Reloj que cuenta los últimos 10 segundos hasta la medianoche
export function CuentaMedianoche({ n = 15 }) {
  const clave = `adviento-medianoche-${n}`;
  const [hecho, setHecho] = useState(() => guardado(clave) === '1');
  const [seg, setSeg] = useState(hecho ? 0 : 10);
  const [contando, setContando] = useState(false);
  const [fuegos, setFuegos] = useState(false);
  const t = useRef(null);

  useEffect(() => () => clearInterval(t.current), []);
  function empezar() {
    if (contando) return;
    if (hecho) { setFuegos(true); sonidoCampanas(); return; }
    setContando(true); setSeg(10); sonidoTic();
    t.current = setInterval(() => {
      setSeg((s) => {
        if (s <= 1) {
          clearInterval(t.current);
          setContando(false); setHecho(true); guardar(clave, '1');
          sonidoCampanas(); setTimeout(() => sonidoAplausos(0.8), 300);
          navigator.vibrate?.([30, 60, 30, 60, 80]);
          setFuegos(true);
          return 0;
        }
        sonidoTic();
        return s - 1;
      });
    }, 1000);
  }
  const ang = ((60 - seg) / 60) * 360; // segundero
  const encendidas = 10 - seg;
  return (
    <div className={`medianoche ${hecho ? 'hecho' : ''} ${contando ? 'contando' : ''}`}>
      <div className="luces-cuerda" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <span key={i} className={i < encendidas || hecho ? 'on' : ''} style={{ '--c': COLORES[i % COLORES.length], '--i': i }} />)}
      </div>
      <button className="reloj-noche" onClick={empezar} aria-label={hecho ? 'Ya es Navidad. Toca para ver los fuegos otra vez' : 'Empezar la cuenta regresiva a la medianoche'}>
        <svg viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="80" cy="80" r="74" fill="#fffaf0" stroke="#c99a3e" strokeWidth="6" />
          <circle cx="80" cy="80" r="66" fill="none" stroke="#e8d3a3" strokeWidth="1" />
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1="80" y1="18" x2="80" y2={i % 3 ? 24 : 28} stroke="#7a5a3a" strokeWidth={i % 3 ? 2 : 3.4} strokeLinecap="round" transform={`rotate(${i * 30} 80 80)`} />)}
          <text x="80" y="44" textAnchor="middle" fontSize="15" fill="#a3242f" fontFamily="'Mountains of Christmas', cursive" fontWeight="700">XII</text>
          <line x1="80" y1="80" x2="80" y2={hecho ? 38 : 40} stroke="#3a2a22" strokeWidth="5" strokeLinecap="round" transform={`rotate(${hecho ? 0 : -1} 80 80)`} />
          <line x1="80" y1="80" x2="80" y2="26" stroke="#3a2a22" strokeWidth="3.4" strokeLinecap="round" transform={`rotate(${hecho ? 0 : -6} 80 80)`} className="minutero" />
          <g style={{ transform: `rotate(${hecho ? 360 : ang}deg)`, transformOrigin: '80px 80px', transition: 'transform .35s cubic-bezier(.4, 2, .5, 1)' }}>
            <line x1="80" y1="92" x2="80" y2="22" stroke="#a3242f" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <circle cx="80" cy="80" r="5" fill="#a3242f" />
          <g transform="translate(80 6)"><path d="M-14 0c0-8 6-12 14-12s14 4 14 12z" fill="#2f5a3b" /><circle cx="-6" cy="-4" r="3" fill="#b8323c" /><circle cx="2" cy="-6" r="3" fill="#a3242f" /></g>
        </svg>
        {contando && <span className="cuenta-num" key={seg}>{seg}</span>}
      </button>
      <p className="medianoche-pista">
        {hecho ? 'Ya es Navidad 🎄 Toca el reloj para ver los fuegos otra vez' : contando ? 'Faltan…' : 'Son las 11:59 p. m. del 24… toca el reloj y contemos juntos'}
      </p>
      {fuegos && <FuegosArtificiales onFin={() => setFuegos(false)} />}
    </div>
  );
}

// Chimenea con el calcetín: cada toque saca una sorpresa
export function ChimeneaCalcetin({ sorpresas = [], n = 15 }) {
  const lista = sorpresas.length ? sorpresas : ['Un abrazo de esos que no se terminan.', 'Te amo más que a las luces de Navidad.', 'Esta noche eres mi deseo cumplido.'];
  const clave = `adviento-calcetin-${n}`;
  const [sacadas, setSacadas] = useState(() => Math.min(Number(guardado(clave)) || 0, lista.length));
  const [moviendo, setMoviendo] = useState(false);
  const fin = sacadas >= lista.length;
  function sacudir() {
    setMoviendo(true); setTimeout(() => setMoviendo(false), 600);
    navigator.vibrate?.(14);
    if (fin) { sonidoCampanas(); return; }
    sonidoPapel(); setTimeout(() => sonidoPop(sacadas), 260);
    const s = sacadas + 1; setSacadas(s); guardar(clave, String(s));
    if (s >= lista.length) setTimeout(sonidoAcierto, 500);
  }
  return (
    <div className="chimenea-escena">
      <div className="chimenea" aria-hidden="true">
        <div className="repisa"><span className="vela" /><span className="vela v2" /></div>
        <div className="hogar">
          <div className="llamas"><i /><i /><i /><i /></div>
          <div className="lenos" />
          <div className="chispas">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
        </div>
      </div>
      <button className={`calcetin ${moviendo ? 'sacude' : ''} ${fin ? 'vacio' : ''}`} onClick={sacudir} aria-label={fin ? 'Ya sacaste todas las sorpresas' : `Sacar una sorpresa del calcetín. Quedan ${lista.length - sacadas}`}>
        <svg viewBox="0 0 90 120" aria-hidden="true">
          <line x1="45" y1="0" x2="45" y2="12" stroke="#7a5a3a" strokeWidth="2" />
          <path d="M22 26h44v52c0 8 2 12 10 18 10 8 6 22-8 22H40c-16 0-22-12-18-26z" fill="#b8323c" />
          <path d="M22 60h44v8H22z" fill="#fff" opacity=".9" />
          <path d="M22 84h44" stroke="#fff" strokeWidth="3" strokeDasharray="4 5" opacity=".7" />
          <rect x="16" y="12" width="56" height="18" rx="9" fill="#fffaf2" />
          <text x="44" y="25" textAnchor="middle" fontSize="11" fill="#a3242f" fontFamily="'Mountains of Christmas', cursive" fontWeight="700">Sara</text>
          {!fin && <g className="asoma"><rect x="34" y="4" width="10" height="14" rx="2" fill="#ffcf4d" /><rect x="46" y="2" width="12" height="16" rx="2" fill="#6fd3ff" /></g>}
        </svg>
      </button>
      <p className="calcetin-pista">{fin ? 'Ya está vacío… menos de amor 💛' : sacadas ? `Quedan ${lista.length - sacadas}. Sacúdelo otra vez` : 'Sacude tu calcetín 🧦'}</p>
      <ol className="sorpresas">
        {lista.slice(0, sacadas).map((s, i) => (
          <li key={i} className="sorpresa" style={{ '--r': `${(i % 2 ? 1 : -1) * (1 + (i % 3))}deg` }}><Sparkles size={15} aria-hidden="true" /> {s}</li>
        ))}
      </ol>
    </div>
  );
}

// Deseo de Navidad: una estrella que sube y llega a Actividad
export function DeseoNavidad({ canje, onCanjear, vistaPrevia }) {
  const previo = (canje?.pedido || '').replace(/^Deseo:\s*/, '');
  const [texto, setTexto] = useState(previo);
  const [enviado, setEnviado] = useState(!!previo);
  const [vuela, setVuela] = useState(false);
  const [error, setError] = useState('');
  async function pedir(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    setError('');
    try {
      await onCanjear({ pedido: `Deseo: ${texto.trim()}`, cambiar: true });
      setVuela(true); sonidoCampanas(); setTimeout(() => { setVuela(false); setEnviado(true); }, 1600);
    } catch (er) { setError(er.message); }
  }
  return (
    <div className={`deseo-noche ${enviado ? 'enviado' : ''}`}>
      <p className="eyebrow">Pide un deseo de Navidad</p>
      {enviado && !vuela ? (
        <>
          <p className="deseo-hecho">“{texto}”</p>
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>Tu deseo ya subió al cielo… y me llegó a mí 💫</p>
          <button className="btn btn-borde btn-chico" onClick={() => setEnviado(false)}>Cambiar mi deseo</button>
        </>
      ) : (
        <form onSubmit={pedir}>
          <textarea className="input" rows={2} maxLength={200} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Esta Navidad deseo…" />
          <button className="btn btn-noche ancho" disabled={!texto.trim() || vuela}><Send size={16} aria-hidden="true" /> Mandarlo a las estrellas</button>
          {error && <p className="error">{error}</p>}
          {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
        </form>
      )}
      {vuela && <span className="estrella-deseo" aria-hidden="true">⭐</span>}
    </div>
  );
}

// Etiqueta de regalo que se voltea para revelar el regalo físico
export function EtiquetaRegalo({ fisico, n = 15 }) {
  const clave = `adviento-etiqueta-${n}`;
  const [abierta, setAbierta] = useState(() => guardado(clave) === '1');
  function voltear() {
    const v = !abierta; setAbierta(v); guardar(clave, v ? '1' : '0');
    if (v) { sonidoAcierto(); setTimeout(sonidoCampanas, 300); navigator.vibrate?.([20, 40, 20]); } else sonidoTic();
  }
  return (
    <div className="etiqueta-escena">
      <p className="eyebrow">Debajo del árbol</p>
      <button className={`etiqueta ${abierta ? 'abierta' : ''}`} onClick={voltear} aria-label={abierta ? 'Voltear la etiqueta' : 'Voltear la etiqueta para ver tu regalo'}>
        <span className="etiqueta-cara frente">
          <span className="ojal" aria-hidden="true" />
          <Gift size={30} aria-hidden="true" />
          <strong>Para: Sara</strong>
          <small>De: Erick · No abrir antes de Nochebuena</small>
          <em>Toca para voltear</em>
        </span>
        <span className="etiqueta-cara atras">
          <span className="ojal" aria-hidden="true" />
          {fisico?.imagen && <img src={fisico.imagen} alt="Tu regalo de Nochebuena" />}
          <span className="etiqueta-texto">{fisico?.pista || 'Tu regalo de esta noche no cabe en la pantalla: te espera conmigo, con un abrazo bien largo.'}</span>
        </span>
      </button>
      {abierta && <div className="destellos-regalo" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--a': `${i * 26}deg`, '--c': COLORES[i % 4] }} />)}</div>}
    </div>
  );
}
