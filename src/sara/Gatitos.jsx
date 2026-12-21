import { useMemo, useState } from 'react';
import { Check, ShoppingCart } from 'lucide-react';
import { sonidoRonroneo, sonidoMiau, sonidoTic, sonidoAcierto } from './sonido.js';
import gato1 from './img/gato1.jpg';
import gato2 from './img/gato2.jpg';
import gato3 from './img/gato3.jpg';

// Los michis de Sara (si Erick sube fotos al día, se usan esas)
const FOTOS = [
  { src: gato1, apodo: 'Ojitos azules' },
  { src: gato2, apodo: 'La pantera' },
  { src: gato3, apodo: 'El dormilón' },
];

export function MichisFotos({ nombres = [], imagenes = [] }) {
  const lista = (imagenes.length ? imagenes.map((src, i) => ({ src, apodo: FOTOS[i]?.apodo || '' })) : FOTOS);
  const [toque, setToque] = useState({});
  function mimar(i) {
    i % 2 ? sonidoRonroneo(1) : sonidoMiau();
    navigator.vibrate?.(15);
    setToque((t) => ({ ...t, [i]: (t[i] || 0) + 1 }));
  }
  return (
    <div className="michis-fotos">
      <p className="eyebrow">Para ellos</p>
      <div className="michis-fila">
        {lista.map((g, i) => (
          <button key={i} className={`michi-polaroid ${toque[i] ? 'tocado' : ''}`} style={{ '--giro': `${[-5, 3, -2, 5][i % 4]}deg`, animationDelay: `${0.2 + i * 0.18}s` }} onClick={() => mimar(i)} aria-label={`Mimar a ${nombres[i] || g.apodo || 'este michi'}`}>
            <span className="cinta" aria-hidden="true" />
            <img key={toque[i] || 0} src={g.src} alt={nombres[i] || g.apodo || 'Michi'} loading="lazy" />
            <span className="michi-nombre">{nombres[i] || g.apodo}</span>
            {toque[i] > 0 && <span className="purr" key={toque[i]} aria-hidden="true"><i>♥</i><i>♥</i><i>{i % 2 ? 'prrr' : 'miau'}</i></span>}
          </button>
        ))}
      </div>
      <p className="michis-pista">Tócalos 🐾</p>
    </div>
  );
}

// ===== Día 14 · 23 dic · Vale por comida para los gatitos =====

// "Gatitos: Michi, Luna" en el mensaje personaliza el cupón; el resto es la nota
export function partirGatitos(texto = '') {
  let nombres = [];
  const resto = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*(?:gatitos|gatos|michis)\s*:\s*(.+)$/i);
    if (m) nombres = m[1].split(/,|\by\b/).map((x) => x.trim()).filter(Boolean);
    else resto.push(l);
  });
  return { nombres, nota: resto.join('\n').trim() };
}
const juntar = (l) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);

