import { memoria } from './memoria.js';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { sonidoTic, sonidoPop, sonidoAcierto, sonidoCampanas, sonidoAplausos } from './sonido.js';

// ===== Día 16 · 25 dic · "Esto o aquello": preguntas rápidas (algunas para despistar) y al final, un viajecito =====
const PREGUNTAS = [
  ['¿Playa o montaña?', ['🏖️', 'Playa'], ['🏔️', 'Montaña']],
  ['¿Chocolate caliente o helado?', ['☕', 'Chocolate caliente'], ['🍦', 'Helado']],
  ['¿Frío rico o calorcito?', ['🧣', 'Frío rico'], ['☀️', 'Calorcito']],
  ['¿Películas navideñas o de terror?', ['🎄', 'Navideñas'], ['👻', 'De terror']],
  ['¿Hotel cómodo o cabaña/glamping?', ['🛏️', 'Hotel cómodo'], ['⛺', 'Cabaña o glamping']],
  ['¿Gatos o perros?', ['🐱', 'Gatos'], ['🐶', 'Perros']],
  ['¿Piscina o río/lago?', ['🏊', 'Piscina'], ['🛶', 'Río o lago']],
  ['¿Plan tranquilo o aventura?', ['📖', 'Tranquilo'], ['🧗', 'Aventura']],
  ['¿Amanecer o atardecer?', ['🌅', 'Amanecer'], ['🌇', 'Atardecer']],
  ['¿Spa y masajes o caminata y naturaleza?', ['💆‍♀️', 'Spa y masajes'], ['🥾', 'Caminata']],
  ['¿Pupusas o sushi?', ['🫓', 'Pupusas'], ['🍣', 'Sushi']],
  ['¿Restaurante bonito o cocinar juntos?', ['🍽️', 'Restaurante'], ['🍳', 'Cocinar juntos']],
  ['¿Una noche o un fin de semana?', ['🌙', 'Una noche'], ['📅', 'Fin de semana']],
  ['¿Tráfico con buena música o madrugar sin tráfico?', ['🎶', 'Tráfico con música'], ['⏰', 'Madrugar']],
  ['¿Qué mes te queda mejor?', ['❄️', 'Enero'], ['💘', 'Febrero'], ['🌼', 'Marzo']],
];

const guardado = (k) => { try { return memoria.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { memoria.setItem(k, v); } catch { /* nada */ } };

function Confeti() {
  const [p] = useState(() => Array.from({ length: 60 }, (_, i) => ({ x: Math.random() * 100, d: Math.random() * 0.8, r: Math.random() * 360, c: ['#c8323c', '#2f6b4f', '#e9c46a', '#ffffff', '#6fd3ff'][i % 5], s: 6 + Math.random() * 7 })));
  return createPortal(<div className="confeti-viaje" aria-hidden="true">{p.map((q, i) => <i key={i} style={{ left: `${q.x}%`, animationDelay: `${q.d}s`, background: q.c, width: q.s, height: q.s * 0.5, '--r': `${q.r}deg` }} />)}</div>, document.body);
}

export default function PreguntasViaje({ canje, onCanjear, vistaPrevia, n = 16 }) {
  const clave = `adviento-viaje-${n}`;
  const [i, setI] = useState(() => (canje?.pedido ? PREGUNTAS.length : 0));
  const [resp, setResp] = useState([]);
  const [fase, setFase] = useState(canje?.pedido ? 'revelado' : guardado(clave) ? 'revelado' : 'intro');
  const [error, setError] = useState('');
  const [confeti, setConfeti] = useState(false);

  async function elegir(op) {
    sonidoPop(i); navigator.vibrate?.(10);
    const nuevas = [...resp, `${PREGUNTAS[i][0].replace(/[¿?]/g, '')}: ${op[1]}`];
    setResp(nuevas);
    if (i + 1 < PREGUNTAS.length) { setI(i + 1); return; }
    setFase('calculando');
    try { await onCanjear({ pedido: nuevas.join(' · '), cambiar: true }); } catch (e) { setError(e.message); }
    setTimeout(() => {
      setFase('revelado'); guardar(clave, '1'); setConfeti(true);
      sonidoAcierto(); setTimeout(sonidoCampanas, 300); setTimeout(() => sonidoAplausos(0.7), 600);
      navigator.vibrate?.([30, 50, 30, 50, 90]);
      setTimeout(() => setConfeti(false), 4500);
    }, 2600);
  }

  if (fase === 'intro') {
    return (
      <div className="viaje-quiz intro">
        <p className="eyebrow">Tu regalo de Navidad</p>
        <p className="viaje-titulo">Antes de abrirlo… responde rapidito 🎁</p>
        <p className="viaje-sub">{PREGUNTAS.length} preguntas de “esto o aquello”. Sin pensarlo mucho: lo primero que sientas.</p>
        <button className="btn btn-viaje ancho" onClick={() => { sonidoTic(); setFase('preguntas'); }}>Empezar ✨</button>
        {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
      </div>
    );
  }
  if (fase === 'preguntas') {
    const [q, ...ops] = PREGUNTAS[i];
    return (
      <div className="viaje-quiz">
        <div className="viaje-barra" aria-hidden="true"><span style={{ width: `${(i / PREGUNTAS.length) * 100}%` }} /></div>
        <p className="viaje-cuenta">{i + 1} de {PREGUNTAS.length}</p>
        <div className="viaje-carta" key={i}>
          <p className="viaje-pregunta">{q}</p>
          <div className={`viaje-ops ops-${ops.length}`}>
            {ops.map((op) => (
              <button key={op[1]} className="viaje-op" onClick={() => elegir(op)}>
                <span aria-hidden="true">{op[0]}</span>{op[1]}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (fase === 'calculando') {
    return (
      <div className="viaje-quiz calculando" aria-live="polite">
        <div className="maleta-gira" aria-hidden="true">🎁</div>
        <p className="viaje-titulo">Envolviendo tu regalo…</p>
        <p className="viaje-sub">Con todo lo que respondiste 🤫</p>
      </div>
    );
  }
  return (
    <div className="viaje-quiz revelado">
      {confeti && <Confeti />}
      <p className="eyebrow">Tu regalo de Navidad es…</p>
      <div className="pase-abordar">
        <div className="pase-cabeza"><span>✈️ PASE DE ABORDAR</span><span>N° 2512</span></div>
        <p className="pase-grande">¡Un viajecito para los dos!</p>
        <div className="pase-datos">
          <div><small>Pasajera</small><strong>Sara</strong></div>
          <div><small>Acompañante</small><strong>Erick</strong></div>
          <div><small>Destino</small><strong className="destino-sorpresa">✨ Sorpresa ✨</strong></div>
          <div><small>Pagado por</small><strong>Erick 💛</strong></div>
        </div>
        <div className="pase-corte" aria-hidden="true" />
        <p className="pase-pie">Tus respuestas me ayudan a planearlo. El destino y la fecha te los cuento pronto… o te los sorprendo.</p>
        <div className="pase-barras" aria-hidden="true" />
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
