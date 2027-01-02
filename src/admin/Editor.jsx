import { ACEPTA_AUDIO } from '../api.js';
import { useEffect, useState } from 'react';
import { Library, NotebookPen, ArrowLeft, ChevronLeft, ChevronRight, Eye, Save, Upload, Trash2, RotateCcw, Image as ImageIcon, Mic, Film, Plus, X, Gift, MessageSquareHeart, Eraser, PackageOpen } from 'lucide-react';
import { api } from '../api.js';
import { fechaCorta, fechaHora, useToast } from '../ui.jsx';
import DiaVentana from '../sara/DiaVentana.jsx';
import { desbloquearSonido } from '../sara/sonido.js';
import Banco, { aplicarReto, aplicarRegalo } from './Banco.jsx';
import { AMBIENTES, ambienteDe } from '../sara/Ambiente.jsx';
import { partirTrivia } from '../sara/Trivia.jsx';
import { partirLinea, armarLinea, fijarFotos, FECHAS_ESPECIALES } from '../sara/Linea.jsx';
import EditorLinea from './EditorLinea.jsx';
import EditorPersonas from './EditorPersonas.jsx';
import EditorCartas from './EditorCartas.jsx';
import EditorMichis from './EditorMichis.jsx';
import EditorLineasPrefijo, { separarPrefijo, unirPrefijo } from './EditorLineasPrefijo.jsx';
import { BEBIDAS_DEFECTO, LUGARES_DEFECTO } from '../sara/Cafe.jsx';
import { PROMESAS_DEFECTO } from '../sara/Planes.jsx';
import { SALUDO_DEFECTO } from '../sara/Cercanos.jsx';
import { ESTILOS_DEFECTO } from '../sara/Pedicura.jsx';
import { SERVICIOS_DEFECTO } from '../sara/Salon.jsx';
import { PREMIOS_DEFECTO } from '../sara/Premios.jsx';
import { QUIERO_DEFECTO } from '../sara/Uvas.jsx';
import { MOMENTOS_DEFECTO } from '../sara/Frasco.jsx';
import { CASILLAS_DEFECTO, MAYOR_DEFECTO } from '../sara/Rasca.jsx';
import { REBANADAS_DEFECTO, PREMIO_REYES_DEFECTO } from '../sara/Reyes.jsx';
import { SORPRESA_DEFECTO } from '../sara/Final.jsx';

// Listas que se editan aparte y se guardan como líneas "Prefijo: …" dentro del mensaje
const LISTAS_PREFIJO = {
  cafe: [{ prefijo: 'Lugar', titulo: 'Lugares para pedir', ayuda: 'Emoji, nombre y, si quieres, una notita después de | (☕ The Coffee Cup | El clásico salvadoreño).', porDefecto: LUGARES_DEFECTO, placeholder: '🧁 Pastelería Lucía | Para algo dulce', max: 10 }, { prefijo: 'Bebida', titulo: 'Tipos de bebida', ayuda: 'Pon un emoji al inicio si quieres (☕ Caliente).', porDefecto: BEBIDAS_DEFECTO, placeholder: '🍵 Té chai', max: 10 }],
  nochebuena: { prefijo: 'Sorpresa', titulo: 'Sorpresas del calcetín', ayuda: 'Sale una por cada sacudida.', placeholder: 'Un baile lento contigo', max: 10 },
  frasco: { prefijo: 'Momento', titulo: 'Papelitos del frasco (lo que te encantó de 2026)', ayuda: 'Sale uno por cada sacudida.', porDefecto: MOMENTOS_DEFECTO, placeholder: 'Nuestro viaje a la playa', max: 20 },
  rasca: [{ prefijo: 'Casilla', titulo: 'Casillas para rascar', ayuda: 'Emoji y premio. Hasta 9 (mejor 6).', porDefecto: CASILLAS_DEFECTO, placeholder: '🍦 Un helado cuando quieras', max: 9 }, { prefijo: 'Premio mayor', titulo: 'Premio mayor (al rascar todas)', ayuda: 'Emoji, premio y, después de |, un detalle opcional.', porDefecto: [MAYOR_DEFECTO], placeholder: '🏆 Una cena especial | El día que tú elijas', max: 1 }],
  reyes: [{ prefijo: 'Rebanada', titulo: 'Sorpresas de las rebanadas', ayuda: 'Una por rebanada; además hay una rebanada extra con el niño.', porDefecto: REBANADAS_DEFECTO, placeholder: '🍪 Un vale por galletas', max: 9 }, { prefijo: 'Premio', titulo: 'Premio del niño', ayuda: 'Lo que gana al encontrar al niño (emoji, premio | detalle).', porDefecto: [PREMIO_REYES_DEFECTO], placeholder: '🎁 Una salida sorpresa | Tú eliges el día', max: 1 }],
  final: { prefijo: 'Sorpresa', titulo: 'Texto del último sobre dorado', ayuda: 'Sale al abrir el sobre final. Si activas Regalo físico, se usa tu pista y su foto.', porDefecto: [SORPRESA_DEFECTO], placeholder: 'Tu último regalo te espera…', max: 3 },
  premios: { prefijo: 'Premio', titulo: 'Categorías de los premios', ayuda: 'Emoji, categoría y, después de |, por qué gana (😁 Mejor sonrisa | Porque…). La foto 1 va con el premio 1, la 2 con el 2…', porDefecto: PREMIOS_DEFECTO, placeholder: '🍕 Mejor compañera de antojos | Siempre sabe qué pedir', max: 12 },
  anonuevo: { prefijo: 'Quiero', titulo: '12 cosas que quiero contigo', ayuda: 'Una por uva; se usan las primeras 12.', porDefecto: QUIERO_DEFECTO, placeholder: 'Ver juntos el amanecer', max: 12 },
  pedicura: { prefijo: 'Estilo', titulo: 'Estilos de pedicura', ayuda: 'Sara elige uno.', porDefecto: ESTILOS_DEFECTO, placeholder: '🌈 Cada uña de un color', max: 10 },
  salon: { prefijo: 'Servicio', titulo: 'Menú del salón', ayuda: 'Sara elige uno.', porDefecto: SERVICIOS_DEFECTO, placeholder: '🧖‍♀️ Mascarilla facial', max: 12 },
  cercanos: { prefijo: 'Saludo', titulo: 'Saludo del inicio', ayuda: 'Cada renglón es un párrafo; sale arriba, antes de los sobres.', porDefecto: SALUDO_DEFECTO, placeholder: 'Le pedí a las personas que más te quieren…', max: 5 },
  planes: { prefijo: 'Te acompaño', titulo: 'Mis promesas: “yo te acompaño…”', porDefecto: PROMESAS_DEFECTO, placeholder: 'A cada cita que te dé nervios', max: 10 },
};

