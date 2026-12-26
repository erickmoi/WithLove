import { useEffect, useRef, useState } from 'react';
import { Check, Scissors } from 'lucide-react';
import { sonidoTic, sonidoPop, sonidoAcierto, sonidoCampanas, sonidoPapel } from './sonido.js';

// ===== Día 30 · 8 ene · Día de salón: espejo con focos, secador, menú de servicios y cinta que se corta =====

export const SERVICIOS_DEFECTO = ['✂️ Corte y puntas', '💨 Blower y peinado', '🎨 Tinte o mechas', '💧 Tratamiento de hidratación', '💅 Manicure', '👁️ Cejas y pestañas', '💄 Maquillaje'];
export function partirSalon(texto = '') {
  const servicios = [];
  const nota = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*servicio\s*:\s*(.+)$/i);
    if (m) servicios.push(m[1].trim()); else nota.push(l);
  });
  return { servicios: servicios.length ? servicios : SERVICIOS_DEFECTO, nota: nota.join('\n').trim() };
}

const PIROPOS = ['Hoy te toca brillar ✨', '¡Qué guapa estás!', 'El espejo se enamoró', 'Reina del salón 👑', 'Más bonita imposible', 'Lista para la pasarela'];

// Espejo de camerino: los focos se encienden uno a uno; al tocarlo cambia el piropo
export function EspejoSalon() {
  const [focos, setFocos] = useState(0);
  const [k, setK] = useState(0);
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (focos >= 12) return undefined;
    const t = setTimeout(() => { setFocos((f) => f + 1); if (focos % 3 === 0) sonidoTic(); }, 130);
    return () => clearTimeout(t);
  }, [focos]);
  const pos = [...[0, 1, 2, 3].map((i) => [40 + i * 46, 14]), ...[0, 1].map((i) => [194, 54 + i * 44]), ...[0, 1, 2, 3].map((i) => [178 - i * 46, 170]).map(([x, y]) => [x + 16, y]), ...[0, 1].map((i) => [26, 98 - i * 44])];
  return (
    <button className="espejo-salon" onClick={() => { sonidoCampanas(); setK((x) => (x + 1) % PIROPOS.length); setFlash((f) => f + 1); }} aria-label={`Espejo: ${PIROPOS[k]}. Toca para otro piropo`}>
      <svg viewBox="0 0 220 186" aria-hidden="true">
        <defs>
          <linearGradient id="vidrio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fdf3f5" /><stop offset=".5" stopColor="#f3dbe1" /><stop offset="1" stopColor="#e9c8d1" /></linearGradient>
          <linearGradient id="oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3dc9a" /><stop offset=".5" stopColor="#c9a24a" /><stop offset="1" stopColor="#8f6c25" /></linearGradient>
        </defs>
        <rect x="8" y="4" width="204" height="178" rx="14" fill="url(#oro)" />
        <rect x="38" y="30" width="144" height="126" rx="6" fill="url(#vidrio)" />
        <path className="reflejo" d="M52 150 L96 36 L118 36 L74 150z" fill="#fff" opacity=".35" />
        {pos.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" className={`foco ${i < focos ? 'on' : ''}`} />)}
      </svg>
      <span className="piropo" key={k}>{PIROPOS[k]}</span>
      {flash > 0 && <span className="flash-espejo" key={`f${flash}`} aria-hidden="true" />}
    </button>
  );
}

