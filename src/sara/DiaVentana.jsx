import { useEffect, useRef, useState } from 'react';
import { X, Sparkles, Gift, ExternalLink, Lightbulb, Heart } from 'lucide-react';
import { SelloRompiendose, fechaCorta, dos, useToast } from '../ui.jsx';
import { Particulas, Guirnalda, ambienteDe } from './Ambiente.jsx';
import { RamoIlustrado, CartaIlustrada, TextoEscrito, CajitaTratamiento } from '../adornos.jsx';
import { Tocadiscos, Incrustado, embedDe } from './Musica.jsx';

const FALLOS = ['Mmm, esa no es. Piensa en nosotros 💭', 'Casi… inténtalo otra vez', 'No es esa, pero me encanta que lo intentes', 'Respira y recuerda ese momento ❤️'];

// Ventana de un día: muestra el reto y, al resolverlo, rompe el sello y muestra el regalo.
// La usan Sara (datos reales) y Erick (vista previa).
export default function DiaVentana({ n, cargar, enviar, onCerrar, onAbierto, vistaPrevia = false }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [fase, setFase] = useState('cargando'); // cargando | reto | abriendo | regalo | error
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    cargar()
      .then((d) => { setDatos(d); setFase(d.regalo ? 'regalo' : 'reto'); })
      .catch((e) => { setError(e.message); setFase('error'); });
  }, [n]);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && cerrar();
    addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, []);

  function cerrar() {
    setSaliendo(true);
    setTimeout(onCerrar, 200);
  }

  function abierto(regalo) {
    setFase('abriendo');
    setTimeout(() => { setDatos({ regalo }); setFase('regalo'); onAbierto?.(regalo); }, 1100);
  }

  const especial = datos?.regalo?.especial || datos?.especial;
  const fecha = datos?.regalo?.fecha || datos?.fecha;
  const amb = fase === 'regalo' ? ambienteDe(n, datos?.regalo?.ambiente) : null;
  const ambClase = amb && amb !== 'clasico' ? `amb amb-${amb}` : '';

  return (
    <div className={`fondo ${saliendo ? 'saliendo' : ''}`} onClick={cerrar}>
      <section className={`hoja ${ambClase}`} role="dialog" aria-modal="true" aria-label={`Día ${n}`} onClick={(e) => e.stopPropagation()}>
        {ambClase && <><Particulas tipo={amb} /><Guirnalda tipo={amb} /></>}
        <div className="hoja-cabeza">
          <p className="eyebrow num">Día {dos(n)}{fecha ? ` · ${fechaCorta(fecha)}` : ''}{vistaPrevia ? ' · vista previa' : ''}</p>
          <button className="btn-icono" onClick={cerrar} aria-label="Cerrar"><X size={20} aria-hidden="true" /></button>
        </div>
        {especial && <span className="chip chip-vino"><Heart size={14} aria-hidden="true" /> {especial}</span>}

        {fase === 'cargando' && <div style={{ padding: '30px 0' }}><div className="esqueleto" style={{ height: 28, width: '60%', borderRadius: 8 }} /><div className="esqueleto" style={{ height: 90, marginTop: 14, borderRadius: 12 }} /></div>}
        {fase === 'error' && <p className="aviso aviso-mal">{error}</p>}
        {fase === 'reto' && <Reto reto={datos.reto} enviar={enviar} onAbierto={abierto} />}
        {fase === 'abriendo' && <SelloRompiendose ambiente={ambienteDe(n, datos?.ambiente)} />}
        {fase === 'regalo' && <Regalo r={datos.regalo} ambiente={amb} />}
      </section>
    </div>
  );
}

