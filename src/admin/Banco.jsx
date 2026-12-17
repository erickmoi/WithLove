import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Search, Gift, Check, EyeOff, Trash2, X, Puzzle, Sparkles } from 'lucide-react';
import { api } from '../api.js';
import { fechaCorta, useToast } from '../ui.jsx';

export const NOMBRE_RETO = { pregunta: 'Pregunta', opciones: 'Opción múltiple', codigo: 'Código físico', escribeme: 'Escríbeme', ninguno: 'Sin reto' };
const PLAN = 'Plan de Claude';
const CATEGORIAS = [PLAN, 'Cartas', 'Música', 'Fotos', 'Experiencias', 'Físicos', 'Digitales', 'Especiales', 'Mías'];

// ---------- Aplicar una idea a un sobre (sin guardar; Erick revisa y guarda) ----------
export function aplicarReto(d, x) {
  return {
    ...d,
    reto: {
      tipo: x.tipo,
      pregunta: x.pregunta || '',
      opciones: x.opciones ? [...x.opciones] : [],
      correcta: x.correcta ?? 0,
      respuestas: d.origen?.reto === x.id ? d.reto.respuestas : [],
      pista: x.pista || '',
    },
    origen: { ...(d.origen || {}), reto: x.id },
  };
}

export function aplicarRegalo(d, x, retos = []) {
  let nuevo = {
    ...d,
    titulo: x.titulo,
    tipo: x.tipo || d.tipo,
    fisico: { tiene: !!x.fisico, pista: x.fisico ? d.fisico?.pista || x.pistaFisica || '' : '' },
    nota: x.preparar ? `${x.preparar}${d.nota ? `\n\n${d.nota}` : ''}` : d.nota,
    origen: { ...(d.origen || {}), regalo: x.id },
    paraClaude: d.paraClaude || (x.escena ? `Quiero la escena sugerida. ${x.escena}.` : ''),
  };
  const sugerido = retos.find((r) => r.id === x.reto);
  if (sugerido && (!d.reto?.tipo || d.reto.tipo === 'ninguno')) nuevo = aplicarReto(nuevo, sugerido);
  return nuevo;
}

// ---------- Banco ----------
export function useBanco() {
  const [banco, setBanco] = useState(null);
  const [error, setError] = useState('');
  const cargar = () => api('admin', '/admin/banco').then(setBanco).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, []);
  return { banco, error, cargar, setBanco };
}

