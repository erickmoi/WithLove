import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Music2 } from 'lucide-react';
import { audioCompartido, sonidoActivo, sonidoRebobinar } from './sonido.js';

const mmss = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

// Tocadiscos: el vinilo gira y el brazo baja mientras suena el audio que subiste.
export function Tocadiscos({ src, etiqueta = 'Para ti' }) {
  const audio = useRef();
  const [sonando, setSonando] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => () => audio.current?.pause(), []);

  function alternar() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      window.dispatchEvent(new Event('musica-regalo')); // pausa la canción de fondo
      a.play().catch(() => {});
    } else a.pause();
  }

  return (
    <div className={`tocadiscos ${sonando ? 'sonando' : ''}`}>
      <div className="funda" aria-hidden="true">
        <span className="funda-lado">LADO A</span>
        <svg viewBox="0 0 24 24"><path d="M12 21.6C6.6 17.5 2 13.6 2 8.6 2 5.4 4.5 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.5 3 22 5.4 22 8.6c0 5-4.6 8.9-10 13z" fill="#fff" /></svg>
        <span className="funda-titulo">{etiqueta}</span>
      </div>
      <div className="plato">
        <span className="onda" /><span className="onda o2" /><span className="onda o3" />
        <svg className="vinilo" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="98" fill="#1d1715" />
          {[90, 82, 74, 66, 58, 50].map((r) => <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#2e2622" strokeWidth="1.2" />)}
          <path d="M40 60 A70 70 0 0 1 80 32" stroke="#ffffff22" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="100" cy="100" r="34" fill="var(--amb-etiqueta)" />
          <circle cx="100" cy="100" r="30" fill="none" stroke="#ffffff55" strokeWidth=".8" strokeDasharray="2 2" />
          <path d="M100 116c-5-3.8-9.4-7.3-9.4-11.6 0-2.8 2.3-5 5-5 1.9 0 3.5 1 4.4 2.5.9-1.5 2.5-2.5 4.4-2.5 2.7 0 5 2.2 5 5 0 4.3-4.4 7.8-9.4 11.6z" fill="#fff" opacity=".9" />
          <text x="100" y="86" textAnchor="middle" fontSize="8.5" fill="#fff" fontFamily="Atkinson Hyperlegible, sans-serif" letterSpacing="1.2">{etiqueta.toUpperCase().slice(0, 18)}</text>
          <circle cx="100" cy="100" r="3" fill="#1d1715" />
        </svg>
        <svg className="brazo" viewBox="0 0 80 160" aria-hidden="true">
          <circle cx="60" cy="14" r="10" fill="#cbb79c" stroke="#9c8569" />
          <path d="M60 14 L54 118 L38 140" fill="none" stroke="#b9a385" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="28" y="134" width="16" height="12" rx="2" fill="#8f7a5e" transform="rotate(35 36 140)" />
        </svg>
        <button className="boton-play" onClick={alternar} aria-label={sonando ? 'Pausar la canción' : 'Reproducir la canción'}>
          {sonando ? <Pause size={26} fill="currentColor" aria-hidden="true" /> : <Play size={26} fill="currentColor" aria-hidden="true" style={{ marginLeft: 3 }} />}
        </button>
      </div>
      <div className="ecualizador" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} style={{ animationDelay: `${(i * 137) % 600}ms` }} />)}</div>
      <div className="progreso-audio">
        <span className="num">{mmss(t)}</span>
        <input type="range" min="0" max={dur || 0} step="0.1" value={t} aria-label="Posición de la canción"
          onChange={(e) => { audio.current.currentTime = Number(e.target.value); setT(Number(e.target.value)); }} />
        <span className="num">{mmss(dur)}</span>
      </div>
      <audio ref={audio} src={src} preload="metadata" playsInline loop
        onPlay={() => setSonando(true)} onPause={() => setSonando(false)} onEnded={() => setSonando(false)}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} />
    </div>
  );
}

// Reproductor incrustado de Spotify, YouTube o Apple Music a partir del enlace.
// Bajar / subir la música de fondo (audio subido o YouTube; Spotify se pausa porque no deja bajar el volumen)
let fondoBajado = false;
let fadeT = null;
const VOL_BAJO = 0.12;
export function pausarFondo() {
  window.dispatchEvent(new Event('fondo-pausa'));
  const a = audioCompartido();
  if (!a.paused && !a.dataset.silencio && !a.dataset.estacion) {
    fondoBajado = true;
    clearInterval(fadeT);
    fadeT = setInterval(() => { a.volume = Math.max(VOL_BAJO, a.volume - 0.08); if (a.volume <= VOL_BAJO + 0.001) clearInterval(fadeT); }, 40);
  }
}
export function reanudarFondo() {
  window.dispatchEvent(new Event('fondo-sigue'));
  if (!fondoBajado) return;
  fondoBajado = false;
  const a = audioCompartido();
  clearInterval(fadeT);
  if (a.paused) a.play().catch(() => {});
  fadeT = setInterval(() => { a.volume = Math.min(1, a.volume + 0.06); if (a.volume >= 0.999) clearInterval(fadeT); }, 60);
}

