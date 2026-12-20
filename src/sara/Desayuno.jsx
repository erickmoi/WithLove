import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { sonidoTic, sonidoAcierto } from './sonido.js';

// ===== Vale por un desayuno: ticket de cafetería que Sara arma y "manda a cocina" =====
const PLATOS = [
  { id: 'tipico', t: 'Típico salvadoreño', d: 'Huevos, frijoles, plátano, crema y queso', e: '🍳' },
  { id: 'pancakes', t: 'Pancakes', d: 'Con miel, mantequilla y fresas', e: '🥞' },
  { id: 'pupusas', t: 'Pupusas', d: 'Revueltas, con curtido y salsa', e: '🫓' },
  { id: 'sorpresa', t: 'Sorpresa del chef', d: 'Erick decide (confía)', e: '🎁' },
];
const BEBIDAS = [
  { id: 'cafe', t: 'Café', e: '☕' },
  { id: 'chocolate', t: 'Chocolate', e: '🍫' },
  { id: 'jugo', t: 'Jugo de naranja', e: '🍊' },
  { id: 'licuado', t: 'Licuado', e: '🥤' },
];
const EXTRAS = [
  { id: 'cama', t: 'Servido en la cama', e: '🛏️' },
  { id: 'pan', t: 'Pan dulce', e: '🥐' },
  { id: 'fruta', t: 'Fruta picada', e: '🍓' },
  { id: 'abrazo', t: 'Abrazo de buenos días', e: '🤗' },
];

