import { useMemo } from 'react';

// Ambientaciones del regalo: partículas que caen + guirnalda ilustrada arriba.
// Todo es SVG/CSS propio, liviano y respeta "reducir movimiento".
export const AMBIENTES = [
  { id: 'clasico', nombre: 'Clásico', desc: 'Papel y lacre' },
  { id: 'flores', nombre: 'Florido', desc: 'Pétalos que caen' },
  { id: 'corazones', nombre: 'Romántico', desc: 'Corazones flotando' },
  { id: 'carta', nombre: 'Carta', desc: 'Papel, tinta y letra a mano' },
  { id: 'musica', nombre: 'Canción', desc: 'Vinilo y notas musicales' },
  { id: 'tratamiento', nombre: 'Tratamiento', desc: 'Pastillitas y cuidado' },
  { id: 'tiempo', nombre: 'Un día para ti', desc: 'Reloj, tiempo y un vale' },
  { id: 'razones', nombre: 'Razones', desc: 'Frasco con notitas de amor' },
  { id: 'masaje', nombre: 'Spa', desc: 'Vale por un masaje' },
  { id: 'playlist', nombre: 'Mixtape', desc: 'Casete retro y tu playlist' },
  { id: 'cine', nombre: 'Noche de cine', desc: 'Telón, palomitas y boleto' },
  { id: 'gracias', nombre: 'Gracias', desc: 'Farolitos que suben al cielo' },
  { id: 'trivia', nombre: '¿Cuánto me conoces?', desc: 'Concurso de TV con puntaje' },
  { id: 'frasco', nombre: 'Frasco y cápsula', desc: 'Lo que me encantó de 2026 + cápsula del tiempo' },
  { id: 'rasca', nombre: 'Rasca y gana', desc: 'Boleto con casillas para rascar y premio mayor' },
  { id: 'reyes', nombre: 'Día de Reyes', desc: 'Rosca que se corta con el niño escondido' },
  { id: 'final', nombre: 'Gran final', desc: 'Película de los sobres, carta final y sobre dorado' },
  { id: 'premios', nombre: 'Premios Sara', desc: 'Gala con sobres dorados y estatuillas' },
  { id: 'radio', nombre: 'Radio Sara', desc: 'Radio retro: cada estación es un audio tuyo' },
  { id: 'deseos', nombre: 'Deseos 2027', desc: 'Rama con papelitos de deseos para Erick y para los dos' },
  { id: 'pedicura', nombre: 'Día de pedicura', desc: 'Spa de pies, esmaltes y vale' },
  { id: 'salon', nombre: 'Día de salón', desc: 'Espejo con focos, menú y cita' },
  { id: 'planes', nombre: 'Planeando 2027', desc: 'Reflexión, metas y promesas para el año' },
  { id: 'cafe', nombre: 'Café de la tarde', desc: 'Vale por una bebida a domicilio' },
  { id: 'gatitos', nombre: 'Gatitos', desc: 'Gato que ronronea y cupón del súper' },
  { id: 'cuando', nombre: 'Ábrelo cuando…', desc: 'Una carta para cada emoción, con su clima' },
  { id: 'cercanos', nombre: 'Las voces que te quieren', desc: 'Buzón con videos y audios de su gente' },
  { id: 'anio', nombre: 'Nuestro año', desc: 'Línea de tiempo con fotos y cuenta a 2027' },
  { id: 'estrellas', nombre: 'Noche de estrellas', desc: 'Telescopio, mapa estelar y estrellas fugaces' },
  { id: 'nochebuena', nombre: 'Nochebuena', desc: 'Cuenta a medianoche, chimenea y calcetín' },
  { id: 'navidad', nombre: 'Navidad', desc: 'Nieve y acebo' },
  { id: 'anonuevo', nombre: 'Año nuevo', desc: 'Confeti dorado' },
];

const POR_DEFECTO = { 1: 'flores', 2: 'carta', 3: 'musica', 4: 'tratamiento', 5: 'tiempo', 6: 'razones', 7: 'masaje', 8: 'playlist', 9: 'cine', 10: 'gracias', 11: 'trivia', 12: 'estrellas', 13: 'cuando', 14: 'gatitos', 18: 'cafe', 19: 'planes', 20: 'deseos', 21: 'premios', 24: 'radio', 25: 'frasco', 26: 'pedicura', 27: 'rasca', 28: 'reyes', 29: 'salon', 30: 'final', 17: 'cercanos', 22: 'anio', 15: 'nochebuena', 16: 'navidad', 23: 'anonuevo' };
export const ambienteDe = (n, elegido) => elegido || POR_DEFECTO[n] || 'clasico';

const CANTIDAD = { frasco: 14, rasca: 16, reyes: 16, final: 22, premios: 16, radio: 14, deseos: 14, pedicura: 14, salon: 14, planes: 14, cafe: 14, gatitos: 16, cuando: 14, cercanos: 16, anio: 18, trivia: 18, cine: 16, gracias: 22, playlist: 16, masaje: 16, razones: 14, tiempo: 14, tratamiento: 16, musica: 14, carta: 12, flores: 16, corazones: 12, estrellas: 26, navidad: 28, nochebuena: 30, anonuevo: 30 };
const PALABRAS = ['te amo', 'siempre', 'nosotros', 'mi cielo', 'contigo', 'tuyo', 'para ti', 'amor'];
const COLORES_CONFETI = ['#d6ac78', '#b7797c', '#f3e7dc', '#7a1f2b', '#e9c46a'];