export function embedDe(url = '', auto = false) {
  let m = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
  if (m) return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator`, alto: m[1] === 'track' || m[1] === 'episode' ? 152 : 352, tipo: 'spotify' };
  m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([A-Za-z0-9_-]{6,})/);
  if (m) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1&loop=1&enablejsapi=1&playlist=${m[1]}${auto ? '&autoplay=1' : ''}`, proporcion: '16 / 9', tipo: 'youtube' };
  m = url.match(/music\.apple\.com\/(.+)/);
  if (m) return { src: `https://embed.music.apple.com/${m[1]}`, alto: /[?&]i=/.test(url) ? 175 : 450, tipo: 'apple' };
  return null;
}

// Canción subida que suena sola al abrir el sobre (cualquier día)
export function MiniReproductor({ src }) {
  const [sonando, setSonando] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);
  const [k, setK] = useState(0);
  useEffect(() => {
    const a = audioCompartido();
    delete a.dataset.silencio;
    a.volume = 1;
    a.loop = true; // las canciones se repiten mientras el sobre esté abierto
    a.src = src;
    a.currentTime = 0;
    const on = () => setSonando(true);
    const off = () => setSonando(false);
    const tiempo = () => setK(a.duration ? a.currentTime / a.duration : 0);
    a.addEventListener('play', on); a.addEventListener('pause', off); a.addEventListener('ended', off); a.addEventListener('timeupdate', tiempo);
    if (sonidoActivo()) {
      window.dispatchEvent(new Event('musica-regalo'));
      a.play().catch(() => setBloqueado(true));
    }
    return () => {
      a.pause();
      a.removeEventListener('play', on); a.removeEventListener('pause', off); a.removeEventListener('ended', off); a.removeEventListener('timeupdate', tiempo);
    };
  }, [src]);
  function alternar() {
    const a = audioCompartido();
    if (a.paused) { window.dispatchEvent(new Event('musica-regalo')); a.play().then(() => setBloqueado(false)).catch(() => {}); } else a.pause();
  }
  return (
    <div className={`mini-reproductor ${sonando ? 'sonando' : ''}`}>
      <svg className="mini-vinilo" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#1d1715" /><circle cx="20" cy="20" r="14" fill="none" stroke="#2e2622" /><circle cx="20" cy="20" r="10" fill="none" stroke="#2e2622" /><circle cx="20" cy="20" r="7" fill="#b7505f" /><circle cx="20" cy="20" r="1.4" fill="#1d1715" /></svg>
      <div className="mini-texto">
        <strong><Music2 size={14} aria-hidden="true" /> {sonando ? 'Sonando: tu canción de hoy' : bloqueado ? 'Toca ▶ para escuchar tu canción' : 'Tu canción de hoy'}</strong>
        <span className="mini-barra"><span style={{ width: `${k * 100}%` }} /></span>
      </div>
      <button className="mini-boton" onClick={alternar} aria-label={sonando ? 'Pausar la canción' : 'Reproducir la canción'}>
        {sonando ? <Pause size={18} fill="currentColor" aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}
      </button>
    </div>
  );
}