const MAX = 95 * 1024 * 1024; // los videos grandes se guardan en pedazos

// Reduce fotos a 1600 px en JPEG antes de subir (las del iPhone pesan mucho).
async function comprimirImagen(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * escala);
    c.height = Math.round(bmp.height * escala);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

export async function subirArchivo(file) {
  const listo = await comprimirImagen(file);
  if (listo.size > MAX) throw new Error(`"${file.name}" pesa ${(listo.size / 1048576).toFixed(1)} MB. El máximo es 95 MB; para videos largos usa un enlace (YouTube oculto o Drive).`);
  return api('admin', '/admin/archivo', { method: 'POST', archivo: listo });
}

const TIPOS_RETO = [
  ['ninguno', 'Sin reto (solo romper el sello)'],
  ['pregunta', 'Pregunta de recuerdo'],
  ['opciones', 'Opción múltiple'],
  ['codigo', 'Código escondido en el regalo físico'],
  ['escribeme', 'Escríbeme (ella escribe algo y tú lo lees)'],
];

const clonar = (x) => JSON.parse(JSON.stringify(x));
const normalizar = (d) => ({ nota: '', paraClaude: '', ambiente: '', ...clonar(d), origen: { reto: '', regalo: '', ...(d.origen || {}) } });

function conPlantilla(d, p) {
  if (!p) return d;
  return p.clase === 'retos' ? aplicarReto(d, p.idea) : aplicarRegalo(d, p.idea, p.banco?.retos);
}

