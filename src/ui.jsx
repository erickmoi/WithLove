import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Heart, Lock, Moon, Sun, MonitorSmartphone, Star, Sparkles, Eye, EyeOff } from 'lucide-react';

// ---------- Fechas (zona El Salvador) ----------
const fmtCorta = new Intl.DateTimeFormat('es-SV', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const fmtDiaMes = new Intl.DateTimeFormat('es-SV', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const fmtHora = new Intl.DateTimeFormat('es-SV', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/El_Salvador' });
const limpiar = (s) => s.replace(/\./g, '');
export const fechaCorta = (iso) => limpiar(fmtCorta.format(new Date(`${iso}T12:00:00Z`)));
export const diaMes = (iso) => limpiar(fmtDiaMes.format(new Date(`${iso}T12:00:00Z`)));
export const fechaHora = (ms) => limpiar(fmtHora.format(new Date(ms)));
export const dos = (n) => String(n).padStart(2, '0');

export function cuentaRegresiva(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const hms = `${dos(Math.floor((s % 86400) / 3600))}:${dos(Math.floor((s % 3600) / 60))}:${dos(s % 60)}`;
  return d > 0 ? `${d} d ${hms}` : hms;
}

// ---------- Tema: Sistema / Claro / Oscuro ----------
const ORDEN = ['sistema', 'claro', 'oscuro'];
export function useTema() {
  const [modo, setModo] = useState(() => localStorage.getItem('adviento-tema') || 'sistema');
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const aplicar = () => {
      const oscuro = modo === 'oscuro' || (modo === 'sistema' && mq.matches);
      document.documentElement.dataset.theme = oscuro ? 'oscuro' : 'claro';
    };
    aplicar();
    localStorage.setItem('adviento-tema', modo);
    mq.addEventListener('change', aplicar);
    return () => mq.removeEventListener('change', aplicar);
  }, [modo]);
  return [modo, setModo];
}

export function BotonTema({ modo, setModo }) {
  const Icono = modo === 'claro' ? Sun : modo === 'oscuro' ? Moon : MonitorSmartphone;
  const siguiente = ORDEN[(ORDEN.indexOf(modo) + 1) % 3];
  return (
    <button className="btn-icono" onClick={() => setModo(siguiente)} aria-label={`Tema: ${modo}. Cambiar a ${siguiente}`} title={`Tema: ${modo}`}>
      <Icono size={19} aria-hidden="true" />
    </button>
  );
}

// ---------- Avisos ----------
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const timer = useRef();
  const mostrar = useCallback((texto, accion) => {
    clearTimeout(timer.current);
    setT({ texto, accion, id: Date.now() });
    timer.current = setTimeout(() => setT(null), accion ? 5000 : 2800);
  }, []);
  return (
    <ToastCtx.Provider value={mostrar}>
      {children}
      {t && (
        <div className="toast" role="status" key={t.id}>
          <span>{t.texto}</span>
          {t.accion && <button onClick={() => { t.accion.fn(); setT(null); }}>{t.accion.texto}</button>}
        </div>
      )}
    </ToastCtx.Provider>
  );
}

// ---------- Sobre del calendario ----------
const iconoEspecial = (n) => (n === 1 ? Heart : n === 16 ? Star : Sparkles);

export function Sobre({ dia, onClick }) {
  const { n, estado, especial, fecha } = dia;
  const IconoEsp = iconoEspecial(n);
  const etiqueta = `Día ${n}, ${fechaCorta(fecha)}${especial ? `, ${especial}` : ''}: ${estado === 'abierto' ? 'abierto' : estado === 'disponible' ? 'listo para abrir' : estado === 'preparando' ? 'se está preparando' : 'sellado'}`;
  return (
    <button className={`sobre ${estado} ${especial ? 'especial' : ''}`} onClick={onClick} aria-label={etiqueta}>
      <svg className="solapa" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true">
        <path d={estado === 'abierto' ? 'M1 45 L50 4 L99 45' : 'M1 1 L50 40 L99 1'} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {especial && <IconoEsp className="icono-especial" size={14} aria-hidden="true" fill={n === 1 ? 'currentColor' : 'none'} />}
      {estado === 'bloqueado' && <Lock className="candado" size={13} aria-hidden="true" />}
      {estado === 'preparando' && <span className="candado preparando-icono" aria-hidden="true">✨</span>}
      <span className="sello">{n}</span>
      <span className="fecha">{diaMes(fecha)}</span>
    </button>
  );
}

