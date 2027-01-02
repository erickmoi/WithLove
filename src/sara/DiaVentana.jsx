import { useEffect, useRef, useState } from 'react';
import { X, Sparkles, Gift, ExternalLink, Lightbulb, Heart, Volume2, VolumeX } from 'lucide-react';
import { SelloRompiendose, fechaCorta, dos, useToast } from '../ui.jsx';
import { Particulas, Guirnalda, ambienteDe } from './Ambiente.jsx';
import { RamoIlustrado, CartaIlustrada, TextoEscrito, CajitaTratamiento, AlVerse, ContadorJuntos, EsquinaFloral, SelloPostal, Floritura, Lacre, PilaPetalos, RelojAmor, ValeDia, EscenaSpa, ValeMasaje } from '../adornos.jsx';
import { desbloquearSonido, tocarAmbiente, sonidoSello, sonidoActivo, guardarSonido } from './sonido.js';
import { Tocadiscos, Incrustado, embedDe, MiniReproductor, Casete, PortadaCasete, MusicaDiscreta } from './Musica.jsx';
import Razones from './Razones.jsx';
import Farolitos from './Gracias.jsx';
import { TelonCine, Palomitas, BoletoCine, NotaCine, partirCine } from './Cine.jsx';
import Trivia from './Trivia.jsx';
import TicketDesayuno from './Desayuno.jsx';
import { NocheLarga, FechaEnEstrellas, MapaEstelar, EstrellasFugaces } from './Cielo.jsx';
import LineaTiempo from './Linea.jsx';
import Voces from './Cercanos.jsx';
import { ArbolNavidad, RegaloEnvuelto } from './Navidad.jsx';
import PreguntasViaje from './PreguntasViaje.jsx';
import AbreloCuando from './Cuando.jsx';
import { TazaLatte, ValeBebida, partirCafe } from './Cafe.jsx';
import { PiesSpa, TinaBurbujas, ValePedicura, partirPedicura } from './Pedicura.jsx';
import { EspejoSalon, Secador, CitaSalon, partirSalon } from './Salon.jsx';
import RamaDeseos from './Deseos.jsx';
import Radio from './Radio.jsx';
import { ESTACIONES_RADIO } from './radioEstaciones.js';
import PremiosSara, { partirPremios } from './Premios.jsx';
import DoceUvas, { partirUvas } from './Uvas.jsx';
import FrascoCapsula, { partirFrasco } from './Frasco.jsx';
import RascaGana, { partirRasca } from './Rasca.jsx';
import RoscaReyes, { partirReyes } from './Reyes.jsx';
import { PeliculaSobres, SobreDorado, partirFinal } from './Final.jsx';
import { RutaDelAnio, PausaReflexion, MiPlan2027, PromesasErick, partirPlanes } from './Planes.jsx';
import { CuentaMedianoche, ChimeneaCalcetin, DeseoNavidad, EtiquetaRegalo, partirNochebuena } from './Nochebuena.jsx';
import { CuponGatitos, partirGatitos, MichisFotos } from './Gatitos.jsx';
import GatosJuegan from './GatosJuegan.jsx';

const FALLOS = ['Mmm, esa no es. Piensa en nosotros 💭', 'Casi… inténtalo otra vez', 'No es esa, pero me encanta que lo intentes', 'Respira y recuerda ese momento ❤️'];