function Reto({ reto: inicial, enviar, onAbierto }) {
  const toast = useToast();
  const [reto, setReto] = useState(inicial);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState(null); // índice de opción o true
  const [mensajeFallo, setMensajeFallo] = useState('');
  const inputRef = useRef();

  async function probar(respuesta, indice) {
    if (enviando) return;
    if (reto.tipo !== 'ninguno' && reto.tipo !== 'opciones' && !String(respuesta).trim()) {
      toast('Escribe tu respuesta primero');
      return;
    }
    setEnviando(true);
    try {
      const r = await enviar(respuesta);
      if (r.ok) return onAbierto(r.regalo);
      setReto(r.reto);
      setFallo(indice ?? Date.now());
      setMensajeFallo(FALLOS[(r.reto.intentos - 1) % FALLOS.length]);
      if (navigator.vibrate) navigator.vibrate(120);
      inputRef.current?.select();
    } catch (e) {
      toast(e.message);
    } finally {
      setEnviando(false);
    }
  }

  const titulo = { pregunta: 'Reto del día', opciones: 'Reto del día', codigo: 'Busca tu código', escribeme: 'Antes de abrir…', ninguno: 'Tu sobre está listo' }[reto.tipo];

  return (
    <div>
      <h2>{titulo}</h2>
      {reto.pregunta && <p className="pregunta">{reto.pregunta}</p>}

      {reto.tipo === 'ninguno' && (
        <>
          <p className="pregunta muted">Hoy no hay reto. Solo rompe el sello.</p>
          <button className="btn btn-vino ancho" onClick={() => probar('')} disabled={enviando}>Romper el sello</button>
        </>
      )}

      {reto.tipo === 'opciones' && (
        <div className="opciones">
          {reto.opciones.map((o, i) => (
            <button key={`${i}-${fallo === i ? 'mal' : ''}`} className={`opcion ${fallo === i ? 'mal' : ''}`} onClick={() => probar(i, i)} disabled={enviando}>{o}</button>
          ))}
        </div>
      )}

      {(reto.tipo === 'pregunta' || reto.tipo === 'codigo') && (
        <form onSubmit={(e) => { e.preventDefault(); probar(texto); }} style={{ display: 'grid', gap: 12 }}>
          <label className="campo">
            {reto.tipo === 'codigo' ? 'Código' : 'Tu respuesta'}
            <input
              ref={inputRef}
              key={fallo}
              className={`input ${fallo ? 'agitar' : ''}`}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              autoComplete="off"
              autoCapitalize={reto.tipo === 'codigo' ? 'characters' : 'sentences'}
              enterKeyHint="go"
              placeholder="Escribe aquí…"
            />
          </label>
          <button className="btn btn-vino ancho" disabled={enviando}>Romper el sello</button>
        </form>
      )}

      {reto.tipo === 'escribeme' && (
        <form onSubmit={(e) => { e.preventDefault(); probar(texto); }} style={{ display: 'grid', gap: 12 }}>
          <label className="campo">
            Escríbelo aquí (solo yo lo leeré)
            <textarea className="input" rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={2000} />
          </label>
          <button className="btn btn-vino ancho" disabled={enviando}>Enviar y abrir</button>
        </form>
      )}

      {mensajeFallo && <p className="aviso aviso-mal" role="alert">{mensajeFallo}</p>}
      {reto.pista && <p className="aviso"><Lightbulb size={16} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> <strong>Pista:</strong> {reto.pista}</p>}
      {!reto.pista && reto.hayPista && reto.intentos > 0 && <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>Si fallas {3 - reto.intentos} {3 - reto.intentos === 1 ? 'vez' : 'veces'} más, aparece una pista.</p>}
    </div>
  );
}

function Regalo({ r, ambiente }) {
  return (
    <article style={{ animation: 'aparecer .45s ease both' }}>
      {r.tipo && !r.especial && <span className="chip" style={{ marginTop: 8 }}>{r.tipo}</span>}
      <h2 style={{ marginTop: 12 }}>{r.titulo}</h2>
      {r.imagenes?.length > 0 && (
        <div className="galeria">{r.imagenes.map((src, i) => <img key={src} src={src} alt={`Foto ${i + 1} del regalo`} loading="lazy" />)}</div>
      )}
      {ambiente === 'musica' && r.audio && <Tocadiscos src={r.audio} etiqueta="Para Sara" />}
      {ambiente === 'musica' && r.enlace && <Incrustado url={r.enlace} />}
      {r.mensaje && (ambiente === 'carta' ? <TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" />
        : ambiente === 'musica' ? (
          <div className="dedicatoria">
            <p className="eyebrow">Dedicatoria</p>
            <TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" />
          </div>
        ) : ambiente === 'tratamiento' ? (
          <div className="receta">
            <div className="receta-cabeza"><span className="rx" aria-hidden="true">℞</span><div><p className="eyebrow">Indicaciones</p><small>Para: Sara · Tomar con mucho amor</small></div></div>
            <TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" />
          </div>
        ) : <p className="mensaje">{r.mensaje}</p>)}
      {r.audio && ambiente !== 'musica' && <audio className="media" src={r.audio} controls preload="metadata" />}
      {r.video && <video className="media" src={r.video} controls playsInline preload="metadata" />}
      {r.enlace && !(ambiente === 'musica' && embedDe(r.enlace)) && (
        <a className="btn btn-primario ancho" href={r.enlace} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', margin: '6px 0' }}>
          {r.enlaceTexto || 'Abrir tu sorpresa'} <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
      {r.revelacion && <div className="revelacion"><Sparkles size={18} aria-hidden="true" /><span>{r.revelacion}</span></div>}
      {r.fisico && (
        <div className="fisico">
          <div className="fisico-fila">
            <Gift size={22} aria-hidden="true" />
            <div><strong>Hoy también hay algo que puedes tocar.</strong>{r.fisico.pista && <><br />{r.fisico.pista}</>}</div>
          </div>
          {r.fisico.imagen ? <div className={ambiente === 'tratamiento' ? 'foto-animada' : undefined}><img className="fisico-foto" src={r.fisico.imagen} alt="Tu regalo de hoy" loading="lazy" /></div>
            : ambiente === 'tratamiento' ? <CajitaTratamiento className="ramo-ilustrado" />
            : ambiente === 'flores' ? <RamoIlustrado className="ramo-ilustrado" />
            : ambiente === 'carta' && <CartaIlustrada className="ramo-ilustrado" />}
        </div>
      )}
      {!r.mensaje && !r.imagenes?.length && !r.audio && !r.video && !r.enlace && !r.revelacion && !r.fisico && (
        <p className="aviso">Este regalo aún no tiene contenido. (Solo tú ves este aviso en la vista previa.)</p>
      )}
    </article>
  );
}
