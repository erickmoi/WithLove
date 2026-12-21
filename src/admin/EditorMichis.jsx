import { useState } from 'react';
import { Upload, RotateCcw } from 'lucide-react';
import { MICHIS } from '../sara/Gatitos.jsx';

// ===== Fotos de las polaroids del día 14: cambiar la foto y el pie de cada michi =====
// Se guardan en regalo.personas: [{ nombre: pie, foto: clave }] (vacío = la foto original)

export default function EditorMichis({ personas = [], urls = {}, onCambiar, subirArchivo, registrarUrl, toast }) {
  const [subiendo, setSubiendo] = useState(-1);
  const lista = MICHIS.map((m, i) => ({ nombre: personas[i] ? personas[i].nombre : m.pie, foto: personas[i]?.foto || null }));
  // el pie nunca va vacío (un espacio): así no se pierde el orden de las fotos
  const guardar = (nueva) => onCambiar(nueva.map((x) => ({ nombre: x.nombre || ' ', relacion: '', mensaje: '', foto: x.foto, media: null, tipo: null, enlace: '' })));
  const cambiar = (i, campo, valor) => guardar(lista.map((x, k) => (k === i ? { ...x, [campo]: valor } : x)));

  async function subir(i, f) {
    if (!f) return;
    setSubiendo(i);
    try {
      const r = await subirArchivo(f);
      registrarUrl(r.clave, r.url);
      cambiar(i, 'foto', r.clave);
    } catch (e) { toast(e.message); }
    setSubiendo(-1);
  }

  return (
    <div className="editor-michis">
      {lista.map((x, i) => (
        <div key={i} className="em-polaroid">
          <img src={x.foto ? urls[x.foto] : MICHIS[i].src} alt="" />
          <input className="input em-pie" value={x.nombre.trim() ? x.nombre : ''} onChange={(e) => cambiar(i, 'nombre', e.target.value)} placeholder="Pie de foto" aria-label={`Pie de la foto ${i + 1}`} />
          <div className="em-botones">
            <label className="btn btn-chico">
              <Upload size={14} aria-hidden="true" /> {subiendo === i ? 'Subiendo…' : 'Cambiar foto'}
              <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; subir(i, f); }} />
            </label>
            {x.foto && <button type="button" className="btn btn-chico btn-borde" onClick={() => cambiar(i, 'foto', null)}><RotateCcw size={14} aria-hidden="true" /> Original</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
