import { tipoArchivo, ACEPTA_MEDIA } from '../api.js';
import { useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Upload, Video, Mic, Link2, UserRound, X } from 'lucide-react';

// ===== Editor de "Las voces que te quieren" (día 17 · 26 dic) =====
// Cada persona: nombre, relación, foto, su video o audio (subido directo) o un enlace, y unas palabras escritas.

const RELACIONES = ['Mamá', 'Papá', 'Hermana', 'Hermano', 'Abuela', 'Abuelo', 'Tía', 'Tío', 'Prima', 'Primo', 'Amiga', 'Amigo', 'Compañera de trabajo', 'Compañero de trabajo'];

function tipoDe(file) {
  const t = tipoArchivo(file);
  if (t.startsWith('video/')) return 'video';
  if (t.startsWith('audio/')) return 'audio';
  return null;
}

const TEXTOS_PERSONAS = {
  una: 'persona', varias: 'personas', foto: 'Foto', nombre: 'Nombre', nombrePh: 'Tía Rosy', relacion: 'Quién es para Sara', relacionPh: 'Tía, amiga, mamá…',
  subir: 'Subir video o audio', palabras: 'Unas palabras escritas', palabrasAyuda: '(opcional; salen junto al video)', palabrasPh: 'Sarita, te quiero mucho…', agregar: 'Agregar persona', quitar: 'Quitar persona', conMedia: 'con video o audio', enlace: true,
};
export default function EditorPersonas({ personas = [], urls = {}, onCambiar, subirArchivo, registrarUrl, toast, textos = {} }) {
  const T = { ...TEXTOS_PERSONAS, ...textos };
  const [subiendo, setSubiendo] = useState('');
  const [borrar, setBorrar] = useState(-1);

  const cambiar = (i, campo, valor) => onCambiar(personas.map((p, k) => (k === i ? { ...p, [campo]: valor } : p)));
  const agregar = () => onCambiar([...personas, { nombre: '', relacion: '', mensaje: '', foto: null, media: null, tipo: null, enlace: '' }]);
  const mover = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= personas.length) return;
    const nueva = [...personas];
    [nueva[i], nueva[j]] = [nueva[j], nueva[i]];
    onCambiar(nueva);
  };

  async function subir(i, file, campo) {
    if (!file) return;
    const tipo = campo === 'media' ? tipoDe(file) : null;
    if (campo === 'media' && !tipo) return toast('Sube un video o un audio');
    if (campo === 'media' && /ogg|opus/i.test(file.type + file.name)) toast('Ojo: las notas de voz .opus de WhatsApp a veces no suenan en iPhone. Si no suena en la vista previa, pásala a .m4a o mándala como video.');
    setSubiendo(`${campo}-${i}`);
    try {
      const r = await subirArchivo(file);
      registrarUrl(r.clave, r.url);
      onCambiar(personas.map((p, k) => (k === i ? { ...p, [campo]: r.clave, ...(tipo ? { tipo } : {}) } : p)));
    } catch (e) {
      toast(e.message);
    }
    setSubiendo('');
  }

  return (
    <div className="editor-personas">
      <p className="linea-resumen">
        <strong>{personas.length} {personas.length === 1 ? T.una : T.varias}</strong> · {personas.filter((p) => p.media || p.enlace).length} {T.conMedia}
        {personas.some((p) => !p.nombre) && ' · ⚠️ a alguna le falta el nombre'}
      </p>

      <ol className="tarjetas-persona">
        {personas.map((p, i) => {
          const foto = p.foto && urls[p.foto];
          const media = p.media && urls[p.media];
          return (
            <li key={i} className="tarjeta-persona">
              <div className="tp-cabeza">
                <label className="tp-foto" title="Foto de la persona">
                  {foto ? <img src={foto} alt="" /> : subiendo === `foto-${i}` ? <span>…</span> : <UserRound size={28} aria-hidden="true" />}
                  <span className="tp-foto-txt">{foto ? 'Cambiar' : T.foto}</span>
                  <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; subir(i, f, 'foto'); }} />
                </label>
                <div className="tp-nombre">
                  <label className="campo">{T.nombre}
                    <input className="input" value={p.nombre} onChange={(e) => cambiar(i, 'nombre', e.target.value)} placeholder={T.nombrePh} />
                  </label>
                  <label className="campo">{T.relacion}
                    <input className="input" list={T.enlace ? 'relaciones-sara' : undefined} value={p.relacion} onChange={(e) => cambiar(i, 'relacion', e.target.value)} placeholder={T.relacionPh} />
                  </label>
                </div>
                <div className="tp-orden">
                  <button type="button" className="btn-icono" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Subir en la lista"><ChevronUp size={18} /></button>
                  <span className="num">{i + 1}</span>
                  <button type="button" className="btn-icono" onClick={() => mover(i, 1)} disabled={i === personas.length - 1} aria-label="Bajar en la lista"><ChevronDown size={18} /></button>
                </div>
              </div>

              <div className="tp-media">
                {media ? (
                  <div className="tp-reproductor">
                    {p.tipo === 'video' ? <video src={media} controls playsInline preload="metadata" /> : <audio src={media} controls preload="metadata" />}
                    <div className="tp-media-botones">
                      <span className="chip">{p.tipo === 'video' ? <><Video size={13} aria-hidden="true" /> Video</> : <><Mic size={13} aria-hidden="true" /> Audio</>}</span>
                      <label className="btn btn-chico btn-borde"><Upload size={14} aria-hidden="true" /> {subiendo === `media-${i}` ? 'Subiendo…' : 'Cambiar'}
                        <input type="file" accept={ACEPTA_MEDIA} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; subir(i, f, 'media'); }} />
                      </label>
                      <button type="button" className="btn btn-chico btn-borde" onClick={() => onCambiar(personas.map((x, k) => (k === i ? { ...x, media: null, tipo: null } : x)))}><X size={14} aria-hidden="true" /> Quitar</button>
                    </div>
                  </div>
                ) : (
                  <label className="tp-subir">
                    {subiendo === `media-${i}` ? <strong>Subiendo… (los videos tardan un poco)</strong> : <>
                      <span className="tp-iconos"><Video size={22} aria-hidden="true" /><Mic size={22} aria-hidden="true" /></span>
                      <strong>{T.subir}</strong>
                      <small>Hasta 95 MB.</small>
                    </>}
                    <input type="file" accept={ACEPTA_MEDIA} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; subir(i, f, 'media'); }} />
                  </label>
                )}
                {!media && T.enlace && (
                  <label className="campo tp-enlace"><span><Link2 size={13} aria-hidden="true" /> O un enlace <small>(YouTube oculto o Drive, si el video es muy pesado)</small></span>
                    <input className="input" type="url" value={p.enlace} onChange={(e) => cambiar(i, 'enlace', e.target.value)} placeholder="https://…" />
                  </label>
                )}
              </div>

              <label className="campo">{T.palabras} <small>{T.palabrasAyuda}</small>
                <textarea className="input" rows={2} value={p.mensaje} onChange={(e) => cambiar(i, 'mensaje', e.target.value)} placeholder={T.palabrasPh} />
              </label>

              <div className="tr-acciones">
                {borrar === i ? (
                  <>
                    <span>¿Quitar {p.nombre || `esta ${T.una}`}?</span>
                    <button type="button" className="btn btn-chico btn-peligro" onClick={() => { onCambiar(personas.filter((_, k) => k !== i)); setBorrar(-1); }}>Sí, quitar</button>
                    <button type="button" className="btn btn-chico btn-borde" onClick={() => setBorrar(-1)}>No</button>
                  </>
                ) : (
                  <button type="button" className="btn btn-chico btn-borde" onClick={() => setBorrar(i)}><Trash2 size={14} aria-hidden="true" /> {T.quitar}</button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <datalist id="relaciones-sara">{RELACIONES.map((r) => <option key={r} value={r} />)}</datalist>

      <button type="button" className="btn agregar-persona" onClick={agregar}><Plus size={17} aria-hidden="true" /> {T.agregar}</button>
    </div>
  );
}