// Animación de sello que se rompe
const CORAZON = 'M12 21.6C6.6 17.5 2 13.6 2 8.6 2 5.4 4.5 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.5 3 22 5.4 22 8.6c0 5-4.6 8.9-10 13z';
const ESTRELLA = 'M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.3l7.1-.7z';
const ICONOS = {
  corazon: (c = '#b7505f') => <path d={CORAZON} fill={c} />,
  estrella: (c = '#e9c46a') => <path d={ESTRELLA} fill={c} />,
  destello: (c = '#e9c46a') => <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill={c} />,
  petalo: (c = '#e8a3ad') => <path d="M12 1C18 6 20 13 12 23 4 13 6 6 12 1z" fill={c} />,
  flor: (c = '#e8a3ad') => <g>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="12" cy="6.5" rx="4" ry="5.6" fill={c} transform={`rotate(${a} 12 12)`} />)}<circle cx="12" cy="12" r="3.2" fill="#e9c46a" /></g>,
  nota: (c = '#7a1f2b') => <path d="M9 2v13.4A3.6 3.6 0 1 0 11.4 19V7H18V2z" fill={c} />,
  notas: (c = '#b7505f') => <path d="M6 3v12.4A3.4 3.4 0 1 0 8.2 18.6V8.4L18 6.4v7A3.4 3.4 0 1 0 20.2 16.6V1z" fill={c} />,
  capsula: (c = '#8fbfb0', c2 = '#f2d17a') => <g transform="rotate(-35 12 12)"><rect x="2" y="7.5" width="20" height="9" rx="4.5" fill={c} /><path d="M12 7.5h5.5a4.5 4.5 0 0 1 0 9H12z" fill={c2} /><rect x="5" y="9.5" width="5" height="1.8" rx=".9" fill="#ffffffaa" /></g>,
  tableta: () => <g><circle cx="12" cy="12" r="9" fill="#fffaf5" stroke="#9fb0bf" strokeWidth="1.4" /><path d="M5 12h14" stroke="#9fb0bf" strokeWidth="1.4" /></g>,
  reloj: (c = '#c79a4a') => <g><circle cx="12" cy="13" r="9" fill="#fffaf2" stroke={c} strokeWidth="2" /><path d="M12 13V8M12 13l4 2" stroke="#3d3552" strokeWidth="1.8" strokeLinecap="round" /><path d="M10 2h4" stroke={c} strokeWidth="2" strokeLinecap="round" /></g>,
  arena: (c = '#c79a4a') => <g><path d="M5 2h14M5 22h14" stroke={c} strokeWidth="2.2" strokeLinecap="round" /><path d="M7 3h10l-4.2 9 4.2 9H7l4.2-9z" fill="#fffaf2" stroke={c} strokeWidth="1.6" strokeLinejoin="round" /><path d="M9.2 20h5.6l-2.8-5z" fill="#e8a3ad" /><path d="M9 5h6l-3 5z" fill="#f2d17a" /></g>,
  sobre: (c = '#fffaf1') => <g><rect x="2" y="5" width="20" height="14" rx="2" fill={c} stroke="#33497f" strokeWidth="1.2" /><path d="M2.5 6L12 13l9.5-7" fill="none" stroke="#33497f" strokeWidth="1.2" /><path d={CORAZON} fill="#b7505f" transform="translate(8.4 10.2) scale(.3)" /></g>,
  copo: (c = '#cfe3f2') => <g stroke={c} strokeWidth="2" strokeLinecap="round">{[0, 60, 120].map((a) => <path key={a} d="M12 2v20M9 5l3 3 3-3M9 19l3-3 3 3" fill="none" transform={`rotate(${a} 12 12)`} />)}</g>,
  confeti: (c = '#e9c46a') => <rect x="8" y="3" width="8" height="18" rx="2" fill={c} />,
  palomita: () => <g>{[[9, 10, 5], [15, 9, 5.5], [12, 15, 5.5], [7, 15, 4]].map(([x, y, r], j) => <circle key={j} cx={x} cy={y} r={r} fill={j % 2 ? '#fff6e0' : '#f6e1b0'} stroke="#d6ac78" strokeWidth=".6" />)}</g>,
  boleto: (c = '#e9c46a') => <g transform="rotate(-14 12 12)"><path d="M2 7h20v3.4a1.8 1.8 0 0 0 0 3.2V17H2v-3.4a1.8 1.8 0 0 0 0-3.2z" fill={c} /><path d="M16 7v10" stroke="#7a1424" strokeDasharray="1.4 1.4" /><path d={CORAZON} fill="#7a1424" transform="translate(5.5 8.6) scale(.28)" /></g>,
  claqueta: () => <g><rect x="2" y="9" width="20" height="13" rx="1.6" fill="#2b2226" /><path d="M2 9 L21 3.6 L22 7.4 L3 12.8z" fill="#2b2226" /><path d="M6 7.9l2.6-.7-1.3 3-2.6.7zM12 6.2l2.6-.7-1.3 3-2.6.7zM18 4.5l2.6-.7-1.3 3-2.6.7z" fill="#f3e7dc" /></g>,
  farol: (c = '#f6a85a') => <g><rect x="8" y="2" width="8" height="2.4" rx="1" fill="#9b5a2a" /><ellipse cx="12" cy="12" rx="8" ry="8.6" fill={c} /><path d="M7 6c-2.6 5-2.6 7 0 12M12 4v16M17 6c2.6 5 2.6 7 0 12" stroke="#ffffff66" strokeWidth=".9" fill="none" /><rect x="8" y="19.6" width="8" height="2.4" rx="1" fill="#9b5a2a" /></g>,
  interroga: (c = '#8c6cf0') => <g><circle cx="12" cy="12" r="11" fill={c} /><text x="12" y="17.5" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff" fontFamily="Bungee, sans-serif">?</text></g>,
  luz: (c = '#ffd98a') => <g><circle cx="12" cy="12" r="9" fill={c} opacity=".35" /><circle cx="12" cy="12" r="4" fill={c} /></g>,
  casete: () => <g><rect x="1" y="5" width="22" height="14" rx="2.4" fill="#3c3541" /><rect x="3.5" y="7" width="17" height="6" rx="1.2" fill="#f3e6c9" /><rect x="3.5" y="7" width="17" height="1.8" fill="#e0794f" /><circle cx="8" cy="15.5" r="2" fill="#f6efe2" /><circle cx="16" cy="15.5" r="2" fill="#f6efe2" /></g>,
  disco: () => <g><circle cx="12" cy="12" r="10.5" fill="#2f2a33" /><circle cx="12" cy="12" r="7" fill="none" stroke="#4a4250" /><circle cx="12" cy="12" r="4" fill="#e0794f" /><circle cx="12" cy="12" r="1.2" fill="#2f2a33" /></g>,
  burbuja: () => <g><circle cx="12" cy="12" r="9" fill="#ffffff66" stroke="#9fb3ad" strokeWidth="1.4" /><path d="M7 9a6 6 0 0 1 4-4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" /></g>,
  hojita: (c = '#9dbca8') => <ellipse cx="12" cy="12" rx="6.5" ry="10" fill={c} transform="rotate(25 12 12)" />,
  lavanda: () => <g><path d="M12 23V10" stroke="#7f9e8a" strokeWidth="1.4" />{[0, 1, 2, 3, 4].map((j) => <ellipse key={j} cx={12 + (j % 2 ? 2.6 : -2.6)} cy={3 + j * 3.4} rx="2.6" ry="3.2" fill="#a993cf" />)}</g>,
  gota: (c = '#e7c98f') => <path d="M12 2C16 9 19 13 19 16.5a7 7 0 0 1-14 0C5 13 8 9 12 2z" fill={c} />,
  uva: (c = '#8a4fd1') => <g><path d="M12 2v4" stroke="#6b8f4e" strokeWidth="1.6" /><circle cx="9" cy="10" r="3.2" fill={c} /><circle cx="15" cy="10" r="3.2" fill={c} /><circle cx="12" cy="14.5" r="3.2" fill={c} /><circle cx="8" cy="15.5" r="2.8" fill={c} opacity=".9" /><circle cx="16" cy="15.5" r="2.8" fill={c} opacity=".9" /><circle cx="12" cy="19.5" r="2.8" fill={c} /></g>,
  frasco: (c = '#cfe2ff') => <g><rect x="8" y="2" width="8" height="3" rx="1" fill="#c98f5a" /><path d="M7 5h10v2c2 1 3 3 3 5v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8c0-2 1-4 3-5z" fill={c} opacity=".85" /><rect x="7" y="15" width="4" height="3" fill="#ffd6d6" /><rect x="12" y="16" width="4" height="3" fill="#ffe8a8" /></g>,
  moneda: (c = '#e2b23f') => <g><circle cx="12" cy="12" r="9" fill={c} /><circle cx="12" cy="12" r="6.5" fill="none" stroke="#fff3c4" strokeWidth="1.2" /><text x="12" y="15.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#8f6315">♥</text></g>,
  corona: (c = '#e2b23f') => <g><path d="M3 18l2-11 4 5 3-7 3 7 4-5 2 11z" fill={c} /><rect x="3" y="18" width="18" height="3" rx="1" fill={c} /><circle cx="12" cy="14" r="1.6" fill="#d7263d" /><circle cx="7" cy="15" r="1.2" fill="#2e933c" /><circle cx="17" cy="15" r="1.2" fill="#2e933c" /></g>,
  trofeo: (c = '#e2b23f') => <g><path d="M7 3h10v5a5 5 0 0 1-10 0z" fill={c} /><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4" stroke={c} strokeWidth="1.6" fill="none" /><rect x="11" y="12" width="2" height="5" fill={c} /><rect x="7.5" y="17" width="9" height="4" rx="1" fill="#2a1a12" /></g>,
  claqueta: (c = '#1a1010') => <g><rect x="3" y="9" width="18" height="12" rx="1.5" fill={c} /><path d="M3 9l17-5 1 3.5L4 12z" fill="#fff" /><path d="M7 7.8l2 2.7M11 6.6l2 2.7M15 5.4l2 2.7" stroke={c} strokeWidth="1.6" /></g>,
  radio: (c = '#e2553b') => <g><path d="M7 6l9-4" stroke="#3a2a22" strokeWidth="1.4" strokeLinecap="round" /><rect x="2" y="7" width="20" height="14" rx="3" fill={c} /><circle cx="8" cy="14" r="4" fill="#3a2a22" /><circle cx="8" cy="14" r="1.6" fill={c} /><rect x="14" y="10" width="6" height="3" rx="1" fill="#fff3d6" /><circle cx="17" cy="17" r="1.6" fill="#fff3d6" /></g>,
  nota: (c = '#3a2a22') => <g><path d="M9 18V5l11-2v13" stroke={c} strokeWidth="2" fill="none" /><circle cx="6.5" cy="18" r="3" fill={c} /><circle cx="17.5" cy="16" r="3" fill={c} /></g>,
  microfono: (c = '#c9a24a') => <g><rect x="8" y="2" width="8" height="13" rx="4" fill="#3a2a22" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" /></g>,
  tira: (c = '#ffe8a8') => <g><path d="M12 1v4" stroke="#6b8f4e" strokeWidth="1.4" /><rect x="7" y="5" width="10" height="18" rx="1.5" fill={c} /><path d="M9.5 10h5M9.5 13.5h5M9.5 17h3" stroke="#9a7a5a" strokeWidth="1" strokeLinecap="round" /></g>,
  bambu: (c = '#8bb26a') => <g><path d="M4 20C8 12 14 8 21 4" stroke="#6b8f4e" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M10 13q5-6 11-4q-6 5-11 4z" fill={c} /><path d="M6 17q-3-6 1-10q2 6-1 10z" fill={c} /></g>,
  esmalte: (c = '#ff6f61') => <g><rect x="9" y="1" width="6" height="8" rx="1.5" fill="#2a2a2a" /><rect x="5" y="8" width="14" height="15" rx="5" fill={c} /><rect x="8" y="11" width="3" height="8" rx="1.5" fill="#fff" opacity=".5" /></g>,
  burbuja: (c = '#bfeee0') => <g><circle cx="12" cy="12" r="9" fill={c} opacity=".55" stroke="#fff" strokeWidth="1.2" /><circle cx="9" cy="9" r="2.4" fill="#fff" opacity=".8" /></g>,
  tijeras: (c = '#c9a24a') => <g fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round"><circle cx="6" cy="18" r="3.4" /><circle cx="18" cy="18" r="3.4" /><path d="M8.4 15.6L19 3M15.6 15.6L5 3" /></g>,
  labial: (c = '#c2185b') => <g><rect x="7" y="13" width="10" height="10" rx="2" fill="#c9a24a" /><rect x="8.5" y="8" width="7" height="6" fill="#1a1414" /><path d="M9 8V4l6-3v7z" fill={c} /></g>,
  secador: (c = '#f3c6cf') => <g><rect x="9" y="12" width="5" height="11" rx="2.4" fill="#1a1414" transform="rotate(-12 11 17)" /><path d="M2 4h13a7 7 0 0 1 0 14H2z" fill={c} /><circle cx="15" cy="11" r="3" fill="#1a1414" /></g>,
  calendario: (c = '#d9734e') => <g><rect x="2" y="4" width="20" height="18" rx="3" fill="#fffaf0" stroke="#2d3a5a" strokeWidth="1.4" /><rect x="2" y="4" width="20" height="6" rx="3" fill={c} /><path d="M7 2v5M17 2v5" stroke="#2d3a5a" strokeWidth="1.8" strokeLinecap="round" /><text x="12" y="19.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#2d3a5a">27</text></g>,
  lapiz: (c = '#e0a526') => <g transform="rotate(-40 12 12)"><rect x="9" y="1" width="6" height="16" fill={c} /><rect x="9" y="1" width="6" height="3" fill="#e8a3ad" /><path d="M9 17h6l-3 6z" fill="#f3d9b5" /><path d="M11 21h2l-1 2z" fill="#2d3a5a" /></g>,
  palomaVisto: (c = '#6b8f71') => <g><circle cx="12" cy="12" r="10" fill={c} /><path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></g>,
  taza: (c = '#fffaf2') => <g><path d="M4 8h13l-1.4 10a3 3 0 0 1-3 2.6H8.4a3 3 0 0 1-3-2.6z" fill={c} stroke="#8a4b2a" strokeWidth="1.3" /><path d="M17 10h1.6a2.6 2.6 0 0 1 0 5.2H16.4" fill="none" stroke="#8a4b2a" strokeWidth="1.3" /><path d="M8 5c-1-1.6 1-2.2 0-3.8M12 5c-1-1.6 1-2.2 0-3.8" stroke="#c8a07a" strokeWidth="1.2" fill="none" strokeLinecap="round" /><path d="M10.5 14.6c-1.6-1.2-2.8-2-2.8-3.2 0-.8.6-1.4 1.4-1.4.6 0 1 .3 1.4.8.4-.5.8-.8 1.4-.8.8 0 1.4.6 1.4 1.4 0 1.2-1.2 2-2.8 3.2z" fill="#c8553d" /></g>,
  grano: (c = '#6b3a20') => <g transform="rotate(30 12 12)"><ellipse cx="12" cy="12" rx="6.5" ry="9.5" fill={c} /><path d="M12 3c-3 4 3 14 0 18" stroke="#3e200f" strokeWidth="1.4" fill="none" /></g>,
  calcetin: (c = '#b8323c') => <g><rect x="6" y="2" width="11" height="4.4" rx="2" fill="#fffaf2" /><path d="M7 6h9v8c0 2 1 3 3 4.2 2.6 1.8 1.4 5.2-1.6 5.2h-6c-4 0-5.4-3-4.4-6.4z" fill={c} /><path d="M7 10h9" stroke="#fff" strokeWidth="1.6" /></g>,
  foquito: (c = '#ffcf4d') => <g><rect x="9.5" y="2" width="5" height="4" rx="1" fill="#2a3a2a" /><ellipse cx="12" cy="13" rx="6" ry="8.4" fill={c} /><ellipse cx="10" cy="10" rx="1.6" ry="3" fill="#ffffff88" /></g>,
  notita: (c = '#fbe3b8') => <g transform="rotate(-12 12 12)"><rect x="2" y="5" width="20" height="14" rx="2" fill={c} stroke="#0000001f" /><path d="M12 15.6c-2.4-1.8-4.4-3.5-4.4-5.4 0-1.3 1-2.4 2.4-2.4.8 0 1.6.4 2 1.1.4-.7 1.2-1.1 2-1.1 1.4 0 2.4 1.1 2.4 2.4 0 1.9-2 3.6-4.4 5.4z" fill="#b7505f" /></g>,
};
const ESTALLIDOS = {
  flores: [['flor', '#e8a3ad'], ['petalo', '#f3c6c9'], ['flor', '#d98292'], ['petalo', '#e8a3ad'], ['corazon', '#b7505f']],
  corazones: [['corazon', '#b7505f'], ['corazon', '#e8a3ad'], ['corazon', '#f3c6c9'], ['destello', '#e9c46a']],
  carta: [['sobre'], ['corazon', '#b7505f'], ['sobre', '#fbe9e9'], ['destello', '#e9c46a']],
  musica: [['nota', '#7a1f2b'], ['notas', '#b7505f'], ['nota', '#e8a3ad'], ['corazon', '#b7505f']],
  tratamiento: [['capsula', '#8fbfb0', '#f2d17a'], ['tableta'], ['capsula', '#e8a3ad', '#fffaf5'], ['corazon', '#e8a3ad'], ['capsula', '#9aa8d6', '#ffffff']],
  tiempo: [['reloj'], ['arena'], ['corazon', '#b7505f'], ['estrella', '#e9c46a'], ['reloj', '#b7505f']],
  estrellas: [['estrella', '#e9c46a'], ['destello', '#fff3c4'], ['estrella', '#f6d98b']],
  nochebuena: [['calcetin', '#b8323c'], ['foquito', '#ffcf4d'], ['estrella', '#ffcf4d'], ['foquito', '#ff5d6c'], ['copo', '#ffffff'], ['foquito', '#6fd3ff'], ['corazon', '#ff5d6c']],
  navidad: [['copo', '#cfe3f2'], ['estrella', '#e9c46a'], ['copo', '#ffffff'], ['corazon', '#a3242f']],
  anonuevo: [['uva', '#8a4fd1'], ['confeti', '#e9c46a'], ['uva', '#6b35b0'], ['confeti', '#b7797c'], ['estrella', '#e9c46a'], ['confeti', '#b7797c'], ['estrella', '#e9c46a'], ['confeti', '#7a1f2b'], ['destello', '#fff3c4']],
  razones: [['notita', '#fbe3b8'], ['corazon', '#b7505f'], ['notita', '#f6d0d4'], ['notita', '#d9ecdf'], ['corazon', '#e8a3ad'], ['notita', '#e3dcf3']],
  playlist: [['casete'], ['nota', '#e0794f'], ['disco'], ['corazon', '#e9a23b'], ['notas', '#7a1f2b'], ['casete']],
  masaje: [['hojita', '#9dbca8'], ['burbuja'], ['lavanda'], ['gota', '#e7c98f'], ['hojita', '#b4cfbe'], ['corazon', '#e8a3ad']],
  cine: [['palomita'], ['boleto'], ['claqueta'], ['estrella', '#f2d17a'], ['palomita'], ['corazon', '#b3202f']],
  gracias: [['farol', '#f6a85a'], ['luz'], ['farol', '#e9774f'], ['estrella', '#ffd98a'], ['corazon', '#e8a3ad'], ['luz', '#fff1b8']],
  cafe: [['taza'], ['grano', '#6b3a20'], ['corazon', '#c8553d'], ['taza', '#f3e3cf'], ['grano', '#8a4b2a'], ['destello', '#ffb86b']],
  frasco: [['frasco', '#cfe2ff'], ['tira', '#ffd6d6'], ['corazon', '#ff8fa3'], ['frasco', '#e6d4ff'], ['tira', '#ffe8a8'], ['estrella', '#e9c46a']],
  rasca: [['moneda', '#e2b23f'], ['estrella', '#ffd23f'], ['moneda', '#c9a24a'], ['destello', '#ff4f8b'], ['corazon', '#3ec1d3'], ['moneda', '#e2b23f']],
  reyes: [['corona', '#e2b23f'], ['estrella', '#ffe9a8'], ['corona', '#c9a24a'], ['destello', '#d7263d'], ['estrella', '#2e933c'], ['corona', '#e2b23f']],
  final: [['estrella', '#fff1b8'], ['corazon', '#e2b23f'], ['destello', '#ffffff'], ['estrella', '#e2b23f'], ['corazon', '#ff8fa3'], ['destello', '#fff1b8'], ['trofeo', '#e2b23f']],
  premios: [['trofeo', '#e2b23f'], ['estrella', '#fff1b8'], ['claqueta', '#1a1010'], ['trofeo', '#c9a24a'], ['destello', '#fff6c4'], ['corazon', '#9e1b2b'], ['trofeo', '#e2b23f']],
  radio: [['radio', '#e2553b'], ['nota', '#3a2a22'], ['microfono', '#c9a24a'], ['nota', '#e2553b'], ['radio', '#2f8f8a'], ['corazon', '#e2553b'], ['destello', '#f3c26b']],
  deseos: [['tira', '#ffd6d6'], ['bambu', '#8bb26a'], ['tira', '#cfe2ff'], ['estrella', '#e9c46a'], ['tira', '#cdeccf'], ['corazon', '#ff8fa3'], ['tira', '#e6d4ff']],
  pedicura: [['esmalte', '#ff6f61'], ['burbuja', '#bfeee0'], ['esmalte', '#ff8fc7'], ['corazon', '#ff6f61'], ['burbuja', '#ffd6e0'], ['esmalte', '#b79ce8'], ['destello', '#fff6c4']],
  salon: [['tijeras', '#c9a24a'], ['labial', '#c2185b'], ['secador', '#f3c6cf'], ['estrella', '#c9a24a'], ['corazon', '#f3c6cf'], ['tijeras', '#1a1414'], ['destello', '#f3dc9a']],
  planes: [['calendario', '#d9734e'], ['lapiz', '#e0a526'], ['palomaVisto', '#6b8f71'], ['estrella', '#e0a526'], ['notita', '#cfe3c6'], ['corazon', '#d9734e'], ['calendario', '#6b8f71']],
  gatitos: [['corazon', '#f0a45d'], ['destello', '#f5c443'], ['corazon', '#e57a8a'], ['estrella', '#c97a3a'], ['corazon', '#f0a45d'], ['destello', '#7fd3ff']],
  cuando: [['corazon', '#5b7db1'], ['estrella', '#e0a526'], ['corazon', '#7a5c99'], ['destello', '#3f8f6b'], ['corazon', '#b5487a'], ['estrella', '#c8553d']],
  cercanos: [['corazon', '#c8553d'], ['destello', '#f5c443'], ['corazon', '#7a5c99'], ['estrella', '#2f6f8f'], ['corazon', '#3f8f6b'], ['destello', '#e06a4f']],
  anio: [['corazon', '#ff7aa2'], ['estrella', '#f5c443'], ['destello', '#7fd3ff'], ['corazon', '#b69bff'], ['estrella', '#ff7aa2'], ['destello', '#f5c443']],
  trivia: [['interroga', '#8c6cf0'], ['estrella', '#f5c443'], ['interroga', '#ff6f61'], ['destello', '#34c3b5'], ['corazon', '#ff6f61'], ['interroga', '#f5c443']],
  clasico: [['corazon', '#b7505f'], ['destello', '#e9c46a'], ['corazon', '#e8a3ad']],
};

