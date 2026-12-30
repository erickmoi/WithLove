import { memoria } from './memoria.js';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Send } from 'lucide-react';
import { sonidoTic, sonidoAplausos, sonidoCampanas, sonidoAcierto, sonidoPapel } from './sonido.js';
import { pausarFondo, reanudarFondo } from './Musica.jsx';

// ===== Día 21 · 30 dic · Premios Sara 2026: gala con sobres dorados, estatuillas y discurso =====

export const PREMIOS_DEFECTO = [
  '😁 Mejor sonrisa del año | Porque cada vez que sonríes se me arregla el día entero.',
  '🤗 El abrazo más reconfortante | Tus abrazos son mi lugar favorito del mundo.',
  '😂 Momento más chistoso de 2026 | Todavía me río cuando me acuerdo.',
  '🌟 Mayor logro del año | Lo lograste con esfuerzo, y yo no podría estar más orgulloso.',
  '🫶 La que más me hizo crecer | Contigo aprendí a ser mejor persona.',
  '👑 Premio a la trayectoria: novia del año | Por todo un año de amor, paciencia y alegría.',
];
export function partirPremios(texto = '') {
  const premios = [];
  const nota = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*premio\s*:\s*(.+)$/i);
    if (m) premios.push(m[1].trim()); else nota.push(l);
  });
  const lista = (premios.length ? premios : PREMIOS_DEFECTO).map((l, i) => {
    const [cab, ...resto] = l.split('|');
    const m = cab.trim().match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f)+)\s*(.*)$/u);
    return { id: i, emoji: m && m[2] ? m[1] : '🏆', categoria: (m && m[2] ? m[2] : cab).trim(), porque: resto.join('|').trim() };
  });
  return { premios: lista, nota: nota.join('\n').trim() };
}

const guardado = (k) => { try { return JSON.parse(memoria.getItem(k) || '[]'); } catch { return []; } };
const guardar = (k, v) => { try { memoria.setItem(k, JSON.stringify(v)); } catch { /* nada */ } };

function Estatuilla({ chica = false }) {
  return (
    <svg className={`estatuilla ${chica ? 'chica' : ''}`} viewBox="0 0 60 120" aria-hidden="true">
      <defs><linearGradient id="oroP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff1b8" /><stop offset=".45" stopColor="#e2b23f" /><stop offset="1" stopColor="#8f6315" /></linearGradient></defs>
      <rect x="12" y="100" width="36" height="14" rx="2" fill="#2a1a12" />
      <rect x="16" y="94" width="28" height="8" rx="2" fill="url(#oroP)" />
      <path d="M30 14c5 0 8 4 8 9s-3 8-6 9l2 10c4 2 6 6 6 11l-3 20-2 21h-10l-2-21-3-20c0-5 2-9 6-11l2-10c-3-1-6-4-6-9s3-9 8-9z" fill="url(#oroP)" />
      <path d="M30 4l2.4 5 5.4.6-4 3.6 1.2 5.4-5-2.8-5 2.8 1.2-5.4-4-3.6 5.4-.6z" fill="#fff6c4" className="estrella-estatuilla" />
    </svg>
  );
}

function Confeti() {
  const [p] = useState(() => Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * 100, d: Math.random() * 0.6, r: Math.random() * 360, c: ['#e2b23f', '#fff1b8', '#b8161b', '#ffffff', '#f3c6cf'][i % 5], s: 6 + Math.random() * 8 })));
  return createPortal(<div className="confeti-viaje" aria-hidden="true">{p.map((q, i) => <i key={i} style={{ left: `${q.x}%`, animationDelay: `${q.d}s`, background: q.c, width: q.s, height: q.s * 0.45, '--r': `${q.r}deg` }} />)}</div>, document.body);
}