// Cómo escribir el mensaje en las ambientaciones que lo convierten en algo interactivo
const AYUDA_MENSAJE = {
  razones: { texto: 'Una razón por línea. Lo que quieras fuera del frasco (saludo o descripción) va antes: numera las razones (1., 2.…) o pon una línea con --- después de la descripción.', ejemplo: 'Mi amor:\nHice este frasco para ti…\n---\n1. Tu risa…\n2. …' },
  gracias: { texto: 'Un “gracias” por línea (hasta 20): cada uno va en un farolito que ella suelta al cielo. El saludo va antes: numera los motivos (1., 2.…) o pon una línea con --- después del saludo.', ejemplo: 'Mi amor:\nHoy solo quiero darte las gracias…\n---\n1. Gracias por cuidarme cuando me enfermo\n2. Gracias por…' },
  estrellas: { texto: 'Sube el mapa estelar como PRIMERA imagen: sale dentro de un telescopio que Sara abre. Las demás imágenes van en galería. El mensaje sale como carta escrita debajo de la fecha hecha de estrellas.', ejemplo: 'Hoy es la noche más larga del año…' },
  frasco: { texto: 'Tu nota del día. Los papelitos del frasco se editan arriba. Sara sacude el frasco, escribe lo que más le encantó de 2026 y luego llena la cápsula del tiempo para 2028 (mensaje y palabra): te llega a Actividad.', ejemplo: 'Mi amor, 2026 estuvo lleno de momentos…' },
  rasca: { texto: 'Tu nota del día. Las casillas y el premio mayor se editan arriba. Sara rasca cada casilla con el dedo; al rascar todas se destapa el premio mayor y lo reclama: te llega a Actividad.', ejemplo: 'Hoy tienes suerte…' },
  reyes: { texto: 'Tu nota de Día de Reyes. Las sorpresas de cada rebanada y el premio del niño se editan arriba. Sara corta la rosca; cuando le sale el niño reclama el premio: te llega a Actividad.', ejemplo: '¡Feliz Día de Reyes, mi reina!…' },
  final: { texto: 'Tu carta final (la más importante). Arriba va la película de todos los sobres y al final el sobre dorado con el texto que pongas en la lista de arriba (o tu pista de Regalo físico) y fuegos artificiales.', ejemplo: 'Mi amor, llegamos al último sobre…' },
  premios: { texto: 'Tu mensaje de bienvenida a la gala. Las categorías se editan en la lista de arriba y las fotos (sección Fotos) van en orden con cada premio. Al ganar todos, Sara da su discurso: te llega a Actividad.', ejemplo: 'Bienvenida a la gala más importante del año…' },
  anonuevo: { texto: 'Tu mensaje de año nuevo. Las 12 cosas que quieres con ella se editan en la lista de arriba: se revelan una por cada uva/campanada. Al terminar hay fuegos y brindis.', ejemplo: '¡Feliz año nuevo, mi amor!…' },
  radio: { texto: 'Tu mensaje de locutor (sale arriba de la radio). Abajo subes las estaciones: cada una con su audio, nombre, frecuencia opcional (ej. 96.5) y dedicatoria. Sara puede llamar a la cabina para pedirte una canción: te llega a Actividad.', ejemplo: 'Buenas noches, estás escuchando Radio Sara…' },
  deseos: { texto: 'Tu nota del día. Debajo, Sara escribe papelitos de deseos para ti (lo que quiere que mejores) y para los dos, los ata a una rama y te los manda: te llegan completos a Actividad.', ejemplo: 'Mi amor, hoy te toca pedir a ti…' },
  pedicura: { texto: 'Tu nota del día. Los estilos se editan en la lista de arriba. Sara remoja burbujas, escoge su esmalte, pinta las uñitas y reserva su pedicura (color, estilo y masajito): te llega a Actividad.', ejemplo: 'Mi amor, hoy tus piecitos se merecen un descanso…' },
  salon: { texto: 'Tu nota del día. Los servicios se editan en la lista de arriba. Sara ve el espejo con focos, prende el secador, elige un servicio y corta la cinta para revelar su cita: te llega a Actividad.', ejemplo: 'Hoy eres la clienta VIP…' },
  planes: { texto: 'Tu carta para este día de planear. Tus promesas ("yo te acompaño") se editan en la lista de arriba. Sara respira, piensa con unas preguntas, escribe su palabra del año y sus metas por área, y firma su plan: te llega completo a Actividad.', ejemplo: 'Mi amor, hoy no hay prisa…' },
  nochebuena: { texto: 'Cada línea que empiece con "Sorpresa:" sale del calcetín (una por toque). El resto es tu carta de Nochebuena. Arriba sale la cuenta regresiva a medianoche, abajo el deseo de Navidad (te llega a Actividad) y al final la etiqueta del regalo físico con tu pista y foto (sección Regalo físico).', ejemplo: 'Sorpresa: Un abrazo largo apenas te vea\nSorpresa: Un baile lento contigo\n\nMi amor, esta es nuestra Nochebuena…' },
  cafe: { texto: 'Tu nota de la tarde. Los tipos de bebida se editan en la lista de arriba. Abajo sale el vale: Sara elige el café (The Coffee Cup, Bobaluba, Starbucks, Juan Valdez Café, Viva Espresso o Ben\'s Coffee), cómo la quiere y una nota; te llega a Actividad.', ejemplo: 'Hoy la tarde es para ti…' },
  gatitos: { texto: 'Este texto es tu nota. Los michis y el cupón ya están listos; las fotos de las polaroids se cambian abajo.', ejemplo: 'Esta vez la comida de nuestros michis va por mi cuenta…' },
  cuando: { texto: 'Esta es la introducción que sale arriba de las cartas. Las cartas se escriben abajo, una por emoción.', ejemplo: 'No siempre voy a estar a tu lado en el momento justo…' },
  cercanos: { texto: 'Este es TU mensaje: sale al final, cuando Sara ya escuchó a todos. Las personas se agregan arriba, cada una con su video o audio.', ejemplo: 'Le pedí a tu gente favorita que te dejara un mensaje…' },
  anio: { texto: 'Cada recuerdo empieza con su fecha o su mes (“14 feb · San Valentín”, “Marzo · Playa”). Debajo, lo que pasó. Opcional: “Lugar: …” y “Foto: 3”. Las fotos se asignan en orden: la foto 1 al primer recuerdo, la 2 al segundo… Lo de antes de --- es la bienvenida y “Cierre: …” es el mensaje final.', ejemplo: 'Hoy se acaba el año y quise rebobinarlo contigo.\n---\nEnero · Nuestro primer viaje\nFuimos a…\nLugar: Suchitoto\n\n14 feb · San Valentín\nCena en…\n\nCierre: Gracias por este año.' },
  trivia: { texto: 'Cada pregunta en su línea; abajo sus opciones: la correcta empieza con * y las demás con -. Una línea con > es tu comentario al responder. Lo que va antes de --- es la bienvenida. Al final: “Premio:” y, si quieres, “Meta: 7” (aciertos para ganar).', ejemplo: '¡Bienvenida al concurso!\n---\n¿Cuál es mi comida favorita?\n* Pupusas revueltas\n- Pizza\n- Sushi\n> Con curtido, obvio.\n\nPremio: Una cena donde tú quieras\nMeta: 7' },
  cine: { texto: 'Las líneas “Película:”, “Fecha:”, “Hora:”, “Cine:”, “Sala:” o “Asientos:” van al boleto (si no pones película, dice “Tú eliges 🍿”). Lo demás sale como la nota de la película.', ejemplo: 'Película: (la que tú quieras)\nHora: 7:30 p. m.\nCine: Cinemark Multiplaza\nEsta noche la pantalla grande es nuestra…' },
};

