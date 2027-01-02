import { memoria } from './memoria.js';
import { useEffect, useRef, useState } from 'react';
import { Power, SkipBack, SkipForward, Check, Send } from 'lucide-react';
import { audioCompartido, desbloquearSonido, sonidoTic, sonidoAcierto, sonidoCampanas } from './sonido.js';
import { cargarApiSpotify } from './Musica.jsx';

// Estación con un pedacito de canción de Spotify: empieza en "inicio" y se detiene después de "duracion" segundos
function PedazoSpotify({ url, inicio = 0, duracion = 45, onSonando, onFin }) {
  const ref = useRef();
  useEffect(() => {
    const m = String(url).match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|episode)\/([A-Za-z0-9]+)/);
    if (!m) return undefined;
    let ctrl; let vivo = true; let saltado = inicio <= 0; let terminado = false;
    cargarApiSpotify().then((api) => {
      if (!vivo || !ref.current) return;
      api.createController(ref.current, { uri: `spotify:${m[1]}:${m[2]}`, width: '100%', height: 80 }, (c) => {
        ctrl = c;
        c.addListener('ready', () => { try { c.play(); } catch { /* puede pedir un toque */ } });
        c.addListener('playback_update', (e) => {
          const { position = 0, isPaused, duration = 0 } = e.data || {};
          const s = position / 1000;
          if (!isPaused) onSonando?.(true);
          // las vistas previas de 30 s no dejan saltar: solo se salta si la canción completa está disponible
          if (!saltado && !isPaused && duration > 35000 && s < inicio - 1) { saltado = true; try { c.seek(inicio); } catch { /* nada */ } return; }
          if (!isPaused) saltado = true;
          const fin = duration > 35000 ? inicio + duracion : Math.min(duracion, duration / 1000 - 0.5);
          if (!terminado && !isPaused && s >= fin) { terminado = true; try { c.pause(); } catch { /* nada */ } onSonando?.(false); onFin?.(); }
        });
      });
    });
    return () => { vivo = false; try { ctrl?.pause?.(); ctrl?.destroy?.(); } catch { /* nada */ } };
  }, [url, inicio, duracion]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="pedazo-spotify"><span className="pedazo-tag">🎵 Un pedacito de canción</span><div ref={ref} /></div>;
}

// ===== Día 21 · 30 dic · Radio "Nuestra estación": cada estación es un audio de Erick =====

const MIN = 88; const MAX = 108;
const redondeo = (f) => Math.round(f * 10) / 10;
const guardado = (k) => { try { return JSON.parse(memoria.getItem(k) || '[]'); } catch { return []; } };
const guardar = (k, v) => { try { memoria.setItem(k, JSON.stringify(v)); } catch { /* nada */ } };

// Frecuencia de cada estación: la que Erick escribió (p. ej. "96.5") o repartidas en el dial
function frecuencias(estaciones) {
  return estaciones.map((e, i) => {
    const m = String(e.relacion || '').match(/(\d{2,3}(?:[.,]\d)?)/);
    const f = m ? Number(m[1].replace(',', '.')) : NaN;
    return f >= MIN && f <= MAX ? f : redondeo(MIN + ((i + 1) * (MAX - MIN)) / (estaciones.length + 1));
  });
}
const temaDe = (e) => String(e.relacion || '').replace(/(\d{2,3}(?:[.,]\d)?)\s*(fm)?/i, '').replace(/^[\s·\-–]+/, '').trim();

// Ruido de radio entre estaciones
function useEstatica() {
  const r = useRef(null);
  const iniciar = () => {
    if (r.current) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const filtro = ctx.createBiquadFilter(); filtro.type = 'bandpass'; filtro.frequency.value = 1800; filtro.Q.value = 0.6;
      const g = ctx.createGain(); g.gain.value = 0;
      src.connect(filtro); filtro.connect(g); g.connect(ctx.destination); src.start();
      r.current = { ctx, g };
    } catch { /* sin audio */ }
  };
  const nivel = (v) => { if (r.current) r.current.g.gain.setTargetAtTime(v, r.current.ctx.currentTime, 0.08); };
  useEffect(() => () => { try { r.current?.ctx.close(); } catch { /* nada */ } }, []);
  return { iniciar, nivel };
}

