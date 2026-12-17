import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Music2, Volume2, RotateCw, LogOut, Eye, EyeOff } from 'lucide-react';
import { api, entrar, sesion } from '../api.js';
import { BotonTema, Sobre, cuentaRegresiva, fechaHora, useTema, useToast } from '../ui.jsx';
import DiaVentana from './DiaVentana.jsx';
import { desbloquearSonido } from './sonido.js';
import { Particulas } from './Ambiente.jsx';
import { Rosa, Separador } from '../adornos.jsx';

export default function SaraApp() {
  const [tema, setTema] = useTema();
  const [dentro, setDentro] = useState(!!sesion.get('sara'));

  useEffect(() => {
    const salir = (e) => e.detail === 'sara' && setDentro(false);
    addEventListener('sesion-vencida', salir);
    return () => removeEventListener('sesion-vencida', salir);
  }, []);

  const salir = () => { sesion.salir('sara'); localStorage.removeItem('adviento-cache'); setDentro(false); };
  return dentro ? <Calendario tema={tema} setTema={setTema} onSalir={salir} /> : <Entrada onListo={() => setDentro(true)} />;
}

function Entrada({ onListo }) {
  const [pin, setPin] = useState('');
  const [verPin, setVerPin] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setCargando(true);
    setError('');
    try {
      const r = await entrar('auto', pin);
      if (r.rol === 'admin') return location.assign('/admin'); // código mágico de Erick
      onListo();
    } catch (err) {
      const d = err.data || {};
      setError(d.bloqueadoSeg ? `Demasiados intentos. Espera ${Math.ceil(d.bloqueadoSeg / 60)} min.` : d.intentosRestantes != null && d.intentosRestantes <= 2 ? `${err.message} (te quedan ${d.intentosRestantes} intentos)` : err.message);
      setPin('');
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="entrada">
      <div className="tarjeta-entrada">
        <span className="sello vino" style={{ width: 76, height: 72, margin: '0 auto', fontSize: 30, paddingBottom: 8 }}>S</span>
        <p className="eyebrow" style={{ marginTop: 20 }}>Un regalo hecho con amor</p>
        <h1>Hola, mi cielo</h1>
        <p className="muted" style={{ lineHeight: 1.55, margin: 0 }}>Preparé algo especial para ti. Cada día encontrarás un sobre nuevo.</p>
        <form onSubmit={enviar}>
          <label className="campo" style={{ textAlign: 'center' }}>
            Nuestro código secreto
            <div className="pin-caja">
              <input className="input pin" type={verPin ? 'text' : 'password'} inputMode="text" autoComplete="current-password" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={40} value={pin} onChange={(e) => setPin(e.target.value)} placeholder="••••••" autoFocus />
              <button type="button" className="ver-pin" onClick={() => setVerPin(!verPin)} aria-label={verPin ? 'Ocultar código' : 'Mostrar código'}>{verPin ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
            </div>
          </label>
          <button className="btn btn-primario" disabled={!pin || cargando}>{cargando ? 'Abriendo…' : 'Abrir mi regalo'} <Heart size={16} aria-hidden="true" /></button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        <p className="firma">Con amor, Erick ♥</p>
      </div>
    </main>
  );
}

function Calendario({ tema, setTema, onSalir }) {
  const toast = useToast();
  const [cal, setCal] = useState(null);
  const [error, setError] = useState('');
  const [abierto, setAbierto] = useState(null);
  const [reloj, setReloj] = useState(Date.now());
  const [sonando, setSonando] = useState(false);
  const desfase = useRef(0);
  const audio = useRef();

  const cargar = useCallback(async () => {
    try {
      const d = await api('sara', '/calendario');
      desfase.current = d.ahora - Date.now();
      setCal(d);
      setError('');
      localStorage.setItem('adviento-cache', JSON.stringify(d));
    } catch (e) {
      const cache = localStorage.getItem('adviento-cache');
      if (cache && !cal) setCal(JSON.parse(cache));
      setError(e.message);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);
  useEffect(() => {
    const vuelve = () => document.visibilityState === 'visible' && cargar();
    document.addEventListener('visibilitychange', vuelve);
    const id = setInterval(() => setReloj(Date.now()), 1000);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vuelve); };
  }, [cargar]);

  useEffect(() => {
    const pausar = () => { audio.current?.pause(); setSonando(false); };
    addEventListener('musica-regalo', pausar);
    return () => removeEventListener('musica-regalo', pausar);
  }, []);

  const ahora = reloj + desfase.current;
  const faltan = cal?.proximo ? cal.proximo.en - ahora : null;
  useEffect(() => { if (faltan !== null && faltan <= 0) cargar(); }, [faltan !== null && faltan <= 0]);

  function tocar(d) {
    desbloquearSonido();
    if (d.estado === 'bloqueado') return toast(`Este sobre se abre el ${fechaHora(d.desde)}`);
    if (d.estado === 'preparando') return toast('Este sobre todavía se está preparando 💌 Vuelve en un ratito');
    setAbierto(d.n);
  }

  function musica() {
    if (!audio.current) return;
    if (sonando) audio.current.pause();
    else audio.current.play().catch(() => toast('No se pudo reproducir la música'));
    setSonando(!sonando);
  }

  const abiertos = cal?.dias.filter((d) => d.estado === 'abierto').length || 0;
  const total = cal?.total || 31;

  return (
    <main className="app">
      <div className="barra">
        <p className="eyebrow">Dic 2026 · Ene 2027</p>
        <div className="barra-acciones">
          {cal?.musica && (
            <button className="btn-icono" onClick={musica} aria-label={sonando ? 'Pausar nuestra canción' : 'Poner nuestra canción'}>
              {sonando ? <Volume2 size={19} aria-hidden="true" /> : <Music2 size={19} aria-hidden="true" />}
            </button>
          )}
          <BotonTema modo={tema} setModo={setTema} />
        </div>
      </div>
      {cal?.musica && <audio ref={audio} src={cal.musica} loop preload="none" />}

      <div className="fondo-romantico"><Particulas tipo="corazones" /></div>
      <header className="heroe">
        <Rosa className="rosa-deco rosa-izq" />
        <Rosa className="rosa-deco rosa-der" />
        <h1>{cal ? <TituloBonito texto={cal.titulo} /> : <>Un diciembre<br /><em>para nosotros</em></>}</h1>
        <p>{cal?.subtitulo || 'Cada día una sorpresa, cada día más amor.'}</p>
        <Separador />
      </header>

      <section className="progreso" aria-label="Progreso">
        <Rosa className="rosa-progreso" corte="var(--card)" />
        <div className="progreso-fila">
          <span>Nuestros sobres</span>
          <strong className="num">{abiertos} <small>/ {total}</small></strong>
        </div>
        <div className="pista-barra"><span style={{ width: `${(abiertos / total) * 100}%` }} /></div>
        <small>{abiertos === total ? '¡Abriste todos nuestros sobres! ❤️' : 'Cada sobre guarda un pedacito de mi amor.'}</small>
      </section>

      {error && (
        <p className="aviso aviso-mal" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          {error}
          <button className="btn btn-suave" onClick={cargar} style={{ minHeight: 40 }}><RotateCw size={16} aria-hidden="true" /> Reintentar</button>
        </p>
      )}

      <div className="grilla">
        {cal
          ? cal.dias.map((d, i) => <div key={d.n} style={{ animation: `aparecer .4s ${i * 18}ms ease both` }}><Sobre dia={d} onClick={() => tocar(d)} /></div>)
          : Array.from({ length: 31 }, (_, i) => <div key={i} className="sobre esqueleto" />)}
      </div>

      {faltan !== null && faltan > 0 && (
        <p className="cuenta">Próximo sobre en <strong className="num">{cuentaRegresiva(faltan)}</strong></p>
      )}

      <footer className="pie">
        <Separador />
        <p>Preparado con amor, para Sara.</p>
        <p style={{ fontSize: 12, letterSpacing: '.1em' }}>ERICK · 2026</p>
        <p className="version-pie num">v · {__VERSION__}</p>
        <button className="btn btn-borde salir" onClick={onSalir}><LogOut size={16} aria-hidden="true" /> Cerrar sesión</button>
      </footer>

      {abierto && (
        <DiaVentana
          n={abierto}
          cargar={() => api('sara', `/dia/${abierto}`)}
          enviar={(respuesta) => api('sara', `/dia/${abierto}/abrir`, { method: 'POST', body: { respuesta } })}
          elegir={(datos) => api('sara', `/dia/${abierto}/eleccion`, { method: 'POST', body: datos })}
          canjear={() => api('sara', `/dia/${abierto}/canje`, { method: 'POST', body: {} })}
          onAbierto={() => cargar()}
          onCerrar={() => setAbierto(null)}
        />
      )}
    </main>
  );
}

// "Un diciembre para nosotros" → "Un diciembre" + salto + "para nosotros" resaltado
function TituloBonito({ texto }) {
  const i = texto.indexOf(' para ');
  if (i < 0) return texto;
  return <>{texto.slice(0, i)}<br /><em>{texto.slice(i + 1)}</em></>;
}
