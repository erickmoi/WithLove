import { useEffect, useRef, useState } from 'react';
import { sonidoRonroneo, sonidoMiau, sonidoTic } from './sonido.js';

// ===== Los tres michis de Sara, dibujados y sueltos en un cuartito =====
// Gris: gordito y tranquilo (camina lento, se echa, se duerme)
// Negra: delgada e inquieta (corre, salta, persigue la bolita)
// Siamesa: delgada y muy cariñosa (va a donde tocas y se frota)

const GATOS = [
  { id: 'gris', apodo: 'El gordito', cuerpo: '#d9d4cc', panza: '#fbf8f3', marca: '#6f665c', ojos: '#8fb3d6', nariz: '#f0a0a0', orejaIn: '#f2c4c4', gordo: 1.32, patas: '#fbf8f3', cola: '#bdb4a8', cara: '#fbf8f3', vel: 5, rayas: true },
  { id: 'negra', apodo: 'La pantera', cuerpo: '#1d1b1f', panza: '#26232a', marca: '#1d1b1f', ojos: '#c9e07a', nariz: '#3a3438', orejaIn: '#3b3340', gordo: 0.88, patas: '#1d1b1f', cola: '#1d1b1f', cara: '#1d1b1f', vel: 34, rayas: false },
  { id: 'siamesa', apodo: 'La consentida', cuerpo: '#e9d8c0', panza: '#f4e8d6', marca: '#4a3228', ojos: '#7fb2e6', nariz: '#3a2620', orejaIn: '#4a3228', gordo: 0.92, patas: '#4a3228', cola: '#4a3228', cara: '#4a3228', vel: 13, rayas: false },
];

// Dibujo de perfil (mira a la derecha); "fase" mueve las patas
function Gato({ g, estado }) {
  const rx = 30 * g.gordo;
  const ry = 15 * (g.gordo > 1 ? 1.18 : 0.92);
  const durmiendo = estado === 'dormir';
  const echado = estado === 'echado' || durmiendo;
  const alto = echado ? 6 : 14;
  const panza = 58;
  return (
    <svg viewBox="0 0 130 96" className="gato-svg" aria-hidden="true">
      <ellipse cx="62" cy="91" rx={rx + 8} ry="4" fill="#00000022" />
      {/* cola */}
      <path className="g-cola" d={echado ? 'M30 78 C10 82 8 70 20 66' : 'M28 62 C8 56 6 30 18 24'} fill="none" stroke={g.cola} strokeWidth={g.gordo > 1 ? 8 : 6} strokeLinecap="round" />
      {/* patas traseras */}
      {!echado && <g className="g-patas atras"><rect x="34" y={panza + 6} width="8" height={alto + 8} rx="4" fill={g.patas} /><rect x="44" y={panza + 6} width="8" height={alto + 8} rx="4" fill={g.patas} /></g>}
      {/* cuerpo */}
      <ellipse cx="60" cy={echado ? 74 : panza} rx={rx} ry={ry} fill={g.cuerpo} />
      <ellipse cx="64" cy={(echado ? 74 : panza) + ry * 0.45} rx={rx * 0.7} ry={ry * 0.5} fill={g.panza} />
      {g.rayas && [0, 1, 2].map((k) => <path key={k} d={`M${44 + k * 12} ${(echado ? 74 : panza) - ry + 1} q3 7 0 12`} stroke={g.marca} strokeWidth="3.4" fill="none" strokeLinecap="round" opacity=".7" />)}
      {/* patas delanteras */}
      {!echado && <g className="g-patas adelante"><rect x="70" y={panza + 6} width="8" height={alto + 8} rx="4" fill={g.patas} /><rect x="80" y={panza + 6} width="8" height={alto + 8} rx="4" fill={g.patas} /></g>}
      {echado && <ellipse cx="92" cy="84" rx="12" ry="5" fill={g.patas} />}
      {/* cabeza */}
      <g transform={`translate(${echado ? 96 : 92} ${echado ? 58 : 40})`}><g className="g-cabeza">
        <path d="M-15 -8 L-12 -27 L-2 -14 Z" fill={g.id === 'siamesa' ? g.marca : g.cuerpo} />
        <path d="M2 -14 L12 -27 L16 -8 Z" fill={g.id === 'siamesa' ? g.marca : g.cuerpo} />
        <path d="M-12 -12 L-11 -22 L-5 -14 Z M5 -14 L11 -22 L12 -12 Z" fill={g.orejaIn} />
        <ellipse cx="0" cy="0" rx="18" ry="16" fill={g.cuerpo} />
        {g.id === 'gris' && <ellipse cx="2" cy="6" rx="12" ry="9" fill={g.cara} />}
        {g.id === 'siamesa' && <ellipse cx="3" cy="4" rx="12" ry="11" fill={g.cara} opacity=".9" />}
        {g.rayas && <path d="M-6 -14 q2 6 0 9 M0 -15 q2 6 0 9 M6 -14 q2 6 0 9" stroke={g.marca} strokeWidth="2.4" fill="none" strokeLinecap="round" />}
        {durmiendo ? (
          <g stroke={g.id === 'negra' ? '#c9e07a' : '#2a2a2a'} strokeWidth="2" fill="none" strokeLinecap="round"><path d="M-8 -1 q3 3 6 0" /><path d="M5 -1 q3 3 6 0" /></g>
        ) : (
          <g className="g-ojos"><ellipse cx="-5" cy="-1" rx="3.6" ry="4.4" fill={g.ojos} /><ellipse cx="8" cy="-1" rx="3.6" ry="4.4" fill={g.ojos} /><ellipse cx="-4.4" cy="-1" rx="1.2" ry="3.4" fill="#111" /><ellipse cx="8.6" cy="-1" rx="1.2" ry="3.4" fill="#111" /><circle cx="-3.6" cy="-2.6" r="1" fill="#fff" /><circle cx="9.4" cy="-2.6" r="1" fill="#fff" /></g>
        )}
        <path d="M3 5 h5 l-2.5 3 z" fill={g.nariz} />
        <g stroke={g.id === 'negra' ? '#5a5560' : '#8a8078'} strokeWidth=".9" strokeLinecap="round"><path d="M10 8 h12 M10 10 l11 3" /></g>
      </g></g>
    </svg>
  );
}

