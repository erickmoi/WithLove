import { memoria } from './memoria.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Telescope, X, Sparkles } from 'lucide-react';
import { AlVerse } from '../adornos.jsx';
import { sonidoTic, sonidoAcierto } from './sonido.js';

// ===== Día 12 · La noche más larga del año (solsticio) =====
// Datos calculados para San Salvador (13.69° N): 21 dic → día 11 h 19 min, noche 12 h 41 min.
const NOCHE = { h: 12, m: 41 };
const DIA = { h: 11, m: 19 };

// La tarjeta del solsticio: una barra de 24 h donde la noche le gana al día
export function NocheLarga() {
  const pNoche = ((NOCHE.h * 60 + NOCHE.m) / 1440) * 100;
  return (
    <AlVerse>
      <div className="noche-larga">
        <svg className="arco-solsticio" viewBox="0 0 300 120" aria-hidden="true">
          <defs>
            <linearGradient id="cieloArco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f1430" /><stop offset="1" stopColor="#2a2a5c" /></linearGradient>
          </defs>
          <rect width="300" height="120" rx="16" fill="url(#cieloArco)" />
          {Array.from({ length: 26 }, (_, i) => <circle key={i} className="titila" style={{ animationDelay: `${(i * 0.37) % 3}s` }} cx={(i * 53) % 290 + 5} cy={(i * 29) % 70 + 6} r={i % 5 === 0 ? 1.6 : 0.9} fill="#fff7e6" />)}
          <path d="M20 96 Q150 40 280 96" fill="none" stroke="#f3e7dc33" strokeDasharray="3 5" />
          <g className="sol-bajando"><circle cx="0" cy="0" r="9" fill="#f6c768" /><circle cx="0" cy="0" r="15" fill="#f6c76833" /></g>
          <g className="luna-subiendo" transform="translate(236 34)"><circle r="12" fill="#fff3d6" /><circle cx="6" cy="-4" r="11" fill="#1a1f45" /></g>
          <rect x="0" y="96" width="300" height="24" fill="#0b0e22" />
          <path d="M0 98 Q40 88 80 96 T160 94 T240 97 T300 92 V120 H0z" fill="#070917" />
        </svg>
        <p className="eyebrow">21 de diciembre · solsticio de invierno</p>
        <h3>La noche más larga del año</h3>
        <div className="barra-24" role="img" aria-label={`Hoy en San Salvador el día dura ${DIA.h} horas ${DIA.m} minutos y la noche ${NOCHE.h} horas ${NOCHE.m} minutos`}>
          <span className="tramo-dia" style={{ width: `${100 - pNoche}%` }}>☀ {DIA.h} h {DIA.m} min</span>
          <span className="tramo-noche" style={{ width: `${pNoche}%` }}>☾ {NOCHE.h} h {NOCHE.m} min</span>
        </div>
        <p className="muted">Hoy en San Salvador la noche dura 1 h 37 min más que en junio. Más tiempo para mirar las estrellas contigo.</p>
      </div>
    </AlVerse>
  );
}

// Puntos de cada número como "estrellas" para formar 10·12·24 (rejilla 4×6)
const DIGITOS = {
  0: [[0, 0], [3, 0], [3, 5], [0, 5], [0, 0]],
  1: [[0, 1], [1.5, 0], [1.5, 5]],
  2: [[0, 1], [1, 0], [3, 0.6], [3, 2], [0, 5], [3, 5]],
  4: [[2.6, 5], [2.6, 0], [0, 3.4], [3.4, 3.4]],
};

