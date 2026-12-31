import { useMemo, useState } from 'react';
import { Camera, Upload, Images, X, Trash2, Plus, MapPin, Cake, Gem, Check, FileText } from 'lucide-react';
import { partirLinea, armarLinea, fijarFotos, FECHAS_ESPECIALES } from '../sara/Linea.jsx';

// ===== Editor por tarjetas para "Nuestro año" (día 22) =====
// Cada recuerdo tiene su fecha, título, descripción, lugar y SU foto (subir o elegir de las ya subidas).
// Todo se guarda como el texto de siempre, así la vista de Sara no cambia.

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const ABREV = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const TITULO_ESPECIAL = { cumple: '¡Cumpleaños!', aniversario: 'Nuestro aniversario' };

function leer(texto, total) {
  const p = fijarFotos(partirLinea(texto || ''), total);
  return {
    intro: p.intro,
    cierre: p.cierre,
    eventos: p.eventos.map((e) => ({ ...e, desc: e.desc.map((x) => x.replace(/\u200b/g, '')).join('\n') })),
  };
}

export default function EditorLinea({ texto, imagenes = [], urls = {}, subiendo, onCambiar, onSubirFoto }) {
  const datos = useMemo(() => leer(texto, imagenes.length), [texto, imagenes.length]);
  const [eligiendo, setEligiendo] = useState(-1);
  const [borrar, setBorrar] = useState(-1);
  const [mesNuevo, setMesNuevo] = useState(new Date().getMonth());
  const [verTexto, setVerTexto] = useState(false);

  const guardar = (cambios) => onCambiar(armarLinea({ ...datos, ...cambios }));
  const cambiarEvento = (i, campo, valor) => guardar({ eventos: datos.eventos.map((e, k) => (k === i ? { ...e, [campo]: valor } : e)) });
  // Borradores: mientras escribes se muestra exactamente lo tecleado (espacios y renglones incluidos);
  // al salir del campo se queda lo guardado
  const [borrador, setBorrador] = useState({});
  const campo = (clave, valor, alCambiar) => ({
    value: borrador[clave] ?? valor,
    onChange: (ev) => { const v = ev.target.value; setBorrador((b) => ({ ...b, [clave]: v })); alCambiar(v); },
    onBlur: () => setBorrador((b) => { const n = { ...b }; delete n[clave]; return n; }),
  });

  const mesesCon = new Set(datos.eventos.map((e) => e.mes));
  const mesesFaltan = MESES.map((_, i) => i).filter((i) => !mesesCon.has(i));
  const especialesFaltan = FECHAS_ESPECIALES.filter((f) => !datos.eventos.some((e) => e.mes === f.mes && e.dia === f.dia));
  const usadas = new Set(datos.eventos.map((e) => e.foto).filter((f) => f > 0));
  const sinUsar = imagenes.map((k, i) => ({ k, n: i + 1 })).filter((x) => !usadas.has(x.n));

  function agregar(fecha, titulo) {
    // Al agregar uno nuevo, los demás conservan su foto (se fija el número de cada una)
    guardar({ eventos: [...datos.eventos, { fecha, titulo, desc: '', lugar: '', foto: -1 }] });
  }
  function completar() {
    const nuevos = [
      ...especialesFaltan.map((f) => ({ fecha: `${f.dia} ${ABREV[f.mes]}`, titulo: TITULO_ESPECIAL[f.tipo], desc: '', lugar: '', foto: -1 })),
      ...mesesFaltan.filter((m) => !especialesFaltan.some((f) => f.mes === m)).map((m) => ({ fecha: MESES[m], titulo: '', desc: '', lugar: '', foto: -1 })),
    ];
    guardar({ eventos: [...datos.eventos, ...nuevos] });
  }

  return (
    <div className="editor-linea">
      <div className="campo">
        Bienvenida <small>Lo primero que lee, arriba del 2026.</small>
        <textarea className="input" rows={3} {...campo('intro', datos.intro.join('\n'), (v) => guardar({ intro: v.split('\n') }))} placeholder="Hoy se acaba el año y quise rebobinarlo contigo." />
      </div>

      <div className="linea-resumen">
        <strong>{datos.eventos.length} recuerdos</strong> · {datos.eventos.filter((e) => e.foto > 0 && imagenes[e.foto - 1]).length} con foto
        {mesesFaltan.length > 0 && <> · faltan: {mesesFaltan.map((m) => MESES[m].slice(0, 3)).join(', ')}</>}
      </div>

      <ol className="tarjetas-recuerdo">
        {datos.eventos.map((e, i) => {
          const src = e.foto > 0 ? urls[imagenes[e.foto - 1]] : null;
          const Esp = e.especial?.tipo === 'cumple' ? Cake : e.especial ? Gem : null;
          return (
            <li key={i} className={`tarjeta-recuerdo ${e.especial ? 'especial' : ''}`}>
              <div className="tr-foto">
                {src ? (
                  <img src={src} alt="" />
                ) : (
                  <span className="tr-sin-foto"><Camera size={22} aria-hidden="true" /><small>{e.foto > 0 ? 'Foto no encontrada' : 'Sin foto'}</small></span>
                )}
                <div className="tr-foto-botones">
                  <label className="btn btn-chico">
                    <Upload size={14} aria-hidden="true" /> {subiendo === `evento-${i}` ? 'Subiendo…' : 'Subir'}
                    <input type="file" accept="image/*" hidden onChange={(ev) => { const f = ev.target.files?.[0]; ev.target.value = ''; if (f) onSubirFoto(f, i, `evento-${i}`); }} />
                  </label>
                  {imagenes.length > 0 && <button type="button" className="btn btn-chico btn-borde" onClick={() => setEligiendo(eligiendo === i ? -1 : i)}><Images size={14} aria-hidden="true" /> Elegir</button>}
                  {e.foto > 0 && <button type="button" className="btn btn-chico btn-borde" onClick={() => cambiarEvento(i, 'foto', -1)} ><X size={14} aria-hidden="true" /> Quitar foto</button>}
                </div>
              </div>

              {eligiendo === i && (
                <div className="tr-galeria" role="listbox" aria-label="Elegir una foto ya subida">
                  {imagenes.map((k, n) => (
                    <button key={k} type="button" role="option" aria-selected={e.foto === n + 1} className={`tr-mini ${e.foto === n + 1 ? 'elegida' : ''} ${usadas.has(n + 1) && e.foto !== n + 1 ? 'usada' : ''}`}
                      onClick={() => { cambiarEvento(i, 'foto', n + 1); setEligiendo(-1); }}>
                      <img src={urls[k]} alt={`Foto ${n + 1}`} />
                      <span className="num">{n + 1}</span>
                      {e.foto === n + 1 && <Check size={16} className="tr-check" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              )}

              <div className="tr-campos">
                {Esp && <span className="tr-insignia"><Esp size={13} aria-hidden="true" /> {e.especial.etiqueta}</span>}
                <div className="tr-fila">
                  <CampoFecha valor={e.fecha} onListo={(v) => {
                    const prueba = partirLinea(armarLinea({ ...datos, eventos: datos.eventos.map((x, k) => (k === i ? { ...x, fecha: v } : x)) }));
                    if (prueba.eventos.length !== datos.eventos.length) return false;
                    cambiarEvento(i, 'fecha', v);
                    return true;
                  }} />
                  <label className="campo">Título
                    <input className="input" {...campo(`t${i}`, e.titulo, (v) => cambiarEvento(i, 'titulo', v))} placeholder="Nuestro primer viaje" />
                  </label>
                </div>
                <label className="campo">Descripción
                  <textarea className="input" rows={4} {...campo(`d${i}`, e.desc, (v) => cambiarEvento(i, 'desc', v))} placeholder="Qué pasó, qué sentiste…" />
                </label>
                <label className="campo tr-lugar"><span><MapPin size={13} aria-hidden="true" /> Lugar <small>(opcional)</small></span>
                  <input className="input" {...campo(`l${i}`, e.lugar, (v) => cambiarEvento(i, 'lugar', v))} placeholder="Suchitoto" />
                </label>
                <div className="tr-acciones">
                  {borrar === i ? (
                    <>
                      <span>¿Quitar este recuerdo?</span>
                      <button type="button" className="btn btn-chico btn-peligro" onClick={() => { guardar({ eventos: datos.eventos.filter((_, k) => k !== i) }); setBorrar(-1); }}>Sí, quitar</button>
                      <button type="button" className="btn btn-chico btn-borde" onClick={() => setBorrar(-1)}>No</button>
                    </>
                  ) : (
                    <button type="button" className="btn btn-chico btn-borde" onClick={() => setBorrar(i)}><Trash2 size={14} aria-hidden="true" /> Quitar</button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="linea-agregar">
        <select className="input" value={mesNuevo} onChange={(e) => setMesNuevo(Number(e.target.value))} aria-label="Mes del nuevo recuerdo">
          {MESES.map((m, i) => <option key={m} value={i}>{m}</option>)}
        </select>
        <button type="button" className="btn btn-chico" onClick={() => agregar(MESES[mesNuevo], 'Nuevo recuerdo')}><Plus size={15} aria-hidden="true" /> Agregar recuerdo</button>
        {(mesesFaltan.length > 0 || especialesFaltan.length > 0) && <button type="button" className="btn btn-chico btn-borde" onClick={completar}><Plus size={15} aria-hidden="true" /> Completar meses y fechas especiales</button>}
      </div>

      {sinUsar.length > 0 && <p className="linea-resumen">Fotos subidas sin recuerdo ({sinUsar.map((x) => x.n).join(', ')}): salen al final en “Y muchos momentos más”.</p>}

      <div className="campo">
        Cierre <small>El mensaje final, antes de la cuenta regresiva a 2027.</small>
        <textarea className="input" rows={3} {...campo('cierre', datos.cierre, (v) => guardar({ cierre: v }))} placeholder="Gracias por este año. Lo mejor todavía no lo hemos vivido." />
      </div>

      <button type="button" className="btn btn-suave btn-chico" onClick={() => setVerTexto(!verTexto)}><FileText size={14} aria-hidden="true" /> {verTexto ? 'Ocultar el texto' : 'Ver o editar como texto'}</button>
      {verTexto && <textarea className="input" rows={12} value={texto} onChange={(e) => onCambiar(e.target.value)} style={{ marginTop: 8, fontFamily: 'IBM Plex Mono, monospace', fontSize: 13 }} />}
    </div>
  );
}

// La fecha se aplica al salir del campo (así la tarjeta no salta de lugar mientras escribes)
function CampoFecha({ valor, onListo }) {
  const [v, setV] = useState(valor);
  const [mal, setMal] = useState(false);
  const [antes, setAntes] = useState(valor);
  if (valor !== antes) { setAntes(valor); setV(valor); }
  function aplicar() {
    if (v === valor) return setMal(false);
    const ok = v.trim() && onListo(v.trim());
    setMal(!ok);
    if (!ok) setV(valor);
  }
  return (
    <label className="campo tr-fecha">Fecha
      <input className="input" value={v} onChange={(e) => setV(e.target.value)} onBlur={aplicar} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} placeholder="14 feb · o · Marzo" aria-invalid={mal} />
      {mal && <small style={{ color: 'var(--mal)' }}>Usa una fecha como “14 feb”, “10 de diciembre” o un mes.</small>}
    </label>
  );
}