// Gato que se deja acariciar: cierra los ojos, ronronea y suelta corazones
export function GatoAcariciable({ nombres = [] }) {
  const [caricias, setCaricias] = useState(0);
  const [ronronea, setRonronea] = useState(false);
  function acariciar() {
    const n = caricias + 1;
    setCaricias(n);
    setRonronea(true);
    navigator.vibrate?.([8, 30, 8, 30, 8]);
    if (n % 5 === 0) sonidoMiau(); else sonidoRonroneo();
    setTimeout(() => setRonronea(false), 1500);
  }
  return (
    <div className={`gato-escena ${ronronea ? 'ronronea' : ''}`}>
      <button className="gato-boton" onClick={acariciar} aria-label={`Acariciar al gatito${caricias ? `, llevas ${caricias} caricias` : ''}`}>
        <svg viewBox="0 0 220 170" aria-hidden="true">
          <ellipse cx="110" cy="160" rx="80" ry="8" fill="#0000001a" />
          <path className="gato-cola" d="M168 128 C205 120 206 78 186 70 C176 66 172 80 182 84 C192 90 186 112 160 116" fill="#f0a45d" stroke="#c97a3a" strokeWidth="2" />
          <ellipse cx="112" cy="122" rx="62" ry="40" fill="#f0a45d" stroke="#c97a3a" strokeWidth="2" />
          <path d="M80 104 q8 18 0 34 M104 100 q8 20 0 40 M128 102 q8 18 0 36" stroke="#d98a45" strokeWidth="5" fill="none" strokeLinecap="round" />
          <g className="gato-cabeza">
            <path d="M58 52 L66 18 L88 42 Z" fill="#f0a45d" stroke="#c97a3a" strokeWidth="2" strokeLinejoin="round" />
            <path d="M132 42 L154 18 L162 52 Z" fill="#f0a45d" stroke="#c97a3a" strokeWidth="2" strokeLinejoin="round" />
            <path d="M66 26 L70 40 L80 42 Z M154 26 L150 40 L140 42 Z" fill="#f7c7c7" />
            <ellipse cx="110" cy="66" rx="56" ry="44" fill="#f0a45d" stroke="#c97a3a" strokeWidth="2" />
            <path d="M92 30 q4 10 0 18 M110 26 q4 12 0 20 M128 30 q4 10 0 18" stroke="#d98a45" strokeWidth="4" fill="none" strokeLinecap="round" />
            <g className="ojos-abiertos"><ellipse cx="88" cy="66" rx="7" ry="9" fill="#2a2a2a" /><ellipse cx="132" cy="66" rx="7" ry="9" fill="#2a2a2a" /><circle cx="90" cy="63" r="2.4" fill="#fff" /><circle cx="134" cy="63" r="2.4" fill="#fff" /></g>
            <g className="ojos-cerrados" fill="none" stroke="#2a2a2a" strokeWidth="3" strokeLinecap="round"><path d="M80 66 q8 7 16 0" /><path d="M124 66 q8 7 16 0" /></g>
            <path d="M104 80 h12 l-6 7 z" fill="#e57a8a" />
            <path d="M110 87 q-6 8 -14 4 M110 87 q6 8 14 4" fill="none" stroke="#2a2a2a" strokeWidth="2" strokeLinecap="round" />
            <g stroke="#7a5a40" strokeWidth="1.6" strokeLinecap="round"><path d="M76 82 h-26 M76 88 l-24 6 M144 82 h26 M144 88 l24 6" /></g>
            <ellipse className="cachete" cx="78" cy="84" rx="9" ry="5" fill="#f29a9a" opacity="0" /><ellipse className="cachete" cx="142" cy="84" rx="9" ry="5" fill="#f29a9a" opacity="0" />
          </g>
          <ellipse cx="88" cy="156" rx="14" ry="8" fill="#f0a45d" stroke="#c97a3a" strokeWidth="2" /><ellipse cx="134" cy="156" rx="14" ry="8" fill="#f0a45d" stroke="#c97a3a" strokeWidth="2" />
        </svg>
        {ronronea && <span className="purr" key={caricias} aria-hidden="true"><i>♥</i><i>♥</i><i>prrr</i></span>}
      </button>
      <p className="gato-pista">{caricias === 0 ? 'Acarícialo (tócalo) 🐾' : `${caricias} ${caricias === 1 ? 'caricia' : 'caricias'} · ${nombres.length ? `${juntar(nombres)} te mandan prrrs` : 'está feliz'}`}</p>
    </div>
  );
}

const PRODUCTOS = [
  { id: 'croquetas', t: 'Croquetas', e: '🥣' },
  { id: 'latitas', t: 'Latitas', e: '🥫' },
  { id: 'sobres', t: 'Sobrecitos húmedos', e: '🐟' },
  { id: 'premios', t: 'Premios / snacks', e: '🍗' },
  { id: 'arena', t: 'Arena', e: '🪣' },
  { id: 'juguete', t: 'Un juguete', e: '🧶' },
];

