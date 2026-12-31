import { memoria } from './memoria.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Camera, Heart, RotateCcw, X, Sparkles, Cake, Gem, Star } from 'lucide-react';
import { sonidoRebobinar, sonidoTic, sonidoAcierto } from './sonido.js';

// ===== Día 22 · 31 de diciembre · Nuestro año en una línea de tiempo =====
// Formato (lo escribe Erick en el panel):
//   bienvenida…                      (antes de ---, opcional)
//   ---
//   14 feb · San Valentín            ← cada recuerdo empieza con una fecha o un mes
//   Fuimos a cenar a…                ← lo que sigue es la descripción
//   Lugar: Santa Ana                 (opcional)
//   Foto: 3                          (opcional: qué foto subida usar)
//   Cierre: …                        (mensaje final, opcional)

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MES_RE = '(?:ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|may(?:o)?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sep(?:t(?:iembre)?)?|set(?:iembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?)\\.?';
// "14 feb", "14 de febrero de 2026", "febrero", "feb 2026", "14/02", "14/02/2026", "2026-02-14"
const FECHA_RE = new RegExp(`^((?:\\d{1,2}\\s*(?:de\\s+)?${MES_RE}(?:\\s*(?:de|del)?\\s*\\d{2,4})?)|(?:${MES_RE}(?:\\s+\\d{1,2})?(?:\\s*(?:de|del)?\\s*\\d{4})?)|(?:\\d{1,2}[/.-]\\d{1,2}(?:[/.-]\\d{2,4})?)|(?:\\d{4}-\\d{2}-\\d{2}))(?=$|\\s*[·•|:—–-]|\\s+[A-ZÁÉÍÓÚÑ¡¿"“])\\s*[·•|:—–-]?\\s*(.*)$`, 'i');
const SEPARADOR = /^(?:[-_=~*]{3,}|[—–][-—–]*|-{2,}[—–]?)$/;

function mesDe(fecha) {
  const f = fecha.toLowerCase();
  let m = f.match(/\d{1,2}[/.-](\d{1,2})/);
  if (m && !/^\d{4}-/.test(f)) return Number(m[1]) - 1;
  m = f.match(/^\d{4}-(\d{2})/);
  if (m) return Number(m[1]) - 1;
  return MESES.findIndex((mm) => new RegExp(`(^|\\s)${mm.slice(0, 3)}`).test(f.replace(/^\d+\s*(de\s+)?/, ' ')));
}

function diaDe(fecha) {
  const f = fecha.toLowerCase();
  let m = f.match(/^(\d{4})-\d{2}-(\d{2})/);
  if (m) return Number(m[2]);
  m = f.match(/^(\d{1,2})\s*(?:de\s+)?[a-z]/) || f.match(/^(\d{1,2})[/.-]\d{1,2}/) || f.match(/[a-z]\.?\s+(\d{1,2})(?!\d)/);
  return m ? Number(m[1]) : 0;
}

// Fechas de los dos
export const FECHAS_ESPECIALES = [
  { mes: 1, dia: 13, tipo: 'cumple', etiqueta: 'Cumpleaños' },
  { mes: 2, dia: 29, tipo: 'cumple', etiqueta: 'Cumpleaños' },
  { mes: 11, dia: 10, tipo: 'aniversario', etiqueta: 'Aniversario' },
];
function especialDe(mes, dia) {
  return FECHAS_ESPECIALES.find((f) => f.mes === mes && f.dia === dia) || null;
}

// Vuelve a escribir el texto a partir de los recuerdos (lo usa el editor por tarjetas)
// Para el editor: un recuerdo con foto automática que todavía no existe queda "sin foto"
export function fijarFotos(datos, total) {
  return { ...datos, eventos: datos.eventos.map((e) => ({ ...e, foto: e.auto && e.foto > total ? -1 : e.foto, auto: false })) };
}

