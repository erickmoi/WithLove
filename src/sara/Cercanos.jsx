import { memoria } from './memoria.js';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, Check, X, Heart, Lock, Video, Mic, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { sonidoTic, sonidoAcierto, sonidoPop, audioCompartido } from './sonido.js';
import { TextoEscrito } from '../adornos.jsx';
import { Incrustado, embedDe } from './Musica.jsx';

// ===== Día 17 · 26 dic · Las voces que te quieren =====

const COLORES = ['#c8553d', '#2f6f8f', '#7a5c99', '#3f8f6b', '#c08a2b', '#b5487a', '#4f6fb5', '#8f5a3c'];
const inicial = (n = '') => (n.trim()[0] || '♥').toUpperCase();
const mmss = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

// Saludo del inicio: líneas "Saludo: …" del mensaje (si no hay, uno por defecto)
export const SALUDO_DEFECTO = [
  'Para este día le pedí algo especial a las personas que más te quieren: que te dejaran un mensajito.',
  'Cada sobre trae un pedacito de todo el cariño que te tienen.',
  'Hoy queremos que sientas, de muchas voces a la vez, lo mucho que te queremos. 💛',
];
export function partirCercanos(texto = '') {
  const saludo = [];
  const resto = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(/^\s*saludo\s*:\s*(.+)$/i);
    if (m) saludo.push(m[1].trim()); else resto.push(l);
  });
  return { saludo: saludo.length ? saludo : SALUDO_DEFECTO, carta: resto.join('\n').trim() };
}

const REACCIONES = ['❤️', '🥹', '😂', '🤗', '🥰'];

// Corazones / emojis que salen volando desde un punto
function Lluvia({ emoji, x, y }) {
  const [p] = useState(() => Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * 360 + Math.random() * 20, d: 50 + Math.random() * 70, s: 18 + Math.random() * 14, t: Math.random() * 0.15 })));
  return createPortal(
    <div className="lluvia-emoji" style={{ left: x, top: y }} aria-hidden="true">
      {p.map((q, i) => <i key={i} style={{ '--a': `${q.a}deg`, '--d': `${q.d}px`, fontSize: q.s, animationDelay: `${q.t}s` }}>{emoji}</i>)}
    </div>,
    document.body,
  );
}
function useLluvia() {
  const [l, setL] = useState([]);
  const lanzar = (emoji, ev) => {
    const r = ev?.currentTarget?.getBoundingClientRect?.();
    const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r ? r.top + r.height / 2 : window.innerHeight / 2;
    const id = Math.random();
    setL((v) => [...v, { id, emoji, x, y }]);
    setTimeout(() => setL((v) => v.filter((z) => z.id !== id)), 1400);
  };
  return [l.map((z) => <Lluvia key={z.id} {...z} />), lanzar];
}

// Al reproducir un mensaje se pausa cualquier canción que esté sonando
function avisarMusica() { window.dispatchEvent(new Event('musica-regalo')); try { audioCompartido().pause(); } catch { /* nada */ } }

// Reproductor de audio con barras que bailan y la foto de la persona
function ReproductorVoz({ src, foto, nombre, color, onTermino }) {
  const ref = useRef();
  const [sonando, setSonando] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const barras = 28;
  function alternar() {
    const a = ref.current;
    if (!a) return;
    if (a.paused) { avisarMusica(); a.play().catch(() => {}); } else a.pause();
  }
  return (
    <div className={`voz ${sonando ? 'sonando' : ''}`} style={{ '--color': color }}>
      <button className="voz-play" onClick={alternar} aria-label={sonando ? 'Pausar' : `Escuchar a ${nombre}`}>
        {foto ? <img src={foto} alt="" /> : <span className="voz-inicial">{inicial(nombre)}</span>}
        <span className="voz-icono">{sonando ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</span>
        <span className="voz-onda" aria-hidden="true" />
      </button>
      <div className="voz-cuerpo">
        <div className="voz-barras" aria-hidden="true">
          {Array.from({ length: barras }, (_, i) => (
            <i key={i} className={dur && i / barras < t / dur ? 'oida' : ''} style={{ '--h': `${30 + ((i * 37) % 60)}%`, animationDelay: `${(i % 7) * 0.09}s` }} />
          ))}
        </div>
        <input type="range" min="0" max={dur || 0} step="0.1" value={t} aria-label="Posición del audio"
          onChange={(e) => { ref.current.currentTime = Number(e.target.value); setT(Number(e.target.value)); }} />
        <span className="voz-tiempo num">{mmss(t)} / {mmss(dur)}</span>
      </div>
      <audio ref={ref} src={src} preload="metadata" playsInline
        onPlay={() => setSonando(true)} onPause={() => setSonando(false)}
        onEnded={() => { setSonando(false); onTermino(); }}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} />
    </div>
  );
}

