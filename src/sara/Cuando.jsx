import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, Heart } from 'lucide-react';
import { TextoEscrito } from '../adornos.jsx';
import { Incrustado } from './Musica.jsx';
import { emocionDe } from './emociones.js';
import { sonidoTic, sonidoAcierto, sonidoPop } from './sonido.js';

// ===== Día 13 · Ábrelo cuando… =====

// Fondo de clima de cada carta (lluvia, tormenta, sol, luna, hojas, noche, brillo, corazones)
function Clima({ tipo, calma }) {
  const gotas = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ left: (i * 37) % 100, d: (i % 10) * 0.12, dur: 0.6 + (i % 5) * 0.12 })), []);
  const cosas = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ left: (i * 29) % 96, top: (i * 41) % 70, d: (i % 7) * 0.4, s: 0.7 + (i % 4) * 0.2 })), []);
  return (
    <div className={`clima clima-${tipo} ${calma ? 'calma' : ''}`} aria-hidden="true">
      {tipo === 'lluvia' && <>
        <div className="nube-gris n1" /><div className="nube-gris n2" />
        {gotas.map((g, i) => <i key={i} className="gota" style={{ left: `${g.left}%`, animationDelay: `${g.d}s`, animationDuration: `${g.dur}s` }} />)}
        <div className="sol-sale" />
        <svg className="arcoiris" viewBox="0 0 200 100">{['#ff6b6b', '#ffb36b', '#ffe36b', '#7bdc8c', '#6bb8ff', '#9a7bff'].map((c, i) => <path key={c} d={`M${10 + i * 7} 100 A${90 - i * 7} ${90 - i * 7} 0 0 1 ${190 - i * 7} 100`} fill="none" stroke={c} strokeWidth="7" style={{ animationDelay: `${i * 0.12}s` }} />)}</svg>
      </>}
      {tipo === 'tormenta' && <>
        <div className="nube-oscura n1" /><div className="nube-oscura n2" /><div className="nube-oscura n3" />
        <div className="rayo" />
        <div className="cielo-calmo" />
      </>}
      {tipo === 'sol' && <div className="sol-grande"><i /></div>}
      {(tipo === 'luna' || tipo === 'noche') && <>
        {cosas.map((c, i) => <i key={i} className="estrellita" style={{ left: `${c.left}%`, top: `${c.top}%`, animationDelay: `${c.d}s`, transform: `scale(${c.s})` }} />)}
        <div className="luna-carta" />
      </>}
      {tipo === 'hojas' && cosas.map((c, i) => <i key={i} className="hoja-cae" style={{ left: `${c.left}%`, animationDelay: `${c.d * 1.5}s` }}>🍃</i>)}
      {tipo === 'brillo' && cosas.map((c, i) => <i key={i} className="destello-carta" style={{ left: `${c.left}%`, top: `${c.top}%`, animationDelay: `${c.d}s` }}>✦</i>)}
      {(tipo === 'corazones' || tipo === 'luna') && cosas.slice(0, 8).map((c, i) => <i key={`h${i}`} className="corazon-sube" style={{ left: `${c.left}%`, animationDelay: `${c.d * 1.4}s` }}>♥</i>)}
    </div>
  );
}