export function armarLinea({ intro = [], eventos = [], cierre = '' }) {
  const partes = [];
  partes.push((intro.length ? intro.join('\n') : 'Hoy se acaba el año y quise rebobinarlo contigo.') + '\n---');
  eventos.forEach((e) => {
    const l = [`${(e.fecha || '').trim() || 'Enero'}${e.titulo?.trim() ? ` · ${e.titulo.trim()}` : ''}`];
    // Descripción libre: se respetan los renglones vacíos y las líneas que parecen fecha o "Lugar:"
    // se marcan con un carácter invisible para que no se lean como otro recuerdo
    const desc = (Array.isArray(e.desc) ? e.desc : String(e.desc || '').split('\n')).map((x) => x.replace(/^\u200b/, '').trim());
    while (desc.length && !desc[desc.length - 1]) desc.pop();
    while (desc.length && !desc[0]) desc.shift();
    desc.forEach((x) => l.push(!x ? '\u200b' : (FECHA_RE.test(x) || /^(?:lugar|d[oó]nde|fotos?|cierre|final|para terminar)\s*:/i.test(x) || SEPARADOR.test(x)) ? `\u200b${x}` : x));
    if (e.lugar?.trim()) l.push(`Lugar: ${e.lugar.trim()}`);
    l.push(e.foto > 0 ? `Foto: ${e.foto}` : 'Foto: no');
    partes.push(l.join('\n'));
  });
  if (cierre?.trim()) partes.push(`Cierre: ${cierre.trim()}`);
  return partes.join('\n\n');
}

export function partirLinea(texto = '') {
  const lineas = String(texto).replace(/\r/g, '').split('\n').map((l) => l.trim());
  let intro = [];
  let resto = lineas;
  const sep = lineas.findIndex((l) => SEPARADOR.test(l));
  if (sep >= 0) { intro = lineas.slice(0, sep).filter(Boolean); resto = lineas.slice(sep + 1); }
  let cierre = '';
  let eventos = [];
  let actual = null;
  const sueltas = [];
  for (const l of resto) {
    if (!l) { if (actual) actual.parrafo = true; continue; }
    let m;
    if ((m = l.match(/^(?:cierre|final|para terminar)\s*:\s*(.+)$/i))) { cierre = cierre ? `${cierre}\n${m[1]}` : m[1]; actual = null; continue; }
    if (actual && (m = l.match(/^(?:lugar|d[oó]nde)\s*:\s*(.+)$/i))) { actual.lugar = m[1]; continue; }
    if (actual && (m = l.match(/^fotos?\s*:\s*(no|ninguna|sin foto|0)\s*$/i))) { actual.foto = -1; continue; }
    if (actual && (m = l.match(/^fotos?\s*:\s*(\d+)/i))) { actual.foto = Number(m[1]); continue; }
    if ((m = l.match(FECHA_RE)) && m[1].length <= 30) {
      actual = { fecha: m[1].trim(), titulo: (m[2] || '').trim(), desc: [], lugar: '', foto: 0 };
      eventos.push(actual);
      continue;
    }
    if (actual) {
      if (!actual.titulo && actual.desc.length === 0) actual.titulo = l;
      else actual.desc.push(l);
    } else if (cierre) cierre += `\n${l}`;
    else sueltas.push(l);
  }
  // Sin fechas: cada bloque separado por línea en blanco es un recuerdo (la primera línea es el título)
  if (eventos.length === 0) {
    const bloques = resto.join('\n').split(/\n\s*\n/).map((b) => b.split('\n').map((x) => x.trim()).filter(Boolean)).filter((b) => b.length);
    if (bloques.length >= 2) {
      eventos = bloques.map((b) => ({ fecha: '', titulo: b[0], desc: b.slice(1), lugar: '', foto: 0 }));
    } else if (sep < 0) intro = lineas.filter(Boolean);
  } else if (sep < 0) intro = sueltas;
  eventos.forEach((e, i) => {
    e.mes = e.fecha ? mesDe(e.fecha) : -1;
    e.dia = e.fecha ? diaDe(e.fecha) : 0;
    e.orden = i;
    e.especial = especialDe(e.mes, e.dia);
  });
  // En orden de calendario (si todos tienen mes); si no, como los escribió
  if (eventos.length && eventos.every((e) => e.mes >= 0)) eventos.sort((x, y) => x.mes - y.mes || (x.dia || 0) - (y.dia || 0) || x.orden - y.orden);
  // Fotos: las que se piden con "Foto: N" y, al resto, en el orden en que se ven
  const usadas = new Set(eventos.filter((e) => e.foto > 0).map((e) => e.foto));
  let sig = 1;
  eventos.forEach((e) => { if (!e.foto) { while (usadas.has(sig)) sig += 1; e.foto = sig; e.auto = true; usadas.add(sig); sig += 1; } });
  return { intro, eventos, cierre };
}