function Mensaje({ p, i, total, oido, onOido, onCerrar, onIr, reaccion, onReaccionar }) {
  const color = COLORES[i % COLORES.length];
  const [lluvia, lanzar] = useLluvia();
  const toque = useRef(null);
  function abrazo(ev) { sonidoPop?.(); navigator.vibrate?.(12); lanzar('💛', ev); }
  const video = useRef();
  const e = p.enlace ? embedDe(p.enlace) : null;
  useEffect(() => {
    // los videos empiezan solos al abrir (con sonido si el navegador lo permite)
    const v = video.current;
    if (v) { avisarMusica(); v.play().catch(() => {}); }
  }, []);
  return (
    <div className="carta-voz-fondo" role="dialog" aria-label={`Mensaje de ${p.nombre}`} onClick={(ev) => ev.target === ev.currentTarget && onCerrar()}>
      <div className="carta-voz" key={i} style={{ '--color': color }}
        onTouchStart={(ev) => { toque.current = ev.touches[0].clientX; }}
        onTouchEnd={(ev) => { const dx = ev.changedTouches[0].clientX - (toque.current ?? ev.changedTouches[0].clientX); if (Math.abs(dx) > 70 && !ev.target.closest('input,video,iframe')) onIr(dx < 0 ? 1 : -1); toque.current = null; }}>
        {lluvia}
        <span className="cv-numero">{i + 1} de {total}</span>
        <button className="cerrar-carta" onClick={onCerrar} aria-label="Cerrar"><X size={20} /></button>
        <div className="carta-voz-cabeza">
          <button className="cv-foto-btn" onClick={abrazo} aria-label={`Mandarle cariño a ${p.nombre || 'esta persona'}`}>
            {p.foto ? <img className="cv-foto" src={p.foto} alt="" /> : <span className="cv-foto cv-inicial">{inicial(p.nombre)}</span>}
            <span className="cv-foto-pista" aria-hidden="true">💛</span>
          </button>
          <div>
            <p className="cv-nombre">{p.nombre || 'Alguien que te quiere'}</p>
            {p.relacion && <p className="cv-relacion">{p.relacion}</p>}
          </div>
        </div>
        {p.media && p.tipo === 'video' && (
          <div className="cv-video">
            <video ref={video} src={p.media} controls playsInline preload="auto" onPlay={avisarMusica} onEnded={onOido} />
          </div>
        )}
        {p.media && p.tipo === 'audio' && <ReproductorVoz src={p.media} foto={p.foto} nombre={p.nombre} color={color} onTermino={onOido} />}
        {!p.media && e && <div className="cv-enlace" onClick={() => { avisarMusica(); setTimeout(onOido, 4000); }}><Incrustado url={p.enlace} /></div>}
        {!p.media && p.enlace && !e && <a className="btn btn-borde" href={p.enlace} target="_blank" rel="noreferrer" onClick={() => setTimeout(onOido, 1500)}><ExternalLink size={16} aria-hidden="true" /> Ver su mensaje</a>}
        {p.mensaje && <p className="cv-texto">“{p.mensaje}”</p>}
        <div className="cv-reacciones">
          <span>¿Qué te hizo sentir?</span>
          <div>
            {REACCIONES.map((e) => (
              <button key={e} className={reaccion === e ? 'activa' : ''} aria-pressed={reaccion === e} aria-label={`Reaccionar con ${e}`}
                onClick={(ev) => { sonidoPop?.(); navigator.vibrate?.(10); lanzar(e, ev); onReaccionar(e); }}>{e}</button>
            ))}
          </div>
        </div>
        <div className="cv-pie">
          <button className="cv-nav" disabled={i === 0} onClick={() => onIr(-1)} aria-label="Mensaje anterior"><ChevronLeft size={20} /></button>
          {oido ? <span className="cv-oido"><Check size={16} aria-hidden="true" /> Ya lo viste</span> : (
            <button className="btn btn-suave btn-chico" onClick={(ev) => { lanzar('❤️', ev); onOido(); }}><Heart size={15} aria-hidden="true" /> Marcar como visto</button>
          )}
          <button className="cv-nav" disabled={i === total - 1} onClick={() => onIr(1)} aria-label="Siguiente mensaje"><ChevronRight size={20} /></button>
        </div>
      </div>
    </div>
  );
}