export default function PremiosSara({ premios = [], fotos = [], n = 21, canje, onCanjear, vistaPrevia }) {
  const clave = `adviento-premios-${n}`;
  const [ganados, setGanados] = useState(() => guardado(clave));
  const [abriendo, setAbriendo] = useState(-1);
  const [visto, setVisto] = useState(-1);
  const [confeti, setConfeti] = useState(false);
  const [discurso, setDiscurso] = useState(canje?.pedido?.replace(/^Discurso:\s*/, '') || '');
  const [dicho, setDicho] = useState(!!canje?.pedido);
  const [error, setError] = useState('');
  const t = useRef([]);
  const reanudar = useRef(null);
  const carril = useRef(null);
  const escenario = useRef(null);
  // ganados a la izquierda (en el orden en que se abrieron), los cerrados a la derecha
  const orden = [...ganados.filter((i) => i < premios.length), ...premios.map((_, i) => i).filter((i) => !ganados.includes(i))];
  const verEscenario = () => requestAnimationFrame(() => {
    const el = escenario.current; if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 70 || r.top > window.innerHeight * 0.55) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  const centrar = (i) => requestAnimationFrame(() => {
    const c = carril.current; const el = c?.querySelector(`[data-premio="${i}"]`);
    if (c && el) c.scrollTo({ left: el.offsetLeft - c.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  });
  useEffect(() => () => { t.current.forEach(clearTimeout); if (reanudar.current) { clearTimeout(reanudar.current); reanudarFondo(); } }, []);
  const todos = premios.length > 0 && ganados.length >= premios.length;

  function abrir(i) {
    if (abriendo >= 0) return;
    if (ganados.includes(i)) { setVisto(i); sonidoPapel(); centrar(i); verEscenario(); return; }
    setAbriendo(i); setVisto(-1); navigator.vibrate?.([10, 30, 10, 30, 10]);
    centrar(i); verEscenario();
    // la música de fondo se pausa para que se oiga el redoble y los aplausos, y luego vuelve
    clearTimeout(reanudar.current); pausarFondo();
    reanudar.current = setTimeout(reanudarFondo, 5200);
    // redoble de tambores
    for (let k = 0; k < 14; k++) t.current.push(setTimeout(sonidoTic, k * 95));
    t.current.push(setTimeout(() => {
      sonidoPapel(); setTimeout(() => sonidoAplausos(1), 150); setTimeout(sonidoCampanas, 400);
      navigator.vibrate?.([30, 60, 30]);
      setAbriendo(-1); setVisto(i); setConfeti(true);
      setGanados((g) => {
        const nn = g.includes(i) ? g : [...g, i]; guardar(clave, nn);
        // el carril se acomoda: el abierto queda a la izquierda y se asoma el siguiente cerrado
        const sig = premios.map((_, k) => k).find((k) => !nn.includes(k));
        setTimeout(() => centrar(sig ?? i), 350);
        return nn;
      });
      verEscenario();
      t.current.push(setTimeout(() => setConfeti(false), 3800));
    }, 1500));
  }
  async function decirDiscurso(e) {
    e.preventDefault();
    if (!discurso.trim()) return;
    setError('');
    try { await onCanjear({ pedido: `Discurso: ${discurso.trim()}`, cambiar: true }); setDicho(true); clearTimeout(reanudar.current); pausarFondo(); reanudar.current = setTimeout(reanudarFondo, 4000); sonidoAplausos(1); sonidoAcierto(); } catch (er) { setError(er.message); }
  }
  const P = visto >= 0 ? premios[visto] : null;

  return (
    <div className="gala">
      {confeti && <Confeti />}
      <div className="alfombra" aria-hidden="true">
        <span className="reflector r1" /><span className="reflector r2" />
        <div className="cortina izq" /><div className="cortina der" />
        <p className="gala-titulo">Premios<br /><span>Sara</span><small>2026</small></p>
      </div>
      <p className="gala-intro">Esta noche, la academia (o sea, yo) entrega sus premios. Toca cada sobre dorado… y que suene el redoble. 🥁</p>

      <div className="vitrina-mini" aria-label={`Tu vitrina: ${ganados.length} de ${premios.length} premios`}>
        <span className="vm-texto">Tu vitrina · {ganados.length}/{premios.length}</span>
        <span className="vm-fila">
          {premios.map((p, i) => <span key={p.id} className={`hueco ${ganados.includes(i) ? 'lleno' : ''}`}>{ganados.includes(i) ? <Estatuilla chica /> : <i aria-hidden="true">?</i>}</span>)}
        </span>
      </div>

      <div className="carril-premios" ref={carril}>
        {orden.map((i) => {
          const p = premios[i];
          return (
            <button key={p.id} data-premio={i} className={`sobre-premio ${abriendo === i ? 'redoble' : ''} ${ganados.includes(i) ? 'abierto' : ''} ${visto === i ? 'activo' : ''}`} onClick={() => abrir(i)} aria-label={ganados.includes(i) ? `${p.categoria}: ganadora Sara. Ver otra vez` : `Abrir el sobre: ${p.categoria}`}>
              <span className="sp-emoji" aria-hidden="true">{ganados.includes(i) ? '🏆' : p.emoji}</span>
              <span className="sp-cat">{p.categoria}</span>
              <span className="sp-estado">{ganados.includes(i) ? 'Ganadora: Sara' : abriendo === i ? 'Y la ganadora es…' : 'Abrir sobre'}</span>
            </button>
          );
        })}
      </div>
      <p className="carril-pista">{todos ? 'Desliza para ver tus premios otra vez' : ganados.length ? 'Desliza → para el siguiente sobre' : 'Toca el primer sobre · desliza para ver los demás →'}</p>

      <div ref={escenario}>
        {P && (
          <div className="premio-revelado" key={visto} aria-live="polite">
            <p className="pr-cat">{P.emoji} {P.categoria}</p>
            <p className="pr-y">Y la ganadora es…</p>
            <p className="pr-nombre">¡Sara!</p>
            <div className="pr-centro">
              <Estatuilla />
              {fotos[visto] && <img className="pr-foto" src={fotos[visto]} alt="" />}
            </div>
            {P.porque && <p className="pr-porque">“{P.porque}”</p>}
          </div>
        )}
        {abriendo >= 0 && (
          <div className="premio-redoble" aria-live="polite">
            <p className="pr-cat">{premios[abriendo].emoji} {premios[abriendo].categoria}</p>
            <p className="tambor" aria-hidden="true">🥁</p>
            <p className="pr-y">Y la ganadora es…</p>
          </div>
        )}
      </div>
      {todos && <p className="arraso">🏆 Sara arrasó con {premios.length} de {premios.length} premios. La academia está oficialmente enamorada. 💛</p>}

      {todos && onCanjear && (
        <form className="discurso" onSubmit={decirDiscurso}>
          <p className="eyebrow">🎤 Tu discurso de agradecimiento</p>
          {dicho ? (
            <>
              <p className="discurso-hecho">“{discurso}”</p>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>👏 Ovación de pie. La academia lo escuchó.</p>
              <button type="button" className="btn btn-borde btn-chico" onClick={() => setDicho(false)}>Cambiar discurso</button>
            </>
          ) : (
            <>
              <textarea className="input" rows={3} maxLength={400} value={discurso} onChange={(e) => setDiscurso(e.target.value)} placeholder="Quiero agradecer a…" />
              <button className="btn btn-gala ancho" disabled={!discurso.trim()}><Send size={16} aria-hidden="true" /> Subir al escenario</button>
              {error && <p className="error">{error}</p>}
              {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
            </>
          )}
        </form>
      )}
    </div>
  );
}