// La fecha se arma uniendo estrellas, como una constelación
export function FechaEnEstrellas() {
  const [ver, setVer] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVer(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const grupos = useMemo(() => {
    const texto = ['1', '0', '·', '1', '2', '·', '2', '4'];
    let x = 6;
    const out = [];
    texto.forEach((ch) => {
      if (ch === '·') { out.push({ punto: [x + 2, 30] }); x += 9; return; }
      const pts = DIGITOS[ch].map(([px, py]) => [x + px * 6, 15 + py * 6]);
      out.push({ pts });
      x += ch === '1' ? 16 : 26;
    });
    return { out, ancho: x };
  }, []);
  let orden = 0;
  return (
    <div className={`fecha-estrellas ${ver ? 'ver' : ''}`} ref={ref}>
      <svg viewBox={`0 0 ${grupos.ancho} 60`} role="img" aria-label="Las estrellas forman la fecha 10 de diciembre de 2024">
        {grupos.out.map((g, i) => {
          if (g.punto) return <circle key={i} className="estrella-fecha" style={{ animationDelay: `${2.2 + i * 0.05}s` }} cx={g.punto[0]} cy={g.punto[1]} r="1.4" />;
          const d = g.pts.map((p, k) => `${k ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
          const largo = g.pts.reduce((s, p, k) => (k ? s + Math.hypot(p[0] - g.pts[k - 1][0], p[1] - g.pts[k - 1][1]) : 0), 0);
          const retraso = 0.6 + (orden++) * 0.28;
          return (
            <g key={i}>
              <path className="linea-fecha" d={d} style={{ strokeDasharray: largo, strokeDashoffset: largo, animationDelay: `${retraso}s` }} />
              {g.pts.map((p, k) => <circle key={k} className="estrella-fecha" style={{ animationDelay: `${retraso - 0.4 + k * 0.08}s` }} cx={p[0]} cy={p[1]} r={k === 0 ? 1.9 : 1.5} />)}
            </g>
          );
        })}
      </svg>
      <p className="pie-fecha">Las estrellas también se acuerdan de nuestra fecha</p>
    </div>
  );
}

// El mapa estelar (la imagen que sube Erick) dentro de un telescopio que se abre
export function MapaEstelar({ src }) {
  const [abierto, setAbierto] = useState(false);
  const [grande, setGrande] = useState(false);
  return (
    <div className="mapa-estelar">
      <p className="eyebrow">Nuestro cielo</p>
      {src && <div className={`telescopio ${abierto ? 'abierto' : ''}`}>
        <img src={src} alt="Mapa de las estrellas sobre San Salvador la noche del 10 de diciembre de 2024" loading="lazy" onClick={() => abierto && setGrande(true)} />
        <div className="iris" aria-hidden="true" />
        {!abierto && (
          <button className="btn-telescopio" onClick={() => { sonidoAcierto(); setAbierto(true); }}>
            <Telescope size={20} aria-hidden="true" /> Mirar por el telescopio
          </button>
        )}
      </div>}
      {src && abierto && <p className="muted pie-mapa">Tócalo para verlo completo.</p>}
      <div className="placa-cielo">
        <p className="placa-titulo">La noche que empezó lo nuestro</p>
        <p className="placa-fecha">10 · 12 · 2024</p>
        <div className="placa-linea" aria-hidden="true"><span /><svg viewBox="0 0 24 24" width="14"><path d="M12 21.6C6.6 17.5 2 13.6 2 8.6 2 5.4 4.5 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.5 3 22 5.4 22 8.6c0 5-4.6 8.9-10 13z" fill="currentColor" /></svg><span /></div>
        <p className="placa-lugar">San Salvador · 9:00 p. m.</p>
        <p className="placa-coord">13.69° N · 89.22° O</p>
        <p className="placa-frase">Así estaba el cielo la primera noche de nosotros.</p>
        <p className="placa-firma">Erick &amp; Sara</p>
      </div>
      {grande && (
        <div className="visor-cielo" role="dialog" aria-label="Mapa estelar completo" onClick={() => setGrande(false)}>
          <button className="cerrar-visor" aria-label="Cerrar"><X size={22} /></button>
          <img src={src} alt="Mapa estelar completo" />
        </div>
      )}
    </div>
  );
}

const DESEOS = [
  'Deseo concedido: otro diciembre así, pero contigo de mi mano.',
  'Deseo concedido: que nunca se nos acaben las pláticas de madrugada.',
  'Deseo concedido: un viaje juntos para ver un cielo sin luces de ciudad.',
  'Deseo concedido: que sigas riéndote de mis chistes malos.',
  'Deseo concedido: muchas noches largas, todas contigo.',
  'Deseo concedido: que cada 10 de diciembre se sienta como el primero.',
  'Deseo concedido: abrazos ilimitados, sin fecha de vencimiento.',
];

// Estrellas fugaces: si Sara toca una, se le cumple un deseo
export function EstrellasFugaces({ n }) {
  const clave = `adviento-deseos-${n}`;
  const [fugaz, setFugaz] = useState(null);
  const [deseo, setDeseo] = useState('');
  const [cuenta, setCuenta] = useState(() => { try { return Number(memoria.getItem(clave)) || 0; } catch { return 0; } });
  useEffect(() => {
    let t;
    const lanzar = () => {
      setFugaz({ id: Date.now(), top: 8 + Math.random() * 38, left: 10 + Math.random() * 45 });
      t = setTimeout(lanzar, 6000 + Math.random() * 4000);
    };
    t = setTimeout(lanzar, 2500);
    return () => clearTimeout(t);
  }, []);
  function atrapar() {
    sonidoTic();
    const nuevo = cuenta + 1;
    setCuenta(nuevo);
    try { memoria.setItem(clave, String(nuevo)); } catch { /* nada */ }
    setDeseo(DESEOS[(nuevo - 1) % DESEOS.length]);
    setFugaz(null);
    navigator.vibrate?.(15);
  }
  return (
    <>
      <div className="capa-fugaces" aria-hidden={!fugaz}>
        {fugaz && (
          <button key={fugaz.id} className="estrella-fugaz" style={{ top: `${fugaz.top}%`, left: `${fugaz.left}%` }} onClick={atrapar} onAnimationEnd={() => setFugaz(null)} aria-label="¡Una estrella fugaz! Tócala y pide un deseo" />
        )}
      </div>
      <div className="deseos-pista" role="status">
        <Sparkles size={15} aria-hidden="true" />
        {deseo ? <span key={deseo} className="deseo-texto">{deseo}</span> : <span>Si ves pasar una estrella fugaz, tócala y pide un deseo.</span>}
        {cuenta > 0 && <small className="num">✦ {cuenta}</small>}
      </div>
    </>
  );
}