// Spotify con su API de iframe: intenta reproducir solo al cargar (si el navegador lo permite).
let apiSpotify = null;
export function cargarApiSpotify() {
  if (apiSpotify) return apiSpotify;
  apiSpotify = new Promise((ok) => {
    window.onSpotifyIframeApiReady = (api) => ok(api);
    const sc = document.createElement('script');
    sc.src = 'https://open.spotify.com/embed/iframe-api/v1';
    sc.async = true;
    document.body.appendChild(sc);
  });
  return apiSpotify;
}
function SpotifyAuto({ url, alto }) {
  const ref = useRef();
  useEffect(() => {
    const m = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
    if (!m) return;
    let ctrl;
    let vivo = true;
    let sonandoSp = false;
    let pausadoPorFondo = false;
    const pausa = () => { if (ctrl && sonandoSp) { pausadoPorFondo = true; try { ctrl.pause(); } catch { /* nada */ } } };
    const sigue = () => { if (ctrl && pausadoPorFondo) { pausadoPorFondo = false; try { ctrl.resume(); } catch { /* nada */ } } };
    window.addEventListener('fondo-pausa', pausa); window.addEventListener('fondo-sigue', sigue);
    cargarApiSpotify().then((api) => {
      if (!vivo || !ref.current) return;
      api.createController(ref.current, { uri: `spotify:${m[1]}:${m[2]}`, width: '100%', height: alto }, (c) => {
        ctrl = c;
        // Spotify no trae repetición en el reproductor incrustado: al terminar, vuelve a empezar
        let ultima = { pos: 0, dur: 0 };
        c.addListener('playback_update', (e) => {
          const { position = 0, duration = 0, isPaused } = e.data || {};
          const termino = duration > 0 && isPaused && ultima.dur > 0 && ultima.pos >= ultima.dur - 1500 && position < 1500;
          if (termino && vivo) { try { c.seek(0); c.resume(); } catch { /* nada */ } }
          ultima = { pos: position, dur: duration };
        });
        c.addListener('playback_update', (e) => { sonandoSp = !(e.data || {}).isPaused; });
        c.addListener('ready', () => {
          if (!sonidoActivo()) return;
          window.dispatchEvent(new Event('musica-regalo'));
          try { c.play(); } catch { /* el navegador puede exigir un toque */ }
        });
      });
    });
    return () => { vivo = false; window.removeEventListener('fondo-pausa', pausa); window.removeEventListener('fondo-sigue', sigue); try { ctrl?.pause?.(); ctrl?.destroy?.(); } catch { /* nada */ } };
  }, [url]);
  return <div className="incrustado-spotify" style={{ minHeight: alto }}><div ref={ref} /></div>;
}

