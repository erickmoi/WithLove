import { useEffect, useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';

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
      <audio ref={audio} src={src} preload="metadata" playsInline
        onPlay={() => setSonando(true)} onPause={() => setSonando(false)} onEnded={() => setSonando(false)}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} />
    </div>
  );
}

// Reproductor incrustado de Spotify, YouTube o Apple Music a partir del enlace.
export function embedDe(url = '') {
  let m = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
  if (m) return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator`, alto: m[1] === 'track' || m[1] === 'episode' ? 152 : 352, tipo: 'spotify' };
  m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([A-Za-z0-9_-]{6,})/);
  if (m) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1`, proporcion: '16 / 9', tipo: 'youtube' };
  m = url.match(/music\.apple\.com\/(.+)/);
  if (m) return { src: `https://embed.music.apple.com/${m[1]}`, alto: /[?&]i=/.test(url) ? 175 : 450, tipo: 'apple' };
  return null;
}

export function Incrustado({ url }) {
  const e = embedDe(url);
  if (!e) return null;
  return (
    <iframe
      className="incrustado"
      src={e.src}
      title="Reproductor de la canción"
      style={{ height: e.alto, aspectRatio: e.proporcion }}
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    />
  );
}