export default function Radio({ estaciones = [], n = 21, canje, onCanjear, vistaPrevia }) {
  const clave = `adviento-radio-${n}`;
  const frec = frecuencias(estaciones);
  const [encendida, setEncendida] = useState(false);
  const [f, setF] = useState(frec[0] ? redondeo(frec[0] - 1.6) : 92);
  const [oidas, setOidas] = useState(() => guardado(clave));
  const [sonando, setSonando] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [pedido, setPedido] = useState(canje?.pedido?.replace(/^Pedido a la radio:\s*/, '') || '');
  const [pedidoEnviado, setPedidoEnviado] = useState(!!canje?.pedido);
  const [error, setError] = useState('');
  const estatica = useEstatica();
  const dial = useRef(null);
  const arrastrando = useRef(false);

  // Estación sintonizada: la más cercana a menos de 0.4 MHz
  let sint = -1; let dist = 99;
  frec.forEach((x, i) => { const dd = Math.abs(x - f); if (dd < dist) { dist = dd; sint = i; } });
  if (dist > 0.4) sint = -1;
  const E = sint >= 0 ? estaciones[sint] : null;

  // Reproducir la estación sintonizada; estática entre estaciones
  useEffect(() => {
    if (!encendida) { estatica.nivel(0); return undefined; }
    const a = audioCompartido();
    if (E?.spotify && !E?.media) {
      estatica.nivel(dist > 0.15 ? 0.04 : 0);
      if (a.dataset.estacion) { a.pause(); delete a.dataset.estacion; setProgreso(0); }
    } else if (E?.media) {
      estatica.nivel(dist > 0.15 ? 0.04 : 0);
      if (a.dataset.estacion !== String(sint)) {
        a.pause(); delete a.dataset.silencio;
        a.src = E.media; a.volume = 1; a.dataset.estacion = String(sint); a.loop = false; a.currentTime = 0;
        a.play().then(() => setSonando(true)).catch(() => setSonando(false));
      }
    } else {
      estatica.nivel(Math.min(0.12, 0.03 + Math.min(dist, 2) * 0.05));
      if (a.dataset.estacion) { a.pause(); delete a.dataset.estacion; setSonando(false); setProgreso(0); }
    }
    return undefined;
  }, [encendida, sint, dist > 0.15]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const a = audioCompartido();
    const t = () => setProgreso(a.duration ? a.currentTime / a.duration : 0);
    const fin = () => {
      setSonando(false);
      const i = Number(a.dataset.estacion);
      if (!Number.isNaN(i)) setOidas((o) => { const nn = o.includes(i) ? o : [...o, i]; guardar(clave, nn); if (nn.length === estaciones.length && !o.includes(i)) setTimeout(sonidoCampanas, 300); return nn; });
    };
    const play = () => setSonando(true); const pause = () => setSonando(false);
    a.addEventListener('timeupdate', t); a.addEventListener('ended', fin); a.addEventListener('play', play); a.addEventListener('pause', pause);
    return () => { a.removeEventListener('timeupdate', t); a.removeEventListener('ended', fin); a.removeEventListener('play', play); a.removeEventListener('pause', pause); a.pause(); delete a.dataset.estacion; };
  }, [clave, estaciones.length]);

  function encender() {
    desbloquearSonido(); estatica.iniciar(); navigator.vibrate?.(15);
    if (encendida) { setEncendida(false); audioCompartido().pause(); return; }
    setEncendida(true); sonidoTic();
  }
  function irA(i) {
    if (!estaciones.length) return;
    if (!encendida) encender();
    const k = (i + estaciones.length) % estaciones.length;
    sonidoTic(); navigator.vibrate?.(8);
    // el dial se desliza hasta la estación
    const desde = f; const hasta = frec[k]; const t0 = performance.now();
    const paso = (t) => { const p = Math.min(1, (t - t0) / 700); const e = 1 - (1 - p) ** 3; setF(redondeo(desde + (hasta - desde) * e)); if (p < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }
  function tocarDial(e) {
    const r = dial.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setF(redondeo(MIN + x * (MAX - MIN)));
  }
  async function pedirCancion(e) {
    e.preventDefault();
    if (!pedido.trim()) return;
    setError('');
    try { await onCanjear({ pedido: `Pedido a la radio: ${pedido.trim()}`, cambiar: true }); setPedidoEnviado(true); sonidoAcierto(); } catch (er) { setError(er.message); }
  }
  const actual = sint >= 0 ? sint : frec.reduce((b, x, i) => (Math.abs(x - f) < Math.abs(frec[b] - f) ? i : b), 0);
  const todas = estaciones.length > 0 && oidas.length >= estaciones.length;

  if (!estaciones.length) return <p className="muted" style={{ textAlign: 'center' }}>📻 La radio todavía no tiene estaciones.</p>;

  return (
    <div className={`radio-escena ${encendida ? 'on' : ''} ${sonando ? 'sonando' : ''}`}>
      <div className="radio">
        <div className="radio-asa" aria-hidden="true" />
        <div className="radio-cuerpo">
          <div className="radio-arriba">
            <span className="radio-marca">Radio Sara</span>
            <span className={`al-aire ${E && encendida ? 'activo' : ''}`}>● EN EL AIRE</span>
          </div>
          <div className="radio-frente">
            <div className="bocina" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => <span key={i} style={{ '--i': i }} />)}
              <div className="ondas"><i /><i /><i /></div>
            </div>
            <div className="radio-pantalla">
              <div className="pantalla-portada">
                {E?.foto ? <img src={E.foto} alt="" /> : <span aria-hidden="true">{encendida ? (E ? '🎙️' : '〰️') : '📻'}</span>}
              </div>
              <div className="pantalla-texto" aria-live="polite">
                <p className="frecuencia">FM {f.toFixed(1)}</p>
                <p className="estacion-nombre">{!encendida ? 'Apagada' : E ? (E.nombre || `Estación ${sint + 1}`) : 'Buscando señal…'}</p>
                {E && encendida && temaDe(E) && <p className="estacion-tema">{temaDe(E)}</p>}
              </div>
              <div className="ecualizador" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
            </div>
          </div>
          <div className="dial" ref={dial} role="slider" aria-label="Sintonizar" aria-valuemin={MIN} aria-valuemax={MAX} aria-valuenow={f} tabIndex={0}
            onPointerDown={(e) => { arrastrando.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); if (!encendida) encender(); tocarDial(e); }}
            onPointerMove={(e) => { if (arrastrando.current) tocarDial(e); }}
            onPointerUp={() => { arrastrando.current = false; }}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') setF((x) => Math.min(MAX, redondeo(x + 0.1))); if (e.key === 'ArrowLeft') setF((x) => Math.max(MIN, redondeo(x - 0.1))); }}>
            <div className="dial-escala" aria-hidden="true">
              {Array.from({ length: 21 }, (_, i) => <span key={i} className={i % 2 ? '' : 'larga'}>{i % 4 === 0 ? MIN + i : ''}</span>)}
            </div>
            {frec.map((x, i) => <span key={i} className={`marca-estacion ${oidas.includes(i) ? 'oida' : ''}`} style={{ left: `${((x - MIN) / (MAX - MIN)) * 100}%` }} aria-hidden="true">♥</span>)}
            <span className="aguja" style={{ left: `${((f - MIN) / (MAX - MIN)) * 100}%` }} aria-hidden="true" />
          </div>
          <div className="radio-controles">
            <button className={`boton-power ${encendida ? 'on' : ''}`} onClick={encender} aria-pressed={encendida} aria-label={encendida ? 'Apagar la radio' : 'Encender la radio'}><Power size={20} /></button>
            <button className="boton-radio" onClick={() => irA(actual - 1)} aria-label="Estación anterior"><SkipBack size={18} /></button>
            <button className="perilla" onClick={() => irA(sint >= 0 ? sint + 1 : actual)} style={{ '--giro': `${((f - MIN) / (MAX - MIN)) * 300 - 150}deg` }} aria-label="Siguiente estación (girar la perilla)"><span /></button>
            <button className="boton-radio" onClick={() => irA(actual + 1)} aria-label="Siguiente estación"><SkipForward size={18} /></button>
          </div>
          <div className="progreso-radio" aria-hidden="true"><span style={{ width: `${E && encendida ? progreso * 100 : 0}%` }} /></div>
        </div>
      </div>

      <p className="radio-pista">{!encendida ? 'Enciéndela con el botón ⏻ y gira la perilla 📻' : E ? (sonando ? '🎧 Sonando…' : 'Toca la estación otra vez si no suena') : 'Desliza el dial o toca ⏭ para encontrar una estación'}</p>

      {E && encendida && E.spotify && !E.media && (
        <PedazoSpotify key={sint} url={E.spotify} inicio={E.inicio || 0} duracion={E.duracion || 45} onSonando={setSonando}
          onFin={() => { setOidas((o) => { const nn = o.includes(sint) ? o : [...o, sint]; guardar(clave, nn); return nn; }); sonidoCampanas(); }} />
      )}
      {E && encendida && E.mensaje && <div className="dedicatoria" key={sint}><span>Dedicatoria</span>{E.mensaje}</div>}

      <div className="programacion">
        <p className="eyebrow">Programación de hoy</p>
        <ol>
          {estaciones.map((e, i) => (
            <li key={i}>
              <button className={`${sint === i && encendida ? 'activa' : ''} ${oidas.includes(i) ? 'oida' : ''}`} onClick={() => irA(i)}>
                <span className="prog-frec">{frec[i].toFixed(1)}</span>
                <span className="prog-nombre">{e.nombre || `Estación ${i + 1}`}{temaDe(e) && <small>{temaDe(e)}</small>}</span>
                <span className="prog-check" aria-hidden="true">{oidas.includes(i) ? <Check size={15} /> : sint === i && encendida && sonando ? '🔊' : ''}</span>
              </button>
            </li>
          ))}
        </ol>
        {todas && <p className="fin-transmision">📡 Escuchaste toda la programación. Gracias por sintonizar Radio Sara, la estación que solo transmite para ti 💛</p>}
      </div>

      {onCanjear && (
        <form className="pedir-cancion" onSubmit={pedirCancion}>
          <p className="eyebrow">Línea abierta 📞</p>
          {pedidoEnviado ? (
            <>
              <p className="pedido-hecho">“{pedido}”</p>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Tu pedido llegó a la cabina. El locutor lo tiene en cuenta 😉</p>
              <button type="button" className="btn btn-borde btn-chico" onClick={() => setPedidoEnviado(false)}>Cambiar pedido</button>
            </>
          ) : (
            <>
              <label className="campo">Pide una canción o deja un mensaje al locutor
                <input className="input" value={pedido} maxLength={160} onChange={(e) => setPedido(e.target.value)} placeholder="Ej.: Quiero escuchar… / Mensaje para Erick…" />
              </label>
              <button className="btn btn-radio ancho" disabled={!pedido.trim()}><Send size={16} aria-hidden="true" /> Llamar a la cabina</button>
              {error && <p className="error">{error}</p>}
              {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
            </>
          )}
        </form>
      )}
    </div>
  );
}
