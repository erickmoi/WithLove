import { memoria } from './memoria.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, ChevronRight, Gift, Trophy } from 'lucide-react';
import { sonidoAcierto, sonidoFallo, sonidoAplausos, sonidoTic } from './sonido.js';

// ===== ¿Cuánto me conoces? — concurso de TV =====
// Formato del mensaje (lo escribe Erick en el panel):
//   bienvenida…            (todo lo que va antes de ---)
//   ---
//   ¿Pregunta?
//   * opción correcta
//   - otra opción
//   > comentario de Erick (sale al responder)
//   Premio: …   ·   Meta: 7

const FORMAS = ['◆', '●', '▲', '■'];
const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Acepta varias formas de escribir (también lo que el iPhone cambia solo, como "---" → "—").
const SEPARADOR = /^(?:[-_=~*]{3,}|[—–][-—–]*|-{2,}[—–]?)$/;
const MARCA_INICIO = /^(?:\[[xX✓✔]\]|[*✓✔✅☑]|\(x\))\s*/u;
const VINETA = /^(?:[-–—•·▪◦]|\[\s?\]|[a-fA-F][).:-]|\(\s?[a-fA-F]\s?\))\s*/u;
const MARCA_FINAL = /\s*(?:\(\s*correct[ao]\s*\)|←.*correct[ao].*|✓|✔|✅|\*|\(x\))\s*$/iu;

export function partirTrivia(texto = '') {
  const lineas = String(texto).replace(/\r/g, '').split('\n').map((l) => l.trim());
  let intro = [];
  let resto = lineas;
  const sep = lineas.findIndex((l) => SEPARADOR.test(l));
  if (sep >= 0) { intro = lineas.slice(0, sep).filter(Boolean); resto = lineas.slice(sep + 1); }
  const preguntas = [];
  let premio = '';
  let meta = 0;
  let actual = null;
  for (const l of resto) {
    if (!l) continue;
    let m;
    if ((m = l.match(/^premio(?:\s+mayor)?\s*[:=-]\s*(.+)$/i))) { premio = m[1]; continue; }
    if ((m = l.match(/^meta\s*[:=-]\s*(\d+)/i))) { meta = Number(m[1]); continue; }
    if (actual && (m = l.match(/^(?:respuesta(?:\s+correcta)?|correcta)\s*[:=-]\s*(.+)$/i))) { actual.clave = m[1].trim(); continue; }
    if (actual && (m = l.match(/^(?:>|(?:comentario|nota|erick dice)\s*:)\s*(.+)$/i))) { actual.nota = m[1]; continue; }
    const marcadaInicio = MARCA_INICIO.test(l);
    if (actual && (marcadaInicio || VINETA.test(l))) {
      let t = l.replace(MARCA_INICIO, '');
      const letra = (l.match(/^\(?\s?([a-fA-F])\s?[).:-]/) || [])[1];
      t = t.replace(VINETA, '');
      const marcadaFinal = MARCA_FINAL.test(t);
      t = t.replace(MARCA_FINAL, '').trim();
      if (t) actual.opciones.push({ t, ok: marcadaInicio || marcadaFinal, letra: letra?.toLowerCase() });
      continue;
    }
    actual = { q: l.replace(/^(?:pregunta\s*\d*\s*[:.)-]?|p\d+\s*[:.)-]|\d+\s*[.):-])\s*/i, '').trim() || l, opciones: [], nota: '' };
    preguntas.push(actual);
  }
  // Las "preguntas" sin opciones antes de la primera de verdad eran parte de la bienvenida
  const primera = preguntas.findIndex((p) => p.opciones.length >= 2);
  if (sep < 0 && primera > 0) intro = preguntas.slice(0, primera).map((p) => p.q);
  const validas = preguntas
    .filter((p) => p.opciones.length >= 2)
    .map((p) => {
      const opciones = p.opciones.slice(0, 6);
      let correcta = opciones.findIndex((o) => o.ok);
      if (correcta < 0 && p.clave) {
        const k = p.clave.toLowerCase().replace(/[).]/g, '').trim();
        correcta = opciones.findIndex((o, i) => o.letra === k || 'abcdef'[i] === k || o.t.toLowerCase() === k);
      }
      return { q: p.q, nota: p.nota, opciones, marcada: correcta >= 0, correcta: Math.max(0, correcta) };
    });
  if (validas.length === 0) intro = lineas.filter(Boolean);
  return { intro, preguntas: validas, premio, meta: Math.min(meta || Math.ceil(validas.length * 0.7), validas.length || 1) };
}

function rango(pct) {
  if (pct === 1) return { titulo: '¡Puntaje perfecto!', texto: 'Me conoces mejor que yo mismo. Oficialmente eres la experta número uno en Erick.' };
  if (pct >= 0.7) return { titulo: 'Aprobada con honores', texto: 'Se nota quién me pone atención. El jurado está enamorado.' };
  if (pct >= 0.4) return { titulo: 'Nada mal, concursante', texto: 'Vas bien, pero nos faltan más pláticas largas. Las agendo.' };
  return { titulo: 'Uy… ¿segura que somos novios?', texto: 'Es broma 😂 Te amo igual, y ahora tenemos excusa para conocernos más.' };
}