// La interacción de cada emoción
function Accion({ e, onCalma }) {
  const [estado, setEstado] = useState(0);
  const [fase, setFase] = useState('');
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const despues = (ms, fn) => timers.current.push(setTimeout(fn, ms));

  if (e.clima === 'tormenta') {
    const faltan = 3 - estado;
    return (
      <button className="accion-carta" onClick={() => { if (estado >= 3) return; sonidoPop?.(); const n = estado + 1; setEstado(n); if (n >= 3) { onCalma(); sonidoAcierto(); } }}>
        {estado >= 3 ? '🌤️ Ya pasó la tormenta' : `💨 ${e.accion} (${faltan})`}
      </button>
    );
  }
  if (e.clima === 'hojas') {
    function respirar() {
      if (fase) return;
      sonidoTic();
      let t = 0;
      for (let c = 0; c < 3; c++) {
        despues(t, () => setFase('inhala')); t += 4000;
        despues(t, () => setFase('sosten')); t += 2000;
        despues(t, () => setFase('exhala')); t += 6000;
      }
      despues(t, () => { setFase('listo'); onCalma(); sonidoAcierto(); });
    }
    const textos = { inhala: 'Inhala…', sosten: 'Sostén', exhala: 'Exhala despacito…', listo: 'Muy bien. Ya estás mejor 💚' };
    return (
      <div className="respira">
        <button className={`circulo-respira ${fase}`} onClick={respirar} aria-live="polite">
          <span>{fase ? textos[fase] : e.accion}</span>
        </button>
        {!fase && <small>3 respiraciones juntos (40 segundos)</small>}
      </div>
    );
  }
  if (e.clima === 'noche') {
    return (
      <div className="ovejas">
        <div className="cerca" aria-hidden="true">{estado > 0 && <span key={estado} className="oveja">🐑</span>}</div>
        <button className="accion-carta" onClick={() => { sonidoTic(); const n = estado + 1; setEstado(n); if (n === 7) onCalma(); }}>
          {estado >= 7 ? `😴 ${estado} ovejitas… ya, a dormir` : `${e.accion}: ${estado}`}
        </button>
      </div>
    );
  }
  if (e.clima === 'brillo') {
    const palabras = ['valiente', 'inteligente', 'hermosa', 'capaz', 'fuerte', 'única', 'suficiente'];
    return (
      <div className="espejo">
        {estado ? <div className="espejo-marco">{palabras.map((p, i) => <span key={p} style={{ animationDelay: `${i * 0.45}s` }}>{p}</span>)}</div> : (
          <button className="accion-carta" onClick={() => { sonidoAcierto(); setEstado(1); onCalma(); }}>🪞 {e.accion}</button>
        )}
      </div>
    );
  }
  // lluvia, sol, luna, corazones: un toque
  return (
    <button className={`accion-carta ${estado ? 'hecho' : ''}`} onClick={() => { sonidoAcierto(); setEstado((x) => x + 1); onCalma(); }}>
      {e.clima === 'lluvia' ? (estado ? '🌈 Ahí está tu arcoíris' : `☀️ ${e.accion}`) : e.clima === 'luna' ? (estado ? `🤗 Abrazo enviado ×${estado}` : `🤗 ${e.accion}`) : e.clima === 'sol' ? `🎉 ${e.accion}` : `💗 ${e.accion}`}
      {estado > 0 && <span className="lluvia-chispas" key={estado} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--a': `${i * 30}deg`, '--c': ['#ffcf4d', '#ff7aa2', '#7fd3ff', '#9dff8a'][i % 4] }} />)}</span>}
    </button>
  );
}

function CartaAbierta({ c, onCerrar }) {
  const e = emocionDe(c.emocion);
  const [calma, setCalma] = useState(false);
  const titulo = c.emocion === 'otra' ? (c.titulo || e.cuando) : e.cuando;
  return (
    <div className={`carta-cuando-fondo clima-fondo-${e.clima} ${calma ? 'calma' : ''}`} style={{ '--color': e.color }} role="dialog" aria-label={`Carta: ábrelo ${titulo}`}>
      <Clima tipo={e.clima} calma={calma} />
      <button className="cerrar-carta claro" onClick={onCerrar} aria-label="Cerrar carta"><X size={20} /></button>
      <div className="carta-cuando">
        <div className="sobre-abre" aria-hidden="true"><span className="sa-solapa" /><span className="sa-cuerpo" /><span className="sa-emoji">{e.emoji}</span></div>
        <div className="papel-cuando">
          <p className="eyebrow">Ábrelo {titulo}</p>
          <TextoEscrito texto={c.texto} className="mensaje" firma="Con amor, Erick" />
          {c.cancion && <div className="cancion-cuando"><Incrustado url={c.cancion} /></div>}
          <Accion e={e} onCalma={() => setCalma(true)} />
        </div>
      </div>
    </div>
  );
}

export default function AbreloCuando({ cartas = [], mensaje, abiertas = {}, n = 13, vistaPrevia, onAbrir }) {
  const [abierta, setAbierta] = useState(-1);
  const [vistas, setVistas] = useState(() => new Set(Object.keys(abiertas)));
  function abrir(i) {
    sonidoPop?.();
    navigator.vibrate?.(12);
    setAbierta(i);
    const id = cartas[i].emocion;
    setVistas((v) => new Set([...v, id]));
    if (!vistaPrevia) onAbrir?.(id).catch(() => {});
  }
  if (!cartas.length) return <TextoEscrito texto={mensaje} className="mensaje" firma="Con amor, Erick" />;
  return (
    <section className="abrelo" aria-label="Cartas para abrir cuando las necesites">
      {mensaje && <div className="intro-cuando"><TextoEscrito texto={mensaje} className="mensaje" /></div>}
      <p className="pregunta-cuando">¿Cómo te sientes hoy?</p>
      <ul className="cartas-cuando">
        {cartas.map((c, i) => {
          const e = emocionDe(c.emocion);
          const titulo = c.emocion === 'otra' ? (c.titulo || e.cuando) : e.cuando;
          const vista = vistas.has(c.emocion);
          return (
            <li key={i} style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
              <button className={`carta-emocion clima-mini-${e.clima} ${vista ? 'vista' : ''}`} style={{ '--color': e.color }} onClick={() => abrir(i)}>
                <span className="ce-emoji" aria-hidden="true">{e.emoji}</span>
                <span className="ce-abrelo">Ábrelo</span>
                <span className="ce-cuando">{titulo}</span>
                {vista && <span className="ce-vista"><Check size={12} aria-hidden="true" /> leída</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="nota-cuando"><Heart size={14} fill="currentColor" aria-hidden="true" /> Estas cartas se quedan aquí para siempre. Vuelve cuando las necesites.</p>
      {abierta >= 0 && createPortal(<CartaAbierta c={cartas[abierta]} onCerrar={() => setAbierta(-1)} />, document.body)}
    </section>
  );
}