const fechaUso = (at) => new Date(at).toLocaleString('es-SV', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/El_Salvador' }).replace(/\.$/, '');

export function CuponGatitos({ nombres = [], canje: inicial, onCanjear, vistaPrevia }) {
  const [canje, setCanje] = useState(inicial || null);
  const previos = (inicial?.pedido || '').split(', ');
  const [carrito, setCarrito] = useState(() => PRODUCTOS.filter((p) => previos.includes(p.t)).map((p) => p.id));
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const barras = useMemo(() => Array.from({ length: 34 }, (_, i) => 1 + ((i * 7 + 3) % 4)), []);
  const para = nombres.length ? juntar(nombres) : 'nuestros gatitos';

  function alternar(id) {
    if (canje) return;
    sonidoTic();
    setCarrito((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  }
  async function usar() {
    setEnviando(true); setError('');
    const pedido = PRODUCTOS.filter((p) => carrito.includes(p.id)).map((p) => p.t).join(', ') || 'Lo que necesiten';
    try {
      const r = await onCanjear({ pedido });
      sonidoAcierto();
      setTimeout(sonidoMiau, 500);
      setCanje(r.canje?.pedido ? r.canje : { ...(r.canje || { at: Date.now() }), pedido });
      setConfirmando(false);
    } catch (e) { setError(e.message); } finally { setEnviando(false); }
  }

  return (
    <div className={`cupon-gatitos ${canje ? 'usado' : ''}`}>
      <div className="cupon-cabeza">
        <span className="cupon-tijera" aria-hidden="true">✂</span>
        <p className="cupon-marca">Súper Michi</p>
        <p className="cupon-vale">VALE POR</p>
        <p className="cupon-titulo">Comida para {para}</p>
        <p className="cupon-valido">Válido en: <strong>la próxima ida al súper</strong> 🛒</p>
      </div>
      <div className="cupon-cuerpo">
        <p className="cupon-seccion">{canje ? 'En la lista del súper:' : '¿Qué les llevamos? (elige lo que quieras)'}</p>
        <div className="menu-chips">
          {PRODUCTOS.map((p) => (
            <button key={p.id} className={`menu-chip chip-gato ${carrito.includes(p.id) ? 'activo' : ''}`} onClick={() => alternar(p.id)} aria-pressed={carrito.includes(p.id)} disabled={!!canje && !carrito.includes(p.id)}>
              <span aria-hidden="true">{p.e}</span> {p.t}
            </button>
          ))}
        </div>
        <div className="cupon-totales num">
          <div><span>Descuento</span><span>100 %</span></div>
          <div><span>Paga</span><span>Erick 😼</span></div>
          <div className="total"><span>TOTAL</span><span>$0.00 + un beso</span></div>
        </div>
        <div className="ticket-barras" aria-hidden="true">{barras.map((w, i) => <i key={i} style={{ width: w }} />)}</div>
        {canje ? (
          <p className="ticket-hecho">Vale activado el {fechaUso(canje.at)}.<br />En la próxima ida al súper, todo eso va por mi cuenta 🐾</p>
        ) : confirmando ? (
          <div className="ticket-confirmar">
            <p>¿Activamos el vale? Le aviso a Erick qué va en la lista.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-gato" onClick={usar} disabled={enviando}>{enviando ? 'Activando…' : 'Sí, para los michis'}</button>
              <button className="btn btn-borde" onClick={() => setConfirmando(false)}>Cambiar</button>
            </div>
          </div>
        ) : (
          <button className="btn btn-gato ancho" onClick={() => { sonidoTic(); setConfirmando(true); }}><ShoppingCart size={18} aria-hidden="true" /> Usar en el súper</button>
        )}
        {error && <p className="error">{error}</p>}
        {vistaPrevia && !canje && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
      </div>
      {canje && <div className="vale-sello sello-gato" aria-hidden="true"><Check size={16} /> ACTIVADO</div>}
      <span className="huellitas-cupon" aria-hidden="true">🐾</span>
    </div>
  );
}