// modo "pestana": navegar y usar en un día · modo "elegir": desde el editor, elige y vuelve
export default function Banco({ modo = 'pestana', clase: claseFija, dias = [], diaActual, onUsar, onCerrar }) {
  const toast = useToast();
  const { banco, error, cargar, setBanco } = useBanco();
  const [clase, setClase] = useState(claseFija || 'regalos');
  const [filtro, setFiltro] = useState(claseFija === 'retos' ? 'todos' : PLAN);
  const [buscar, setBuscar] = useState('');
  const [usarEn, setUsarEn] = useState(null); // idea elegida en la pestaña, esperando día
  const [nueva, setNueva] = useState(false);

  const usos = useMemo(() => {
    const m = {};
    dias.forEach((d) => {
      [d.origen?.reto, d.origen?.regalo].filter(Boolean).forEach((id) => (m[id] = [...(m[id] || []), d.n]));
    });
    return m;
  }, [dias]);

  const lista = useMemo(() => {
    if (!banco) return [];
    const q = buscar.toLowerCase();
    return banco[clase].filter((x) => {
      if (filtro === 'sinusar' && usos[x.id]) return false;
      if (filtro === 'fisico' && !x.fisico) return false;
      if (filtro === 'gratis' && x.costo !== 'Gratis') return false;
      if (clase === 'retos' && NOMBRE_RETO[filtro] && x.tipo !== filtro) return false;
      if (clase === 'regalos' && CATEGORIAS.includes(filtro) && x.categoria !== filtro) return false;
      return !q || `${x.titulo} ${x.pregunta || ''} ${x.preparar || ''} ${x.tipo} ${x.categoria || ''}`.toLowerCase().includes(q);
    });
  }, [banco, clase, filtro, buscar, usos]);

  async function ocultar(x) {
    try {
      await api('admin', `/admin/banco/${x.id}`, { method: 'DELETE' });
      setBanco((b) => ({ ...b, [clase]: b[clase].filter((y) => y.id !== x.id) }));
      toast(x.propio ? 'Idea eliminada' : 'Idea oculta', {
        texto: 'Deshacer',
        fn: () => api('admin', '/admin/banco/restaurar', { method: 'POST', body: { id: x.id, clase, item: x } }).then(cargar),
      });
    } catch (e) { toast(e.message); }
  }

  function elegir(x) {
    if (modo === 'elegir') return onUsar(x, clase, banco);
    setUsarEn(x);
  }

  const filtros = clase === 'retos'
    ? [['todos', 'Todos'], ['sinusar', 'Sin usar'], ...Object.entries(NOMBRE_RETO)]
    : [[PLAN, '★ Plan de Claude'], ['todos', 'Todos'], ['sinusar', 'Sin usar'], ['gratis', 'Gratis'], ['fisico', 'Con físico'], ...CATEGORIAS.filter((c) => c !== PLAN).map((c) => [c, c])];

  const contenido = (
    <>
      {!claseFija && (
        <div className="segmentado" role="tablist">
          {[['regalos', 'Regalos', Gift], ['retos', 'Retos', Puzzle]].map(([id, t, I]) => (
            <button key={id} role="tab" aria-selected={clase === id} className={clase === id ? 'activo' : ''} onClick={() => { setClase(id); setFiltro(id === 'regalos' ? PLAN : 'todos'); }}>
              <I size={16} aria-hidden="true" /> {t} {banco && <span className="num muted">{banco[id].length}</span>}
            </button>
          ))}
        </div>
      )}
      <div className="filtros">
        <label className="buscador"><Search size={17} aria-hidden="true" /><input className="input" placeholder={clase === 'retos' ? 'Buscar reto…' : 'Buscar regalo…'} value={buscar} onChange={(e) => setBuscar(e.target.value)} aria-label="Buscar" /></label>
        <div className="chips">
          {filtros.map(([id, t]) => <button key={id} className={`chip-filtro ${filtro === id ? 'activo' : ''}`} onClick={() => setFiltro(id)}>{t}</button>)}
        </div>
      </div>
      {error && <p className="aviso aviso-mal">{error}</p>}
      {!banco && !error && [0, 1, 2].map((i) => <div key={i} className="esqueleto" style={{ height: 110, borderRadius: 14, marginBottom: 10 }} />)}
      {banco && lista.length === 0 && <p className="vacio">No hay ideas con ese filtro. Prueba otro o agrega la tuya.</p>}
      <ul className="lista-ideas">
        {lista.map((x) => (
          <li key={x.id} className="idea">
            <div className="idea-cabeza">
              <strong>{x.titulo}</strong>
              {x.propio && <span className="mini-chip">Mía</span>}
            </div>
            <div className="fila-chips">
              {clase === 'retos'
                ? <span className="mini-chip">{NOMBRE_RETO[x.tipo]}</span>
                : <><span className="mini-chip">{x.categoria}</span>{x.costo && <span className="mini-chip">{x.costo}</span>}{x.fisico && <span className="mini-chip"><Gift size={12} aria-hidden="true" /> Físico</span>}</>}
              {x.dia && <span className="mini-chip sugerido">Sugerido: día {x.dia}{dias[x.dia - 1]?.fecha ? ` · ${fechaCorta(dias[x.dia - 1].fecha)}` : ''}</span>}
              {usos[x.id] && <span className="mini-chip ok"><Check size={12} aria-hidden="true" /> Día {usos[x.id].join(', ')}</span>}
            </div>
            <p className="idea-texto">{clase === 'retos' ? x.pregunta || 'Sin pregunta: solo rompe el sello.' : x.preparar}</p>
            {x.escena && <p className="idea-ayuda"><Sparkles size={13} aria-hidden="true" /> {x.escena}</p>}
            {clase === 'retos' && x.opciones?.length > 0 && <p className="idea-ayuda">Opciones: {x.opciones.join(' · ')}</p>}
            {clase === 'retos' && x.ayuda && <p className="idea-ayuda">Respuesta: {x.ayuda}</p>}
            {clase === 'regalos' && x.reto && banco.retos.find((r) => r.id === x.reto) && <p className="idea-ayuda"><Sparkles size={13} aria-hidden="true" /> Reto sugerido: {banco.retos.find((r) => r.id === x.reto).titulo}</p>}
            <div className="idea-acciones">
              <button className="btn btn-primario" onClick={() => elegir(x)}>{modo === 'elegir' ? `Usar en el día ${diaActual}` : 'Usar en un día'}</button>
              {modo === 'pestana' && <button className="btn-icono" onClick={() => ocultar(x)} aria-label={x.propio ? 'Eliminar idea' : 'Ocultar idea'} title={x.propio ? 'Eliminar' : 'Ocultar'}>{x.propio ? <Trash2 size={17} aria-hidden="true" /> : <EyeOff size={17} aria-hidden="true" />}</button>}
            </div>
          </li>
        ))}
      </ul>
      {usarEn && createPortal(<ElegirDia idea={usarEn} dias={dias} onCerrar={() => setUsarEn(null)} onElegir={(n) => { onUsar(usarEn, clase, banco, n); setUsarEn(null); }} />, document.body)}
      {nueva && createPortal(<NuevaIdea clase={clase} onCerrar={() => setNueva(false)} onCreada={(item) => { setBanco((b) => ({ ...b, [clase]: [...b[clase], item] })); setNueva(false); toast('Idea agregada al banco'); }} />, document.body)}
    </>
  );

  if (modo === 'elegir') {
    return (
      <div className="fondo" onClick={onCerrar}>
        <section className="hoja hoja-alta" role="dialog" aria-modal="true" aria-label="Banco de ideas" onClick={(e) => e.stopPropagation()}>
          <div className="hoja-cabeza">
            <div><p className="eyebrow">Banco de ideas</p><h2 style={{ margin: 0 }}>{clase === 'retos' ? 'Elige un reto' : 'Elige un regalo'}</h2></div>
            <button className="btn-icono" onClick={onCerrar} aria-label="Cerrar"><X size={20} aria-hidden="true" /></button>
          </div>
          {contenido}
        </section>
      </div>
    );
  }

  return (
    <>
      <header className="panel-cabeza">
        <div><p className="eyebrow">Para elegir y repartir</p><h1>Banco de ideas</h1></div>
        <button className="btn btn-primario" onClick={() => setNueva(true)}><Plus size={17} aria-hidden="true" /> Nueva idea</button>
      </header>
      {contenido}
      {banco?.ocultos > 0 && <p className="muted" style={{ textAlign: 'center', fontSize: 14 }}>{banco.ocultos} ideas ocultas · <button className="enlace" onClick={() => api('admin', '/admin/banco/restaurar', { method: 'POST', body: {} }).then(cargar)}>Mostrar todas</button></p>}
    </>
  );
}