// Animación de sello que se rompe: destello + estallido de íconos del regalo
export function SelloRompiendose({ ambiente = 'clasico' }) {
  const lista = ESTALLIDOS[ambiente] || ESTALLIDOS.clasico;
  const piezas = Array.from({ length: 18 }, (_, i) => {
    const [nombre, ...colores] = lista[i % lista.length];
    const ang = (i * 360) / 18 + ((i * 47) % 17) - 8;
    return {
      i, svg: ICONOS[nombre](...colores),
      estilo: {
        '--a': `${ang}deg`,
        '--dist': `${110 + ((i * 53) % 70)}px`,
        '--giro': `${((i * 97) % 300) - 150}deg`,
        '--tam': `${24 + ((i * 31) % 14)}px`,
        '--retraso': `${0.42 + (i % 3) * 0.06}s`,
      },
    };
  });
  return (
    <div className={`abriendo amb-${ambiente}`} aria-hidden="true">
      <div className="sobre-grande">
        {ambiente === 'carta' && <div className="carta-sale" />}
        <div className="solapa-grande" />
        <div className="destello-sello" />
        <div className="sello-grande"><span /><span /></div>
        <div className="estallido">
          {piezas.map((p) => <svg key={p.i} viewBox="0 0 24 24" style={p.estilo}>{p.svg}</svg>)}
        </div>
      </div>
    </div>
  );
}

