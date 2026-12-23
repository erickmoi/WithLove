import { useState } from 'react';
import { Plus, X, ArrowUp, ArrowDown, RotateCcw } from 'lucide-react';

// Separa las líneas "Prefijo: …" del resto del mensaje
export function separarPrefijo(texto = '', prefijo) {
  const re = new RegExp(`^\\s*${prefijo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*(.*)$`, 'i');
  const items = [];
  const resto = [];
  String(texto).split('\n').forEach((l) => {
    const m = l.match(re);
    if (m) { if (m[1].trim()) items.push(m[1].trim()); } else resto.push(l);
  });
  return { items, resto: resto.join('\n').replace(/^\n+/, '') };
}
export const unirPrefijo = (items, resto, prefijo) => [...items.map((x) => `${prefijo}: ${x}`), ...(items.length && resto.trim() ? [''] : []), resto].join('\n').trim();

// Lista editable (agregar, quitar, ordenar) que se guarda como líneas "Prefijo: …" dentro del mensaje
export default function EditorLineasPrefijo({ titulo, ayuda, prefijo, texto, porDefecto = [], placeholder, max = 12, onCambiar }) {
  const { items, resto } = separarPrefijo(texto, prefijo);
  const usandoDefecto = items.length === 0 && porDefecto.length > 0;
  const lista = usandoDefecto ? porDefecto : items;
  const [nuevo, setNuevo] = useState('');
  const guardar = (l) => onCambiar(unirPrefijo(l, resto, prefijo));
  function agregar(e) {
    e?.preventDefault();
    if (!nuevo.trim() || lista.length >= max) return;
    guardar([...lista, nuevo.trim()]); setNuevo('');
  }
  const mover = (i, d) => { const l = [...lista]; [l[i], l[i + d]] = [l[i + d], l[i]]; guardar(l); };
  return (
    <div className="campo lineas-prefijo">
      <span>{titulo}{ayuda && <small> {ayuda}</small>}</span>
      {usandoDefecto && <small className="muted">Se muestran las opciones por defecto. Si cambias algo, se guardan las tuyas.</small>}
      <ul>
        {lista.map((x, i) => (
          <li key={`${x}-${i}`}>
            <input className="input" value={x} maxLength={80} onChange={(e) => { const l = [...lista]; l[i] = e.target.value; guardar(l.filter((y, k) => k === i || y.trim())); }} />
            <button type="button" className="btn-icono" disabled={i === 0} onClick={() => mover(i, -1)} aria-label="Subir"><ArrowUp size={15} aria-hidden="true" /></button>
            <button type="button" className="btn-icono" disabled={i === lista.length - 1} onClick={() => mover(i, 1)} aria-label="Bajar"><ArrowDown size={15} aria-hidden="true" /></button>
            <button type="button" className="btn-icono" onClick={() => guardar(lista.filter((_, k) => k !== i))} aria-label={`Quitar ${x}`}><X size={15} aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
      <div className="lineas-agregar">
        <input className="input" value={nuevo} maxLength={80} onChange={(e) => setNuevo(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') agregar(e); }} placeholder={placeholder} />
        <button type="button" onClick={agregar} className="btn btn-borde btn-chico" disabled={!nuevo.trim() || lista.length >= max}><Plus size={15} aria-hidden="true" /> Agregar</button>
      </div>
      {!usandoDefecto && porDefecto.length > 0 && (
        <button type="button" className="btn btn-borde btn-chico" style={{ justifySelf: 'start' }} onClick={() => guardar([])}><RotateCcw size={14} aria-hidden="true" /> Volver a las de por defecto</button>
      )}
    </div>
  );
}