function ElegirDia({ idea, dias, onCerrar, onElegir }) {
  return (
    <div className="fondo" onClick={onCerrar}>
      <section className="hoja" role="dialog" aria-modal="true" aria-label="Elegir día" onClick={(e) => e.stopPropagation()}>
        <div className="hoja-cabeza">
          <div><p className="eyebrow">Usar “{idea.titulo}” en…</p><h2 style={{ margin: 0 }}>Elige el día</h2></div>
          <button className="btn-icono" onClick={onCerrar} aria-label="Cerrar"><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="dias-grid">
          {dias.map((d) => {
            const ocupado = !d.vacio;
            const sugerido = idea.dia === d.n;
            return (
              <button key={d.n} className={`dia-opcion ${ocupado ? 'ocupado' : 'libre'} ${sugerido ? 'sugerido' : ''}`} onClick={() => onElegir(d.n)} aria-label={`Día ${d.n}: ${d.vacio ? 'vacío' : d.titulo}${sugerido ? ', sugerido' : ''}`}>
                <span className="num">{d.n}</span>
                <small>{sugerido ? '★ sugerido' : d.vacio ? 'vacío' : d.titulo}</small>
              </button>
            );
          })}
        </div>
        <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>Se abre el editor con la idea aplicada. Revisa y toca Guardar.</p>
      </section>
    </div>
  );
}

