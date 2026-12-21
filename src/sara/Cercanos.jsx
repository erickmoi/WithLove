import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, Check, X, Heart, Lock, Video, Mic, ExternalLink } from 'lucide-react';
import { sonidoTic, sonidoAcierto, sonidoPop, audioCompartido } from './sonido.js';
import { TextoEscrito } from '../adornos.jsx';
import { Incrustado, embedDe } from './Musica.jsx';

// ===== Día 17 · 26 dic · Las voces que te quieren =====

const COLORES = ['#c8553d', '#2f6f8f', '#7a5c99', '#3f8f6b', '#c08a2b', '#b5487a', '#4f6fb5', '#8f5a3c'];
const inicial = (n = '') => (n.trim()[0] || '♥').toUpperCase();
const mmss = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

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

function Mensaje({ p, i, oido, onOido, onCerrar }) {
  const color = COLORES[i % COLORES.length];
  const video = useRef();
  const e = p.enlace ? embedDe(p.enlace) : null;
  useEffect(() => {
    // los videos empiezan solos al abrir (con sonido si el navegador lo permite)
    const v = video.current;
    if (v) { avisarMusica(); v.play().catch(() => {}); }
  }, []);
  return (
    <div className="carta-voz-fondo" role="dialog" aria-label={`Mensaje de ${p.nombre}`} onClick={(ev) => ev.target === ev.currentTarget && onCerrar()}>
      <div className="carta-voz" style={{ '--color': color }}>
        <button className="cerrar-carta" onClick={onCerrar} aria-label="Cerrar"><X size={20} /></button>
        <div className="carta-voz-cabeza">
          {p.foto ? <img className="cv-foto" src={p.foto} alt="" /> : <span className="cv-foto cv-inicial">{inicial(p.nombre)}</span>}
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
        <div className="cv-pie">
          {oido ? <span className="cv-oido"><Check size={16} aria-hidden="true" /> Ya lo viste</span> : (
            <button className="btn btn-suave btn-chico" onClick={onOido}><Heart size={15} aria-hidden="true" /> Marcar como visto</button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Voces({ personas = [], mensaje, n = 17, vistaPrevia }) {
  const clave = `adviento-voces-${n}`;
  const [oidos, setOidos] = useState(() => { if (vistaPrevia) return []; try { return JSON.parse(localStorage.getItem(clave) || '[]'); } catch { return []; } });
  const [abierta, setAbierta] = useState(-1);
  const [abriendo, setAbriendo] = useState(-1);
  const [verFinal, setVerFinal] = useState(false);
  const final = useRef();
  const total = personas.length;
  const todos = total > 0 && personas.every((_, i) => oidos.includes(i));

  useEffect(() => { if (!vistaPrevia) try { localStorage.setItem(clave, JSON.stringify(oidos)); } catch { /* nada */ } }, [oidos]);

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

      {abierta >= 0 && createPortal(<Mensaje p={personas[abierta]} i={abierta} oido={oidos.includes(abierta)} onOido={() => marcar(abierta)} onCerrar={() => setAbierta(-1)} />, document.body)}
    </section>
  );
}