export default function Editor({ dia, dias = [], plantilla, config, urls: urlsIniciales, estado, onVolver, onIr }) {
  const toast = useToast();
  const [d, setD] = useState(() => conPlantilla(normalizar(dia), plantilla));
  const [original, setOriginal] = useState(() => JSON.stringify(normalizar(dia)));
  const [banco, setBanco] = useState(null); // 'retos' | 'regalos'
  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => { if (plantilla) toast(`“${plantilla.idea.titulo}” aplicado. Revisa y guarda.`); }, []);
  const [urls, setUrls] = useState(urlsIniciales);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState('');
  const [preview, setPreview] = useState(false);
  const sucio = JSON.stringify(d) !== original;

  useEffect(() => {
    const avisar = (e) => { if (sucio) { e.preventDefault(); e.returnValue = ''; } };
    addEventListener('beforeunload', avisar);
    return () => removeEventListener('beforeunload', avisar);
  }, [sucio]);

  const set = (ruta, valor) => setD((prev) => {
    const n = clonar(prev);
    const p = ruta.split('.');
    let o = n;
    p.slice(0, -1).forEach((k) => (o = o[k]));
    o[p.at(-1)] = valor;
    return n;
  });

  async function guardar() {
    setGuardando(true);
    try {
      const r = await api('admin', `/admin/dia/${d.n}`, { method: 'PUT', body: d });
      setD(normalizar(r.dia));
      setOriginal(JSON.stringify(normalizar(r.dia)));
      toast('Sobre guardado');
      return true;
    } catch (e) {
      toast(e.message);
      return false;
    } finally {
      setGuardando(false);
    }
  }

  async function salirA(fn) {
    if (sucio && !(await guardar())) return;
    fn();
  }

  async function subir(files, destino) {
    for (const f of files) {
      setSubiendo(destino);
      try {
        const r = await subirArchivo(f);
        setUrls((u) => ({ ...u, [r.clave]: r.url }));
        if (destino === 'imagenes') setD((p) => ({ ...p, regalo: { ...p.regalo, imagenes: [...p.regalo.imagenes, r.clave] } }));
        else if (destino === 'fisico') set('fisico.imagen', r.clave);
        else set(`regalo.${destino}`, r.clave);
      } catch (e) {
        toast(e.message);
      }
    }
    setSubiendo('');
  }

  // Sube una foto y la pone directo en el recuerdo i de la línea de tiempo
  async function subirParaRecuerdo(f, i, etiqueta) {
    setSubiendo(etiqueta);
    try {
      const r = await subirArchivo(f);
      setUrls((u) => ({ ...u, [r.clave]: r.url }));
      setD((p) => {
        const imagenes = [...p.regalo.imagenes, r.clave];
        const datos = fijarFotos(partirLinea(p.regalo.mensaje || ''), p.regalo.imagenes.length);
        const eventos = datos.eventos.map((e, k) => ({ ...e, foto: k === i ? imagenes.length : e.foto }));
        return { ...p, regalo: { ...p.regalo, imagenes, mensaje: armarLinea({ ...datos, eventos }) } };
      });
    } catch (e) {
      toast(e.message);
    }
    setSubiendo('');
  }

  function quitar(destino, clave) {
    const antes = clonar(d);
    if (destino === 'imagenes') {
      const n = d.regalo.imagenes.indexOf(clave) + 1;
      const imagenes = d.regalo.imagenes.filter((k) => k !== clave);
      if (ambienteDe(d.n, d.ambiente) === 'anio' && n > 0) {
        // los recuerdos siguen apuntando a su misma foto aunque cambie el número
        const datos = fijarFotos(partirLinea(d.regalo.mensaje || ''), d.regalo.imagenes.length);
        const eventos = datos.eventos.map((e) => ({ ...e, foto: e.foto === n ? -1 : e.foto > n ? e.foto - 1 : e.foto }));
        setD((p) => ({ ...p, regalo: { ...p.regalo, imagenes, mensaje: armarLinea({ ...datos, eventos }) } }));
      } else set('regalo.imagenes', imagenes);
    }
    else if (destino === 'fisico') set('fisico.imagen', null);
    else set(`regalo.${destino}`, null);
    toast('Archivo quitado', { texto: 'Deshacer', fn: () => setD(antes) });
  }

  async function reiniciar() {
    try { await api('admin', `/admin/dia/${d.n}/reiniciar`, { method: 'POST' }); toast('Sobre sellado de nuevo'); } catch (e) { toast(e.message); }
  }

  async function vaciar() {
    if (!confirm(`¿Vaciar el sobre ${d.n}? Se borra todo lo que tiene (mensaje, reto, fotos y notas).`)) return;
    try {
      const r = await api('admin', `/admin/dia/${d.n}/vaciar`, { method: 'POST' });
      setD(normalizar(r.dia)); setOriginal(JSON.stringify(normalizar(r.dia)));
      toast('El sobre quedó vacío');
    } catch (e) { toast(e.message); }
  }

  const vacio = (dia.vacio || (!d.titulo && !d.origen?.regalo)) && !sucio && !d.regalo.mensaje && !d.regalo.imagenes.length;
  const r = d.reto;
  const g = d.regalo;
  const especial = config.especiales?.[d.n];
  const fecha = dia.fecha;

  return (
    <div className="editor">
      <header className="editor-barra">
        <button className="btn-icono" onClick={() => salirA(onVolver)} aria-label="Volver a la lista"><ArrowLeft size={20} aria-hidden="true" /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="eyebrow">Sobre {d.n} · {fechaCorta(fecha)}{especial ? ` · ${especial}` : ''}</p>
          <strong className="editor-titulo">{d.titulo || 'Sin título'}</strong>
        </div>
        <button className="btn-icono" disabled={d.n === 1} onClick={() => salirA(() => onIr(d.n - 1))} aria-label="Sobre anterior"><ChevronLeft size={20} aria-hidden="true" /></button>
        <button className="btn-icono" disabled={d.n >= 30} onClick={() => salirA(() => onIr(d.n + 1))} aria-label="Sobre siguiente"><ChevronRight size={20} aria-hidden="true" /></button>
      </header>

      <div className="editor-cuerpo">
        {estado?.abiertoAt && (
          <p className="aviso" style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            Sara lo abrió {fechaHora(estado.abiertoAt)}.
            <button className="btn btn-suave" onClick={reiniciar}><RotateCcw size={15} aria-hidden="true" /> Volver a sellar</button>
          </p>
        )}

        {vacio && (
          <div className="caja-vacia-aviso">
            <PackageOpen size={30} aria-hidden="true" />
            <div>
              <strong>Esta caja está vacía</strong>
              <p>Elige una idea del banco (las del plan traen día sugerido) o escribe la tuya. Mientras siga vacía, Sara no puede abrirla.</p>
            </div>
            <button className="btn btn-primario" onClick={() => setBanco('regalos')}><Library size={16} aria-hidden="true" /> Elegir idea</button>
          </div>
        )}

        <section className="tarjeta form-grid para-claude">
          <h3><MessageSquareHeart size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Para Claude: cómo quieres este día</h3>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>Lo que le pidas aquí lo leo con tu enlace del plan (Ajustes). Describe la escena, colores, detalles o lo que quieras que haga.</p>
          <textarea className="input" rows={3} value={d.paraClaude} onChange={(e) => set('paraClaude', e.target.value)} placeholder="Ej.: que las fotos caigan como polaroids y al final salga nuestra foto del Tunco…" />
        </section>

        <section className="tarjeta form-grid">
          <h3>Portada del regalo</h3>
          <label className={`interruptor pausa-dia ${d.pausaManual && d.pausado ? 'activo' : ''}`}><input type="checkbox" checked={!!(d.pausaManual && d.pausado)} onChange={(e) => { set('pausaManual', true); set('pausado', e.target.checked); }} /> ⏸️ Día en pausa: Sara lo ve “preparando” aunque ya sea su hora (quítalo cuando esté listo y guarda)</label>
          <label className="campo">Título<input className="input" value={d.titulo} onChange={(e) => set('titulo', e.target.value)} /></label>
          <label className="campo">Etiqueta<input className="input" value={d.tipo} onChange={(e) => set('tipo', e.target.value)} placeholder="Carta, Canción, Experiencia…" list="etiquetas" /></label>
          <datalist id="etiquetas">{['Carta', 'Canción', 'Fotografía', 'Experiencia', 'Mensaje', 'Físico', 'Digital', 'Video', 'Vale'].map((x) => <option key={x} value={x} />)}</datalist>
        </section>

        <section className="tarjeta form-grid">
          <h3>Ambientación del regalo</h3>
          <div className="ambientes" role="radiogroup" aria-label="Ambientación">
            {AMBIENTES.map((a) => (
              <button key={a.id} role="radio" aria-checked={ambienteDe(d.n, d.ambiente) === a.id} className={`ambiente-op ${ambienteDe(d.n, d.ambiente) === a.id ? 'activo' : ''}`} onClick={() => set('ambiente', a.id)}>
                <strong>{a.nombre}</strong><small>{a.desc}</small>
              </button>
            ))}
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>Se ve al abrir el sobre. Pruébalo en Vista previa.</p>
        </section>

        <section className="tarjeta form-grid">
          <div className="seccion-cabeza"><h3>Reto para abrirlo</h3><button className="btn btn-suave btn-chico" onClick={() => setBanco('retos')}><Library size={15} aria-hidden="true" /> Elegir del banco</button></div>
          <label className="campo">Tipo de reto
            <select className="input" value={r.tipo} onChange={(e) => set('reto.tipo', e.target.value)}>
              {TIPOS_RETO.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
          {r.tipo !== 'ninguno' && (
            <label className="campo">{r.tipo === 'escribeme' ? 'Qué le pides que escriba' : r.tipo === 'codigo' ? 'Instrucción (dónde buscar el código)' : 'Pregunta'}
              <textarea className="input" rows={2} value={r.pregunta} onChange={(e) => set('reto.pregunta', e.target.value)}
                placeholder={r.tipo === 'escribeme' ? 'Cuéntame tu recuerdo favorito de este año' : r.tipo === 'codigo' ? 'El código está escrito dentro de la caja roja' : '¿Dónde fue nuestra primera cita?'} />
            </label>
          )}
          {(r.tipo === 'pregunta' || r.tipo === 'codigo') && (
            <label className="campo">Respuestas válidas (una por línea; no importan tildes ni mayúsculas)
              <textarea className="input" rows={3} value={r.respuestas.join('\n')} onChange={(e) => set('reto.respuestas', e.target.value.split('\n'))} placeholder={'la pupusería\npupuseria'} />
            </label>
          )}
          {r.tipo === 'opciones' && (
            <fieldset className="opciones-editor">
              <legend className="campo">Opciones (marca la correcta)</legend>
              {Array.from({ length: Math.max(2, r.opciones.length) }, (_, i) => (
                <div key={i} className="opcion-fila">
                  <input type="radio" name="correcta" checked={Number(r.correcta) === i} onChange={() => set('reto.correcta', i)} aria-label={`Opción ${i + 1} es la correcta`} />
                  <input className="input" value={r.opciones[i] || ''} onChange={(e) => { const o = [...r.opciones]; o[i] = e.target.value; set('reto.opciones', o); }} placeholder={`Opción ${i + 1}`} />
                  {r.opciones.length > 2 && <button className="btn-icono" onClick={() => { set('reto.opciones', r.opciones.filter((_, j) => j !== i)); if (r.correcta >= i && r.correcta > 0) set('reto.correcta', r.correcta - 1); }} aria-label={`Quitar opción ${i + 1}`}><X size={16} aria-hidden="true" /></button>}
                </div>
              ))}
              {r.opciones.length < 6 && <button className="btn btn-suave" onClick={() => set('reto.opciones', [...(r.opciones.length < 2 ? ['', ''] : r.opciones), ''])}><Plus size={16} aria-hidden="true" /> Agregar opción</button>}
            </fieldset>
          )}
          {['pregunta', 'opciones', 'codigo'].includes(r.tipo) && (
            <label className="campo">Pista (aparece después de 3 intentos fallidos)<input className="input" value={r.pista} onChange={(e) => set('reto.pista', e.target.value)} /></label>
          )}
        </section>

        <section className="tarjeta form-grid">
          <div className="seccion-cabeza"><h3>El regalo</h3><button className="btn btn-suave btn-chico" onClick={() => setBanco('regalos')}><Library size={15} aria-hidden="true" /> Elegir del banco</button></div>
          {ambienteDe(d.n, d.ambiente) === 'gatitos' && (
            <div className="campo">Fotos de las polaroids <small>Una por michi, en este orden: Draco, Niebla y Neca. Cambia la foto o el pie cuando quieras.</small>
              <EditorMichis personas={g.personas || []} urls={urls} onCambiar={(lista) => set('regalo.personas', lista)}
                subirArchivo={subirArchivo} registrarUrl={(k, u) => setUrls((x) => ({ ...x, [k]: u }))} toast={toast} />
            </div>
          )}
          {ambienteDe(d.n, d.ambiente) === 'cuando' && (
            <div className="campo">Cartas “Ábrelo cuando…” <small>Una para cada emoción. Ya trae cartas sugeridas: cámbialas por tus palabras.</small>
              <EditorCartas cartas={g.cartas || []} onCambiar={(lista) => set('regalo.cartas', lista)} urls={urls}
                subirArchivo={subirArchivo} registrarUrl={(k, u) => setUrls((x) => ({ ...x, [k]: u }))} toast={toast} />
            </div>
          )}
          {ambienteDe(d.n, d.ambiente) === 'radio' && (
            <div className="campo">Estaciones de la radio <small>Cada estación es un audio tuyo. Sara las sintoniza en el dial en este orden.</small>
              <EditorPersonas personas={g.personas || []} urls={urls} onCambiar={(lista) => set('regalo.personas', lista)}
                subirArchivo={subirArchivo} registrarUrl={(k, u) => setUrls((x) => ({ ...x, [k]: u }))} toast={toast}
                textos={{ una: 'estación', varias: 'estaciones', foto: 'Portada', nombre: 'Nombre de la estación', nombrePh: 'Radio Buenos Días', relacion: 'Frecuencia y tema (opcional)', relacionPh: '96.5 · Para cuando despiertes', subir: 'Subir tu audio', palabras: 'Dedicatoria', palabrasAyuda: '(opcional; sale escrita mientras suena)', palabrasPh: 'Esta va para la chica más bonita…', agregar: 'Agregar estación', quitar: 'Quitar estación', conMedia: 'con audio', enlace: false }} />
            </div>
          )}
          {ambienteDe(d.n, d.ambiente) === 'cercanos' && (
            <div className="campo">Personas que le dejan un mensaje <small>En el orden en que Sara las verá. Sube el video o audio directo desde tu teléfono.</small>
              <EditorPersonas personas={g.personas || []} urls={urls} onCambiar={(lista) => set('regalo.personas', lista)}
                subirArchivo={subirArchivo} registrarUrl={(k, u) => setUrls((x) => ({ ...x, [k]: u }))} toast={toast} />
            </div>
          )}
          {ambienteDe(d.n, d.ambiente) === 'anio' ? (
            <EditorLinea texto={g.mensaje} imagenes={g.imagenes} urls={urls} subiendo={subiendo} onCambiar={(t) => set('regalo.mensaje', t)} onSubirFoto={subirParaRecuerdo} />
          ) : (
            (() => {
              const amb = ambienteDe(d.n, d.ambiente);
              const lps = [].concat(LISTAS_PREFIJO[amb] || []);
              const valor = lps.reduce((t, l) => separarPrefijo(t, l.prefijo).resto, g.mensaje || '');
              const cambiar = (t) => {
                const lineas = lps.flatMap((l) => separarPrefijo(g.mensaje, l.prefijo).items.map((x) => `${l.prefijo}: ${x}`));
                set('regalo.mensaje', [...lineas, ...(lineas.length && t.trim() ? [''] : []), t].join('\n').trim());
              };
              return (
                <>
                  {lps.map((lp) => <EditorLineasPrefijo key={lp.prefijo} {...lp} texto={g.mensaje} onCambiar={(t) => set('regalo.mensaje', t)} />)}
                  <label className="campo">Mensaje o carta{AYUDA_MENSAJE[amb] && <small style={{ color: 'var(--rosa)' }}>{AYUDA_MENSAJE[amb].texto}</small>}<textarea className="input" rows={AYUDA_MENSAJE[amb] ? 12 : 6} value={valor} onChange={(e) => cambiar(e.target.value)} placeholder={AYUDA_MENSAJE[amb]?.ejemplo} /></label>
                </>
              );
            })()
          )}
          {ambienteDe(d.n, d.ambiente) === 'trivia' && <RevisionTrivia texto={g.mensaje} />}

          {ambienteDe(d.n, d.ambiente) !== 'gatitos' && (
          <div className="campo">{ambienteDe(d.n, d.ambiente) === 'anio' ? <>Todas las fotos subidas <small>Asígnalas en cada recuerdo con “Elegir”. Las que no uses salen al final.</small></> : 'Fotos'}
            <div className="miniaturas">
              {g.imagenes.map((k) => (
                <div key={k} className="miniatura">
                  <img src={urls[k]} alt="" />
                  <button onClick={() => quitar('imagenes', k)} aria-label="Quitar foto"><X size={14} aria-hidden="true" /></button>
                </div>
              ))}
              <label className="miniatura agregar">
                {subiendo === 'imagenes' ? '…' : <><ImageIcon size={20} aria-hidden="true" /><span>Agregar</span></>}
                <input type="file" accept="image/*" multiple hidden onChange={(e) => subir([...e.target.files], 'imagenes')} />
              </label>
            </div>
          </div>
          )}

          {ambienteDe(d.n, d.ambiente) !== 'gatitos' && ambienteDe(d.n, d.ambiente) !== 'anio' && (
            <Posicion etiqueta="Fotos" valor={g.fotosPos || (d.n >= 18 ? 'final' : 'inicio')} onCambiar={(v) => set('regalo.fotosPos', v)} />
          )}
          <Archivo etiqueta="Audio: canción o nota de voz (suena sola al abrir el sobre)" Icono={Mic} accept={ACEPTA_AUDIO} clave={g.audio} url={urls[g.audio]} subiendo={subiendo === 'audio'} onSubir={(f) => subir([f], 'audio')} onQuitar={() => quitar('audio', g.audio)} tipo="audio" />
          <Archivo etiqueta="Video (máx. 95 MB)" Icono={Film} accept="video/*" clave={g.video} url={urls[g.video]} subiendo={subiendo === 'video'} onSubir={(f) => subir([f], 'video')} onQuitar={() => quitar('video', g.video)} tipo="video" />

          <label className="campo">Enlace (Spotify o YouTube muestran el reproductor dentro del regalo; otros, un botón)<input className="input" type="url" inputMode="url" value={g.enlace} onChange={(e) => set('regalo.enlace', e.target.value)} placeholder="https://" /></label>
          {!['musica', 'cuando'].includes(ambienteDe(d.n, d.ambiente)) && (
            <>
              <Posicion etiqueta="Reproductor de la canción" pregunta="¿cómo se ve?" opciones={[['mostrar', 'Completo'], ['oculto', 'Solo un botoncito']]} valor={g.musicaIcono || 'mostrar'} onCambiar={(v) => set('regalo.musicaIcono', v)} />
              {(g.musicaIcono || 'mostrar') === 'mostrar' && <Posicion etiqueta="Canción (audio o Spotify/YouTube)" valor={g.musicaPos || 'inicio'} onCambiar={(v) => set('regalo.musicaPos', v)} />}
            </>
          )}
          {g.enlace && <label className="campo">Texto del botón<input className="input" value={g.enlaceTexto} onChange={(e) => set('regalo.enlaceTexto', e.target.value)} placeholder="Escuchar nuestra canción" /></label>}
          <label className="interruptor"><input type="checkbox" checked={!!g.elegirFecha} onChange={(e) => set('regalo.elegirFecha', e.target.checked)} /> Que Sara elija una fecha (vale por un día; en "Un día para ti" ya viene incluido)</label>
          <label className="campo">Frase final (revelación)<textarea className="input" rows={2} value={g.revelacion} onChange={(e) => set('regalo.revelacion', e.target.value)} /></label>
        </section>

        <section className="tarjeta form-grid">
          <h3><Gift size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Regalo físico</h3>
          <label className="interruptor"><input type="checkbox" checked={d.fisico.tiene} onChange={(e) => set('fisico.tiene', e.target.checked)} /> Este día también hay algo físico</label>
          {d.fisico.tiene && (
            <Archivo etiqueta="Foto del regalo físico (opcional; en días floridos, sin foto se muestra un ramo ilustrado)" Icono={ImageIcon} accept="image/*" clave={d.fisico.imagen} url={urls[d.fisico.imagen]} subiendo={subiendo === 'fisico'} onSubir={(f) => subir([f], 'fisico')} onQuitar={() => quitar('fisico', d.fisico.imagen)} tipo="imagen" />
          )}
          {d.fisico.tiene && <label className="campo">Dónde encontrarlo (lo ve después de abrir)<textarea className="input" rows={2} value={d.fisico.pista} onChange={(e) => set('fisico.pista', e.target.value)} placeholder="Busca debajo de tu almohada 💌" /></label>}
        </section>
        <section className="tarjeta form-grid nota-privada">
          <h3><NotebookPen size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Qué preparar (solo tú lo ves)</h3>
          <textarea className="input" rows={4} value={d.nota} onChange={(e) => set('nota', e.target.value)} placeholder="Comprar flores el 9, reservar la cena, imprimir fotos…" />
        </section>
        {!vacio && !estado?.abiertoAt && <button className="btn btn-borde btn-vaciar" onClick={vaciar}><Eraser size={16} aria-hidden="true" /> Vaciar este sobre</button>}
      </div>

      <footer className="editor-acciones">
        <button className="btn btn-borde" onClick={async () => { desbloquearSonido(); if (!sucio || (await guardar())) setPreview(true); }}><Eye size={17} aria-hidden="true" /> Vista previa</button>
        <button className="btn btn-primario" disabled={!sucio || guardando} onClick={guardar}><Save size={17} aria-hidden="true" /> {guardando ? 'Guardando…' : sucio ? 'Guardar' : 'Guardado'}</button>
      </footer>

      {banco && (
        <Banco
          modo="elegir"
          clase={banco}
          dias={dias}
          diaActual={d.n}
          onCerrar={() => setBanco(null)}
          onUsar={(idea, clase, datosBanco) => {
            setD((p) => (clase === 'retos' ? aplicarReto(p, idea) : aplicarRegalo(p, idea, datosBanco.retos)));
            setBanco(null);
            toast(`“${idea.titulo}” aplicado. Revisa y guarda.`);
          }}
        />
      )}

      {preview && (
        <DiaVentana
          n={d.n}
          vistaPrevia
          cargar={() => api('admin', `/admin/preview/${d.n}`).then((x) => ({ ...x }))}
          enviar={(respuesta) => api('admin', `/admin/preview/${d.n}`, { method: 'POST', body: { respuesta } })}
          elegir={async (datos) => ({ eleccion: datos })}
          canjear={async (cuerpo) => ({ canje: { at: Date.now(), ...(cuerpo || {}) } })}
          puntuar={async (p) => ({ puntaje: p })}
          abrirCarta={async () => ({ ok: true })}
          onCerrar={() => setPreview(false)}
        />
      )}
    </div>
  );
}