function NuevaIdea({ clase: inicial, onCerrar, onCreada }) {
  const toast = useToast();
  const [clase, setClase] = useState(inicial);
  const [x, setX] = useState({ titulo: '', tipo: 'pregunta', pregunta: '', ayuda: '', pista: '', categoria: 'Mías', costo: 'Gratis', fisico: false, preparar: '', pistaFisica: '' });
  const set = (k, v) => setX((p) => ({ ...p, [k]: v }));

  async function guardar(e) {
    e.preventDefault();
    try {
      const r = await api('admin', '/admin/banco', { method: 'POST', body: { clase, item: clase === 'regalos' ? { ...x, tipo: x.tipoRegalo } : x } });
      onCreada(r.item);
    } catch (err) { toast(err.message); }
  }

  return (
    <div className="fondo" onClick={onCerrar}>
      <form className="hoja form-grid" role="dialog" aria-modal="true" aria-label="Nueva idea" onClick={(e) => e.stopPropagation()} onSubmit={guardar}>
        <div className="hoja-cabeza">
          <h2 style={{ margin: 0 }}>Nueva idea</h2>
          <button type="button" className="btn-icono" onClick={onCerrar} aria-label="Cerrar"><X size={20} aria-hidden="true" /></button>
        </div>
        <div className="segmentado">
          {[['regalos', 'Regalo'], ['retos', 'Reto']].map(([id, t]) => <button type="button" key={id} className={clase === id ? 'activo' : ''} onClick={() => setClase(id)}>{t}</button>)}
        </div>
        <label className="campo">Nombre<input className="input" required value={x.titulo} onChange={(e) => set('titulo', e.target.value)} /></label>
        {clase === 'retos' ? (
          <>
            <label className="campo">Tipo<select className="input" value={x.tipo} onChange={(e) => set('tipo', e.target.value)}>{Object.entries(NOMBRE_RETO).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
            <label className="campo">Pregunta o instrucción<textarea className="input" rows={2} value={x.pregunta} onChange={(e) => set('pregunta', e.target.value)} /></label>
            <label className="campo">Nota sobre la respuesta (para ti)<input className="input" value={x.ayuda} onChange={(e) => set('ayuda', e.target.value)} /></label>
            <label className="campo">Pista<input className="input" value={x.pista} onChange={(e) => set('pista', e.target.value)} /></label>
          </>
        ) : (
          <>
            <label className="campo">Categoría<select className="input" value={x.categoria} onChange={(e) => set('categoria', e.target.value)}>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="campo">Etiqueta<input className="input" value={x.tipoRegalo || ''} onChange={(e) => set('tipoRegalo', e.target.value)} placeholder="Carta, Físico, Experiencia…" /></label>
            <label className="campo">Costo<select className="input" value={x.costo} onChange={(e) => set('costo', e.target.value)}>{['Gratis', '$', '$$', '$$$'].map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="campo">Qué preparar<textarea className="input" rows={3} value={x.preparar} onChange={(e) => set('preparar', e.target.value)} /></label>
            <label className="interruptor"><input type="checkbox" checked={x.fisico} onChange={(e) => set('fisico', e.target.checked)} /> Incluye algo físico</label>
            {x.fisico && <label className="campo">Dónde lo encontrará<input className="input" value={x.pistaFisica} onChange={(e) => set('pistaFisica', e.target.value)} /></label>}
          </>
        )}
        <button className="btn btn-primario">Agregar al banco</button>
      </form>
    </div>
  );
}
