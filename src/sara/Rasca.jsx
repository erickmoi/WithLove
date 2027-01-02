import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Gift } from 'lucide-react';
import { sonidoPapel, sonidoAcierto, sonidoCampanas, sonidoAplausos, sonidoPop } from './sonido.js';
import { partirPrefijos, conEmoji } from './prefijos.js';

// ===== Día 27 · 5 ene · Rasca y gana: la lotería del amor =====

export const CASILLAS_DEFECTO = [
  '💋 Un beso de 10 segundos',
  '🍫 Tu antojo favorito, invito yo',
  '🎬 Tú eliges la película (sin quejas)',
  '💆‍♀️ Un masaje de 15 minutos',
  '🤗 Un abrazo de oso cuando lo pidas',
  '🧹 Un día libre de quehaceres',
];
export const MAYOR_DEFECTO = '🏆 Una cita sorpresa planeada completa por mí';
export const partirRasca = (texto) => {
  const r = partirPrefijos(texto, ['Casilla', 'Premio mayor']);
  return { casillas: (r.Casilla.length ? r.Casilla : CASILLAS_DEFECTO).slice(0, 9).map((l) => conEmoji(l, '🎁')), mayor: conEmoji(r['Premio mayor'][0] || MAYOR_DEFECTO, '🏆'), nota: r.nota };
};

// Una casilla con capa plateada que se rasca con el dedo (canvas)
function Casilla({ c, i, onLista }) {
  const lienzo = useRef(null);
  const [lista, setLista] = useState(false);
  const rascando = useRef(false);
  const mov = useRef(0);
  useEffect(() => {
    const cv = lienzo.current; if (!cv) return;
    const r = cv.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const g = x.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, '#d9d9e2'); g.addColorStop(0.5, '#f4f4fa'); g.addColorStop(1, '#b9b9c8');
    x.fillStyle = g; x.fillRect(0, 0, r.width, r.height);
    x.fillStyle = '#9a9aae';
    for (let k = 0; k < 90; k++) x.fillRect(Math.random() * r.width, Math.random() * r.height, 1.5, 1.5);
    x.font = "700 13px 'Cherry Bomb One', system-ui"; x.textAlign = 'center'; x.fillStyle = '#7a7a92';
    x.fillText('RASCA', r.width / 2, r.height / 2 - 2); x.font = '18px system-ui'; x.fillText('♥', r.width / 2, r.height / 2 + 20);
  }, []);
  function rascar(e) {
    if (!rascando.current || lista) return;
    const cv = lienzo.current; const r = cv.getBoundingClientRect();
    const x = cv.getContext('2d');
    x.globalCompositeOperation = 'destination-out';
    x.beginPath(); x.arc(e.clientX - r.left, e.clientY - r.top, 17, 0, Math.PI * 2); x.fill();
    mov.current += 1;
    if (mov.current % 6 === 0) sonidoPapel();
    if (mov.current % 8 === 0) {
      const d = x.getImageData(0, 0, cv.width, cv.height).data;
      let claros = 0; for (let k = 3; k < d.length; k += 16) if (d[k] < 40) claros++;
      if (claros / (d.length / 16) > 0.5) { setLista(true); sonidoPop(i); navigator.vibrate?.(20); onLista(); }
    }
  }
  return (
    <div className={`casilla ${lista ? 'lista' : ''}`} style={{ '--i': i }}>
      <div className="casilla-premio"><span aria-hidden="true">{c.emoji}</span><p>{c.texto}</p></div>
      <canvas ref={lienzo} className="casilla-capa" aria-label={lista ? c.texto : 'Casilla por rascar'}
        onPointerDown={(e) => { rascando.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); rascar(e); }}
        onPointerMove={rascar} onPointerUp={() => { rascando.current = false; }} onPointerCancel={() => { rascando.current = false; }} />
    </div>
  );
}

function Confeti() {
  const [p] = useState(() => Array.from({ length: 60 }, (_, i) => ({ x: Math.random() * 100, d: Math.random() * 0.6, r: Math.random() * 360, c: ['#ff4f8b', '#ffd23f', '#3ec1d3', '#7a5cff', '#ffffff'][i % 5], s: 6 + Math.random() * 8 })));
  return createPortal(<div className="confeti-viaje" aria-hidden="true">{p.map((q, i) => <i key={i} style={{ left: `${q.x}%`, animationDelay: `${q.d}s`, background: q.c, width: q.s, height: q.s * 0.45, '--r': `${q.r}deg` }} />)}</div>, document.body);
}

export default function RascaGana({ casillas = [], mayor, canje, onCanjear, vistaPrevia }) {
  const [listas, setListas] = useState(0);
  const [confeti, setConfeti] = useState(false);
  const [reclamado, setReclamado] = useState(!!canje?.pedido);
  const [error, setError] = useState('');
  const todas = casillas.length > 0 && listas >= casillas.length;
  function una() {
    setListas((n) => {
      const k = n + 1;
      if (k >= casillas.length) { setTimeout(() => { setConfeti(true); sonidoCampanas(); sonidoAplausos(0.8); }, 500); setTimeout(() => setConfeti(false), 4200); }
      return k;
    });
  }
  async function reclamar() {
    setError('');
    try { await onCanjear({ pedido: `Premio mayor: ${mayor.emoji} ${mayor.texto}`, cambiar: true }); setReclamado(true); sonidoAcierto(); navigator.vibrate?.([20, 40, 20]); } catch (e) { setError(e.message); }
  }
  return (
    <div className="boleto-rasca">
      {confeti && <Confeti />}
      <div className="boleto-cabeza">
        <span className="boleto-estrella" aria-hidden="true">★</span>
        <div><p className="boleto-titulo">Rasca y Gana</p><p className="boleto-sub">Lotería del Amor · Serie S-2027</p></div>
        <span className="boleto-estrella" aria-hidden="true">★</span>
      </div>
      <p className="boleto-instr">Rasca las {casillas.length} casillas con el dedo. ¡Todas tienen premio! Si las rascas todas, se destapa el <b>premio mayor</b>.</p>
      <div className={`casillas n${casillas.length}`}>
        {casillas.map((c, i) => <Casilla key={i} c={c} i={i} onLista={una} />)}
      </div>
      <div className="boleto-contador" aria-live="polite">{todas ? '¡Boleto completo!' : `${listas} de ${casillas.length} rascadas`}</div>
      <div className={`premio-mayor ${todas ? 'destapado' : ''}`}>
        <p className="pm-titulo">Premio mayor</p>
        {todas ? (
          <>
            <p className="pm-premio"><span aria-hidden="true">{mayor.emoji}</span> {mayor.texto}</p>
            {mayor.detalle && <p className="pm-detalle">{mayor.detalle}</p>}
            {onCanjear && (reclamado
              ? <p className="pm-reclamado">✅ Premio reclamado. Erick ya lo sabe 😉</p>
              : <button className="btn btn-rasca ancho" onClick={reclamar}><Gift size={16} aria-hidden="true" /> Reclamar mi premio mayor</button>)}
            {error && <p className="error">{error}</p>}
            {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
          </>
        ) : <p className="pm-oculto">🔒 Rasca todas las casillas para destaparlo</p>}
      </div>
      <p className="boleto-letra">Válido todo 2027 · Canjeable con besos · No tiene fecha de caducidad</p>
    </div>
  );
}