function Contador({ a, dur = 1400 }) {
  const [v, setV] = useState(0);
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let id;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const paso = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        setV(Math.round(a * (1 - (1 - k) ** 3)));
        if (k < 1) id = requestAnimationFrame(paso);
      };
      id = requestAnimationFrame(paso);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(id); };
  }, [a]);
  return <span ref={ref} className="num">{v}</span>;
}

function Aparece({ children, className = '', retraso = 0 }) {
  const ref = useRef();
  const [ver, setVer] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVer(true); io.disconnect(); } }, { threshold: 0.18 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`${className} ${ver ? 'visto' : ''}`} style={{ '--retraso': `${retraso}s` }}>{children}</div>;
}

// Cuenta regresiva a 2027 (hora de El Salvador)
const ANIO_NUEVO = Date.UTC(2027, 0, 1, 6, 0, 0);
function CuentaAnioNuevo() {
  const [ahora, setAhora] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const falta = ANIO_NUEVO - ahora;
  if (falta <= 0) {
    return (
      <div className="cuenta-2027 llego">
        <div className="fuegos" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ '--x': `${10 + i * 16}%`, '--d': `${i * 0.45}s`, '--c': ['#f5c443', '#ff7aa2', '#7fd3ff', '#b69bff', '#7ff0b4', '#ffb35c'][i] }} />)}</div>
        <p className="eyebrow">Ya es 2027</p>
        <strong>¡Feliz año nuevo, amor!</strong>
      </div>
    );
  }
  const s = Math.floor(falta / 1000);
  const partes = [[Math.floor(s / 86400), 'días'], [Math.floor((s % 86400) / 3600), 'horas'], [Math.floor((s % 3600) / 60), 'min'], [s % 60, 'seg']];
  return (
    <div className="cuenta-2027" role="timer" aria-label="Tiempo que falta para 2027">
      <p className="eyebrow">Lo que falta para empezar 2027 juntos</p>
      <div className="cuenta-cajas">
        {partes.map(([n, t]) => <div key={t}><span className="num" key={n}>{String(n).padStart(2, '0')}</span><small>{t}</small></div>)}
      </div>
    </div>
  );
}

const ICONOS_VACIO = [Heart, Camera, Sparkles];

// Corazoncitos que salen volando al reaccionar
function Corazones({ disparo }) {
  if (!disparo) return null;
  return <span className="corazones-vuelan" key={disparo} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ '--x': `${(i - 3) * 14}px`, '--d': `${i * 0.05}s` }}>♥</i>)}</span>;
}

function BarraMeses({ meses, activo, onIr }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current?.querySelector('.activo');
    el?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [activo]);
  return (
    <nav className="barra-meses" ref={ref} aria-label="Ir a un mes">
      {meses.map((m) => (
        <button key={m} className={m === activo ? 'activo' : ''} onClick={() => onIr(m)} aria-current={m === activo}>{MESES[m].slice(0, 3)}</button>
      ))}
    </nav>
  );
}