// Secador: al prenderlo salen ráfagas de aire y corazoncitos
export function Secador() {
  const [on, setOn] = useState(false);
  const t = useRef();
  function prender() {
    clearTimeout(t.current);
    setOn(true); sonidoPapel(); navigator.vibrate?.([10, 30, 10, 30, 10]);
    t.current = setTimeout(() => setOn(false), 2400);
  }
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <div className={`secador-zona ${on ? 'on' : ''}`}>
      <button className="secador" onClick={prender} aria-label="Prender el secador">
        <svg viewBox="0 0 120 110" aria-hidden="true">
          <rect x="44" y="52" width="18" height="50" rx="8" fill="#1a1414" transform="rotate(-12 53 77)" />
          <path d="M10 22h62a30 30 0 0 1 0 60H10z" fill="#f3c6cf" />
          <circle cx="72" cy="52" r="22" fill="#e9a8b6" /><circle cx="72" cy="52" r="12" fill="#1a1414" className="aspas" />
          <rect x="0" y="34" width="14" height="36" rx="4" fill="#c9a24a" />
          <circle cx="40" cy="38" r="4" fill="#c9a24a" />
        </svg>
      </button>
      <div className="viento" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
        {['💖', '✨', '💕', '✨'].map((e, i) => <b key={i} style={{ '--i': i }}>{e}</b>)}
      </div>
      <p className="secador-pista">{on ? '¡Fiuuu! 💨' : 'Toca el secador'}</p>
    </div>
  );
}

// Menú del salón (hasta 3 servicios) y una cinta que se corta para revelar la cita
export function CitaSalon({ servicios = SERVICIOS_DEFECTO, canje, onCanjear, vistaPrevia }) {
  const previo = (canje?.pedido || '').replace(/^Servicios:\s*/, '');
  const [elegidos, setElegidos] = useState(() => servicios.filter((s) => previo.split(' · ').includes(s)));
  const [cortada, setCortada] = useState(!!previo);
  const [cortando, setCortando] = useState(false);
  const [error, setError] = useState('');
  const MAX = 3;
  function alternar(s) {
    sonidoTic();
    setElegidos((e) => (e.includes(s) ? e.filter((x) => x !== s) : e.length >= MAX ? e : [...e, s]));
  }
  async function cortar() {
    setError('');
    setCortando(true); sonidoPapel(); navigator.vibrate?.([15, 40, 15]);
    try { await onCanjear({ pedido: `Servicios: ${elegidos.join(' · ')}`, cambiar: true }); } catch (e) { setError(e.message); }
    setTimeout(() => { setCortada(true); setCortando(false); sonidoAcierto(); setTimeout(sonidoCampanas, 300); }, 1300);
  }
  return (
    <div className="salon-menu">
      {!cortada && (
        <>
          <div className="menu-pizarra">
            <p className="menu-salon-titulo">Menú del salón</p>
            <p className="menu-salon-sub">Elige hasta {MAX} · todo invita Erick</p>
            <ul>
              {servicios.map((s, i) => (
                <li key={s} style={{ '--i': i }}>
                  <button className={elegidos.includes(s) ? 'activo' : ''} aria-pressed={elegidos.includes(s)} disabled={!elegidos.includes(s) && elegidos.length >= MAX} onClick={() => alternar(s)}>
                    <span>{s}</span><i aria-hidden="true">{elegidos.includes(s) ? <Check size={14} /> : ''}</i>
                  </button>
                </li>
              ))}
            </ul>
            <p className="menu-cuenta">{elegidos.length}/{MAX} elegidos</p>
          </div>
          <div className={`cinta-salon ${cortando ? 'cortando' : ''}`}>
            <span className="cinta-izq" aria-hidden="true" /><span className="cinta-der" aria-hidden="true" />
            <span className="lazo" aria-hidden="true">🎀</span>
            <span className="tijeras" aria-hidden="true"><Scissors size={34} /></span>
            <button className="btn btn-salon" disabled={!elegidos.length || cortando} onClick={cortar}>{elegidos.length ? '✂️ Cortar la cinta' : 'Elige tus servicios'}</button>
          </div>
          {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
        </>
      )}
      {cortada && (
        <div className="cita-salon">
          <p className="cita-salon-mini">Maison Sara · Cita reservada</p>
          <p className="cita-salon-titulo">Tu día de salón</p>
          <ul>{elegidos.map((s, i) => <li key={s} style={{ '--i': i }}>{s}</li>)}</ul>
          <div className="cita-salon-datos"><span><small>Clienta</small>Sara</span><span><small>Invita</small>Erick</span><span><small>Propina</small>Un beso</span></div>
          <div className="sello-salon" aria-hidden="true">VIP</div>
          <button className="btn btn-borde btn-chico" onClick={() => { sonidoPop(); setCortada(false); }}>Cambiar servicios</button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