function Archivo({ etiqueta, Icono, accept, clave, url, subiendo, onSubir, onQuitar, tipo }) {
  return (
    <div className="campo">{etiqueta}
      {clave ? (
        <div className="archivo-fila">
          {tipo === 'audio' ? <audio controls src={url} className="media" /> : tipo === 'imagen' ? <img src={url} alt="" className="media" style={{ maxHeight: 220, objectFit: 'cover' }} /> : <video controls playsInline src={url} className="media" />}
          <button className="btn btn-borde" onClick={onQuitar}><Trash2 size={15} aria-hidden="true" /> Quitar</button>
        </div>
      ) : (
        <label className="btn btn-suave" style={{ justifySelf: 'start' }}>
          {subiendo ? 'Subiendo…' : <><Upload size={16} aria-hidden="true" /><Icono size={16} aria-hidden="true" /> Subir</>}
          <input type="file" accept={accept} hidden onChange={(e) => e.target.files[0] && onSubir(e.target.files[0])} />
        </label>
      )}
    </div>
  );
}

// Muestra cómo lee la app las preguntas mientras Erick escribe
function RevisionTrivia({ texto }) {
  const { preguntas, premio, meta, intro } = partirTrivia(texto || '');
  const sinMarca = preguntas.filter((p) => !p.marcada);
  const ok = preguntas.length > 0 && sinMarca.length === 0;
  return (
    <div className={`aviso ${ok ? '' : 'aviso-mal'}`} style={{ marginTop: -4 }} role="status">
      {preguntas.length === 0 ? (
        <><strong>No encuentro preguntas.</strong> Pon cada pregunta en su línea y debajo sus opciones empezando con “-”. Marca la correcta con “*”.</>
      ) : (
        <>
          <strong>✓ {preguntas.length} {preguntas.length === 1 ? 'pregunta lista' : 'preguntas listas'}</strong> para el juego · gana con {meta} · {premio ? `premio: ${premio}` : 'sin premio (agrega “Premio: …”)'}{intro.length ? ' · con bienvenida' : ''}
          {sinMarca.length > 0 && <><br />⚠️ Sin respuesta correcta marcada (uso la primera): {sinMarca.map((p) => `“${p.q.slice(0, 40)}”`).join(', ')}</>}
        </>
      )}
    </div>
  );
}