export default function Voces({ personas = [], mensaje: textoCompleto, n = 17, vistaPrevia, canje, onCanjear }) {
  const { saludo, carta: mensaje } = partirCercanos(textoCompleto);
  const [reacciones, setReacciones] = useState(() => {
    const r = {};
    String(canje?.pedido || '').replace(/^Reacciones:\s*/, '').split(' · ').forEach((x) => { const k = x.lastIndexOf(' '); if (k > 0) r[x.slice(0, k)] = x.slice(k + 1); });
    return r;
  });
  function reaccionar(p, e) {
    const nombre = p.nombre || 'Alguien';
    const nuevas = { ...reacciones, [nombre]: e };
    setReacciones(nuevas);
    if (onCanjear && !vistaPrevia) onCanjear({ pedido: `Reacciones: ${Object.entries(nuevas).map(([k, v]) => `${k} ${v}`).join(' · ')}`, cambiar: true }).catch(() => {});
  }
  const clave = `adviento-voces-${n}`;
  const [oidos, setOidos] = useState(() => { if (vistaPrevia) return []; try { return JSON.parse(memoria.getItem(clave) || '[]'); } catch { return []; } });
  const [abierta, setAbierta] = useState(-1);
  const [abriendo, setAbriendo] = useState(-1);
  const [verFinal, setVerFinal] = useState(false);
  const final = useRef();
  const total = personas.length;
  const todos = total > 0 && personas.every((_, i) => oidos.includes(i));

  useEffect(() => { if (!vistaPrevia) try { memoria.setItem(clave, JSON.stringify(oidos)); } catch { /* nada */ } }, [oidos]);

  function abrir(i) {
    sonidoPop?.();
    setAbriendo(i);
    setTimeout(() => { setAbriendo(-1); setAbierta(i); }, 650);
  }
  function marcar(i) {
    if (oidos.includes(i)) return;
    const nuevos = [...oidos, i];
    setOidos(nuevos);
    if (personas.every((_, k) => nuevos.includes(k))) {
      sonidoAcierto();
      setTimeout(() => { setAbierta(-1); setVerFinal(true); setTimeout(() => final.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120); }, 900);
    }
  }

  if (total === 0) return <TextoEscrito texto={mensaje} className="mensaje" firma="Con amor, Erick" />;

  return (
    <section className="voces" aria-label="Mensajes de tu gente">
      <div className="saludo-voces">
        <div className="saludo-fotos" aria-hidden="true">
          {personas.slice(0, 6).map((p, i) => (
            <span key={i} style={{ '--i': i, '--color': COLORES[i % COLORES.length] }}>{p.foto ? <img src={p.foto} alt="" /> : inicial(p.nombre)}</span>
          ))}
          {total > 6 && <span className="mas" style={{ '--i': 6 }}>+{total - 6}</span>}
        </div>
        {saludo.map((l, i) => <p key={i} className="saludo-linea" style={{ animationDelay: `${0.5 + i * 0.7}s` }}>{l}</p>)}
      </div>
      <div className="buzon-escena">
        <svg className="buzon" viewBox="0 0 160 130" aria-hidden="true">
          <rect x="74" y="70" width="10" height="60" rx="2" fill="#6b4a33" />
          <path d="M30 40a30 30 0 0 1 60 0v42H30z" fill="#c8553d" />
          <path d="M60 40a30 30 0 0 1 60 0v42H60z" fill="#e06a4f" />
          <path d="M30 40a30 30 0 0 1 30-30h30a30 30 0 0 0-30 30z" fill="#a8432f" />
          <rect x="90" y="55" width="22" height="6" rx="3" fill="#7d2f20" />
          <g className="banderita"><rect x="121" y="30" width="4" height="40" fill="#5c3b25" /><rect x="125" y="30" width="20" height="13" rx="2" fill="#f5c443" /></g>
        </svg>
        {personas.slice(0, 8).map((_, i) => (
          <svg key={i} className="sobre-vuela" style={{ '--i': i, '--x': `${(i % 4) * 22 - 33}px` }} viewBox="0 0 40 28" aria-hidden="true">
            <rect width="40" height="28" rx="3" fill="#fffaf0" stroke="#e8d9c4" />
            <path d="M1 2l19 14L39 2" fill="none" stroke="#d9c4a8" strokeWidth="1.6" />
            <circle cx="20" cy="17" r="4" fill={COLORES[i % COLORES.length]} />
          </svg>
        ))}
        <p className="eyebrow">Llegaron {total} {total === 1 ? 'mensaje' : 'mensajes'} para ti</p>
        <p className="buzon-sub">De la gente que más te quiere. Toca cada sobre para abrirlo.</p>
        <div className="progreso-voces" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={oidos.length} aria-label="Mensajes vistos">
          {personas.map((_, i) => <Heart key={i} size={18} className={oidos.includes(i) ? 'lleno' : ''} fill={oidos.includes(i) ? 'currentColor' : 'none'} aria-hidden="true" />)}
          <span className="num">{oidos.length}/{total}</span>
        </div>
      </div>

      <ul className="sobres-voces">
        {personas.map((p, i) => {
          const color = COLORES[i % COLORES.length];
          const Tipo = p.tipo === 'audio' ? Mic : Video;
          return (
            <li key={i} style={{ animationDelay: `${0.15 + i * 0.09}s` }}>
              <button className={`sobre-voz ${abriendo === i ? 'abriendo' : ''} ${oidos.includes(i) ? 'oido' : ''}`} style={{ '--color': color }} onClick={() => abrir(i)} aria-label={`Abrir el mensaje de ${p.nombre || 'alguien'}${p.relacion ? `, ${p.relacion}` : ''}`}>
                <span className="sv-solapa" aria-hidden="true" />
                <span className="sv-carta" aria-hidden="true">{p.foto ? <img src={p.foto} alt="" /> : <span>{inicial(p.nombre)}</span>}</span>
                <span className="sv-cuerpo" aria-hidden="true" />
                <span className="sv-lacre" aria-hidden="true">{oidos.includes(i) ? <Check size={14} /> : inicial(p.nombre)}</span>
                <span className="sv-texto">
                  <strong>{p.nombre || 'Alguien'}</strong>
                  {p.relacion && <small>{p.relacion}</small>}
                </span>
                {(p.media || p.enlace) && <span className="sv-tipo" aria-hidden="true"><Tipo size={12} /></span>}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="final-voces" ref={final}>
        {todos || verFinal ? (
          <div className="carta-erick">
            <div className="abrazo-grupal" aria-hidden="true">
              <span className="abrazo-centro">🤗</span>
              {personas.slice(0, 10).map((p, i, arr) => (
                <span key={i} className="abrazo-foto" style={{ '--a': `${(i / arr.length) * 360}deg`, '--color': COLORES[i % COLORES.length], animationDelay: `${i * 0.08}s` }}>{p.foto ? <img src={p.foto} alt="" /> : inicial(p.nombre)}</span>
              ))}
            </div>
            <p className="abrazo-texto">Todos te mandamos un abrazo enorme 💛</p>
            <p className="eyebrow">Y el último mensaje…</p>
            <TextoEscrito texto={mensaje} className="mensaje" firma="Con amor, Erick" posdata="P. D. De todos ellos, yo soy el que más te quiere." />
          </div>
        ) : (
          <button className="candado-final" onClick={() => { sonidoTic(); setVerFinal(true); }}>
            <Lock size={18} aria-hidden="true" />
            <span><strong>Hay un mensaje más, el mío</strong><small>Se abre cuando veas todos ({oidos.length}/{total}) · o tócalo para abrirlo ya</small></span>
          </button>
        )}
      </div>

      {abierta >= 0 && createPortal(<Mensaje p={personas[abierta]} i={abierta} total={total} oido={oidos.includes(abierta)} onOido={() => marcar(abierta)} onCerrar={() => setAbierta(-1)}
        onIr={(d) => { const k = abierta + d; if (k >= 0 && k < total) { sonidoTic(); setAbierta(k); } }}
        reaccion={reacciones[personas[abierta].nombre || 'Alguien']} onReaccionar={(e) => reaccionar(personas[abierta], e)} />, document.body)}
    </section>
  );
}
