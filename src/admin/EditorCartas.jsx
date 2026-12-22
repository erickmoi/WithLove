import { useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Music2, Wand2, Upload, RotateCcw, Eye } from 'lucide-react';
import gato1 from '../sara/img/gato1.jpg';
import gato2 from '../sara/img/gato2.jpg';
import gato3 from '../sara/img/gato3.jpg';

const GATOS_PLUS = [gato1, gato2, gato3];
import { EMOCIONES, emocionDe } from '../sara/emociones.js';

// ===== Editor de "Ábrelo cuando…" (día 13) =====
// Una carta por emoción: título (opcional), el texto y, si quieres, una canción.

export default function EditorCartas({ cartas = [], onCambiar, urls = {}, subirArchivo, registrarUrl, toast }) {
  const [borrar, setBorrar] = useState(-1);
  const [subiendo, setSubiendo] = useState(-1);
  async function subirFoto(i, f) {
    if (!f || !subirArchivo) return;
    setSubiendo(i);
    try {
      const r = await subirArchivo(f);
      registrarUrl(r.clave, r.url);
      onCambiar(cartas.map((c, k) => (k === i ? { ...c, foto: r.clave } : c)));
    } catch (e) { toast?.(e.message); }
    setSubiendo(-1);
  }
  const usadas = new Set(cartas.map((c) => c.emocion));
  const faltan = EMOCIONES.filter((e) => e.id !== 'otra' && !usadas.has(e.id));

  const cambiar = (i, campo, valor) => onCambiar(cartas.map((c, k) => (k === i ? { ...c, [campo]: valor } : c)));
  const agregar = (e) => onCambiar([...cartas, { emocion: e.id, titulo: '', texto: e.sugerida, cancion: '' }]);
  const mover = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= cartas.length) return;
    const nueva = [...cartas];
    [nueva[i], nueva[j]] = [nueva[j], nueva[i]];
    onCambiar(nueva);
  };

  return (
    <div className="editor-cartas">
      <p className="linea-resumen"><strong>{cartas.length} {cartas.length === 1 ? 'carta' : 'cartas'}</strong> · cada una se abre cuando Sara elige cómo se siente. Te aviso en Actividad cuál abre.</p>

      {cartas.length === 0 && (
        <button type="button" className="btn agregar-persona" onClick={() => onCambiar(EMOCIONES.filter((e) => e.id !== 'otra').map((e) => ({ emocion: e.id, titulo: '', texto: e.sugerida, cancion: '' })))}>
          <Wand2 size={17} aria-hidden="true" /> Empezar con las 7 cartas sugeridas
        </button>
      )}

      <ol className="tarjetas-carta">
        {cartas.map((c, i) => {
          const e = emocionDe(c.emocion);
          return (
            <li key={i} className="tarjeta-carta" style={{ '--color': e.color }}>
              <div className="tc-cabeza">
                <span className="tc-emoji" aria-hidden="true">{e.emoji}</span>
                <label className="campo tc-emocion">Ábrelo…
                  <select className="input" value={c.emocion} onChange={(ev) => cambiar(i, 'emocion', ev.target.value)}>
                    {EMOCIONES.map((x) => <option key={x.id} value={x.id}>{x.cuando}</option>)}
                  </select>
                </label>
                <div className="tp-orden">
                  <button type="button" className="btn-icono" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Subir"><ChevronUp size={18} /></button>
                  <span className="num">{i + 1}</span>
                  <button type="button" className="btn-icono" onClick={() => mover(i, 1)} disabled={i === cartas.length - 1} aria-label="Bajar"><ChevronDown size={18} /></button>
                </div>
              </div>
              {c.emocion === 'otra' && (
                <label className="campo">¿Cuándo debe abrirla? <small>Por ejemplo: “cuando tengas un mal día en el trabajo”</small>
                  <input className="input" value={c.titulo} onChange={(ev) => cambiar(i, 'titulo', ev.target.value)} placeholder="cuando…" />
                </label>
              )}
              <label className="campo">La carta
                <textarea className="input" rows={6} value={c.texto} onChange={(ev) => cambiar(i, 'texto', ev.target.value)} placeholder="Escríbele lo que necesita leer en ese momento…" />
              </label>
              <div className="campo">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Eye size={13} aria-hidden="true" /> Foto del “Plus: Ver” <small>(sale al final de la carta)</small></span>
                <div className="tc-plus">
                  <img src={c.foto ? urls[c.foto] : GATOS_PLUS[i % GATOS_PLUS.length]} alt="" />
                  <div className="em-botones">
                    <label className="btn btn-chico"><Upload size={14} aria-hidden="true" /> {subiendo === i ? 'Subiendo…' : 'Cambiar foto'}
                      <input type="file" accept="image/*" hidden onChange={(ev) => { const f = ev.target.files?.[0]; ev.target.value = ''; subirFoto(i, f); }} />
                    </label>
                    {c.foto && <button type="button" className="btn btn-chico btn-borde" onClick={() => cambiar(i, 'foto', null)}><RotateCcw size={14} aria-hidden="true" /> Original</button>}
                  </div>
                </div>
                <input className="input" value={c.pie || ''} onChange={(ev) => cambiar(i, 'pie', ev.target.value)} placeholder="Un michi para alegrarte 🐾" aria-label="Texto de la foto" style={{ marginTop: 6 }} />
              </div>
              <label className="campo"><span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Music2 size={13} aria-hidden="true" /> Una canción para ese momento <small>(opcional: enlace de Spotify o YouTube)</small></span>
                <input className="input" type="url" value={c.cancion} onChange={(ev) => cambiar(i, 'cancion', ev.target.value)} placeholder="https://open.spotify.com/track/…" />
              </label>
              <div className="tr-acciones">
                {borrar === i ? (
                  <>
                    <span>¿Quitar esta carta?</span>
                    <button type="button" className="btn btn-chico btn-peligro" onClick={() => { onCambiar(cartas.filter((_, k) => k !== i)); setBorrar(-1); }}>Sí, quitar</button>
                    <button type="button" className="btn btn-chico btn-borde" onClick={() => setBorrar(-1)}>No</button>
                  </>
                ) : (
                  <button type="button" className="btn btn-chico btn-borde" onClick={() => setBorrar(i)}><Trash2 size={14} aria-hidden="true" /> Quitar carta</button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {cartas.length > 0 && (
        <div className="cartas-agregar">
          {faltan.map((e) => (
            <button key={e.id} type="button" className="btn btn-chico btn-borde" onClick={() => agregar(e)}><Plus size={14} aria-hidden="true" /> {e.emoji} {e.cuando}</button>
          ))}
          <button type="button" className="btn btn-chico" onClick={() => agregar(emocionDe('otra'))}><Plus size={14} aria-hidden="true" /> 💌 Otra (tú eliges cuándo)</button>
        </div>
      )}
    </div>
  );
}