export function Incrustado({ url, auto = false }) {
  const yt = useRef();
  useEffect(() => {
    const cmd = (func, args = '') => () => { try { yt.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*'); } catch { /* nada */ } };
    const pausa = cmd('setVolume', [12]); const sigue = cmd('setVolume', [100]);
    window.addEventListener('fondo-pausa', pausa); window.addEventListener('fondo-sigue', sigue);
    return () => { window.removeEventListener('fondo-pausa', pausa); window.removeEventListener('fondo-sigue', sigue); };
  }, []);
  const e = embedDe(url, auto);
  if (!e) return null;
  if (auto && e.tipo === 'spotify') return <SpotifyAuto url={url} alto={e.alto} />;
  if (auto && e.tipo === 'youtube') window.dispatchEvent(new Event('musica-regalo'));
  return (
    <iframe
      ref={e.tipo === 'youtube' ? yt : undefined}
      className="incrustado"
      src={e.src}
      title="Reproductor de la canción"
      style={{ height: e.alto, aspectRatio: e.proporcion }}
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading={auto ? 'eager' : 'lazy'}
    />
  );
}

// Casete "Mix para Sara": los carretes giran; "Rebobinar" los hace girar hacia atrás con sonido de cinta.
export function Casete({ titulo = 'Mix para Sara' }) {
  const [modo, setModo] = useState('normal'); // normal | rebobinar | adelantar
  function mover(m) {
    setModo(m);
    sonidoRebobinar(m === 'rebobinar');
    setTimeout(() => setModo('normal'), 1300);
  }
  const carrete = (cx) => (
    <g className="carrete" style={{ transformOrigin: `${cx}px 86px` }}>
      <circle cx={cx} cy="86" r="17" fill="#f6efe2" />
      {[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={cx - 2} y="72" width="4" height="8" rx="1" fill="#3a2f2a" transform={`rotate(${a} ${cx} 86)`} />)}
      <circle cx={cx} cy="86" r="6" fill="#3a2f2a" />
    </g>
  );
  return (
    <div className={`casete-zona ${modo}`}>
      <svg className="casete" viewBox="0 0 260 168" role="img" aria-label="Casete con tu playlist">
        <rect x="4" y="4" width="252" height="160" rx="14" fill="#2f2a33" />
        <rect x="10" y="10" width="240" height="148" rx="10" fill="#3c3541" />
        {/* etiqueta */}
        <rect x="22" y="18" width="216" height="96" rx="6" fill="#f3e6c9" />
        <rect x="22" y="18" width="216" height="22" rx="6" fill="#e0794f" />
        <rect x="22" y="34" width="216" height="6" fill="#e9a23b" />
        <text x="34" y="34" fontSize="13" fill="#fff" fontFamily="Shrikhand, cursive">A</text>
        <text x="130" y="60" textAnchor="middle" fontSize="18" fill="#7a1f2b" fontFamily="Gochi Hand, cursive">{titulo}</text>
        <path d="M44 66 H216" stroke="#c9b48c" strokeWidth="1" />
        {/* ventana de la cinta */}
        <rect x="64" y="68" width="132" height="36" rx="18" fill="#1f1b22" />
        <path d="M88 96 C110 90 150 90 172 96" stroke="#5a4033" strokeWidth="6" fill="none" />
        {carrete(88)}{carrete(172)}
        {/* base */}
        <path d="M54 164 L66 128 H194 L206 164Z" fill="#2a2530" />
        {[84, 130, 176].map((x) => <circle key={x} cx={x} cy="148" r="5" fill="#1f1b22" />)}
        <path d="M128 112c-4-3-7.4-5.8-7.4-9.2 0-2.3 1.8-4.1 4.1-4.1 1.4 0 2.6.7 3.4 1.8.8-1.1 2-1.8 3.4-1.8 2.3 0 4.1 1.8 4.1 4.1 0 3.4-3.4 6.2-7.4 9.2z" fill="#e0794f" transform="translate(84 -6) scale(.8)" />
      </svg>
      <div className="casete-botones">
        <button className="btn-retro" onClick={() => mover('rebobinar')} aria-label="Rebobinar">⏪ Rebobinar</button>
        <button className="btn-retro" onClick={() => mover('adelantar')} aria-label="Adelantar">Adelantar ⏩</button>
      </div>
    </div>
  );
}

// "Portada" del casete: si el mensaje trae varias líneas, se escribe como lista de canciones (A1, A2…)
export function PortadaCasete({ texto }) {
  const lineas = texto.split('\n').map((l) => l.trim()).filter(Boolean);
  const lista = lineas.length >= 3;
  return (
    <div className="portada-casete">
      <div className="portada-cabeza"><span>Lado A</span><strong>Nuestro diciembre</strong><span>♥ 2026</span></div>
      {lista ? (
        <ol className="lista-pistas">
          {lineas.map((l, i) => <li key={i}><span className="pista-num">{i < Math.ceil(lineas.length / 2) ? 'A' : 'B'}{(i % Math.ceil(lineas.length / 2)) + 1}</span>{l.replace(/^(\d+\s*[.)\-:–]|[-•*])\s*/, '')}</li>)}
        </ol>
      ) : <p className="portada-nota">{texto}</p>}
      <p className="portada-firma">Grabado con amor por Erick</p>
    </div>
  );
}

// Botón de música discreto: la canción del día suena sola al abrir, en bucle, y solo queda un botoncito de play/pausa
export function MusicaDiscreta({ src, enlace }) {
  const [sonando, setSonando] = useState(false);
  const [verReproductor, setVerReproductor] = useState(false);
  useEffect(() => {
    if (!src) return undefined;
    const a = audioCompartido();
    delete a.dataset.silencio;
    a.volume = 1;
    a.loop = true;
    a.src = src;
    a.currentTime = 0;
    const on = () => setSonando(true);
    const off = () => setSonando(false);
    a.addEventListener('play', on); a.addEventListener('pause', off);
    // al terminar vuelve a empezar (por si el navegador ignora "loop")
    const otraVez = () => { a.currentTime = 0; a.play().catch(() => {}); };
    a.addEventListener('ended', otraVez);
    if (sonidoActivo()) { window.dispatchEvent(new Event('musica-regalo')); a.play().catch(() => {}); }
    return () => { a.pause(); a.removeEventListener('play', on); a.removeEventListener('pause', off); a.removeEventListener('ended', otraVez); };
  }, [src]);
  function alternar() {
    if (!src) { setVerReproductor((v) => !v); return; }
    const a = audioCompartido();
    if (a.paused) { window.dispatchEvent(new Event('musica-regalo')); a.play().catch(() => {}); } else a.pause();
  }
  return (
    <>
      <button className={`musica-discreta ${sonando ? 'sonando' : ''}`} onClick={alternar} aria-label={!src ? 'Mostrar u ocultar el reproductor de la canción' : sonando ? 'Pausar la canción' : 'Reproducir la canción'}>
        {!src ? <Music2 size={14} aria-hidden="true" /> : sonando ? <Pause size={14} fill="currentColor" aria-hidden="true" /> : <Play size={14} fill="currentColor" aria-hidden="true" />}
      </button>
      {!src && enlace && (
        <div className={`reproductor-escondido ${verReproductor ? 'visible' : ''}`}>
          <Incrustado url={enlace} auto />
        </div>
      )}
    </>
  );
}