// Ventana de un día: muestra el reto y, al resolverlo, rompe el sello y muestra el regalo.
// La usan Sara (datos reales) y Erick (vista previa).
export default function DiaVentana({ n, cargar, enviar, elegir, canjear, puntuar, abrirCarta, onCerrar, onAbierto, vistaPrevia = false }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [fase, setFase] = useState('cargando'); // cargando | reto | abriendo | regalo | error
  const [saliendo, setSaliendo] = useState(false);
  const [sonido, setSonido] = useState(sonidoActivo());
  const [repetir, setRepetir] = useState(0);

  useEffect(() => {
    cargar()
      .then((d) => { setDatos(d); setFase(d.regalo ? 'cerrado' : 'reto'); })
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
    sonidoSello();
    setFase('abriendo');
    setTimeout(() => { setDatos({ regalo }); setFase('regalo'); onAbierto?.(regalo); }, 1700);
  }

  const especial = datos?.regalo?.especial || datos?.especial;
  const fecha = datos?.regalo?.fecha || datos?.fecha;
  // Día ya abierto antes: se vuelve a romper el sello para que todo se anime de nuevo
  function reabrir() {
    desbloquearSonido(); sonidoSello(); navigator.vibrate?.([15, 30, 15]);
    setFase('abriendo');
    setTimeout(() => setFase('regalo'), 1700);
  }
  const amb = fase === 'regalo' ? ambienteDe(n, datos?.regalo?.ambiente) : null;
  const ambClase = amb && amb !== 'clasico' ? `amb amb-${amb}` : '';

  // Música corta de la ambientación (el día "Canción" usa su propia canción si la tiene)
  useEffect(() => {
    if (fase !== 'regalo' || !sonido) return;
    const r = datos?.regalo || {};
    const tieneCancion = r.audio || embedDe(r.enlace || ''); // si hay canción propia, no suena la melodía
    if (tieneCancion) return;
    return tocarAmbiente(amb === 'musica' ? 'corazones' : amb || 'clasico', n);
  }, [fase, amb, sonido, repetir]);

  function alternarSonido() {
    desbloquearSonido();
    const nuevo = !sonido;
    guardarSonido(nuevo);
    setSonido(nuevo);
    if (nuevo) setRepetir((x) => x + 1);
  }

  return (
    <div className={`fondo ${saliendo ? 'saliendo' : ''}`} onClick={cerrar}>
      <section className={`hoja ${ambClase}`} role="dialog" aria-modal="true" aria-label={`Día ${n}`} onClick={(e) => e.stopPropagation()}>
        {ambClase && <><Particulas tipo={amb} /><Guirnalda tipo={amb} /></>}
        <div className="hoja-cabeza">
          <p className="eyebrow num">Día {dos(n)}{fecha ? ` · ${fechaCorta(fecha)}` : ''}{vistaPrevia ? ' · vista previa' : ''}</p>
          <div className="hoja-acciones">
            {fase === 'regalo' && (
              <button className="btn-icono" onClick={alternarSonido} aria-label={sonido ? 'Silenciar música' : 'Activar música'}>
                {sonido ? <Volume2 size={19} aria-hidden="true" /> : <VolumeX size={19} aria-hidden="true" />}
              </button>
            )}
            <button className="btn-icono" onClick={cerrar} aria-label="Cerrar"><X size={20} aria-hidden="true" /></button>
          </div>
        </div>
        {especial && <span className="chip chip-vino"><Heart size={14} aria-hidden="true" /> {especial}</span>}

        {fase === 'cargando' && <div style={{ padding: '30px 0' }}><div className="esqueleto" style={{ height: 28, width: '60%', borderRadius: 8 }} /><div className="esqueleto" style={{ height: 90, marginTop: 14, borderRadius: 12 }} /></div>}
        {fase === 'error' && <p className="aviso aviso-mal">{error}</p>}
        {fase === 'reto' && <Reto reto={datos.reto} enviar={enviar} onAbierto={abierto} />}
        {fase === 'cerrado' && (
          <div className="sobre-cerrado">
            <h2>Tu sobre del día {n}</h2>
            <button className="sobre-reabrir" onClick={reabrir} aria-label="Romper el sello otra vez">
              <svg viewBox="0 0 200 140" aria-hidden="true">
                <rect x="6" y="20" width="188" height="114" rx="10" fill="#f6ead8" stroke="#d9c3a5" strokeWidth="2" />
                <path d="M6 30 L100 92 L194 30" fill="#efdcc2" stroke="#d9c3a5" strokeWidth="2" />
                <path d="M6 134 L80 80 M194 134 L120 80" stroke="#d9c3a5" strokeWidth="2" />
                <g className="lacre-reabrir"><circle cx="100" cy="88" r="20" fill="#8e2a3b" /><circle cx="100" cy="88" r="14" fill="none" stroke="#b5465a" strokeWidth="2" /><path d="M100 96c-5-3.6-8.6-6.4-8.6-10 0-2.4 1.9-4.2 4.2-4.2 1.9 0 3.3 1 4.4 2.6 1.1-1.6 2.5-2.6 4.4-2.6 2.3 0 4.2 1.8 4.2 4.2 0 3.6-3.6 6.4-8.6 10z" fill="#f6ead8" /></g>
              </svg>
            </button>
            <p className="pregunta muted">Ya lo abriste antes. ¿Lo abrimos otra vez?</p>
            <button className="btn btn-vino ancho" onClick={reabrir}>Romper el sello otra vez</button>
          </div>
        )}
        {fase === 'abriendo' && <SelloRompiendose ambiente={ambienteDe(n, datos?.ambiente || datos?.regalo?.ambiente)} />}
        {fase === 'regalo' && <Regalo r={datos.regalo} ambiente={amb} elegir={elegir} canjear={canjear} puntuar={puntuar} abrirCarta={abrirCarta} vistaPrevia={vistaPrevia} n={n} />}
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
    desbloquearSonido();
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

// Escena de entrada: un 2027 entre tiras de papel que se mecen
function TirasDeseo() {
  return (
    <div className="deseos-escena" aria-hidden="true">
      {['#ffd6d6', '#ffe8a8', '#cdeccf', '#cfe2ff', '#e6d4ff', '#ffd9b8', '#ffd6d6'].map((c, i) => <span key={i} className="tira-deco" style={{ '--c': c, '--i': i }} />)}
      <span className="anio-deseos">2027</span>
    </div>
  );
}

// Día de pedicura: el esmalte elegido se comparte entre los pies y el vale
function Pedicura({ r, canjear, vistaPrevia }) {
  const { estilos, nota } = partirPedicura(r.mensaje);
  const [esmalte, setEsmalte] = useState('coral');
  return (
    <>
      <TinaBurbujas />
      {nota && <div className="nota-pedi"><TextoEscrito texto={nota} className="mensaje" firma="Con amor, Erick" /></div>}
      <PiesSpa esmalte={esmalte} setEsmalte={setEsmalte} />
      {canjear && <ValePedicura esmalte={esmalte} estilos={estilos} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />}
    </>
  );
}

function Regalo({ r, ambiente, elegir, canjear, puntuar, abrirCarta, vistaPrevia, n }) {
  // Fotos y canción: al inicio o al final, según el admin (sin elegir: fotos al final desde el sobre 18)
  const fotosAlFinal = r.fotosPos ? r.fotosPos === 'final' : n >= 18;
  const musicaAlFinal = r.musicaPos === 'final';
  const fotosGaleria = ambiente === 'anio' || ambiente === 'gatitos' || ambiente === 'premios' ? [] : (ambiente === 'estrellas' ? r.imagenes?.slice(1) : r.imagenes) || [];
  const galeria = fotosGaleria.length > 0 ? (
    <div className="galeria">{fotosGaleria.map((src, i) => <img key={src} src={src} alt={`Foto ${i + 1} del regalo`} loading="lazy" />)}</div>
  ) : null;
  const hayMusica = ambiente !== 'musica' && ambiente !== 'cuando' && ambiente !== 'radio' && (r.audio || (r.enlace && embedDe(r.enlace)));
  // "Solo un botoncito": suena sola al abrir y queda un play/pausa discreto arriba
  const musicaOculta = hayMusica && r.musicaIcono === 'oculto';
  const musica = hayMusica && !musicaOculta ? (
    <>
      {r.audio && <MiniReproductor src={r.audio} />}
      {r.enlace && embedDe(r.enlace) && <div className="cancion-del-dia"><p className="eyebrow">{ambiente === 'playlist' ? 'Dale play a nuestra playlist' : 'Canción del día'}</p><Incrustado url={r.enlace} auto /></div>}
    </>
  ) : null;
  return (
    <article className="regalo" style={{ animation: 'aparecer .45s ease both' }}>
      {ambiente === 'carta' && <SelloPostal fecha={r.fecha} />}
      {r.tipo && !r.especial && <span className="chip" style={{ marginTop: 8 }}>{r.tipo}</span>}
      <h2 style={{ marginTop: 12 }}>{r.titulo}</h2>
      {r.especial === 'Nuestro aniversario' && <ContadorJuntos desde="2024-12-10" hasta={r.fecha} />}
      {ambiente === 'estrellas' && <EstrellasFugaces n={n} />}
      {ambiente === 'navidad' && <ArbolNavidad n={n} />}
      {ambiente === 'nochebuena' && <CuentaMedianoche n={n} />}
      {ambiente === 'planes' && <RutaDelAnio />}
      {ambiente === 'estrellas' && String(r.fecha || '').slice(5, 10) === '12-21' && <NocheLarga />}
      {ambiente === 'tiempo' && <RelojAmor />}
      {ambiente === 'masaje' && <EscenaSpa />}
      {ambiente === 'playlist' && <Casete />}
      {ambiente === 'cine' && <><TelonCine /><Palomitas /></>}
      {musicaOculta && <MusicaDiscreta src={r.audio} enlace={r.enlace} />}
      {ambiente === 'cuando' && (r.audio || (r.enlace && embedDe(r.enlace))) && <MusicaDiscreta src={r.audio} enlace={r.enlace} />}
      {!musicaAlFinal && musica}
      {ambiente === 'estrellas' && <MapaEstelar src={r.imagenes?.[0]} />}
      {!fotosAlFinal && galeria}
      {ambiente === 'musica' && r.audio && <Tocadiscos src={r.audio} etiqueta="Para Sara" />}
      {ambiente === 'musica' && r.enlace && <Incrustado url={r.enlace} auto />}
      {r.mensaje && (ambiente === 'carta' ? (
          <div className="hoja-carta">
            <Floritura className="arriba" />
            <TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" posdata="P. D. Te amo, hoy y todos los días." />
            <Floritura className="abajo" />
            <AlVerse><Lacre letra="S" /></AlVerse>
          </div>
        ) : ambiente === 'flores' ? (
          <div className="tarjeta-floral">
            <EsquinaFloral className="ei" /><EsquinaFloral className="ed" />
            <TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" />
          </div>
        )
        : ambiente === 'musica' ? (
          <div className="dedicatoria">
            <div className="dedicatoria-cabeza" aria-hidden="true">
              <svg viewBox="0 0 220 34"><g stroke="currentColor" strokeOpacity=".35">{[6, 12, 18, 24, 30].map((y) => <path key={y} d={`M0 ${y} H220`} />)}</g><text x="2" y="30" fontSize="34" fill="currentColor" fontFamily="serif">𝄞</text>{[[60, 21], [84, 15], [108, 18], [140, 12], [170, 21]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="4.2" ry="3.2" fill="currentColor" transform={`rotate(-20 ${x} ${y})`} /><path d={`M${x + 3.8} ${y - 1} V${y - 15}`} stroke="currentColor" strokeWidth="1.3" /></g>)}</svg>
            </div>
            <p className="eyebrow">Dedicatoria</p>
            <TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" />
          </div>
        ) : ambiente === 'tratamiento' ? (
          <div className="receta">
            <div className="receta-cabeza"><span className="rx" aria-hidden="true">℞</span><div><p className="eyebrow">Indicaciones</p><small>Para: Sara · Tomar con mucho amor</small></div></div>
            <TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" />
          </div>
        ) : ambiente === 'playlist' ? (
          <PortadaCasete texto={r.mensaje} />
        ) : ambiente === 'masaje' ? (
          <div className="nota-spa"><TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" /></div>
        ) : ambiente === 'cine' ? (
          <NotaCine texto={partirCine(r.mensaje).nota} />
        ) : ambiente === 'trivia' ? (
          <Trivia texto={r.mensaje} n={n} puntaje={r.puntaje} onPuntaje={puntuar ? (x) => puntuar(x).catch(() => {}) : undefined} vistaPrevia={vistaPrevia}
            alFinal={canjear && <TicketDesayuno fecha={r.fecha} n={n} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />} />
        ) : ambiente === 'gracias' ? (
          <Farolitos texto={r.mensaje} n={n} />
        ) : ambiente === 'razones' ? (
          <Razones texto={r.mensaje} n={n} />
        ) : ambiente === 'nochebuena' ? (() => {
          const { sorpresas, nota } = partirNochebuena(r.mensaje);
          return (
            <>
              <ChimeneaCalcetin sorpresas={sorpresas} n={n} />
              {nota && <div className="carta-navidad carta-noche"><TextoEscrito texto={nota} className="mensaje" firma="Con amor, Erick" posdata="P. D. Mi regalo favorito siempre vas a ser tú." /></div>}
            </>
          );
        })() : ambiente === 'cafe' ? (() => {
          const { tipos, cafes, nota } = partirCafe(r.mensaje);
          return (
            <>
              <TazaLatte />
              {nota && <div className="nota-cafe"><TextoEscrito texto={nota} className="mensaje" firma="Con amor, Erick" /></div>}
              {canjear && <ValeBebida canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} tipos={tipos} cafes={cafes} />}
            </>
          );
        })() : ambiente === 'frasco' ? (() => {
          const { momentos, nota } = partirFrasco(r.mensaje);
          return (
            <>
              {nota && <div className="nota-frasco"><TextoEscrito texto={nota} className="mensaje" firma="Con amor, Erick" /></div>}
              <FrascoCapsula momentos={momentos} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />
            </>
          );
        })() : ambiente === 'rasca' ? (() => {
          const { casillas, mayor, nota } = partirRasca(r.mensaje);
          return (
            <>
              {nota && <div className="nota-rasca"><TextoEscrito texto={nota} className="mensaje" firma="Erick, tu lotería favorita" /></div>}
              <RascaGana casillas={casillas} mayor={mayor} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />
            </>
          );
        })() : ambiente === 'reyes' ? (() => {
          const { rebanadas, premio, nota } = partirReyes(r.mensaje);
          return (
            <>
              {nota && <div className="nota-reyes"><TextoEscrito texto={nota} className="mensaje" firma="Melchor, Gaspar, Baltasar… y Erick" /></div>}
              <RoscaReyes rebanadas={rebanadas} premio={premio} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />
            </>
          );
        })() : ambiente === 'final' ? (() => {
          const { sorpresa, nota } = partirFinal(r.mensaje);
          return (
            <>
              <PeliculaSobres n={30} />
              {nota && <div className="carta-final"><span className="cf-sello" aria-hidden="true">♥</span><TextoEscrito texto={nota} className="mensaje" firma="Tuyo, hoy y siempre, Erick" /></div>}
              <SobreDorado sorpresa={sorpresa} fisico={r.fisico} />
            </>
          );
        })() : ambiente === 'premios' ? (() => {
          const { premios, nota } = partirPremios(r.mensaje);
          return (
            <>
              {nota && <div className="nota-gala"><TextoEscrito texto={nota} className="mensaje" firma="Erick, presidente de la academia" /></div>}
              <PremiosSara premios={premios} fotos={r.imagenes || []} n={n} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />
            </>
          );
        })() : ambiente === 'anonuevo' ? (() => {
          const { quiero, nota } = partirUvas(r.mensaje);
          return (
            <>
              {nota && <div className="nota-uvas"><TextoEscrito texto={nota} className="mensaje" firma="Tuyo en 2027 y siempre, Erick" /></div>}
              <DoceUvas quiero={quiero} n={n} />
            </>
          );
        })() : ambiente === 'radio' ? (
          <>
            {r.mensaje && <div className="nota-radio"><span className="nota-radio-tag">🎙️ Habla el locutor</span><TextoEscrito texto={r.mensaje} className="mensaje" firma="Erick, tu locutor favorito" /></div>}
            <Radio estaciones={r.personas?.length ? r.personas : ESTACIONES_RADIO} n={n} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />
          </>
        ) : ambiente === 'deseos' ? (
          <>
            <TirasDeseo />
            {r.mensaje && <div className="nota-deseos"><TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" /></div>}
            {canjear && <RamaDeseos canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />}
          </>
        ) : ambiente === 'pedicura' ? (
          <Pedicura r={r} canjear={canjear} vistaPrevia={vistaPrevia} />
        ) : ambiente === 'salon' ? (() => {
          const { servicios, nota } = partirSalon(r.mensaje);
          return (
            <>
              <EspejoSalon />
              {nota && <div className="nota-salon"><TextoEscrito texto={nota} className="mensaje" firma="Con amor, Erick" /></div>}
              <Secador />
              {canjear && <CitaSalon servicios={servicios} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />}
            </>
          );
        })() : ambiente === 'planes' ? (() => {
          const { promesas, nota } = partirPlanes(r.mensaje);
          return (
            <>
              {nota && <div className="hoja-agenda"><TextoEscrito texto={nota} className="mensaje" firma="Contigo siempre, Erick" /></div>}
              <PausaReflexion n={n} />
              {canjear && <MiPlan2027 canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />}
              <PromesasErick promesas={promesas} />
            </>
          );
        })() : ambiente === 'gatitos' ? (() => {
          const { nombres, nota } = partirGatitos(r.mensaje);
          return (
            <>
              <GatosJuegan nombres={nombres.length > 1 ? nombres : []} />
              {nota && <div className="nota-gatitos"><TextoEscrito texto={nota} className="mensaje" firma="Con amor, Erick" /></div>}
              <MichisFotos personas={r.personas || []} />
              {canjear && <CuponGatitos nombres={nombres} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />}
            </>
          );
        })() : ambiente === 'cuando' ? (
          <AbreloCuando cartas={r.cartas || []} mensaje={r.mensaje} abiertas={r.cartasAbiertas || {}} n={n} vistaPrevia={vistaPrevia} onAbrir={abrirCarta} />
        ) : ambiente === 'navidad' ? (
          <div className="carta-navidad"><TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" posdata="P. D. Ya quiero que sea la próxima Navidad contigo." /></div>
        ) : ambiente === 'cercanos' ? (
          <Voces personas={r.personas || []} mensaje={r.mensaje} n={n} vistaPrevia={vistaPrevia} canje={r.canje} onCanjear={canjear} />
        ) : ambiente === 'anio' ? (
          <LineaTiempo texto={r.mensaje} imagenes={r.imagenes || []} vistaPrevia={vistaPrevia} n={n} favorito={(r.canje?.pedido || '').replace(/^Favorito:\s*/, '')} onFavorito={canjear} />
        ) : ambiente === 'estrellas' ? (
          <>
            <FechaEnEstrellas />
            <div className="nota-cielo"><TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" posdata="P. D. Contigo, hasta la noche más larga se me hace corta." /></div>
          </>
        ) : ambiente === 'tiempo' ? (
          <div className="nota-tiempo"><TextoEscrito texto={r.mensaje} className="mensaje" firma="Con amor, Erick" /></div>
        ) : <p className="mensaje">{r.mensaje}</p>)}
      {ambiente === 'nochebuena' && canjear && <DeseoNavidad canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />}
      {ambiente === 'masaje' && canjear && <ValeMasaje canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />}
      {ambiente === 'cine' && canjear && <BoletoCine datos={partirCine(r.mensaje || '').datos} fecha={r.fecha} n={n} canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} />}
      {(ambiente === 'tiempo' || r.elegirFecha) && elegir && <ValeDia eleccion={r.eleccion} onReservar={elegir} vistaPrevia={vistaPrevia} />}
      {r.video && <video className="media" src={r.video} controls playsInline preload="metadata" />}
      {r.enlace && !embedDe(r.enlace) && (
        <a className="btn btn-primario ancho" href={r.enlace} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', margin: '6px 0' }}>
          {r.enlaceTexto || 'Abrir tu sorpresa'} <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
      {r.revelacion && <div className="revelacion"><Sparkles size={18} aria-hidden="true" /><span>{r.revelacion}</span></div>}
      {ambiente === 'navidad' && (r.fisico ? <RegaloEnvuelto fisico={r.fisico} n={n} /> : canjear && <PreguntasViaje canje={r.canje} onCanjear={canjear} vistaPrevia={vistaPrevia} n={n} />)}
      {ambiente === 'nochebuena' && <EtiquetaRegalo fisico={r.fisico} n={n} />}
      {r.fisico && ambiente !== 'navidad' && ambiente !== 'nochebuena' && ambiente !== 'final' && (
        <div className="fisico">
          <div className="fisico-fila">
            <Gift size={22} aria-hidden="true" />
            <div><strong>Hoy también hay algo que puedes tocar.</strong>{r.fisico.pista && <><br />{r.fisico.pista}</>}</div>
          </div>
          {r.fisico.imagen ? <div className={['tratamiento', 'flores', 'carta', 'masaje'].includes(ambiente) ? 'foto-animada' : undefined}><img className="fisico-foto" src={r.fisico.imagen} alt="Tu regalo de hoy" loading="lazy" /></div>
            : ['tratamiento', 'flores', 'carta'].includes(ambiente) && (
              <AlVerse>
                {ambiente === 'tratamiento' ? <CajitaTratamiento className="ramo-ilustrado" />
                  : ambiente === 'flores' ? <RamoIlustrado className="ramo-ilustrado ramo-armado" />
                  : <CartaIlustrada className="ramo-ilustrado" />}
              </AlVerse>
            )}
        </div>
      )}
      {ambiente === 'flores' && <AlVerse><PilaPetalos /></AlVerse>}
      {musicaAlFinal && musica}
      {fotosAlFinal && galeria && <section className="fotos-final"><p className="eyebrow">Nuestras fotos</p>{galeria}</section>}
      {ambiente !== 'navidad' && ambiente !== 'nochebuena' && !r.mensaje && !r.imagenes?.length && !r.audio && !r.video && !r.enlace && !r.revelacion && !r.fisico && (
        <p className="aviso">Este regalo aún no tiene contenido. (Solo tú ves este aviso en la vista previa.)</p>
      )}
    </article>
  );
}
