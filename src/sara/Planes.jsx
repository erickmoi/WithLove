import { memoria } from './memoria.js';
import { useEffect, useRef, useState } from 'react';
import { Check, PenLine, Sparkles } from 'lucide-react';
import { sonidoTic, sonidoAcierto, sonidoPop, sonidoPapel, sonidoCampanas } from './sonido.js';

// ===== Día 19 · 28 dic · Planeando nuestro 2027 =====

const guardado = (k) => { try { return memoria.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { memoria.setItem(k, v); } catch { /* nada */ } };

// Las líneas "Te acompaño: …" son las promesas de Erick; el resto es la carta
export const PROMESAS_DEFECTO = [
  'A cada cita, trámite o examen que te dé nervios.',
  'A celebrar cada meta, por pequeña que sea.',
  'A recordarte lo capaz que eres cuando se te olvide.',
  'A ahorrar juntos para ese viaje que tanto queremos.',
  'A descansar contigo cuando el año se ponga pesado.',
];
export function partirPlanes(texto = '') {
  const promesas = [];
  const nota = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*te acompaño\s*:\s*(.+)$/i);
    if (m) promesas.push(m[1].trim()); else nota.push(l);
  });
  return { promesas: promesas.length ? promesas : PROMESAS_DEFECTO, nota: nota.join('\n').trim() };
}

// ---------- 2026 → 2027 y el camino de 12 meses que recorremos juntos ----------
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const FRASES_MES = [
  'Empezar con calma y con ganas.', 'Tu cumpleaños 🎂 (13 de feb)', 'Mi cumpleaños 🎉 (29 de mar)', 'Un fin de semana solo para nosotros.',
  'Revisar cómo vamos con tus metas.', 'Mitad de año: celebrar lo logrado.', 'Una aventura nueva juntos.', 'Descansar y recargar.',
  'Aprender algo nuevo.', 'Seguir, aunque sea despacito.', 'Agradecer todo lo vivido.', 'Nuestro aniversario 💞 (10 de dic)',
];
const ESPECIAL = new Set([1, 2, 11]);
const RUTA = 'M30 40 C120 10 220 10 300 40 C340 56 340 96 300 104 C220 120 140 100 60 112 C20 120 14 168 60 176 C140 190 220 168 300 180';
const PUNTOS = [[30, 40], [110, 22], [200, 18], [300, 40], [318, 88], [240, 112], [150, 106], [60, 112], [44, 158], [120, 182], [210, 178], [300, 180]];

