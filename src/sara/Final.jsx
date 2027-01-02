import { useEffect, useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { api } from '../api.js';
import { ambienteDe } from './Ambiente.jsx';
import { sonidoTic, sonidoCampanas, sonidoAcierto, sonidoPapel } from './sonido.js';
import { FuegosArtificiales } from './Nochebuena.jsx';
import { partirPrefijos } from './prefijos.js';

// ===== Día 30 · 8 ene · El gran final: la película de los 30 sobres, la carta final y el último sobre dorado =====

export const SORPRESA_DEFECTO = 'Este calendario se acaba, pero lo nuestro apenas empieza. Tu último regalo no cabe en la pantalla: te lo doy en persona, con el abrazo más largo del año. 💛';
export const partirFinal = (texto) => {
  const r = partirPrefijos(texto, ['Sorpresa']);
  return { sorpresa: r.Sorpresa.join('\n') || SORPRESA_DEFECTO, nota: r.nota };
};

const EMOJI = {
  clasico: '💌', flores: '💐', carta: '✉️', musica: '🎶', tratamiento: '💊', tiempo: '⏳', razones: '💭', masaje: '💆‍♀️', playlist: '🎧', cine: '🎬', gracias: '🏮', trivia: '❓', desayuno: '🥞', estrellas: '🌌', cuando: '💌', gatitos: '🐾', nochebuena: '🧦', navidad: '🎄', cercanos: '👨‍👩‍👧', cafe: '☕', planes: '🗓️', deseos: '🎋', premios: '🏆', anio: '📸', anonuevo: '🍇', radio: '📻', frasco: '🫙', pedicura: '💅', rasca: '🪙', reyes: '👑', salon: '💇‍♀️', final: '🎆',
};
const fechaBonita = (f) => { try { return new Date(`${f}T12:00:00`).toLocaleDateString('es-SV', { day: 'numeric', month: 'short' }).replace('.', ''); } catch { return ''; } };

function useContador(hasta, dur = 1400) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf; const t0 = performance.now();
    const paso = (t) => { const p = Math.min(1, (t - t0) / dur); setV(Math.round(hasta * (1 - (1 - p) ** 3))); if (p < 1) raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [hasta, dur]);
  return v;
}

export function PeliculaSobres({ n = 30 }) {
  const [dias, setDias] = useState(null);
  const [actual, setActual] = useState(-1);
  const [rodando, setRodando] = useState(false);
  const t = useRef(null);
  useEffect(() => {
    api('sara', '/calendario').then((d) => setDias(d.dias.slice(0, n))).catch(() => setDias(Array.from({ length: n }, (_, i) => ({ n: i + 1 }))));
  }, [n]);
  useEffect(() => {
    if (!rodando || !dias) return undefined;
    t.current = setInterval(() => {
      setActual((a) => {
        const k = a + 1;
        if (k >= dias.length) { clearInterval(t.current); setRodando(false); sonidoCampanas(); return dias.length - 1; }
        sonidoTic(); return k;
      });
    }, 1100);
    return () => clearInterval(t.current);
  }, [rodando, dias]);
  const cuadros = dias || [];
  const D = actual >= 0 ? cuadros[actual] : null;
  const total = useContador(cuadros.length || n);
  return (
    <div className="pelicula">
      <p className="pelicula-titulo">{total} sobres, una historia</p>
      <div className="pantalla-pelicula" aria-live="polite">
        {D ? (
          <div className="cuadro-grande" key={actual}>
            <span className="cg-emoji" aria-hidden="true">{EMOJI[ambienteDe(D.n, D.ambiente)] || '💌'}</span>
            <span className="cg-dia">Sobre {D.n}{D.fecha ? ` · ${fechaBonita(D.fecha)}` : ''}</span>
            <span className="cg-titulo">{D.titulo || 'Un día nuestro'}</span>
          </div>
        ) : (
          <button className="play-pelicula" onClick={() => { sonidoPapel(); setActual(-1); setRodando(true); }} disabled={!dias}>
            <Play size={34} aria-hidden="true" /><span>Ver nuestra película</span>
          </button>
        )}
        <div className="barra-pelicula" aria-hidden="true"><span style={{ width: `${cuadros.length ? ((actual + 1) / cuadros.length) * 100 : 0}%` }} /></div>
      </div>
      {D && <button className="btn btn-borde btn-chico centrado" onClick={() => setRodando((r) => !r)}>{rodando ? <><Pause size={14} aria-hidden="true" /> Pausar</> : <><Play size={14} aria-hidden="true" /> {actual >= cuadros.length - 1 ? 'Ver otra vez' : 'Seguir'}</>}</button>}
      <div className="tira-pelicula" aria-label="Todos los sobres">
        <div className="tira-mov">
          {[...cuadros, ...cuadros].map((d, i) => (
            <button key={i} className={`mini-cuadro ${actual === i % (cuadros.length || 1) ? 'activo' : ''}`} onClick={() => { setRodando(false); setActual(i % cuadros.length); sonidoTic(); }} aria-label={`Sobre ${d.n}: ${d.titulo || ''}`} tabIndex={i < cuadros.length ? 0 : -1}>
              <span aria-hidden="true">{EMOJI[ambienteDe(d.n, d.ambiente)] || '💌'}</span><small>{d.n}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SobreDorado({ sorpresa, fisico }) {
  const [abierto, setAbierto] = useState(false);
  const [fuegos, setFuegos] = useState(false);
  function abrir() {
    if (abierto) { setFuegos(true); return; }
    setAbierto(true); sonidoAcierto(); setTimeout(sonidoCampanas, 400); navigator.vibrate?.([30, 60, 30, 60, 90]);
    setTimeout(() => setFuegos(true), 900);
  }
  return (
    <div className="sobre-dorado-zona">
      <p className="sd-pregunta">¿Y ahora qué?</p>
      <button className={`sobre-dorado ${abierto ? 'abierto' : ''}`} onClick={abrir} aria-label={abierto ? 'Ver los fuegos otra vez' : 'Abrir el último sobre dorado'}>
        <span className="sd-solapa" aria-hidden="true" />
        <span className="sd-cuerpo" aria-hidden="true" />
        <span className="sd-lacre" aria-hidden="true">♥</span>
        <span className="sd-carta">
          {fisico?.imagen && <img src={fisico.imagen} alt="" />}
          <span>{fisico?.pista || sorpresa}</span>
        </span>
      </button>
      <p className="sd-pista">{abierto ? 'Toca el sobre para ver los fuegos otra vez ✨' : 'El último sobre. Tócalo cuando estés lista 💛'}</p>
      {fuegos && <FuegosArtificiales texto="Gracias por este diciembre, mi amor 💛" onFin={() => setFuegos(false)} />}
    </div>
  );
}