// Campo de clave: teclado numérico por defecto, con botón para cambiar a letras (se recuerda en el dispositivo)
export function CampoClave({ value, onChange, placeholder = '••••••', autoFocus, etiqueta = 'código' }) {
  const ref = useRef();
  const [ver, setVer] = useState(false);
  const [teclado, setTeclado] = useState(() => localStorage.getItem('adviento-teclado') || 'num');
  function cambiarTeclado() {
    const nuevo = teclado === 'num' ? 'abc' : 'num';
    setTeclado(nuevo);
    localStorage.setItem('adviento-teclado', nuevo);
    // el iPhone solo cambia el teclado al volver a enfocar
    const el = ref.current;
    if (el) { el.blur(); setTimeout(() => el.focus(), 60); }
  }
  return (
    <div className="pin-caja">
      <input
        ref={ref}
        className="input pin"
        type={ver ? 'text' : 'password'}
        inputMode={teclado === 'num' ? 'numeric' : 'text'}
        autoComplete="current-password"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={40}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
      />
      <div className="pin-botones">
        <button type="button" className="ver-pin teclado-pin" onClick={cambiarTeclado} aria-label={teclado === 'num' ? 'Cambiar a teclado con letras' : 'Cambiar a teclado numérico'}>{teclado === 'num' ? 'ABC' : '123'}</button>
        <button type="button" className="ver-pin" onClick={() => setVer(!ver)} aria-label={ver ? `Ocultar ${etiqueta}` : `Mostrar ${etiqueta}`}>{ver ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
      </div>
    </div>
  );
}