const fechaLarga = (f) => {
  if (!f) return 'Hoy';
  const d = new Date(`${f.slice(0, 10)}T12:00:00`);
  const t = d.toLocaleDateString('es-SV', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const horaUso = (at) => new Date(at).toLocaleString('es-SV', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/El_Salvador' });

function leerPedido(texto = '') {
  // "Plato · Bebida · extra, extra"
  const [plato, bebida, extras] = String(texto).split(' · ');
  return { plato, bebida, extras: extras ? extras.split(', ') : [] };
}

function Taza() {
  return (
    <svg className="taza-ticket" viewBox="0 0 64 56" aria-hidden="true">
      <g className="vapor"><path d="M24 14c-3-4 3-6 0-10" /><path d="M32 14c-3-4 3-6 0-10" /><path d="M40 14c-3-4 3-6 0-10" /></g>
      <path d="M14 20h36v14a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14z" fill="#3a2a22" />
      <path d="M50 24h4a6 6 0 0 1 0 12h-5" fill="none" stroke="#3a2a22" strokeWidth="4" />
      <path d="M26 30c0-3 6-3 6 0 0-3 6-3 6 0 0 4-6 7-6 7s-6-3-6-7z" fill="#e07a6a" />
      <rect x="8" y="49" width="48" height="4" rx="2" fill="#3a2a22" />
    </svg>
  );
}

export default function TicketDesayuno({ fecha, n, canje: inicial, onCanjear, vistaPrevia }) {
  const [canje, setCanje] = useState(inicial || null);
  const previo = leerPedido(inicial?.pedido);
  const [plato, setPlato] = useState(PLATOS.find((p) => p.t === previo.plato)?.id || null);
  const [bebida, setBebida] = useState(BEBIDAS.find((p) => p.t === previo.bebida)?.id || null);
  const [extras, setExtras] = useState(() => EXTRAS.filter((x) => previo.extras.includes(x.t)).map((x) => x.id));
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [imprimiendo, setImprimiendo] = useState(false);
  const barras = useMemo(() => Array.from({ length: 40 }, (_, i) => 1 + ((i * 5 + 2) % 4)), []);

  const P = PLATOS.find((p) => p.id === plato);
  const B = BEBIDAS.find((p) => p.id === bebida);
  const X = EXTRAS.filter((x) => extras.includes(x.id));
  const listo = P && B;
  const bloqueado = !!canje;

  function tocar(fn) { if (bloqueado) return; sonidoTic(); navigator.vibrate?.(10); fn(); }
  const alternar = (id) => tocar(() => setExtras((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id])));

  async function pedir() {
    setEnviando(true); setError('');
    const pedido = [P.t, B.t, X.map((x) => x.t).join(', ')].filter(Boolean).join(' · ');
    try {
      const r = await onCanjear({ pedido });
      setImprimiendo(true);
      sonidoAcierto();
      setCanje(r.canje?.pedido ? r.canje : { ...(r.canje || { at: Date.now() }), pedido });
      setConfirmando(false);
    } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }

  const lineas = [
    P && [P.e, P.t, '1'],
    B && [B.e, B.t, '1'],
    ...X.map((x) => [x.e, x.t, x.id === 'abrazo' ? '∞' : '1']),
  ].filter(Boolean);

  return (
    <div className={`ticket-desayuno ${canje ? 'servido' : ''} ${imprimiendo ? 'imprimiendo' : ''}`}>
      <div className="ticket-papel">
        <div className="ticket-cabeza">
          <Taza />
          <p className="ticket-marca">Café de los dos</p>
          <p className="ticket-sub">Vale por un desayuno · regalo físico</p>
          <div className="ticket-meta num">
            <span>ORDEN #{String(n || 11).padStart(3, '0')}</span>
            <span>MESA: PARA 2</span>
          </div>
          <p className="ticket-fecha">Válido: <strong>{fechaLarga(fecha)}</strong></p>
        </div>

        {!canje && (
          <div className="ticket-menu">
            <p className="ticket-seccion">1 · Elige tu plato</p>
            <div className="menu-platos">
              {PLATOS.map((p) => (
                <button key={p.id} className={`menu-op ${plato === p.id ? 'activo' : ''}`} onClick={() => tocar(() => setPlato(p.id))} aria-pressed={plato === p.id}>
                  <span className="menu-emoji" aria-hidden="true">{p.e}</span>
                  <span><strong>{p.t}</strong><small>{p.d}</small></span>
                  {plato === p.id && <Check size={18} className="menu-check" aria-hidden="true" />}
                </button>
              ))}
            </div>
            <p className="ticket-seccion">2 · ¿Para tomar?</p>
            <div className="menu-chips">
              {BEBIDAS.map((b) => (
                <button key={b.id} className={`menu-chip ${bebida === b.id ? 'activo' : ''}`} onClick={() => tocar(() => setBebida(b.id))} aria-pressed={bebida === b.id}>
                  <span aria-hidden="true">{b.e}</span> {b.t}
                </button>
              ))}
            </div>
            <p className="ticket-seccion">3 · Extras <small>(todos los que quieras)</small></p>
            <div className="menu-chips">
              {EXTRAS.map((x) => (
                <button key={x.id} className={`menu-chip ${extras.includes(x.id) ? 'activo' : ''}`} onClick={() => alternar(x.id)} aria-pressed={extras.includes(x.id)}>
                  <span aria-hidden="true">{x.e}</span> {x.t}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="ticket-corte" aria-hidden="true" />

        <div className="ticket-cuenta" aria-live="polite">
          {lineas.length === 0 ? (
            <p className="ticket-vacio">Tu orden aparece aquí…</p>
          ) : (
            <ul>
              {lineas.map(([e, t, c]) => (
                <li key={t}><span aria-hidden="true">{e}</span><span className="item">{t}</span><span className="puntos" aria-hidden="true" /><span className="num">{c}</span></li>
              ))}
            </ul>
          )}
          <div className="ticket-totales num">
            <div><span>Subtotal</span><span>$0.00</span></div>
            <div><span>Propina</span><span>un beso</span></div>
            <div className="total"><span>TOTAL</span><span>Pagado con amor</span></div>
          </div>
        </div>

        <div className="ticket-barras" aria-hidden="true">{barras.map((w, i) => <i key={i} style={{ width: w }} />)}</div>

        {canje ? (
          <p className="ticket-hecho">Orden enviada a cocina el {horaUso(canje.at).replace(/\.$/, '')}<br />El chef ya está avisado 👨‍🍳</p>
        ) : confirmando ? (
          <div className="ticket-confirmar">
            <p>¿Mandamos la orden a cocina? Erick recibirá tu pedido.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-desayuno" onClick={pedir} disabled={enviando}>{enviando ? 'Enviando…' : 'Sí, tengo hambre'}</button>
              <button className="btn btn-borde" onClick={() => setConfirmando(false)}>Cambiar algo</button>
            </div>
          </div>
        ) : (
          <button className="btn btn-desayuno ancho" disabled={!listo} onClick={() => { sonidoTic(); setConfirmando(true); }}>
            {listo ? 'Pedir mi desayuno' : !P ? 'Elige tu plato' : 'Elige tu bebida'}
          </button>
        )}
        {error && <p className="error">{error}</p>}
        {vistaPrevia && !canje && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
        <p className="ticket-pie">¡Gracias por su visita! Vuelva pronto ♥</p>
      </div>
      {canje && <div className="vale-sello sello-desayuno" aria-hidden="true">SERVIDO ♥</div>}
    </div>
  );
}