// Número que sube poquito a poco (tablero del concurso)
function Contador({ valor, digitos = 3 }) {
  const [v, setV] = useState(valor);
  const previo = useRef(valor);
  useEffect(() => {
    const desde = previo.current;
    previo.current = valor;
    if (desde === valor) return setV(valor);
    const t0 = performance.now();
    let id;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / 650);
      setV(Math.round(desde + (valor - desde) * (1 - (1 - k) ** 3)));
      if (k < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [valor]);
  return <span className="tablero-num num">{String(v).padStart(digitos, '0')}</span>;
}

function Foquitos({ n = 14 }) {
  return <div className="foquitos" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 4) * 0.22}s` }} />)}</div>;
}

function Lluvia({ cuantos = 34 }) {
  const piezas = useMemo(() => Array.from({ length: cuantos }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    delay: `${(i % 10) * 0.09}s`,
    dur: `${1.8 + (i % 5) * 0.35}s`,
    color: ['#f5c443', '#ff6f61', '#34c3b5', '#8c6cf0', '#ff9ec0'][i % 5],
    giro: `${(i * 53) % 360}deg`,
  })), [cuantos]);
  return <div className="lluvia-trivia" aria-hidden="true">{piezas.map((p, i) => <i key={i} style={{ left: p.left, animationDelay: p.delay, animationDuration: p.dur, background: p.color, '--giro': p.giro }} />)}</div>;
}

export default function Trivia({ texto, n, puntaje, onPuntaje, vistaPrevia, alFinal }) {
  const { intro, preguntas, premio, meta } = useMemo(() => partirTrivia(texto), [texto]);
  const total = preguntas.length;
  const clave = `adviento-trivia-${n}`;
  const [resp, setResp] = useState(() => {
    if (vistaPrevia) return [];
    try { const g = JSON.parse(memoria.getItem(clave) || '[]'); return Array.isArray(g) ? g.slice(0, total) : []; } catch { return []; }
  });
  const [fase, setFase] = useState(() => (resp.length >= total && total ? 'final' : resp.length ? 'pregunta' : 'portada'));
  const [i, setI] = useState(() => Math.min(resp.length, Math.max(0, total - 1)));
  const [elegida, setElegida] = useState(null);
  const [mejor, setMejor] = useState(puntaje?.mejor ?? null);
  const raiz = useRef();

  useEffect(() => { if (!vistaPrevia) try { memoria.setItem(clave, JSON.stringify(resp)); } catch { /* nada */ } }, [resp]);

  const aciertos = resp.reduce((s, r, k) => s + (preguntas[k] && r === preguntas[k].correcta ? 1 : 0), 0);
  const puntos = aciertos * 10;

  if (total === 0) return <p className="mensaje">{texto}</p>;

  function subir() { raiz.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  function empezar() {
    sonidoTic();
    setResp([]); setI(0); setElegida(null); setFase('pregunta');
    setTimeout(subir, 50);
  }

  function responder(k) {
    if (elegida !== null) return;
    const p = preguntas[i];
    setElegida(k);
    setResp((r) => [...r.slice(0, i), k]);
    if (k === p.correcta) { sonidoAcierto(); navigator.vibrate?.(20); }
    else { sonidoFallo(); navigator.vibrate?.([40, 50, 40]); }
  }

  function siguiente() {
    if (i + 1 >= total) {
      const final = resp.reduce((s, r, k) => s + (r === preguntas[k].correcta ? 1 : 0), 0);
      setFase('final');
      setMejor((m) => Math.max(m ?? 0, final));
      sonidoAplausos(final / total);
      onPuntaje?.({ aciertos: final, total });
      setTimeout(subir, 50);
      return;
    }
    sonidoTic();
    setI(i + 1);
    setElegida(null);
  }

  const p = preguntas[i];
  const respondida = elegida !== null;
  const gano = aciertos >= meta;

  return (
    <section className="trivia" ref={raiz} aria-label="Concurso: ¿Cuánto me conoces?">
      <div className="escenario">
        <Foquitos />
        <div className="marquesina-trivia">
          <span className="marq-chico">El concurso</span>
          <strong>¿Cuánto me conoces?</strong>
        </div>
        <div className="tablero">
          <div><small>Pregunta</small><span className="tablero-num num">{fase === 'portada' ? '--' : String(Math.min(i + 1, total)).padStart(2, '0')}/{String(total).padStart(2, '0')}</span></div>
          <div className="tablero-puntos"><small>Puntos</small><Contador valor={fase === 'portada' ? 0 : puntos} /></div>
        </div>
        {fase !== 'portada' && (
          <div className="pasos-trivia" aria-hidden="true">
            {preguntas.map((q, k) => {
              const r = resp[k];
              const estado = r === undefined ? (k === i && fase === 'pregunta' ? 'actual' : '') : r === q.correcta ? 'bien' : 'mal';
              return <i key={k} className={estado} />;
            })}
          </div>
        )}
        <span className="reflector izq" aria-hidden="true" /><span className="reflector der" aria-hidden="true" />
      </div>

      {fase === 'portada' && (
        <div className="trivia-portada">
          {intro.length > 0 && <div className="trivia-intro">{intro.map((l, k) => <p key={k}>{l}</p>)}</div>}
          <div className="concursante">
            <span className="microfono" aria-hidden="true">🎤</span>
            <div><small>Concursante de hoy</small><strong>Sara</strong></div>
            <div className="meta-chip"><small>Para ganar</small><strong className="num">{meta}/{total}</strong></div>
          </div>
          {mejor !== null && <p className="muted" style={{ textAlign: 'center' }}>Tu mejor marca: {mejor} de {total}</p>}
          <button className="btn-show" onClick={empezar}>¡Que empiece el show!</button>
        </div>
      )}

      {fase === 'pregunta' && p && (
        <div className="trivia-ronda" key={i}>
          <h3 className="trivia-pregunta">{p.q}</h3>
          <ul className="trivia-opciones">
            {p.opciones.map((o, k) => {
              const clase = !respondida ? '' : k === p.correcta ? 'correcta' : k === elegida ? 'incorrecta' : 'apagada';
              return (
                <li key={k} style={{ animationDelay: `${0.08 + k * 0.07}s` }}>
                  <button className={`opcion-tv c${k % 4} ${clase}`} onClick={() => responder(k)} disabled={respondida} aria-label={`${LETRAS[k]}: ${o.t}`}>
                    <span className="forma" aria-hidden="true">{FORMAS[k % 4]}</span>
                    <span className="opcion-texto">{o.t}</span>
                    {respondida && k === p.correcta && <span className="marca" aria-hidden="true">✓</span>}
                    {respondida && k === elegida && k !== p.correcta && <span className="marca" aria-hidden="true">✗</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {respondida && (
            <div className="trivia-veredicto" role="status">
              <p className={`veredicto ${elegida === p.correcta ? 'bien' : 'mal'}`}>
                {elegida === p.correcta ? <>¡Correcto! <span className="mas10">+10</span></> : '¡Uy! Casi…'}
              </p>
              {p.nota && <div className="globo-erick"><small>Erick dice:</small>{p.nota}</div>}
              <button className="btn-show chico" onClick={siguiente}>{i + 1 >= total ? 'Ver mi puntaje' : 'Siguiente pregunta'} <ChevronRight size={18} aria-hidden="true" /></button>
            </div>
          )}
          {respondida && elegida === p.correcta && <Lluvia cuantos={18} key={`l${i}`} />}
        </div>
      )}

      {fase === 'final' && (() => {
        const rg = rango(aciertos / total);
        return (
          <div className="trivia-final">
            <Lluvia />
            <div className="trofeo" aria-hidden="true"><Trophy size={54} strokeWidth={1.6} /></div>
            <p className="eyebrow">Resultado final</p>
            <div className="puntaje-grande"><Contador valor={puntos} /><small>puntos</small></div>
            <p className="aciertos-txt">{aciertos} de {total} respuestas correctas</p>
            <div className="estrellas-final" aria-label={`${Math.round((aciertos / total) * 5)} de 5 estrellas`}>
              {[0, 1, 2, 3, 4].map((k) => <span key={k} className={k < Math.round((aciertos / total) * 5) ? 'llena' : ''} style={{ animationDelay: `${0.5 + k * 0.15}s` }}>★</span>)}
            </div>
            <h3>{rg.titulo}</h3>
            <p className="muted">{rg.texto}</p>
            {premio && (
              <div className={`premio-trivia ${gano ? 'gano' : ''}`}>
                <Gift size={26} aria-hidden="true" />
                <div>
                  <small>{gano ? '¡Ganaste el premio mayor!' : `Necesitabas ${meta}… pero el jurado es blando y te lo ganaste igual`}</small>
                  <strong>{premio}</strong>
                </div>
              </div>
            )}
            {alFinal && <div className="trivia-al-final"><p className="eyebrow">Y además, de regalo…</p>{alFinal}</div>}
            <details className="repaso">
              <summary>Repasar respuestas</summary>
              <ol>
                {preguntas.map((q, k) => {
                  const bien = resp[k] === q.correcta;
                  return (
                    <li key={k} className={bien ? 'bien' : 'mal'}>
                      <span>{q.q}</span>
                      <small>{bien ? '✓' : '✗'} {q.opciones[q.correcta].t}{!bien && resp[k] !== undefined ? ` · tú: ${q.opciones[resp[k]]?.t}` : ''}</small>
                    </li>
                  );
                })}
              </ol>
            </details>
            <button className="btn btn-borde" onClick={empezar}><RotateCcw size={16} aria-hidden="true" /> Jugar otra vez</button>
          </div>
        );
      })()}
    </section>
  );
}
