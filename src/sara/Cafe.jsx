import { useEffect, useState } from 'react';
import { Check, Bike } from 'lucide-react';
import { sonidoTic, sonidoAcierto, sonidoPop } from './sonido.js';

// ===== Día 18 · 27 dic · Café de la tarde: una bebida gratis por delivery =====

const COLORES_CAFE = ['#8a4b2a', '#b05a8c', '#2f6b4f', '#9a5b2e', '#3f4a6b', '#7a5a3a', '#c8553d', '#5a7a3a', '#6b4a8f', '#2f6f8f'];
export const LUGARES_DEFECTO = [
  '☕ The Coffee Cup | El clásico salvadoreño',
  '🧋 Bobaluba | Bubble tea con perlitas',
  '🥤 Starbucks | Tu frappé o latte favorito',
  '☕ Juan Valdez Café | Café colombiano',
  '☕ Viva Espresso | Café de especialidad salvadoreño',
  "🍪 Ben's Coffee | Para un antojo diferente",
];
// "☕ The Coffee Cup | nota" → { emoji, nombre, nota, color }
function lugarDe(linea, i) {
  const [cabeza, ...resto] = linea.split('|');
  const m = cabeza.trim().match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f)+)\s*(.*)$/u);
  const emoji = m && m[2] ? m[1] : '☕';
  const nombre = (m && m[2] ? m[2] : cabeza).trim();
  return { id: `l${i}`, nombre, nota: resto.join('|').trim(), emoji, color: COLORES_CAFE[i % COLORES_CAFE.length] };
}
export const BEBIDAS_DEFECTO = ['☕ Caliente', '🧊 Fría', '🥤 Frappé', '🧋 Con perlitas', '🎁 Sorpréndeme'];
// "☕ Caliente" → { e: '☕', t: 'Caliente' }
function tipoDe(linea, i) {
  const m = linea.match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f)+)\s*(.*)$/u);
  const e = m && m[2] ? m[1] : '🥤';
  const t = (m && m[2] ? m[2] : linea).trim();
  return { id: `t${i}`, t, e };
}
// Las líneas "Bebida: …" del mensaje son los tipos de bebida; el resto es la nota
export function partirCafe(texto = '') {
  const bebidas = [];
  const lugares = [];
  const nota = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*bebida\s*:\s*(.+)$/i);
    const g = l.match(/^\s*lugar\s*:\s*(.+)$/i);
    if (m) bebidas.push(m[1].trim()); else if (g) lugares.push(g[1].trim()); else nota.push(l);
  });
  return { tipos: (bebidas.length ? bebidas : BEBIDAS_DEFECTO).map(tipoDe), cafes: (lugares.length ? lugares : LUGARES_DEFECTO).map(lugarDe), nota: nota.join('\n').trim() };
}
const PASOS = [
  { t: 'Pedido recibido', e: '📝' },
  { t: 'Preparando tu bebida', e: '☕' },
  { t: 'En camino', e: '🛵' },
  { t: '¡Te avisa Erick cuando llegue!', e: '💌' },
];