export default function LineaTiempo({ texto, imagenes = [], vistaPrevia, firma = 'Con amor, Erick', n = 22, favorito: favInicial, onFavorito }) {
  const claveAmor = `adviento-linea-amor-${n}`;
  const [amor, setAmor] = useState(() => { try { return JSON.parse(memoria.getItem(claveAmor) || '{}'); } catch { return {}; } });
  const [disparo, setDisparo] = useState({});
  const [favorito, setFavorito] = useState(favInicial || '');
  const [mesActivo, setMesActivo] = useState(-1);
  const [aviso, setAviso] = useState('');
  const { intro, eventos, cierre } = useMemo(() => partirLinea(texto), [texto]);
  const [grande, setGrande] = useState(null);
  const raiz = useRef();
  const anio = new Date().getFullYear() >= 2027 ? 2026 : new Date().getFullYear();
  const usadas = new Set(eventos.map((e) => e.foto));
  const sobrantes = imagenes.filter((_, i) => !usadas.has(i + 1));
  const conFoto = eventos.filter((e) => imagenes[e.foto - 1]).length;
  const meses = new Set(eventos.map((e) => e.mes).filter((m) => m >= 0)).size;

  const mesesUsados = [...new Set(eventos.map((e) => e.mes).filter((m) => m >= 0))];
  useEffect(() => {
    const marcas = raiz.current?.querySelectorAll('[data-mes]');
    if (!marcas?.length) return;
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setMesActivo(Number(e.target.dataset.mes)); });
    }, { rootMargin: '0px 0px -62% 0px' });
    marcas.forEach((m) => io.observe(m));
    return () => io.disconnect();
  }, [texto]);

  function irMes(m) {
    sonidoTic();
    setMesActivo(m);
    raiz.current?.querySelector(`[data-mes="${m}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function reaccionar(clave) {
    sonidoTic();
    navigator.vibrate?.(12);
    setAmor((a) => { const nuevo = { ...a, [clave]: (a[clave] || 0) + 1 }; try { memoria.setItem(claveAmor, JSON.stringify(nuevo)); } catch { /* nada */ } return nuevo; });
    setDisparo((d) => ({ ...d, [clave]: Date.now() }));
  }
  async function elegirFavorito(e) {
    const nombre = `${e.fecha}${e.titulo ? ` · ${e.titulo}` : ''}`;
    if (favorito === nombre) return;
    sonidoAcierto();
    setFavorito(nombre);
    setAviso('¡Guardado! Erick ya sabe cuál es tu recuerdo favorito 💖');
    setTimeout(() => setAviso(''), 3500);
    if (!vistaPrevia) { try { await onFavorito?.({ pedido: `Favorito: ${nombre}`, cambiar: true }); } catch { /* sin conexión */ } }
  }

  if (eventos.length === 0) {
    return <div className="linea-sin">{(intro.length ? intro : [texto]).map((l, i) => <p key={i} className="mensaje">{l}</p>)}</div>;
  }

  function rebobinar() {
    sonidoRebobinar?.();
    raiz.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section className="linea-anio" ref={raiz} aria-label="Nuestro año en recuerdos">
      <div className="portada-anio">
        <div className="confeti-anio" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i % 7) * 0.35}s`, background: ['#f5c443', '#ff7aa2', '#7fd3ff', '#b69bff', '#7ff0b4'][i % 5] }} />)}</div>
        <p className="eyebrow">Rebobinemos</p>
        <div className="anio-grande" aria-label={`Nuestro ${anio}`}>
          {String(anio).split('').map((d, i) => <span key={i} style={{ animationDelay: `${0.2 + i * 0.15}s` }}>{d}</span>)}
        </div>
        <p className="anio-sub">nuestro año, recuerdo por recuerdo</p>
        <div className="stats-anio">
          <div><Contador a={eventos.length} /><small>recuerdos</small></div>
          <div><Contador a={meses || 12} /><small>{meses ? 'meses juntos' : 'meses'}</small></div>
          <div><Contador a={conFoto + sobrantes.length} /><small>fotos</small></div>
        </div>
        {intro.length > 0 && <div className="intro-anio">{intro.map((l, i) => <p key={i}>{l}</p>)}</div>}
        <p className="desliza" aria-hidden="true">Desliza hacia abajo <span>↓</span></p>
      </div>

      {mesesUsados.length > 2 && <BarraMeses meses={mesesUsados} activo={mesActivo} onIr={irMes} />}
      {aviso && <div className="aviso-favorito" role="status">{aviso}</div>}
      <ol className="linea">
        {eventos.map((e, i) => {
          const src = imagenes[e.foto - 1];
          const Vacio = ICONOS_VACIO[i % ICONOS_VACIO.length];
          const nuevoMes = e.mes >= 0 && (i === 0 || eventos[i - 1].mes !== e.mes);
          const clave = `${e.fecha}|${e.titulo}`;
          const nombre = `${e.fecha}${e.titulo ? ` · ${e.titulo}` : ''}`;
          const esFav = favorito === nombre;
          const Esp = e.especial?.tipo === 'cumple' ? Cake : Gem;
          return (
            <li key={i} className={`hito ${i % 2 ? 'der' : 'izq'} ${e.especial ? `especial ${e.especial.tipo}` : ''}`}>
              {nuevoMes && <div data-mes={e.mes}><Aparece className="mes-marca"><span>{MESES[e.mes]}</span></Aparece></div>}
              <Aparece className="hito-cuerpo">
                <span className="hito-punto" aria-hidden="true">{e.especial ? <Esp size={11} /> : <i />}</span>
                {e.especial && <span className="insignia-especial"><Esp size={14} aria-hidden="true" /> {e.especial.etiqueta}</span>}
                {e.especial && <span className="chispas-especial" aria-hidden="true">{Array.from({ length: 10 }, (_, k) => <i key={k} style={{ '--a': `${k * 36}deg`, '--c': ['#f5c443', '#ff7aa2', '#7fd3ff', '#b69bff', '#7ff0b4'][k % 5] }} />)}</span>}
                {e.fecha && /\d/.test(e.fecha) && <p className="hito-fecha">{e.fecha}</p>}
                {src ? (
                  <button className="polaroid" style={{ '--giro': `${((i * 7) % 9) - 4}deg` }} onClick={() => { sonidoTic(); setGrande(src); }} aria-label={`Ver foto: ${e.titulo || e.fecha}`}>
                    <span className="cinta" aria-hidden="true" />
                    <img src={src} alt={e.titulo || e.fecha} loading="lazy" />
                    <span className="polaroid-pie">{e.titulo || e.fecha}</span>
                  </button>
                ) : vistaPrevia ? (
                  <div className="polaroid hueco" style={{ '--giro': `${((i * 7) % 9) - 4}deg` }}>
                    <span className="hueco-foto"><Camera size={26} aria-hidden="true" /><strong>Foto {e.foto}</strong><small>Súbela en el panel</small></span>
                  </div>
                ) : (
                  <span className="hito-icono" aria-hidden="true"><Vacio size={22} /></span>
                )}
                {e.titulo && <h3 className="hito-titulo">{e.titulo}</h3>}
                {e.desc.length > 0 && <div className="hito-desc">{e.desc.map((d, k) => (d.replace(/\u200b/g, '') ? <p key={k}>{d.replace(/\u200b/g, '')}</p> : <br key={k} />))}</div>}
                {e.lugar && <p className="hito-lugar"><MapPin size={14} aria-hidden="true" /> {e.lugar}</p>}
                <div className="hito-acciones">
                  <button className={`btn-amor ${amor[clave] ? 'con' : ''}`} onClick={() => reaccionar(clave)} aria-label={`Mandar amor a este recuerdo${amor[clave] ? `, llevas ${amor[clave]}` : ''}`}>
                    <Heart size={16} fill={amor[clave] ? 'currentColor' : 'none'} aria-hidden="true" />
                    {amor[clave] ? <span className="num">{amor[clave]}</span> : 'Me encanta'}
                    <Corazones disparo={disparo[clave]} />
                  </button>
                  <button className={`btn-fav ${esFav ? 'elegido' : ''}`} onClick={() => elegirFavorito(e)} aria-pressed={esFav}>
                    <Star size={15} fill={esFav ? 'currentColor' : 'none'} aria-hidden="true" /> {esFav ? 'Mi favorito' : 'Elegir favorito'}
                  </button>
                </div>
              </Aparece>
            </li>
          );
        })}
        <li className="hito fin-linea" aria-hidden="true"><span className="hito-punto grande"><Heart size={16} fill="currentColor" /></span></li>
      </ol>

      {sobrantes.length > 0 && (
        <Aparece className="mas-fotos">
          <p className="eyebrow">Y muchos momentos más</p>
          <div className="mosaico">
            {sobrantes.map((src, i) => (
              <button key={i} className="polaroid mini" style={{ '--giro': `${((i * 5) % 11) - 5}deg` }} onClick={() => setGrande(src)} aria-label="Ver foto">
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </Aparece>
      )}

      <Aparece className="cierre-anio">
        <p className="eyebrow">Gracias por este año</p>
        {(cierre || 'Gracias por cada salida, cada risa y cada día normal que contigo se volvió especial. Lo mejor todavía no lo hemos vivido.').split('\n').map((l, i) => <p key={i} className="cierre-texto">{l}</p>)}
        <p className="cierre-firma">{firma}</p>
        {favorito && <p className="fav-cierre"><Star size={14} fill="currentColor" aria-hidden="true" /> Tu recuerdo favorito: <strong>{favorito}</strong></p>}
        <CuentaAnioNuevo />
        <button className="btn btn-borde rebobinar-anio" onClick={rebobinar}><RotateCcw size={16} aria-hidden="true" /> Rebobinar el año</button>
      </Aparece>

      {grande && (
        <div className="visor-foto-anio" role="dialog" aria-label="Foto" onClick={() => setGrande(null)}>
          <button className="cerrar-visor" aria-label="Cerrar"><X size={22} /></button>
          <img src={grande} alt="" />
        </div>
      )}
    </section>
  );
}