// Cómo lee la app la línea de tiempo y qué foto le toca a cada recuerdo
const MESES_LARGOS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const ABREV = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const PLANTILLA_ESPECIAL = { cumple: '¡Cumpleaños!\nCuéntale cómo lo celebraron.', aniversario: 'Nuestro aniversario\nDos años juntos y este calendario empezó.' };

function agregarBloques(texto, bloques) {
  const t = (texto || '').replace(/\s+$/, '');
  const conSep = /^(?:[-_=~*]{3,}|[—–][-—–]*)$/m.test(t);
  const m = t.match(/\n?\s*(?:cierre|final|para terminar)\s*:[\s\S]*$/i);
  const cuerpo = m ? t.slice(0, m.index) : t;
  const cierre = m ? `\n\n${m[0].trim()}` : '';
  const base = cuerpo.trim() ? `${cuerpo.trim()}${conSep ? '' : '\n---'}` : 'Hoy se acaba el año y quise rebobinarlo contigo.\n---';
  return `${base}\n\n${bloques.join('\n\n')}${cierre || '\n\nCierre: Gracias por este año. Lo mejor todavía no lo hemos vivido.'}`;
}

function RevisionLinea({ texto, fotos, onCambiar }) {
  const { eventos, cierre, intro } = partirLinea(texto || '');
  const faltan = eventos.filter((e) => e.foto > fotos);
  const [mesNuevo, setMesNuevo] = useState(new Date().getMonth());
  const mesesConEvento = new Set(eventos.map((e) => e.mes));
  const mesesFaltan = MESES_LARGOS.map((_, i) => i).filter((i) => !mesesConEvento.has(i));
  const especialesFaltan = FECHAS_ESPECIALES.filter((f) => !eventos.some((e) => e.mes === f.mes && e.dia === f.dia));
  function completar() {
    const bloques = [
      ...especialesFaltan.map((f) => `${f.dia} ${ABREV[f.mes]} · ${PLANTILLA_ESPECIAL[f.tipo]}`),
      ...mesesFaltan.filter((m) => !especialesFaltan.some((f) => f.mes === m)).map((m) => `${MESES_LARGOS[m]} · Título del recuerdo\nQué pasó ese mes.`),
    ];
    if (bloques.length) onCambiar(agregarBloques(texto, bloques));
  }
  function agregarUno() {
    onCambiar(agregarBloques(texto, [`${MESES_LARGOS[mesNuevo]} · Nuevo recuerdo\nQué pasó.\nLugar: `]));
  }
  return (
    <div className={`aviso ${eventos.length && !faltan.length ? '' : 'aviso-mal'}`} style={{ marginTop: -4 }} role="status">
      {eventos.length === 0 ? (
        <><strong>No encuentro recuerdos.</strong> Empieza cada uno con su fecha o mes, por ejemplo “14 feb · San Valentín”.</>
      ) : (
        <>
          <strong>✓ {eventos.length} recuerdos en la línea de tiempo</strong> · fotos subidas: {fotos}{intro.length ? ' · con bienvenida' : ''}{cierre ? ' · con cierre' : ''}
          <ol style={{ margin: '6px 0 0', paddingLeft: 20 }}>
            {eventos.map((e, i) => (
              <li key={i} style={{ fontSize: 13 }}>
                <strong>Foto {e.foto}</strong> → {e.fecha}{e.titulo ? ` · ${e.titulo}` : ''} {e.foto > fotos ? '⚠️ falta subirla' : '✓'}
              </li>
            ))}
          </ol>
          {fotos > eventos.length && <p style={{ margin: '6px 0 0', fontSize: 13 }}>Las fotos de más salen al final, en “Y muchos momentos más”.</p>}
        </>
      )}
      {(mesesFaltan.length > 0 || especialesFaltan.length > 0) && (
        <p style={{ margin: '8px 0 0', fontSize: 13 }}>
          {mesesFaltan.length > 0 && <>Meses sin recuerdo: {mesesFaltan.map((m) => MESES_LARGOS[m]).join(', ')}. </>}
          {especialesFaltan.length > 0 && <>Faltan: {especialesFaltan.map((f) => `${f.etiqueta.toLowerCase()} ${f.dia} ${ABREV[f.mes]}`).join(', ')}.</>}
        </p>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        {(mesesFaltan.length > 0 || especialesFaltan.length > 0) && <button type="button" className="btn btn-chico" onClick={completar}><Plus size={15} aria-hidden="true" /> Completar meses y fechas especiales</button>}
        <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
          <select className="input" style={{ width: 'auto', minHeight: 40, padding: '0 8px' }} value={mesNuevo} onChange={(e) => setMesNuevo(Number(e.target.value))} aria-label="Mes del nuevo recuerdo">
            {MESES_LARGOS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <button type="button" className="btn btn-chico btn-borde" onClick={agregarUno}><Plus size={15} aria-hidden="true" /> Agregar recuerdo</button>
        </span>
      </div>
    </div>
  );
}

// Selector inicio / final para fotos y canción
function Posicion({ etiqueta, valor, onCambiar, pregunta = '¿dónde salen?', opciones = [['inicio', 'Al inicio'], ['final', 'Al final']] }) {
  return (
    <div className="campo posicion">
      <span>{etiqueta}: {pregunta}</span>
      <div className="segmento" role="radiogroup" aria-label={`${etiqueta}: posición`}>
        {opciones.map(([v, t]) => (
          <button type="button" key={v} role="radio" aria-checked={valor === v} className={valor === v ? 'activo' : ''} onClick={() => onCambiar(v)}>{t}</button>
        ))}
      </div>
    </div>
  );
}