const fechaUso = (at) => new Date(at).toLocaleString('es-SV', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/El_Salvador' }).replace(/\.$/, '');

// Taza con espuma: al tocarla se sirve la leche y aparece un corazón (latte art)
export function TazaLatte() {
  const [arte, setArte] = useState(0);
  const formas = ['corazon', 'hoja', 'corazones'];
  return (
    <div className="taza-latte-escena">
      <button className={`taza-latte arte-${formas[(arte - 1) % 3] || 'nada'}`} key={arte} onClick={() => { sonidoPop?.(); navigator.vibrate?.(12); setArte((a) => a + 1); }} aria-label="Servir latte art en la taza">
        <svg viewBox="0 0 220 170" aria-hidden="true">
          <g className="vapor-latte"><path d="M80 40c-8-12 8-16 0-28" /><path d="M110 36c-8-12 8-16 0-28" /><path d="M140 40c-8-12 8-16 0-28" /></g>
          <ellipse cx="110" cy="150" rx="92" ry="14" fill="#f3e3cf" stroke="#d9c0a2" strokeWidth="2" />
          <path d="M44 66h132l-10 64a24 24 0 0 1-24 20H78a24 24 0 0 1-24-20z" fill="#fffaf2" stroke="#d9c0a2" strokeWidth="2" />
          <path d="M176 78h10a18 18 0 0 1 0 36h-14" fill="none" stroke="#fffaf2" strokeWidth="10" />
          <path d="M176 78h10a18 18 0 0 1 0 36h-14" fill="none" stroke="#d9c0a2" strokeWidth="2" />
          <ellipse cx="110" cy="68" rx="64" ry="12" fill="#7a4a2a" />
          <ellipse className="espuma" cx="110" cy="68" rx="56" ry="9" fill="#d8b48a" />
          {arte > 0 && <g className="dibujo-latte">
            {formas[(arte - 1) % 3] === 'corazon' && <path d="M110 76c-14-6-22-12-20-18 2-5 9-6 14-1 2 2 4 4 6 7 2-3 4-5 6-7 5-5 12-4 14 1 2 6-6 12-20 18z" fill="#fff6e8" />}
            {formas[(arte - 1) % 3] === 'hoja' && <g fill="none" stroke="#fff6e8" strokeWidth="2.4" strokeLinecap="round"><path d="M80 68h60" /><path d="M90 62q6 6 0 12M102 61q6 7 0 14M114 61q6 7 0 14M126 62q6 6 0 12" /></g>}
            {formas[(arte - 1) % 3] === 'corazones' && <g fill="#fff6e8"><path d="M92 74c-7-3-11-6-10-9 1-3 5-3 7 0l3 3 3-3c2-3 6-3 7 0 1 3-3 6-10 9z" /><path d="M128 74c-7-3-11-6-10-9 1-3 5-3 7 0l3 3 3-3c2-3 6-3 7 0 1 3-3 6-10 9z" /></g>}
          </g>}
          {arte > 0 && <path className="chorro" d="M110 0v64" stroke="#fff6e8" strokeWidth="5" strokeLinecap="round" />}
        </svg>
      </button>
      <p className="gato-pista cafe-pista">{arte ? 'Toca otra vez para otro dibujo ✨' : 'Toca la taza: te sirvo un latte ☕'}</p>
    </div>
  );
}

export function ValeBebida({ canje: inicial, onCanjear, vistaPrevia, tipos: TIPOS = partirCafe('').tipos, cafes: CAFES = partirCafe('').cafes }) {
  const previo = (inicial?.pedido || '').split(' · ');
  const [canje, setCanje] = useState(inicial || null);
  const [cafe, setCafe] = useState(CAFES.find((c) => c.nombre === previo[0])?.id || null);
  const [tipo, setTipo] = useState(TIPOS.find((t) => t.t === previo[1])?.id || null);
  const [nota, setNota] = useState(previo[2] || '');
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [paso, setPaso] = useState(inicial ? 3 : -1);
  const C = CAFES.find((c) => c.id === cafe);
  const T = TIPOS.find((t) => t.id === tipo);

  useEffect(() => {
    if (paso < 0 || paso >= 3) return undefined;
    const t = setTimeout(() => { setPaso((p) => p + 1); sonidoTic(); }, 1300);
    return () => clearTimeout(t);
  }, [paso]);

  async function pedir() {
    setEnviando(true); setError('');
    const pedido = [C.nombre, T.t, nota.trim()].filter(Boolean).join(' · ');
    try {
      const r = await onCanjear({ pedido });
      sonidoAcierto();
      setCanje(r.canje?.pedido ? r.canje : { ...(r.canje || { at: Date.now() }), pedido });
      setConfirmando(false);
      setPaso(0);
    } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }

  return (
    <div className={`vale-bebida ${canje ? 'pedido' : ''}`}>
      <div className="pizarra">
        <p className="pizarra-mini">Café de la tarde</p>
        <p className="pizarra-titulo">Vale por una bebida</p>
        <p className="pizarra-sub">Gratis · a domicilio · tú eliges</p>
      </div>

      {!canje && (
        <>
          <p className="cafe-seccion">1 · ¿De dónde?</p>
          <div className="cafes-grid">
            {CAFES.map((c, i) => (
              <button key={c.id} className={`cafe-op ${cafe === c.id ? 'activo' : ''}`} style={{ '--c': c.color, animationDelay: `${0.1 + i * 0.06}s` }} onClick={() => { sonidoTic(); setCafe(c.id); }} aria-pressed={cafe === c.id}>
                <span className="cafe-emoji" aria-hidden="true">{c.emoji}</span>
                <strong>{c.nombre}</strong>
                <small>{c.nota}</small>
                {cafe === c.id && <Check size={16} className="cafe-check" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <p className="cafe-seccion">2 · ¿Cómo la quieres?</p>
          <div className="menu-chips">
            {TIPOS.map((t) => (
              <button key={t.id} className={`menu-chip chip-cafe ${tipo === t.id ? 'activo' : ''}`} onClick={() => { sonidoTic(); setTipo(t.id); }} aria-pressed={tipo === t.id}>
                <span aria-hidden="true">{t.e}</span> {t.t}
              </button>
            ))}
          </div>
          <label className="campo cafe-nota">3 · ¿Algo en especial? <small>(opcional)</small>
            <input className="input" value={nota} maxLength={120} onChange={(e) => setNota(e.target.value)} placeholder="Ej.: taro con perlas, sin azúcar, grande…" />
          </label>
          {confirmando ? (
            <div className="ticket-confirmar">
              <p>¿Te pido <strong>{T.t.toLowerCase()}</strong> de <strong>{C.nombre}</strong>?</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-cafe" onClick={pedir} disabled={enviando}>{enviando ? 'Pidiendo…' : 'Sí, pídemela'}</button>
                <button className="btn btn-borde" onClick={() => setConfirmando(false)}>Cambiar</button>
              </div>
            </div>
          ) : (
            <button className="btn btn-cafe ancho" disabled={!C || !T} onClick={() => { sonidoTic(); setConfirmando(true); }}>
              <Bike size={18} aria-hidden="true" /> {!C ? 'Elige el café' : !T ? 'Elige cómo la quieres' : 'Pedir por delivery'}
            </button>
          )}
          {error && <p className="error">{error}</p>}
          {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
        </>
      )}

      {canje && (
        <div className="seguimiento" aria-live="polite">
          <p className="seg-pedido"><strong>{canje.pedido}</strong></p>
          <div className="ruta" aria-hidden="true">
            <span className="ruta-cafe">☕</span>
            <span className="ruta-camino"><span className="moto" style={{ left: `${Math.min(paso, 3) * 30 + 2}%` }}>🛵</span></span>
            <span className="ruta-casa">🏠</span>
          </div>
          <ol className="pasos-pedido">
            {PASOS.map((p, i) => (
              <li key={p.t} className={i <= paso ? 'hecho' : ''}><span aria-hidden="true">{i <= paso ? '✓' : p.e}</span>{p.t}</li>
            ))}
          </ol>
          <p className="ticket-hecho">Pedido el {fechaUso(canje.at)}. Erick ya lo tiene: él te la manda por delivery 💛</p>
          <div className="vale-sello sello-cafe" aria-hidden="true">PEDIDO ♥</div>
        </div>
      )}
    </div>
  );
}