function Particula({ tipo, i }) {
  const s = useMemo(() => {
    const r = (a, b) => a + Math.random() * (b - a);
    return {
      left: `${r(-5, 100)}%`,
      animationDelay: `${r(-12, 0)}s`,
      animationDuration: `${tipo === 'estrellas' ? r(2, 5) : r(7, 14)}s`,
      top: tipo === 'estrellas' ? `${r(0, 100)}%` : undefined,
      '--giro': `${r(-220, 220)}deg`,
      '--vaiven': `${r(-40, 40)}px`,
      '--tam': `${tipo === 'estrellas' ? r(2, 4) : tipo === 'navidad' || tipo === 'nochebuena' ? r(4, 9) : r(10, 18)}px`,
      '--color': tipo === 'anonuevo' ? COLORES_CONFETI[i % COLORES_CONFETI.length] : undefined,
    };
  }, [tipo, i]);

  if (tipo === 'flores') {
    return (
      <svg className="particula petalo" style={s} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 1 C15 5 17 11 10 19 C3 11 5 5 10 1Z" fill={i % 3 ? 'var(--amb-petalo)' : 'var(--amb-petalo2)'} />
        <path d="M10 4 L10 15" stroke="#ffffff55" strokeWidth="0.8" />
      </svg>
    );
  }
  if (tipo === 'cine') {
    const k = i % 5;
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {(k === 0 || k === 3) && <g>{[[12, 13, 6], [19, 12, 6.5], [16, 19, 6.5], [10, 19, 5]].map(([x, y, r], j) => <circle key={j} cx={x} cy={y} r={r} fill={j % 2 ? '#fff6e0' : '#f6e1b0'} stroke="#d6ac7866" />)}</g>}
        {k === 1 && <g transform={`rotate(${(i * 31) % 50 - 25} 16 16)`}><path d="M4 10 h24 v4 a2 2 0 0 0 0 4 v4 h-24 v-4 a2 2 0 0 0 0 -4z" fill="#e9c46a" /><path d="M20 10 v12" stroke="#7a1424" strokeDasharray="1.6 1.6" /><path d="M12 19c-1.8-1.4-3.2-2.6-3.2-4 0-1 .8-1.8 1.8-1.8.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8 1 0 1.8.8 1.8 1.8 0 1.4-1.4 2.6-3.2 4z" fill="#7a1424" /></g>}
        {k === 2 && <path d="M16 3l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#f2d17a" opacity=".85" />}
        {k === 4 && <g><rect x="5" y="12" width="22" height="14" rx="2" fill="#2b2226" /><path d="M5 12 L27 7 L27 11 L5 16Z" fill="#2b2226" /><path d="M9 11.1 l3 -0.7 l-1.6 3.6 l-3 .7z M16 9.5 l3-.7 -1.6 3.6 -3 .7z M23 7.9 l3-.7 -1.6 3.6 -3 .7z" fill="#f3e7dc" /><rect x="8" y="17" width="16" height="1.6" fill="#f3e7dc66" /></g>}
      </svg>
    );
  }
  if (tipo === 'frasco') {
    const e = ['📝', '💛', '⭐', '🫙', '✨', '💌'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'rasca') {
    const e = ['🪙', '⭐', '🍀', '✨', '💰', '🎟️'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'reyes') {
    const e = ['👑', '⭐', '🐫', '✨', '🎁', '👶'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'final') {
    const e = ['✨', '💛', '⭐', '🎆', '💌', '🌟'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'premios') {
    const e = ['🏆', '✨', '⭐', '🎬', '💫', '🌟'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'radio') {
    const e = ['🎵', '📻', '🎶', '✨', '🎙️', '💛'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'deseos') {
    const e = ['🎋', '✨', '💫', '🍃', '⭐', '💖'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'pedicura') {
    const e = ['🫧', '💅', '🌸', '✨', '🫧', '💖'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'salon') {
    const e = ['✨', '💇‍♀️', '💄', '⭐', '🎀', '💫'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'planes') {
    const e = ['✏️', '⭐', '📌', '🌱', '✨', '🗓️'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'cafe') {
    const e = ['☕', '🫘', '🍂', '🥐', '✨', '🧋'][i % 6];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'gatitos') {
    const e = ['🐾', '🐟', '🧶', '🐾', '♥'][i % 5];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'cuando') {
    const e = ['🌧️', '☀️', '🌙', '🍃', '✨', '💌', '⛈️'][i % 7];
    return <span className="particula flotar emoji-particula" style={s} aria-hidden="true">{e}</span>;
  }
  if (tipo === 'cercanos') {
    const k = i % 3;
    const c = ['#c8553d', '#2f6f8f', '#7a5c99', '#3f8f6b', '#c08a2b'][i % 5];
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {k === 0 && <g><rect x="4" y="8" width="24" height="17" rx="2" fill="#fffaf0" stroke="#e2cfb4" /><path d="M5 9l11 8 11-8" fill="none" stroke="#d6bf9f" strokeWidth="1.4" /><circle cx="16" cy="18" r="2.6" fill={c} /></g>}
        {k === 1 && <path d="M16 27C9 22 4 18 4 12.5 4 9 6.8 6.5 10 6.5c2.4 0 4.6 1.3 6 3.3 1.4-2 3.6-3.3 6-3.3 3.2 0 6 2.5 6 6 0 5.5-5 9.5-12 14.5z" fill={c} opacity=".85" />}
        {k === 2 && <g fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round"><path d="M8 16v0M12 11v10M16 7v18M20 11v10M24 16v0" /></g>}
      </svg>
    );
  }
  if (tipo === 'anio') {
    const k = i % 4;
    const c = ['#f5c443', '#ff7aa2', '#7fd3ff', '#b69bff'][i % 4];
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {k === 0 && <g transform="rotate(-8 16 16)"><rect x="6" y="5" width="20" height="23" rx="1.5" fill="#fffdf7" /><rect x="8.5" y="7.5" width="15" height="14" fill={c} opacity=".75" /></g>}
        {k === 1 && <path d="M16 27C9 22 4 18 4 12.5 4 9 6.8 6.5 10 6.5c2.4 0 4.6 1.3 6 3.3 1.4-2 3.6-3.3 6-3.3 3.2 0 6 2.5 6 6 0 5.5-5 9.5-12 14.5z" fill={c} />}
        {k === 2 && <path d="M4 22c6-10 10 6 16-4s8-6 8-6" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" />}
        {k === 3 && <path d="M16 3l3.4 8.6L28 13l-6.8 5.7 2.2 9.3L16 23l-7.4 5 2.2-9.3L4 13l8.6-1.4z" fill={c} />}
      </svg>
    );
  }
  if (tipo === 'trivia') {
    const k = i % 5;
    const c = ['#8c6cf0', '#ff6f61', '#34c3b5', '#f5c443'][i % 4];
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {(k === 0 || k === 3) && <g><circle cx="16" cy="16" r="13" fill={c} /><text x="16" y="23" textAnchor="middle" fontSize="20" fill="#fff" fontFamily="Bungee, sans-serif">?</text></g>}
        {k === 1 && <path d="M16 3l3.6 8.4 9 .8-6.8 6 2 8.8L16 22.4 8.2 27l2-8.8-6.8-6 9-.8z" fill="#f5c443" />}
        {k === 2 && <g><rect x="11" y="3" width="10" height="16" rx="5" fill="#3a3358" /><path d="M8 14a8 8 0 0 0 16 0M16 22v6M11 28h10" stroke="#3a3358" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M13 7h6M13 10h6" stroke="#f5c443" strokeWidth="1.2" /></g>}
        {k === 4 && <g><circle cx="16" cy="13" r="8" fill="#fff3c4" stroke="#f5c443" strokeWidth="1.6" /><rect x="12.5" y="21" width="7" height="5" rx="1.2" fill="#a59fc0" /><path d="M16 9v5M16 16.5v.5" stroke="#d99a2b" strokeWidth="2" strokeLinecap="round" /></g>}
      </svg>
    );
  }
  if (tipo === 'gracias') {
    return <span className="particula luciernaga" style={s} aria-hidden="true" />;
  }
  if (tipo === 'playlist') {
    const k = i % 4;
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {k === 0 && <g><rect x="3" y="8" width="26" height="17" rx="3" fill="#3c3541" /><rect x="6" y="10" width="20" height="7" rx="1.5" fill="#f3e6c9" /><circle cx="11" cy="20" r="2.4" fill="#f6efe2" /><circle cx="21" cy="20" r="2.4" fill="#f6efe2" /></g>}
        {k === 1 && <path d="M12 4v15.4A4 4 0 1 0 14.6 23V9H22V4z" fill="#e0794f" />}
        {k === 2 && <path d="M16 27c-6-4.5-11-8.8-11-13.8 0-3.5 2.7-6.2 6.2-6.2 2.1 0 3.9 1.1 4.8 2.7.9-1.6 2.7-2.7 4.8-2.7 3.5 0 6.2 2.7 6.2 6.2 0 5-5 9.3-11 13.8z" fill="#e9a23b" />}
        {k === 3 && <g><circle cx="16" cy="16" r="12" fill="#2f2a33" /><circle cx="16" cy="16" r="5" fill="#e0794f" /><circle cx="16" cy="16" r="1.4" fill="#2f2a33" /></g>}
      </svg>
    );
  }
  if (tipo === 'masaje') {
    const k = i % 4;
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {k === 0 && <g><circle cx="16" cy="16" r="10" fill="#ffffff55" stroke="#9fb3ad" strokeWidth="1.2" /><path d="M10 12 A7 7 0 0 1 15 8" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" /></g>}
        {k === 1 && <ellipse cx="16" cy="16" rx="6" ry="9" fill="#b4cfbe" transform={`rotate(${(i * 41) % 90 - 45} 16 16)`} />}
        {k === 2 && <g>{[0, 1, 2, 3].map((j) => <ellipse key={j} cx={16 + (j % 2 ? 2.5 : -2.5)} cy={8 + j * 5} rx="2.6" ry="3.4" fill="#a993cf" />)}</g>}
        {k === 3 && <path d="M16 5 C20 12 23 16 23 20 a7 7 0 0 1 -14 0 C9 16 12 12 16 5Z" fill="#e7c98f" opacity=".85" />}
      </svg>
    );
  }
  if (tipo === 'razones') {
    const c = ['#f6d0d4', '#fbe3b8', '#d9ecdf', '#e3dcf3'][i % 4];
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {i % 3 === 2
          ? <path d="M16 27c-6-4.5-11-8.8-11-13.8 0-3.5 2.7-6.2 6.2-6.2 2.1 0 3.9 1.1 4.8 2.7.9-1.6 2.7-2.7 4.8-2.7 3.5 0 6.2 2.7 6.2 6.2 0 5-5 9.3-11 13.8z" fill="#e8a3ad" />
          : <g transform={`rotate(${(i * 29) % 40 - 20} 16 16)`}><rect x="5" y="9" width="22" height="15" rx="2" fill={c} stroke="#0000001a" /><text x="16" y="20.5" textAnchor="middle" fontSize="9" fill="#9b3a4c" fontFamily="Kalam, cursive">{(i % 10) + 1}</text></g>}
      </svg>
    );
  }
  if (tipo === 'tiempo') {
    const k = i % 4;
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {k === 0 && <g><circle cx="16" cy="16" r="11" fill="#fffaf2" stroke="var(--amb-oro)" strokeWidth="1.6" /><path d="M16 16 V9 M16 16 L21 18" stroke="var(--amb-tinta)" strokeWidth="1.6" strokeLinecap="round" /></g>}
        {k === 1 && <path d="M16 27c-6-4.5-11-8.8-11-13.8 0-3.5 2.7-6.2 6.2-6.2 2.1 0 3.9 1.1 4.8 2.7.9-1.6 2.7-2.7 4.8-2.7 3.5 0 6.2 2.7 6.2 6.2 0 5-5 9.3-11 13.8z" fill="#e8a3ad" />}
        {k === 2 && <g><path d="M10 5 H22 M10 27 H22 M11 5 C11 12 21 14 21 16 C21 18 11 20 11 27 M21 5 C21 12 11 14 11 16 C11 18 21 20 21 27" fill="none" stroke="var(--amb-oro)" strokeWidth="1.6" /><path d="M13 24 C14 21 18 21 19 24 Z" fill="#e8a3ad" /></g>}
        {k === 3 && <path d="M16 3l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="var(--amb-oro)" opacity=".8" />}
      </svg>
    );
  }
  if (tipo === 'tratamiento') {
    const k = i % 4;
    return (
      <svg className="particula flotar pastilla" style={s} viewBox="0 0 32 32" aria-hidden="true">
        {k === 0 && <g transform="rotate(-35 16 16)"><rect x="4" y="11" width="24" height="10" rx="5" fill="var(--amb-capsula1)" /><path d="M16 11 h7 a5 5 0 0 1 0 10 h-7z" fill="var(--amb-capsula2)" /><rect x="7" y="13" width="6" height="2" rx="1" fill="#ffffff88" /></g>}
        {k === 1 && <g><circle cx="16" cy="16" r="9" fill="#fffaf5" stroke="var(--amb-linea)" strokeWidth="1.2" /><path d="M9 16 h14" stroke="var(--amb-linea)" strokeWidth="1.2" /></g>}
        {k === 2 && <path d="M16 27c-6-4.5-11-8.8-11-13.8 0-3.5 2.7-6.2 6.2-6.2 2.1 0 3.9 1.1 4.8 2.7.9-1.6 2.7-2.7 4.8-2.7 3.5 0 6.2 2.7 6.2 6.2 0 5-5 9.3-11 13.8z" fill="#e8a3ad" />}
        {k === 3 && <g transform="rotate(25 16 16)"><rect x="5" y="12" width="22" height="8" rx="4" fill="var(--amb-capsula3)" /><path d="M16 12 h7 a4 4 0 0 1 0 8 h-7z" fill="#fffaf5" /></g>}
      </svg>
    );
  }
  if (tipo === 'musica') {
    const formas = [
      'M9 3v11.5A3 3 0 1 0 11 17V7h6V3z',
      'M6 4v10.5A3 3 0 1 0 8 17V8l10-2v6.5a3 3 0 1 0 2 2.8V2z',
      'M10 2v12.5A3 3 0 1 0 12 17V6c2 0 4 1.5 5 4 0-4-3-6-7-8z',
      'M12 20.5c-4.5-3.4-8.3-6.6-8.3-10.4 0-2.6 2-4.6 4.6-4.6 1.6 0 3 .8 3.7 2.1.7-1.3 2.1-2.1 3.7-2.1 2.6 0 4.6 2 4.6 4.6 0 3.8-3.8 7-8.3 10.4z',
    ];
    return (
      <svg className="particula flotar nota" style={s} viewBox="0 0 24 24" aria-hidden="true">
        <path d={formas[i % formas.length]} fill={i % 4 === 3 ? '#b7505f' : 'var(--amb-tinta)'} />
      </svg>
    );
  }
  if (tipo === 'carta') {
    if (i % 3 === 2) {
      return (
        <svg className="particula flotar sobrecito" style={s} viewBox="0 0 24 18" aria-hidden="true">
          <rect x="1" y="1" width="22" height="16" rx="2" fill="var(--amb-papel)" stroke="var(--amb-tinta)" strokeWidth="1" />
          <path d="M1.5 2 L12 10 L22.5 2" fill="none" stroke="var(--amb-tinta)" strokeWidth="1" />
          <path d="M12 13.2c-1.6-1.2-3-2.3-3-3.7 0-.9.7-1.6 1.6-1.6.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.9 0 1.6.7 1.6 1.6 0 1.4-1.4 2.5-3 3.7z" fill="#b7505f" />
        </svg>
      );
    }
    return <span className="particula flotar palabra" style={s} aria-hidden="true">{PALABRAS[i % PALABRAS.length]}</span>;
  }
  if (tipo === 'corazones') {
    return (
      <svg className="particula flotar" style={s} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.8 3.7 4.2 7.3C19.5 16.4 12 21 12 21z" fill="var(--amb-acento)" opacity=".55" />
      </svg>
    );
  }
  return <span className={`particula ${tipo === 'estrellas' ? 'brillo' : tipo === 'navidad' || tipo === 'nochebuena' ? 'nieve' : 'confeti'}`} style={s} aria-hidden="true" />;
}

export function Particulas({ tipo }) {
  if (!CANTIDAD[tipo]) return null;
  return (
    <div className="particulas" aria-hidden="true">
      {Array.from({ length: CANTIDAD[tipo] }, (_, i) => <Particula key={i} tipo={tipo} i={i} />)}
    </div>
  );
}

// Flor de cinco pétalos dibujada a mano (SVG)
const Flor = ({ x, y, r = 1, color, centro = '#e9c46a', giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${r})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="0" cy="-7" rx="5" ry="7.5" fill={color} transform={`rotate(${a})`} />
    ))}
    <circle r="3.6" fill={centro} />
  </g>
);
const Hoja = ({ x, y, giro, escala = 1 }) => (
  <path d="M0 0 C6 -6 14 -6 20 0 C14 6 6 6 0 0Z" fill="var(--amb-hoja)" transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`} />
);

export function Guirnalda({ tipo }) {
  if (tipo === 'flores') {
    return (
      <svg className="guirnalda" viewBox="0 0 360 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path d="M-10 18 C60 48 120 8 180 30 C240 52 300 10 370 26" fill="none" stroke="var(--amb-hoja)" strokeWidth="2" />
        <Hoja x={20} y={26} giro={-20} /><Hoja x={96} y={24} giro={200} escala={0.9} /><Hoja x={150} y={26} giro={-35} />
        <Hoja x={214} y={40} giro={160} /><Hoja x={280} y={22} giro={-15} escala={0.9} /><Hoja x={330} y={20} giro={190} />
        <Flor x={46} y={30} color="var(--amb-petalo)" giro={10} />
        <Flor x={122} y={22} r={0.8} color="var(--amb-petalo2)" giro={30} />
        <Flor x={180} y={32} r={1.25} color="var(--amb-petalo)" />
        <Flor x={244} y={40} r={0.85} color="var(--amb-petalo2)" giro={-20} />
        <Flor x={312} y={22} color="var(--amb-petalo)" giro={45} />
        <circle cx="84" cy="34" r="2.6" fill="var(--amb-petalo2)" /><circle cx="272" cy="30" r="2.4" fill="var(--amb-petalo)" />
      </svg>
    );
  }
  if (tipo === 'cine') {
    // marquesina con foquitos que se encienden en cadena
    const focos = Array.from({ length: 22 }, (_, i) => {
      const t = i / 21;
      return [40 + t * 280, 12 + Math.sin(t * Math.PI) * -2];
    });
    return (
      <svg className="guirnalda" viewBox="0 0 360 76" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <g className="nota-pentagrama" style={{ animationDelay: '.2s' }}>
          <path d="M40 8 H320 L306 52 H54 Z" fill="#7a1424" />
          <path d="M48 14 H312 L301 46 H59 Z" fill="none" stroke="#e9c46a" strokeWidth="1.4" />
          <text x="180" y="39" textAnchor="middle" fontSize="22" fill="#fbe7b8" fontFamily="Limelight, Georgia, serif" letterSpacing="3">ESTRENO</text>
          {focos.map(([x], i) => <circle key={i} className="foco" style={{ animationDelay: `${(i % 6) * 0.18}s` }} cx={x} cy="8" r="2.6" />)}
          {Array.from({ length: 12 }, (_, i) => <circle key={`b${i}`} className="foco" style={{ animationDelay: `${(i % 6) * 0.18 + 0.5}s` }} cx={58 + i * 22} cy="52" r="2.2" />)}
        </g>
        {/* tiras de película a los lados */}
        {[[-8, 18, -12], [318, 14, 12]].map(([x, y, g], j) => (
          <g key={j} className="nota-pentagrama" style={{ animationDelay: `${0.5 + j * 0.15}s` }} transform={`translate(${x} ${y}) rotate(${g} 25 20)`}>
            <rect width="50" height="34" fill="#2b2226" />
            {[0, 1, 2, 3, 4, 5].map((k) => <g key={k}><rect x={3 + k * 8} y="3" width="4" height="4" rx="1" fill="#f3e7dc" /><rect x={3 + k * 8} y="27" width="4" height="4" rx="1" fill="#f3e7dc" /></g>)}
            <rect x="4" y="10" width="19" height="14" fill="#e8a3ad66" /><rect x="27" y="10" width="19" height="14" fill="#e9c46a55" />
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'frasco') {
    // cordel con papelitos de colores colgando de pinzas
    const col = ['#ffd6d6', '#ffe8a8', '#cdeccf', '#cfe2ff', '#e6d4ff', '#ffd9b8'];
    return (
      <svg className="guirnalda" viewBox="0 0 360 52" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path d="M-4 8 Q180 28 364 8" stroke="#a8733f" strokeWidth="1.6" fill="none" />
        {Array.from({ length: 11 }, (_, i) => { const x = 14 + i * 33; const y = 8 + Math.sin((x / 360) * Math.PI) * 10; return <g key={i} className="nota-pentagrama frasco-mece" style={{ animationDelay: `${i * 0.05}s, ${i * 0.2}s` }} transform={`translate(${x} ${y})`}><rect x="-2" y="-3" width="4" height="8" fill="#c98f5a" /><rect x="-9" y="5" width="18" height="15" rx="1.5" fill={col[i % 6]} transform={`rotate(${(i % 2 ? 6 : -6)})`} /></g>; })}
      </svg>
    );
  }
  if (tipo === 'rasca') {
    // boletos de lotería en fila con bordes dentados
    return (
      <svg className="guirnalda" viewBox="0 0 360 44" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} className="nota-pentagrama" style={{ animationDelay: `${i * 0.06}s` }} transform={`translate(${8 + i * 45} 6) rotate(${i % 2 ? 4 : -4} 20 14)`}>
            <rect width="40" height="28" rx="3" fill={['#ff4f8b', '#ffd23f', '#3ec1d3', '#7a5cff'][i % 4]} />
            <rect x="6" y="8" width="28" height="12" rx="2" fill="#d9d9e2" />
            <text x="20" y="17.5" textAnchor="middle" fontSize="8" fill="#7a7a92" fontWeight="700">★★★</text>
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'reyes') {
    // cielo con la estrella guía y los tres camellos en el horizonte
    return (
      <svg className="guirnalda" viewBox="0 0 360 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <defs><linearGradient id="cieloReyes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b1f5c" /><stop offset="1" stopColor="#2b1f5c" stopOpacity="0" /></linearGradient></defs>
        <rect width="360" height="60" fill="url(#cieloReyes)" />
        <path className="titila" d="M300 6l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffe9a8" />
        <path d="M300 17 L180 60" stroke="#ffe9a855" strokeWidth="2" />
        {[40, 80, 120].map((x, i) => <text key={x} x={x} y="52" fontSize="18" className="nota-pentagrama" style={{ animationDelay: `${i * 0.2}s` }}>🐫</text>)}
        {[[30, 10], [90, 20], [160, 8], [220, 18], [340, 30]].map(([x, y], i) => <circle key={i} className="titila" cx={x} cy={y} r="1.3" fill="#fff" style={{ animationDelay: `${i * 0.3}s` }} />)}
      </svg>
    );
  }
  if (tipo === 'final') {
    // cortina de luces doradas que caen
    return (
      <svg className="guirnalda" viewBox="0 0 360 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => { const x = 10 + i * 20; const h = 20 + ((i * 13) % 40); return <g key={i}><line x1={x} y1="0" x2={x} y2={h} stroke="#c9a24a88" strokeWidth="1" /><circle className="foquito" cx={x} cy={h} r="3.2" fill="#ffe9a8" style={{ '--c': '#ffe9a8', animationDelay: `${(i % 4) * 0.3}s` }} /></g>; })}
      </svg>
    );
  }
  if (tipo === 'premios') {
    // marquesina de gala con focos dorados y cuerda de terciopelo
    return (
      <svg className="guirnalda" viewBox="0 0 360 56" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <rect width="360" height="26" fill="#1a1010" />
        {Array.from({ length: 18 }, (_, i) => <circle key={i} className="foquito" cx={10 + i * 20} cy="13" r="4.5" fill="#ffe9a8" style={{ '--c': '#ffe9a8', animationDelay: `${(i % 2) * 0.5}s` }} />)}
        <path d="M20 30 Q100 56 180 34 Q260 56 340 30" stroke="#9e1b2b" strokeWidth="5" fill="none" strokeLinecap="round" />
        {[20, 180, 340].map((x) => <g key={x}><rect x={x - 3} y="26" width="6" height="26" fill="#c9a24a" /><circle cx={x} cy="26" r="5" fill="#e2b23f" /></g>)}
      </svg>
    );
  }
  if (tipo === 'radio') {
    // antena con ondas que salen
    return (
      <svg className="guirnalda" viewBox="0 0 360 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <line x1="180" y1="58" x2="180" y2="18" stroke="#3a2a22" strokeWidth="3" strokeLinecap="round" />
        <circle cx="180" cy="16" r="5" fill="#e2553b" />
        {[0, 1, 2].map((k) => <path key={k} className="onda-antena" style={{ animationDelay: `${k * 0.6}s` }} d={`M${160 - k * 18} ${30 - k * 8} q${20 + k * 18} -${16 + k * 6} ${40 + k * 36} 0`} fill="none" stroke="#e2553b" strokeWidth="2.4" strokeLinecap="round" />)}
        {[40, 90, 270, 320].map((x, i) => <text key={x} x={x} y={36 + (i % 2) * 10} fontSize="16" className="titila" style={{ animationDelay: `${i * 0.4}s` }}>{['♪', '♫', '♬', '♪'][i]}</text>)}
      </svg>
    );
  }
  if (tipo === 'deseos') {
    // cuerda con banderitas de papel
    const col = ['#ffd6d6', '#ffe8a8', '#cdeccf', '#cfe2ff', '#e6d4ff', '#ffd9b8'];
    return (
      <svg className="guirnalda" viewBox="0 0 360 50" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path d="M-4 8 Q180 34 364 8" stroke="#6b8f4e" strokeWidth="2" fill="none" />
        {Array.from({ length: 14 }, (_, i) => {
          const x = 8 + i * 26; const y = 8 + Math.sin((x / 360) * Math.PI) * 13;
          return <g key={i} className="nota-pentagrama frasco-mece" style={{ animationDelay: `${i * 0.05}s, ${i * 0.25}s` }} transform={`translate(${x} ${y})`}><rect x="-5" y="0" width="10" height="22" rx="1.5" fill={col[i % 6]} /></g>;
        })}
      </svg>
    );
  }
  if (tipo === 'pedicura') {
    // repisa con frasquitos de esmalte que se mecen
    const col = ['#ff6f61', '#ff8fc7', '#b79ce8', '#7fdcbc', '#d9b24c', '#b3122e', '#e2b39a', '#28357f'];
    return (
      <svg className="guirnalda" viewBox="0 0 360 64" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <rect x="0" y="40" width="360" height="6" rx="3" fill="#f7d9cf" />
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} className="nota-pentagrama frasco-mece" style={{ animationDelay: `${i * 0.05}s, ${i * 0.2}s` }} transform={`translate(${16 + i * 30} 40)`}>
            <rect x="-3" y="-26" width="6" height="10" rx="1.5" fill="#2a2a2a" />
            <rect x="-7" y="-17" width="14" height="17" rx="5" fill={col[i % 8]} />
            <rect x="-4" y="-14" width="3" height="9" rx="1.5" fill="#fff" opacity=".5" />
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'salon') {
    // marquesina de camerino con focos que parpadean
    return (
      <svg className="guirnalda" viewBox="0 0 360 46" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <rect x="0" y="0" width="360" height="30" fill="#1a1414" />
        <rect x="0" y="28" width="360" height="3" fill="#c9a24a" />
        {Array.from({ length: 18 }, (_, i) => <circle key={i} className="foquito" cx={10 + i * 20} cy="14" r="5" fill="#ffe9a8" style={{ '--c': '#ffe9a8', animationDelay: `${(i % 3) * 0.3}s` }} />)}
      </svg>
    );
  }
  if (tipo === 'planes') {
    // espiral de agenda con cinta washi y estrellitas dibujadas
    return (
      <svg className="guirnalda" viewBox="0 0 360 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <g key={i} className="nota-pentagrama" style={{ animationDelay: `${i * 0.04}s` }} transform={`translate(${12 + i * 22.5} 0)`}>
            <rect x="-3" y="10" width="6" height="8" rx="3" fill="#cdbfa8" />
            <path d="M0 0v22" stroke="#7a7f8f" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ))}
        <rect className="nota-pentagrama" x="40" y="30" width="90" height="16" fill="#e0a526" opacity=".55" transform="rotate(-4 85 38)" />
        <rect className="nota-pentagrama" x="230" y="32" width="80" height="16" fill="#6b8f71" opacity=".5" transform="rotate(5 270 40)" />
        <path className="titila" d="M180 40l2 5 5 .4-4 3.2 1.4 5-4.4-2.8-4.4 2.8 1.4-5-4-3.2 5-.4z" fill="none" stroke="#d9734e" strokeWidth="1.4" />
      </svg>
    );
  }
  if (tipo === 'cafe') {
    // ventana de café al atardecer con toldo a rayas y el sol bajando
    return (
      <svg className="guirnalda" viewBox="0 0 360 80" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <defs><linearGradient id="tardeCafe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb86b" /><stop offset="1" stopColor="#ffd9a8" /></linearGradient></defs>
        <rect x="0" y="0" width="360" height="80" fill="url(#tardeCafe)" opacity=".55" />
        <circle className="sol-tarde" cx="290" cy="46" r="16" fill="#ff9a4d" />
        <g className="nota-pentagrama" style={{ animationDelay: '.1s' }}>
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 30} 0 h30 v16 q-15 10 -30 0 z`} fill={i % 2 ? '#fffaf2' : '#c8553d'} />)}
        </g>
        {[60, 130, 200].map((x, i) => (
          <g key={x} className="nota-pentagrama taza-cuelga" style={{ animationDelay: `${0.3 + i * 0.15}s` }} transform={`translate(${x} 30)`}>
            <line x1="0" y1="-12" x2="0" y2="0" stroke="#8a6d55" />
            <path d="M-9 0h18l-2 14a5 5 0 0 1-5 4h-4a5 5 0 0 1-5-4z" fill="#fffaf2" stroke="#8a6d55" />
            <path d="M9 3h3a4 4 0 0 1 0 8h-3" fill="none" stroke="#8a6d55" />
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'gatitos') {
    // huellitas que caminan y un gatito asomándose por la orilla
    const huellas = Array.from({ length: 10 }, (_, i) => [16 + i * 34, 22 + (i % 2) * 14]);
    return (
      <svg className="guirnalda" viewBox="0 0 360 80" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {huellas.map(([x, y], i) => (
          <g key={i} className="huella-camina" style={{ animationDelay: `${i * 0.25}s` }} transform={`translate(${x} ${y}) rotate(80)`} fill="#c97a3a" opacity=".55">
            <ellipse cx="0" cy="3" rx="5" ry="4" /><circle cx="-5" cy="-3" r="2" /><circle cx="-1.5" cy="-5.5" r="2" /><circle cx="2.5" cy="-5.5" r="2" /><circle cx="6" cy="-3" r="2" />
          </g>
        ))}
        <g className="gato-asoma" transform="translate(320 48)">
          <path d="M-18 4 L-14 -16 L-4 -6 Z M4 -6 L14 -16 L18 4 Z" fill="#555" />
          <ellipse cx="0" cy="8" rx="20" ry="16" fill="#555" />
          <ellipse cx="-7" cy="6" rx="3" ry="4" fill="#ffe27a" /><ellipse cx="7" cy="6" rx="3" ry="4" fill="#ffe27a" />
          <ellipse cx="-7" cy="6" rx="1.2" ry="3" fill="#222" /><ellipse cx="7" cy="6" rx="1.2" ry="3" fill="#222" />
        </g>
      </svg>
    );
  }
  if (tipo === 'cuando') {
    // cordel con sobres de colores, uno por emoción
    const sobres = [[30, '#5b7db1', '🌧️'], [88, '#e0a526', '☀️'], [146, '#7a5c99', '🌙'], [204, '#3f8f6b', '🍃'], [262, '#c8553d', '⛈️'], [320, '#b5487a', '🌟']];
    return (
      <svg className="guirnalda" viewBox="0 0 360 78" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path className="cordel" d="M0 8 Q90 28 180 14 T360 12" fill="none" stroke="#8a6d55" strokeWidth="1.3" />
        {sobres.map(([x, c, em], i) => (
          <g key={i} className="nota-pentagrama" style={{ animationDelay: `${0.15 + i * 0.12}s` }} transform={`translate(${x} ${16 + (i % 2) * 4}) rotate(${i % 2 ? 6 : -6})`}>
            <rect x="-2" y="-7" width="4" height="9" rx="1" fill="#b58a5a" />
            <rect x="-17" y="2" width="34" height="24" rx="2.5" fill="#fffaf0" stroke={c} strokeWidth="1.4" />
            <path d="M-16 3l16 12 16-12" fill="none" stroke={c} strokeWidth="1.3" />
            <text x="0" y="23" textAnchor="middle" fontSize="9">{em}</text>
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'cercanos') {
    // cordel de foquitos cálidos con sobres colgando (después de Navidad)
    const focos = Array.from({ length: 14 }, (_, i) => 12 + i * 26);
    const sobres = [[46, -6, '#c8553d'], [126, 5, '#2f6f8f'], [206, -4, '#7a5c99'], [286, 6, '#3f8f6b']];
    return (
      <svg className="guirnalda" viewBox="0 0 360 78" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path className="cordel" d="M0 10 Q90 30 180 16 T360 14" fill="none" stroke="#6b4a33" strokeWidth="1.4" />
        {focos.map((x, i) => <circle key={i} className="foco-calido" style={{ animationDelay: `${(i % 4) * 0.35}s` }} cx={x} cy={14 + Math.sin(i * 0.9) * 5} r="3.4" fill={['#ffcf6b', '#ff9a6b', '#ffe3a3'][i % 3]} />)}
        {sobres.map(([x, g, c], i) => (
          <g key={i} className="nota-pentagrama" style={{ animationDelay: `${0.2 + i * 0.15}s` }} transform={`translate(${x} 22) rotate(${g})`}>
            <line x1="0" y1="-8" x2="0" y2="2" stroke="#6b4a33" strokeWidth="1" />
            <rect x="-16" y="2" width="32" height="22" rx="2" fill="#fffaf0" stroke="#e2cfb4" />
            <path d="M-15 3l15 11 15-11" fill="none" stroke="#d6bf9f" strokeWidth="1.3" />
            <circle cx="0" cy="15" r="3.4" fill={c} />
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'anio') {
    // cordel con mini polaroids colgadas de ganchitos
    const fotos = [[30, 12, -8, '#ff7aa2'], [86, 18, 6, '#7fd3ff'], [142, 14, -4, '#f5c443'], [198, 19, 7, '#b69bff'], [254, 13, -6, '#7ff0b4'], [310, 18, 5, '#ffb35c']];
    return (
      <svg className="guirnalda" viewBox="0 0 360 80" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path className="cordel" d="M0 8 Q90 26 180 14 T360 12" fill="none" stroke="#8a6d55" strokeWidth="1.4" />
        {fotos.map(([x, y, g, c], i) => (
          <g key={i} className="nota-pentagrama" style={{ animationDelay: `${0.15 + i * 0.12}s` }} transform={`translate(${x} ${y}) rotate(${g})`}>
            <rect x="-2" y="-6" width="4" height="9" rx="1" fill="#b58a5a" />
            <rect x="-15" y="2" width="30" height="34" rx="1.5" fill="#fffdf7" stroke="#0000001a" />
            <rect x="-12" y="5" width="24" height="22" fill={c} opacity=".8" />
            <circle cx="5" cy="11" r="3" fill="#fff" opacity=".7" />
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'trivia') {
    // marco de foquitos de concurso con letrero "EN VIVO"
    const arriba = Array.from({ length: 24 }, (_, i) => 18 + i * 14);
    return (
      <svg className="guirnalda" viewBox="0 0 360 76" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <g className="nota-pentagrama" style={{ animationDelay: '.15s' }}>
          <path d="M10 6 H350" stroke="#3a3358" strokeWidth="3" strokeLinecap="round" />
          {arriba.map((x, i) => <circle key={i} className="foco-tv" style={{ animationDelay: `${(i % 3) * 0.25}s` }} cx={x} cy="6" r="3" fill={['#f5c443', '#ff6f61', '#34c3b5'][i % 3]} />)}
        </g>
        <g className="nota-pentagrama en-vivo" style={{ animationDelay: '.5s' }} transform="translate(296 18)">
          <rect width="52" height="18" rx="9" fill="#ff3b5c" />
          <circle className="punto-vivo" cx="10" cy="9" r="3.4" fill="#fff" />
          <text x="31" y="13" textAnchor="middle" fontSize="9" fill="#fff" fontFamily="Bungee, sans-serif">EN VIVO</text>
        </g>
        {[[22, 22, '#8c6cf0', -12], [52, 30, '#f5c443', 10]].map(([x, y, c, g], j) => (
          <g key={j} className="nota-pentagrama" style={{ animationDelay: `${0.3 + j * 0.15}s` }} transform={`translate(${x} ${y}) rotate(${g})`}>
            <circle r="11" fill={c} /><text y="6" textAnchor="middle" fontSize="15" fill="#fff" fontFamily="Bungee, sans-serif">?</text>
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'gracias') {
    // cordel de farolitos de papel encendidos
    const pts = Array.from({ length: 8 }, (_, i) => [24 + i * 44.5, 18 + Math.sin((i / 7) * Math.PI) * 16]);
    return (
      <svg className="guirnalda" viewBox="0 0 360 76" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path className="linea-pentagrama" d="M-6 6 Q180 56 366 6" fill="none" stroke="#b49a7a" strokeWidth="1.1" />
        {pts.map(([x, y], i) => (
          <g key={i} className="nota-pentagrama" style={{ animationDelay: `${0.2 + i * 0.1}s` }} transform={`translate(${x} ${y})`}>
            <path d="M0 0 V6" stroke="#b49a7a" strokeWidth="1" />
            <g className="corazon-colgante" style={{ animationDelay: `${i * 0.25}s` }}>
              <ellipse className="farol-halo" cx="0" cy="18" rx="16" ry="16" fill="#ffc46b" opacity=".25" style={{ animationDelay: `${i * 0.3}s` }} />
              <rect x="-6" y="6" width="12" height="3" rx="1" fill="#9b5a2a" />
              <ellipse cx="0" cy="18" rx="10" ry="11" fill={i % 2 ? '#f6a85a' : '#e9774f'} />
              <path d="M-6 10 C-9 18 -9 20 -6 27 M0 7 V29 M6 10 C9 18 9 20 6 27" stroke="#ffffff55" strokeWidth=".8" fill="none" />
              <rect x="-6" y="27" width="12" height="3" rx="1" fill="#9b5a2a" />
              <path d="M0 30 V36" stroke="#d9893f" strokeWidth="1" />
            </g>
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'playlist') {
    // cinta desenrollada formando corazones
    return (
      <svg className="guirnalda" viewBox="0 0 360 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path className="linea-pentagrama" d="M-6 18 C40 50 60 4 92 24 C110 36 96 52 84 42 C74 34 92 20 108 30 C150 54 190 2 230 26 C262 46 248 62 236 52 C226 44 244 30 262 36 C300 50 330 14 366 22" fill="none" stroke="#5a4033" strokeWidth="2.4" strokeLinecap="round" />
        <g className="nota-pentagrama" style={{ animationDelay: '.9s' }} transform="translate(150 6) rotate(-8)">
          <rect x="0" y="0" width="54" height="34" rx="5" fill="#3c3541" /><rect x="5" y="4" width="44" height="14" rx="2" fill="#f3e6c9" /><rect x="5" y="4" width="44" height="4" fill="#e0794f" />
          <circle cx="17" cy="24" r="5" fill="#f6efe2" /><circle cx="37" cy="24" r="5" fill="#f6efe2" />
        </g>
        {[[46, 30], [300, 34]].map(([x, y], i) => <path key={i} className="nota-pentagrama" style={{ animationDelay: `${0.6 + i * 0.3}s` }} transform={`translate(${x} ${y})`} d="M0 10V-6h8" stroke="#e0794f" strokeWidth="2.4" fill="none" />)}
      </svg>
    );
  }
  if (tipo === 'masaje') {
    // guirnalda de eucalipto con lavanda
    return (
      <svg className="guirnalda" viewBox="0 0 360 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path className="linea-pentagrama" d="M-6 14 C80 44 160 4 220 26 C280 46 320 16 366 22" fill="none" stroke="#7f9e8a" strokeWidth="1.6" />
        {Array.from({ length: 16 }, (_, i) => {
          const x = 6 + i * 23;
          const y = 22 + Math.sin(i * 0.9) * 10;
          return <circle key={i} className="nota-pentagrama" style={{ animationDelay: `${i * 0.05}s` }} cx={x} cy={y + (i % 2 ? 7 : -5)} r={i % 3 ? 7 : 8.5} fill={i % 2 ? '#9dbca8' : '#b4cfbe'} stroke="#7f9e8a33" />;
        })}
        {[[70, 30], [190, 22], [300, 34]].map(([x, y], j) => (
          <g key={j} className="nota-pentagrama" style={{ animationDelay: `${0.6 + j * 0.15}s` }} transform={`translate(${x} ${y}) rotate(${j % 2 ? 20 : -20})`}>
            {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={i % 2 ? 2.4 : -2.4} cy={i * 4.2} rx="2.4" ry="3.2" fill="#a993cf" />)}
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'razones') {
    // cordel de lucecitas con 10 corazones numerados colgando
    const pts = Array.from({ length: 10 }, (_, i) => {
      const x = 22 + i * 35.5;
      const y = 14 + Math.sin((i / 9) * Math.PI) * 18;
      return [x, y];
    });
    return (
      <svg className="guirnalda" viewBox="0 0 360 76" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path className="linea-pentagrama" d={`M-6 8 Q180 58 366 8`} fill="none" stroke="#b49a7a" strokeWidth="1.2" />
        {pts.map(([x, y], i) => (
          <g key={i} className="nota-pentagrama" style={{ animationDelay: `${0.2 + i * 0.09}s` }} transform={`translate(${x} ${y})`}>
            <path d="M0 0 V10" stroke="#b49a7a" strokeWidth="1" />
            <g className="corazon-colgante" style={{ animationDelay: `${i * 0.2}s` }}>
              <path d="M0 30c-6.4-4.8-11.8-9.3-11.8-14.6 0-3.6 2.9-6.4 6.4-6.4 2.3 0 4.3 1.2 5.4 3 1.1-1.8 3.1-3 5.4-3 3.5 0 6.4 2.8 6.4 6.4 0 5.3-5.4 9.8-11.8 14.6z" fill={i % 2 ? '#e8a3ad' : '#b7505f'} />
              <text x="0" y="21" textAnchor="middle" fontSize="9" fill="#fff" fontFamily="Kalam, cursive" fontWeight="700">{i + 1}</text>
            </g>
            <circle cx={17} cy={4 + (i % 2) * 3} r="2.2" className="lucecita" style={{ animationDelay: `${i * 0.3}s` }} />
          </g>
        ))}
      </svg>
    );
  }
  if (tipo === 'tiempo') {
    return (
      <svg className="guirnalda" viewBox="0 0 360 76" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {/* arco del día: sol → luna */}
        <path className="linea-pentagrama" d="M20 64 C90 -6 270 -6 340 64" fill="none" stroke="var(--amb-oro)" strokeOpacity=".5" strokeWidth="1.4" strokeDasharray="3 5" />
        <g className="nota-pentagrama" style={{ animationDelay: '.3s' }} transform="translate(44 40)">
          <circle r="9" fill="#f2c46a" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -13 V-17" stroke="#f2c46a" strokeWidth="2" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
        </g>
        <g className="nota-pentagrama" style={{ animationDelay: '1s' }} transform="translate(318 40)"><path d="M4 -10 A10 10 0 1 0 4 10 A8 8 0 1 1 4 -10Z" fill="#9aa8d6" /></g>
        {/* reloj de bolsillo */}
        <g className="nota-pentagrama" style={{ animationDelay: '.6s' }} transform="translate(180 30)">
          <path d="M0 -24 V-28 M-4 -30 H4" stroke="var(--amb-oro)" strokeWidth="2" strokeLinecap="round" />
          <circle r="20" fill="#fffaf2" stroke="var(--amb-oro)" strokeWidth="2.4" />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} r="1.2" cx="0" cy="-15" fill="var(--amb-tinta)" transform={`rotate(${i * 30})`} />)}
          <path d="M0 -10c-2.6-2-4.8-3.8-4.8-6 0-1.5 1.2-2.7 2.7-2.7.9 0 1.7.5 2.1 1.2.4-.7 1.2-1.2 2.1-1.2 1.5 0 2.7 1.2 2.7 2.7 0 2.2-2.2 4-4.8 6z" fill="#b7505f" transform="translate(0 6) scale(.7)" />
          <g className="aguja-min"><path d="M0 0 V-14" stroke="var(--amb-tinta)" strokeWidth="1.6" strokeLinecap="round" /></g>
          <g className="aguja-hora"><path d="M0 0 V-9" stroke="var(--amb-tinta)" strokeWidth="2.4" strokeLinecap="round" /></g>
          <circle r="1.8" fill="var(--amb-tinta)" />
        </g>
        {[[110, 30], [250, 30]].map(([x, y], i) => (
          <path key={i} className="nota-pentagrama" style={{ animationDelay: `${0.8 + i * 0.2}s` }} transform={`translate(${x} ${y})`} d="M0 8c-3.6-2.7-6.6-5.2-6.6-8.2 0-2 1.6-3.6 3.6-3.6 1.3 0 2.4.7 3 1.7.6-1 1.7-1.7 3-1.7 2 0 3.6 1.6 3.6 3.6 0 3-3 5.5-6.6 8.2z" fill="#e8a3ad" />
        ))}
      </svg>
    );
  }
  if (tipo === 'tratamiento') {
    const capsula = (x, y, g, c1, c2, k) => (
      <g key={k} className="nota-pentagrama" style={{ animationDelay: `${k * 0.1}s` }} transform={`translate(${x} ${y}) rotate(${g})`}>
        <rect x="-12" y="-5" width="24" height="10" rx="5" fill={c1} /><path d="M0 -5 h7 a5 5 0 0 1 0 10 h-7z" fill={c2} /><rect x="-9" y="-3" width="6" height="2" rx="1" fill="#ffffff88" />
      </g>
    );
    const tableta = (x, y, k) => (
      <g key={k} className="nota-pentagrama" style={{ animationDelay: `${k * 0.1}s` }} transform={`translate(${x} ${y})`}>
        <circle r="8" fill="#fffaf5" stroke="var(--amb-linea)" strokeWidth="1.1" /><path d="M-6 0 h12" stroke="var(--amb-linea)" strokeWidth="1.1" />
      </g>
    );
    return (
      <svg className="guirnalda" viewBox="0 0 360 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {/* blíster */}
        <rect className="nota-pentagrama" x="120" y="12" width="120" height="40" rx="8" fill="var(--amb-blister)" stroke="var(--amb-linea)" strokeWidth="1" style={{ animationDelay: '.2s' }} />
        {[0, 1, 2, 3].map((c) => [0, 1].map((f) => <ellipse key={`${c}-${f}`} className="nota-pentagrama" style={{ animationDelay: `${0.3 + (c + f) * 0.08}s` }} cx={138 + c * 28} cy={24 + f * 16} rx="10" ry="6" fill={c === 3 && f === 1 ? '#e8a3ad' : '#ffffffcc'} stroke="var(--amb-linea)" strokeWidth=".8" />))}
        <path className="nota-pentagrama" style={{ animationDelay: '.9s' }} d="M222 44c-2.6-2-4.8-3.8-4.8-6 0-1.5 1.2-2.7 2.7-2.7.9 0 1.7.5 2.1 1.2.4-.7 1.2-1.2 2.1-1.2 1.5 0 2.7 1.2 2.7 2.7 0 2.2-2.2 4-4.8 6z" fill="#b7505f" />
        {capsula(40, 30, -25, 'var(--amb-capsula1)', 'var(--amb-capsula2)', 1)}
        {tableta(80, 44, 2)}
        {capsula(290, 26, 30, 'var(--amb-capsula3)', '#fffaf5', 3)}
        {tableta(330, 46, 4)}
        <path className="nota-pentagrama" style={{ animationDelay: '.6s' }} d="M98 18c-2.2-1.7-4-3.2-4-5 0-1.3 1-2.3 2.3-2.3.8 0 1.4.4 1.7 1 .3-.6 1-1 1.7-1 1.3 0 2.3 1 2.3 2.3 0 1.8-1.8 3.3-4 5z" fill="#e8a3ad" />
        <path className="nota-pentagrama" style={{ animationDelay: '.7s' }} d="M262 56l2-6 2 6 6 2-6 2-2 6-2-6-6-2z" fill="var(--amb-capsula1)" opacity=".7" />
      </svg>
    );
  }
  if (tipo === 'musica') {
    const y0 = [18, 26, 34, 42, 50];
    const onda = (y) => `M-10 ${y} C70 ${y - 10} 140 ${y + 10} 200 ${y} C260 ${y - 10} 320 ${y + 8} 370 ${y}`;
    const nota = (x, y, d, k) => (
      <g key={k} transform={`translate(${x} ${y})`} className="nota-pentagrama" style={{ animationDelay: `${k * 0.12}s` }}>
        <ellipse cx="0" cy="0" rx="5.2" ry="3.8" transform="rotate(-20)" fill="var(--amb-tinta)" />
        <path d={`M4.6 -1 V${-d}`} stroke="var(--amb-tinta)" strokeWidth="1.6" />
      </g>
    );
    return (
      <svg className="guirnalda" viewBox="0 0 360 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {y0.map((y) => <path key={y} className="linea-pentagrama" d={onda(y)} fill="none" stroke="var(--amb-tinta)" strokeOpacity=".35" strokeWidth="1" />)}
        <text x="10" y="50" fontSize="44" fill="var(--amb-tinta)" opacity=".7" fontFamily="serif">𝄞</text>
        {[[62, 42, 22], [92, 30, 22], [122, 36, 24], [176, 26, 22], [236, 40, 22], [266, 30, 24], [326, 36, 22]].map(([x, y, d], k) => nota(x, y, d, k))}
        <path className="nota-pentagrama" style={{ animationDelay: '.5s' }} d="M206 40c-3.6-2.7-6.6-5.2-6.6-8.2 0-2 1.6-3.6 3.6-3.6 1.3 0 2.4.7 3 1.7.6-1 1.7-1.7 3-1.7 2 0 3.6 1.6 3.6 3.6 0 3-3 5.5-6.6 8.2z" fill="#b7505f" />
      </svg>
    );
  }
  if (tipo === 'carta') {
    return (
      <svg className="guirnalda" viewBox="0 0 360 76" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {/* pluma */}
        <g transform="translate(250 6) rotate(28)">
          <path d="M8 0 C26 10 30 36 14 62 C10 48 4 30 8 0Z" fill="var(--amb-pluma)" />
          <path d="M8 2 C12 22 13 42 14 62" fill="none" stroke="var(--amb-tinta)" strokeWidth="1.2" />
          {[14, 22, 30, 38, 46].map((y) => <path key={y} d={`M${10 + y / 10} ${y} l9 -5`} stroke="var(--amb-tinta)" strokeOpacity=".35" strokeWidth=".8" />)}
          <path d="M14 62 L15.5 72 L12.5 72 Z" fill="var(--amb-tinta)" />
        </g>
        {/* trazo de tinta */}
        <path d="M24 54 C60 40 84 62 118 48 C140 39 150 56 174 50 C196 44 210 58 232 52" fill="none" stroke="var(--amb-tinta)" strokeWidth="1.6" strokeLinecap="round" opacity=".55" className="trazo" />
        <circle cx="238" cy="54" r="2.2" fill="var(--amb-tinta)" opacity=".6" />
        {/* sobrecito con sello de corazón */}
        <g transform="translate(40 8) rotate(-8)">
          <rect x="0" y="0" width="52" height="36" rx="3" fill="var(--amb-papel)" stroke="var(--amb-tinta)" strokeOpacity=".5" />
          <path d="M1 2 L26 20 L51 2" fill="none" stroke="var(--amb-tinta)" strokeOpacity=".5" />
          <path d="M26 30c-3.4-2.6-6.4-5-6.4-8 0-1.9 1.5-3.4 3.4-3.4 1.3 0 2.4.7 3 1.7.6-1 1.7-1.7 3-1.7 1.9 0 3.4 1.5 3.4 3.4 0 3-3 5.4-6.4 8z" fill="#7a1f2b" />
        </g>
        <path d="M120 16c-1.6-1.2-3-2.3-3-3.7 0-.9.7-1.6 1.6-1.6.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.9 0 1.6.7 1.6 1.6 0 1.4-1.4 2.5-3 3.7z" fill="#b7505f" opacity=".7" />
        <path d="M330 30c-1.6-1.2-3-2.3-3-3.7 0-.9.7-1.6 1.6-1.6.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.9 0 1.6.7 1.6 1.6 0 1.4-1.4 2.5-3 3.7z" fill="#b7505f" opacity=".5" />
      </svg>
    );
  }
  if (tipo === 'nochebuena') {
    // cielo de medianoche con luna y una cuerda de foquitos de colores
    const col = ['#ffcf4d', '#ff5d6c', '#6fd3ff', '#9dff8a', '#ffa64d', '#f2a6ff'];
    return (
      <svg className="guirnalda" viewBox="0 0 360 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <defs><linearGradient id="cieloNoche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14213d" /><stop offset="1" stopColor="#14213d" stopOpacity="0" /></linearGradient></defs>
        <rect width="360" height="70" fill="url(#cieloNoche)" />
        <circle cx="300" cy="22" r="11" fill="#fff4c9" /><circle cx="305" cy="19" r="10" fill="#14213d" />
        {[[30, 12], [80, 30], [150, 10], [210, 26], [250, 8], [340, 34]].map(([x, y], i) => <circle key={i} className="titila" cx={x} cy={y} r="1.3" fill="#fff" style={{ animationDelay: `${i * 0.4}s` }} />)}
        <path d="M-10 26 Q45 52 100 30 T210 32 T370 28" fill="none" stroke="#2a3a2a" strokeWidth="1.4" />
        {Array.from({ length: 13 }, (_, i) => {
          const x = i * 30 + 4; const y = 34 + Math.sin(i * 1.1) * 7;
          return <g key={i} transform={`translate(${x} ${y})`}><rect x="-1.5" y="-3" width="3" height="3" fill="#2a3a2a" /><ellipse className="foquito" cy="4" rx="3.4" ry="5" fill={col[i % 6]} style={{ '--c': col[i % 6], animationDelay: `${(i % 4) * 0.35}s` }} /></g>;
        })}
      </svg>
    );
  }
  if (tipo === 'navidad') {
    const acebo = (x, y, g) => (
      <g transform={`translate(${x} ${y}) rotate(${g})`} key={`${x}`}>
        <path d="M0 0 c4-6 10-4 12-10 c2 6 8 4 12 10 c-4 2-6 6-12 6 c-6 0-8-4-12-6z" fill="#3f6b4a" transform="rotate(-25)" />
        <path d="M0 0 c4-6 10-4 12-10 c2 6 8 4 12 10 c-4 2-6 6-12 6 c-6 0-8-4-12-6z" fill="#2f5a3b" transform="rotate(205)" />
        <circle cx="2" cy="-2" r="3.4" fill="#a3242f" /><circle cx="-4" cy="2" r="3" fill="#b8323c" />
      </g>
    );
    return (
      <svg className="guirnalda" viewBox="0 0 360 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <path d="M-10 14 C80 40 160 6 220 26 C280 44 320 14 370 20" fill="none" stroke="#d6ac78" strokeWidth="1.5" strokeDasharray="2 5" />
        {[[40, 24, 0], [140, 20, 20], [230, 30, -10], [320, 20, 15]].map(([x, y, g]) => acebo(x, y, g))}
      </svg>
    );
  }
  return null;
}