const azar = (a, b) => a + Math.random() * (b - a);
// Lo que "dicen" al tocarlos (sin nombres): frases y sus sonidos
const FRASES = {
  gris: ['prrrrr…', '¿comida? 👀', 'zzz… cinco minutos más', '*bosteza*', 'mrrr 💤', 'aquí estoy bien, gracias'],
  negra: ['¡mrrp! 💨', '¡miau!', '¡a que no me alcanzas!', '*brinca*', '¡otra vez, otra vez!', '¡ñam, la bolita!'],
  siamesa: ['♥ prrr ♥', 'miau 💕', '*se frota contigo*', 'más mimos, porfa', 'te quiero 🐾', 'no te vayas…'],
};
const frase = (id) => FRASES[id][Math.floor(Math.random() * FRASES[id].length)];
const MAX_X = 70; // % del ancho: el gato mide ~110 px, así no se sale por la derecha
const limitar = (x) => Math.max(1, Math.min(MAX_X, x));

export default function GatosJuegan({ nombres = [] }) {
  const cuarto = useRef();
  const refs = useRef([]);
  const bolaRef = useRef();
  const [estados, setEstados] = useState(['caminar', 'caminar', 'sentado']);
  const [burbuja, setBurbuja] = useState({});
  const [bola, setBola] = useState(null);
  const sim = useRef(GATOS.map((g, i) => ({ x: [12, 55, 76][i], y: [6, 26, 14][i], tx: [20, 45, 70][i], ty: [6, 26, 14][i], dir: 1, espera: 0, estado: i === 2 ? 'sentado' : 'caminar', salto: 0 })));

  useEffect(() => {
    let id;
    let antes = performance.now();
    const cambiar = (i, estado) => {
      if (sim.current[i].estado === estado) return;
      sim.current[i].estado = estado;
      setEstados((e) => e.map((x, k) => (k === i ? estado : x)));
    };
    const paso = (t) => {
      const dt = Math.min(0.05, (t - antes) / 1000);
      antes = t;
      sim.current.forEach((s, i) => {
        const g = GATOS[i];
        const dx = s.tx - s.x;
        const dy = s.ty - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.6 && !['dormir', 'echado', 'mimos'].includes(s.estado)) {
          const v = (s.estado === 'correr' ? g.vel * 1.8 : g.vel) * dt;
          s.x += (dx / dist) * Math.min(v, dist);
          s.y += (dy / dist) * Math.min(v * 0.6, Math.abs(dy));
          if (Math.abs(dx) > 0.3) s.dir = dx > 0 ? 1 : -1;
          cambiar(i, s.estado === 'correr' ? 'correr' : 'caminar');
        } else if (s.espera <= 0) {
          // decide qué hacer según su personalidad
          if (g.id === 'gris') {
            const r = Math.random();
            if (r < 0.35) { cambiar(i, 'dormir'); s.espera = azar(5, 9); }
            else if (r < 0.65) { cambiar(i, 'echado'); s.espera = azar(3, 6); }
            else { s.tx = azar(4, 64); s.ty = azar(4, 30); cambiar(i, 'caminar'); s.espera = 0.5; }
          } else if (g.id === 'negra') {
            const r = Math.random();
            if (r < 0.3) { s.salto = 1; s.espera = 0.6; }
            s.tx = azar(2, MAX_X); s.ty = azar(0, 30); cambiar(i, Math.random() < 0.6 ? 'correr' : 'caminar'); s.espera = azar(0.2, 1.2);
          } else {
            const r = Math.random();
            if (r < 0.5) { cambiar(i, 'sentado'); s.espera = azar(2, 4); }
            else { s.tx = azar(6, MAX_X); s.ty = azar(4, 30); cambiar(i, 'caminar'); s.espera = 0.4; }
          }
        } else {
          s.espera -= dt;
          if (s.estado === 'caminar' || s.estado === 'correr') cambiar(i, g.id === 'gris' ? 'echado' : 'sentado');
          if (s.estado === 'mimos' && s.espera <= 0) cambiar(i, 'sentado');
        }
        if (s.salto > 0) s.salto = Math.max(0, s.salto - dt * 1.6);
        const el = refs.current[i];
        if (el) {
          const brinco = s.salto > 0 ? Math.sin((1 - s.salto) * Math.PI) * 46 : 0;
          const escala = 1 - (s.y / 34) * 0.28; // más al fondo = más arriba y más pequeño
          el.style.transform = `translate(${s.x}cqw, calc(${-s.y * 2.3}px - ${brinco}px)) scale(${escala})`;
          el.style.setProperty('--dir', String(s.dir));
          el.style.zIndex = String(60 - Math.round(s.y));
        }
      });
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, []);

  function mostrar(i, texto) {
    setBurbuja((b) => ({ ...b, [i]: { texto, k: Date.now() } }));
    setTimeout(() => setBurbuja((b) => ({ ...b, [i]: null })), 1800);
  }

  function tocarGato(i, e) {
    e.stopPropagation();
    const s = sim.current[i];
    const g = GATOS[i];
    navigator.vibrate?.(15);
    if (g.id === 'gris') {
      sonidoRonroneo(2);
      s.tx = s.x; s.ty = s.y;
      if (s.estado === 'dormir') { mostrar(i, '…¿eh? prrr'); s.estado = 'echado'; setEstados((x) => x.map((v, k) => (k === i ? 'echado' : v))); }
      else mostrar(i, frase('gris'));
      s.espera = 3;
    } else if (g.id === 'negra') {
      sonidoMiau();
      mostrar(i, frase('negra'));
      s.salto = 1;
      s.tx = s.x > 40 ? azar(2, 16) : azar(56, MAX_X); s.ty = azar(0, 30);
      s.estado = 'correr'; setEstados((x) => x.map((v, k) => (k === i ? 'correr' : v)));
      s.espera = 0;
    } else {
      sonidoRonroneo(1.6);
      mostrar(i, frase('siamesa'));
      s.tx = s.x; s.ty = s.y;
      s.estado = 'mimos'; setEstados((x) => x.map((v, k) => (k === i ? 'mimos' : v)));
      s.espera = 2.4;
    }
  }

  // Tocar el piso: aparece una bolita de estambre; la negra la persigue y la siamesa viene a ti
  function tocarPiso(e) {
    const r = cuarto.current.getBoundingClientRect();
    const x = Math.max(4, Math.min(90, ((e.clientX - r.left) / r.width) * 100 - 4));
    const y = Math.max(0, Math.min(34, ((e.clientY - r.top) / r.height) * 100 * 0.5 - 6));
    sonidoTic();
    setBola({ x, y, k: Date.now() });
    const negra = sim.current[1];
    negra.tx = limitar(x - 8); negra.ty = y; negra.estado = 'correr'; negra.espera = 0; negra.salto = 0.4;
    setEstados((v) => v.map((s, k) => (k === 1 ? 'correr' : s)));
    const siam = sim.current[2];
    siam.tx = limitar(x - 24); siam.ty = y; siam.estado = 'caminar'; siam.espera = 0;
    setTimeout(() => { mostrar(1, '¡la tengo! 🧶'); setBola((b) => (b ? { ...b, rueda: true } : b)); }, 900);
  }

  return (
    <div className="gatos-juegan">
      <div className="cuarto-michis" ref={cuarto} onClick={tocarPiso} role="group" aria-label="Los michis jugando. Toca a cada uno, o toca el piso para lanzarles una bolita.">
        <div className="pared" aria-hidden="true"><span className="ventanita" /><span className="cuadrito">🐟</span></div>
        <div className="piso" aria-hidden="true" />
        <span className="cama-gato" aria-hidden="true" />
        {bola && <span key={bola.k} ref={bolaRef} className={`bolita ${bola.rueda ? 'rueda' : ''}`} style={{ left: `${bola.x + 4}%`, bottom: `${30 - bola.y}%` }} aria-hidden="true">🧶</span>}
        {GATOS.map((g, i) => (
          <button key={g.id} ref={(el) => (refs.current[i] = el)} className={`gato-libre gato-${g.id} est-${estados[i]}`} onClick={(e) => tocarGato(i, e)} aria-label={g.id === 'gris' ? 'El michi gris, gordito' : g.id === 'negra' ? 'La michi negra, inquieta' : 'La michi siamesa, cariñosa'}>
            <Gato g={g} estado={estados[i]} />
            {estados[i] === 'dormir' && <span className="zzz" aria-hidden="true">z<i>z</i><b>z</b></span>}
            {estados[i] === 'mimos' && <span className="purr" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>}
            {burbuja[i] && <span className="globo-michi" key={burbuja[i].k}>{burbuja[i].texto}</span>}
          </button>
        ))}
      </div>
      <p className="gato-pista">Toca a cada michi · toca el piso para lanzarles una bolita 🧶</p>
    </div>
  );
}