export function RutaDelAnio() {
  const [mes, setMes] = useState(null);
  return (
    <div className="ruta-anio">
      <div className="odometro" aria-label="De 2026 a 2027">
        <span>2</span><span>0</span><span>2</span>
        <span className="digito-cambia" aria-hidden="true"><i>6</i><i>7</i></span>
      </div>
      <p className="ruta-sub">Un año nuevo entero por recorrer… y lo caminamos juntos</p>
      <svg className="mapa-anio" viewBox="0 0 340 200" role="group" aria-label="Los 12 meses de 2027">
        <path d={RUTA} fill="none" stroke="#e8dcc6" strokeWidth="16" strokeLinecap="round" />
        <path className="ruta-dibuja" d={RUTA} fill="none" stroke="#d9734e" strokeWidth="3" strokeDasharray="7 7" strokeLinecap="round" />
        {PUNTOS.map(([x, y], i) => (
          <g key={i} className="mes-punto" style={{ '--i': i }} transform={`translate(${x} ${y})`} onClick={() => { sonidoPop(i); setMes(i); }} role="button" tabIndex={0} aria-label={`${MESES[i]}: ${FRASES_MES[i]}`} onKeyDown={(e) => { if (e.key === 'Enter') setMes(i); }}>
            <g className="mes-pop">
              <circle r="13" fill={ESPECIAL.has(i) ? '#d9734e' : mes === i ? '#2d3a5a' : '#fffaf0'} stroke="#2d3a5a" strokeWidth="1.6" />
              {ESPECIAL.has(i)
                ? <path d="M0 5c-4-3-7-5.4-7-8.2 0-2 1.5-3.4 3.3-3.4 1.6 0 2.7.9 3.7 2.2 1-1.3 2.1-2.2 3.7-2.2 1.8 0 3.3 1.4 3.3 3.4 0 2.8-3 5.2-7 8.2z" fill="#fffaf0" />
                : <text y="3.6" textAnchor="middle" fontSize="9" fontWeight="700" fill={mes === i ? '#fffaf0' : '#2d3a5a'}>{MESES[i]}</text>}
            </g>
          </g>
        ))}
        <g className="pareja">
          <circle cx="-6" cy="0" r="6" fill="#d9734e" /><circle cx="6" cy="0" r="6" fill="#2d3a5a" />
          <path d="M-1 -9c-1.6-1.2-3-2.3-3-3.7 0-.9.7-1.6 1.6-1.6.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.9 0 1.6.7 1.6 1.6 0 1.4-1.4 2.5-3 3.7z" fill="#e0a526" transform="translate(1 0)" />
          <animateMotion dur="14s" repeatCount="indefinite" path={RUTA} />
        </g>
      </svg>
      <p className="mes-frase" key={mes ?? 'x'}>{mes === null ? 'Toca un mes 👆' : <><strong>{['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][mes]}:</strong> {FRASES_MES[mes]}</>}</p>
    </div>
  );
}

// ---------- Pausa para pensar: respirar y preguntas que se voltean ----------
const PREGUNTAS = [
  ['¿Qué quiero soltar de 2026?', 'Lo que pese, déjalo aquí. No tienes que cargarlo en 2027.'],
  ['¿Qué aprendí este año?', 'Todo lo que viviste te trajo hasta aquí, y eso ya es muchísimo.'],
  ['¿Qué quiero sentir más seguido?', 'Paz, alegría, calma… sentir también es una meta.'],
  ['¿Qué me haría sentir orgullosa en diciembre de 2027?', 'Escríbelo abajo: lo vamos a ir buscando paso a paso.'],
];
export function PausaReflexion({ n = 19 }) {
  const clave = `adviento-pausa-${n}`;
  const [lista, setLista] = useState(() => guardado(clave) === '1');
  const [fase, setFase] = useState('');
  const [vuelta, setVuelta] = useState(0);
  const [abiertas, setAbiertas] = useState([]);
  const t = useRef([]);
  useEffect(() => () => t.current.forEach(clearTimeout), []);
  function respirar() {
    if (fase) return;
    let k = 0;
    const ciclo = () => {
      setFase('inhala'); setVuelta(k + 1); sonidoTic();
      t.current.push(setTimeout(() => setFase('sosten'), 4000));
      t.current.push(setTimeout(() => setFase('exhala'), 5500));
      t.current.push(setTimeout(() => {
        k += 1;
        if (k < 3) ciclo();
        else { setFase(''); setLista(true); guardar(clave, '1'); sonidoCampanas(); }
      }, 9500));
    };
    ciclo();
  }
  const textos = { inhala: 'Inhala…', sosten: 'Sostén…', exhala: 'Exhala…' };
  return (
    <div className="pausa">
      <p className="eyebrow">Un momento solo para ti</p>
      <button className={`burbuja-respira ${fase}`} onClick={respirar} aria-live="polite">
        <span>{fase ? textos[fase] : lista ? 'Respirar otra vez' : 'Toca y respiremos 3 veces'}</span>
        {fase && <small>{vuelta} de 3</small>}
      </button>
      <div className={`preguntas ${lista ? 'listas' : ''}`}>
        {PREGUNTAS.map(([q, r], i) => (
          <button key={q} className={`pregunta-carta ${abiertas.includes(i) ? 'volteada' : ''}`} style={{ '--i': i }} onClick={() => { sonidoPapel(); setAbiertas((a) => (a.includes(i) ? a.filter((x) => x !== i) : [...a, i])); }} aria-label={abiertas.includes(i) ? r : q}>
            <span className="cara frente">{q}<em>Piénsalo y voltea</em></span>
            <span className="cara atras">{r}</span>
          </button>
        ))}
      </div>
      {!lista && <p className="muted pausa-pista">Primero respira; luego aparecen unas preguntas para pensar.</p>}
    </div>
  );
}

// ---------- Mi plan 2027: palabra del año y metas por área, en notitas ----------
const AREAS = [
  { id: 'bienestar', t: 'Bienestar y salud', e: '🌿', c: '#cfe3c6' },
  { id: 'trabajo', t: 'Trabajo y estudios', e: '💼', c: '#d6e0f5' },
  { id: 'viajes', t: 'Viajes y aventuras', e: '✈️', c: '#fde2c4' },
  { id: 'ahorro', t: 'Ahorro y metas', e: '🪙', c: '#fbefb5' },
  { id: 'aprender', t: 'Aprender algo nuevo', e: '📚', c: '#e8dcf6' },
  { id: 'nosotros', t: 'Nosotros', e: '💞', c: '#f8d3da' },
  { id: 'parami', t: 'Solo para mí', e: '🌸', c: '#f6dcef' },
];
function leerPlan(pedido = '') {
  const plan = { palabra: '', metas: {} };
  pedido.split(' · ').forEach((p) => {
    const i = p.indexOf(': ');
    if (i < 0) return;
    const k = p.slice(0, i); const v = p.slice(i + 2);
    if (k === 'Palabra') plan.palabra = v;
    const a = AREAS.find((x) => x.t === k);
    if (a) plan.metas[a.id] = v;
  });
  return plan;
}
export function MiPlan2027({ canje, onCanjear, vistaPrevia }) {
  const previo = leerPlan(canje?.pedido);
  const [palabra, setPalabra] = useState(previo.palabra);
  const [metas, setMetas] = useState(previo.metas);
  const [activa, setActiva] = useState(null);
  const [firmado, setFirmado] = useState(!!canje?.pedido);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const escritas = AREAS.filter((a) => (metas[a.id] || '').trim());

  async function firmar() {
    setEnviando(true); setError('');
    const pedido = [palabra.trim() && `Palabra: ${palabra.trim()}`, ...escritas.map((a) => `${a.t}: ${metas[a.id].trim().replace(/ · /g, ', ')}`)].filter(Boolean).join(' · ');
    try {
      await onCanjear({ pedido, cambiar: true });
      sonidoAcierto(); setTimeout(sonidoCampanas, 400); navigator.vibrate?.([20, 40, 20]);
      setFirmado(true); setActiva(null);
    } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }

  if (firmado) {
    return (
      <div className="plan-2027 firmado">
        <p className="eyebrow">Tu plan 2027</p>
        {palabra && <p className="palabra-anio">“{palabra}”<small>tu palabra del año</small></p>}
        <div className="tablero-metas">
          {escritas.map((a, i) => (
            <div key={a.id} className="notita-meta" style={{ '--c': a.c, '--r': `${[-3, 2, -1, 3, -2, 1, -3][i % 7]}deg`, '--i': i }}>
              <span className="cinta" aria-hidden="true" />
              <strong>{a.e} {a.t}</strong>
              <p>{metas[a.id]}</p>
            </div>
          ))}
        </div>
        <div className="firma-plan">
          <svg viewBox="0 0 260 70" aria-hidden="true">
            <path className="trazo-firma" d="M12 48c10-26 26-30 24-12s-18 22-10 8 30-30 34-6c2 14 10-14 22-12 10 2 2 20 12 16 8-4 6-16 16-12" fill="none" stroke="#2d3a5a" strokeWidth="2.6" strokeLinecap="round" />
            <path className="trazo-firma t2" d="M150 46c6-20 20-26 22-10s-14 20-6 6 22-20 26-4 12-14 22-10 4 18 14 14 14-12 20-6" fill="none" stroke="#d9734e" strokeWidth="2.6" strokeLinecap="round" />
            <path className="trazo-firma t3" d="M138 30c-3-2.4-5.6-4.4-5.6-7 0-1.6 1.3-3 3-3 1.2 0 2 .6 2.6 1.6.6-1 1.4-1.6 2.6-1.6 1.7 0 3 1.4 3 3 0 2.6-2.6 4.6-5.6 7z" fill="#e0a526" />
          </svg>
          <p>Sara <span aria-hidden="true">♥</span> Erick · Plan firmado, ¡vamos juntos!</p>
        </div>
        <div className="sello-plan" aria-hidden="true">2027<br />JUNTOS</div>
        <button className="btn btn-borde btn-chico" onClick={() => { sonidoTic(); setFirmado(false); }}><PenLine size={14} aria-hidden="true" /> Editar mi plan</button>
      </div>
    );
  }

  return (
    <div className="plan-2027">
      <p className="eyebrow">Ahora sí: tu plan 2027</p>
      <label className="campo palabra-campo">Tu palabra para 2027
        <input className="input" value={palabra} maxLength={30} onChange={(e) => setPalabra(e.target.value)} placeholder="Ej.: Calma, Valentía, Crecer…" />
      </label>
      <p className="plan-indica">Elige las áreas que quieras y escribe qué deseas en cada una:</p>
      <div className="areas">
        {AREAS.map((a, i) => (
          <button key={a.id} type="button" className={`area ${activa === a.id ? 'activa' : ''} ${(metas[a.id] || '').trim() ? 'escrita' : ''}`} style={{ '--c': a.c, '--i': i }} onClick={() => { sonidoTic(); setActiva(activa === a.id ? null : a.id); }} aria-expanded={activa === a.id}>
            <span aria-hidden="true">{a.e}</span> {a.t}{(metas[a.id] || '').trim() && <Check size={14} aria-hidden="true" />}
          </button>
        ))}
      </div>
      {activa && (() => {
        const a = AREAS.find((x) => x.id === activa);
        return (
          <div className="meta-editor" key={activa} style={{ '--c': a.c }}>
            <label className="campo">{a.e} {a.t}
              <textarea className="input" rows={3} maxLength={160} autoFocus value={metas[a.id] || ''} onChange={(e) => setMetas((m) => ({ ...m, [a.id]: e.target.value }))} placeholder="En 2027 quiero…" />
            </label>
          </div>
        );
      })()}
      {escritas.length > 0 && (
        <div className="tablero-metas mini">
          {escritas.map((a, i) => (
            <div key={a.id} className="notita-meta" style={{ '--c': a.c, '--r': `${[-2, 2, -1, 3][i % 4]}deg`, '--i': i }}>
              <strong>{a.e}</strong><p>{metas[a.id]}</p>
            </div>
          ))}
        </div>
      )}
      <button className="btn btn-plan ancho" disabled={enviando || (!escritas.length && !palabra.trim())} onClick={firmar}>
        <Sparkles size={17} aria-hidden="true" /> {enviando ? 'Guardando…' : escritas.length || palabra.trim() ? 'Firmar mi plan 2027' : 'Escribe al menos una meta'}
      </button>
      {error && <p className="error">{error}</p>}
      {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
    </div>
  );
}

// ---------- "Yo te acompaño": las promesas de Erick, con palomitas que se dibujan ----------
export function PromesasErick({ promesas = PROMESAS_DEFECTO }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setVisible(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`promesas ${visible ? 'visibles' : ''}`}>
      <p className="promesas-titulo">Y en todo eso… <strong>yo te acompaño</strong></p>
      <ul>
        {promesas.map((p, i) => (
          <li key={i} style={{ '--i': i }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="#2d3a5a" strokeWidth="1.8" /><path className="palomita-traza" d="M6.5 12.5l3.6 3.6L17.5 8" fill="none" stroke="#d9734e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <p className="promesas-pie">Tus metas no las caminas sola. 🤍</p>
    </div>
  );
}
