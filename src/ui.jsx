import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Heart, Lock, Moon, Sun, MonitorSmartphone, Star, Sparkles } from 'lucide-react';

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
  const etiqueta = `Día ${n}, ${fechaCorta(fecha)}${especial ? `, ${especial}` : ''}: ${estado === 'abierto' ? 'abierto' : estado === 'disponible' ? 'listo para abrir' : 'sellado'}`;
  return (
    <button className={`sobre ${estado} ${especial ? 'especial' : ''}`} onClick={onClick} aria-label={etiqueta}>
      <svg className="solapa" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true">
        <path d={estado === 'abierto' ? 'M1 45 L50 4 L99 45' : 'M1 1 L50 40 L99 1'} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {especial && <IconoEsp className="icono-especial" size={14} aria-hidden="true" fill={n === 1 ? 'currentColor' : 'none'} />}
      {estado === 'bloqueado' && <Lock className="candado" size={13} aria-hidden="true" />}
      <span className="sello">{n}</span>
      <span className="fecha">{diaMes(fecha)}</span>
    </button>
  );
}

// Animación de sello que se rompe
export function SelloRompiendose({ ambiente = 'clasico' }) {
  const rafaga = ambiente === 'flores' || ambiente === 'corazones' || ambiente === 'tiempo';
  const notas = ambiente === 'musica';
  const pastillas = ambiente === 'tratamiento';
  return (
    <div className={`abriendo amb-${ambiente}`} aria-hidden="true">
      <div className="sobre-grande">
        {ambiente === 'carta' && <div className="carta-sale" />}
        <div className="solapa-grande" />
        <div className="sello-grande"><span /><span /></div>
        {pastillas && <div className="rafaga pastillas">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--a': `${i * 36}deg`, background: ['#8fbfb0', '#e8a3ad', '#f2d17a', '#ffffff'][i % 4] }} />)}</div>}
        {notas && <div className="rafaga notas">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--a': `${i * 36}deg` }}>{i % 3 ? '♪' : '♫'}</i>)}</div>}
        {rafaga && <div className="rafaga">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--a': `${i * 30}deg`, background: i % 2 ? '#f3c6c9' : '#e8a3ad' }} />)}</div>}
      </div>
    </div>
  );
}
