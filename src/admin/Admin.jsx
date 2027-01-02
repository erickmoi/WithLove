import { ACEPTA_AUDIO } from '../api.js';
import { emocionDe } from '../sara/emociones.js';
import { ambienteDe } from '../sara/Ambiente.jsx';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarHeart, Activity, Settings, Lightbulb, KeyRound, LogOut, RotateCw, Check, CircleAlert, Gift, Eye, Lock, Music2, Trash2, Upload, HardDrive, PackageOpen, Plus, Link2, Copy, Unlink, List, LayoutGrid } from 'lucide-react';
import { api, entrar, sesion } from '../api.js';
import { BotonTema, fechaCorta, fechaHora, useTema, useToast, CampoClave, diaMes } from '../ui.jsx';
import Editor, { subirArchivo } from './Editor.jsx';
import Banco from './Banco.jsx';
import './admin.css';

const VERSION = `publicada el ${__VERSION__}`; // se genera sola en cada publicación

export default function Admin() {
  const [tema, setTema] = useTema();
  const [dentro, setDentro] = useState(!!sesion.get('admin'));
  useEffect(() => {
    const salir = (e) => e.detail === 'admin' && setDentro(false);
    addEventListener('sesion-vencida', salir);
    return () => removeEventListener('sesion-vencida', salir);
  }, []);
  return dentro ? <Panel tema={tema} setTema={setTema} onSalir={() => { sesion.salir('admin'); setDentro(false); }} /> : <EntradaAdmin onListo={() => setDentro(true)} />;
}

function EntradaAdmin({ onListo }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  async function enviar(e) {
    e.preventDefault();
    setError('');
    try { await entrar('admin', pin.trim()); onListo(); } catch (err) { setError(err.message); setPin(''); }
  }
  return (
    <main className="entrada">
      <div className="tarjeta-entrada">
        <span className="sello" style={{ width: 60, height: 60, margin: '0 auto' }}><KeyRound size={24} aria-hidden="true" /></span>
        <p className="eyebrow" style={{ marginTop: 18 }}>Espacio privado</p>
        <h1>Panel de Erick</h1>
        <form onSubmit={enviar}>
          <label className="campo">PIN de administrador<CampoClave value={pin} onChange={setPin} autoFocus etiqueta="PIN" /></label>
          <button className="btn btn-primario" disabled={!pin}>Entrar al panel</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </main>
  );
}

const PESTANAS = [
  { id: 'dias', texto: 'Sobres', Icono: CalendarHeart },
  { id: 'ideas', texto: 'Ideas', Icono: Lightbulb },
  { id: 'actividad', texto: 'Actividad', Icono: Activity },
  { id: 'ajustes', texto: 'Ajustes', Icono: Settings },
];

function Panel({ tema, setTema, onSalir }) {
  const toast = useToast();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [pestana, setPestana] = useState('dias');
  const [editando, setEditando] = useState(null);
  const [plantilla, setPlantilla] = useState(null);

  const cargar = useCallback(async () => {
    try { setDatos(await api('admin', '/admin/resumen')); setError(''); } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  if (editando) {
    return <Editor key={editando} dia={datos.dias[editando - 1]} dias={datos.dias} plantilla={plantilla} config={datos.config} urls={datos.urls} estado={datos.estado[editando]} onVolver={() => { setEditando(null); setPlantilla(null); cargar(); }} onIr={(n) => { setPlantilla(null); setEditando(n); }} />;
  }

  return (
    <div className="panel">
      <nav className="nav" aria-label="Secciones">
        <p className="nav-marca">Un diciembre<br /><em>· panel</em></p>
        {PESTANAS.map(({ id, texto, Icono }) => (
          <button key={id} className={`nav-item ${pestana === id ? 'activo' : ''}`} onClick={() => setPestana(id)} aria-current={pestana === id ? 'page' : undefined}>
            <Icono size={20} aria-hidden="true" /><span>{texto}</span>
          </button>
        ))}
      </nav>
      <main className="panel-cuerpo">
        {error && <p className="aviso aviso-mal">{error} <button className="btn btn-suave" onClick={cargar}><RotateCw size={15} aria-hidden="true" /> Reintentar</button></p>}
        {!datos && !error && <div className="esqueleto" style={{ height: 300, borderRadius: 16 }} />}
        {datos && (
          <div key={pestana} style={{ animation: 'aparecer .25s ease both' }}>
            {pestana === 'dias' && <ListaDias datos={datos} onEditar={setEditando} />}
            {pestana === 'ideas' && <Banco dias={datos.dias} onUsar={(idea, clase, banco, n) => { setPlantilla({ idea, clase, banco }); setEditando(n); }} />}
            {pestana === 'actividad' && <ActividadVista datos={datos} onRecargar={cargar} />}
            {pestana === 'ajustes' && <Ajustes datos={datos} tema={tema} setTema={setTema} onSalir={onSalir} onGuardado={cargar} toast={toast} />}
          </div>
        )}
      </main>
    </div>
  );
}

function contenidoListo(d) {
  const g = d.regalo;
  return !!(g.mensaje || g.imagenes.length || g.audio || g.video || g.enlace);
}

function ListaDias({ datos, onEditar }) {
  const [filtro, setFiltro] = useState('todos');
  const [buscar, setBuscar] = useState('');
  const [vista, setVista] = useState(() => localStorage.getItem('adviento-vista-admin') || 'lista');
  const cambiarVista = (v) => { setVista(v); localStorage.setItem('adviento-vista-admin', v); };
  const dias = datos.dias;
  const listos = dias.filter((d) => d.retoListo && contenidoListo(d)).length;
  const vacios = dias.filter((d) => d.vacio).length;
  const visibles = useMemo(() => dias.filter((d) => {
    if (filtro === 'vacios' && !d.vacio) return false;
    if (filtro === 'pendientes' && d.retoListo && contenidoListo(d)) return false;
    if (filtro === 'abiertos' && d.estado !== 'abierto') return false;
    if (filtro === 'fisicos' && !d.fisico.tiene) return false;
    return !buscar || `${d.n} ${d.titulo} ${d.tipo}`.toLowerCase().includes(buscar.toLowerCase());
  }), [dias, filtro, buscar]);

  return (
    <>
      <header className="panel-cabeza">
        <div>
          <p className="eyebrow">30 sobres · 10 dic → 8 ene</p>
          <h1>Sobres</h1>
        </div>
        <a className="btn btn-borde" href="/" target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}><Eye size={17} aria-hidden="true" /> Ver como Sara</a>
      </header>
      <div className="resumen-listos">
        <strong className="num">{listos}</strong> de {dias.length} completos · <strong className="num">{vacios}</strong> {vacios === 1 ? 'caja vacía' : 'cajas vacías'}
        <div className="pista-barra"><span style={{ width: `${(listos / (dias.length || 30)) * 100}%` }} /></div>
      </div>
      <div className="vista-toggle" role="radiogroup" aria-label="Vista">
        <button role="radio" aria-checked={vista === 'lista'} className={vista === 'lista' ? 'activo' : ''} onClick={() => cambiarVista('lista')}><List size={16} aria-hidden="true" /> Lista</button>
        <button role="radio" aria-checked={vista === 'cuadricula'} className={vista === 'cuadricula' ? 'activo' : ''} onClick={() => cambiarVista('cuadricula')}><LayoutGrid size={16} aria-hidden="true" /> Cuadrícula</button>
      </div>
      <div className="filtros">
        <input className="input" placeholder="Buscar por día o título" value={buscar} onChange={(e) => setBuscar(e.target.value)} aria-label="Buscar" />
        <div className="chips" role="tablist">
          {[['todos', 'Todos'], ['vacios', 'Vacías'], ['pendientes', 'Por completar'], ['abiertos', 'Abiertos'], ['fisicos', 'Con físico']].map(([id, t]) => (
            <button key={id} role="tab" aria-selected={filtro === id} className={`chip-filtro ${filtro === id ? 'activo' : ''}`} onClick={() => setFiltro(id)}>{t}</button>
          ))}
        </div>
      </div>
      {visibles.length === 0 && <p className="vacio">No hay sobres con ese filtro.</p>}
      {vista === 'cuadricula' && (
        <ul className="cuadricula-dias">
          {visibles.map((d) => {
            const especial = datos.config.especiales?.[d.n];
            const clases = ['celda-dia', d.vacio && 'vacia', d.estado, especial && 'especial'].filter(Boolean).join(' ');
            return (
              <li key={d.n}>
                <button className={clases} onClick={() => onEditar(d.n)} aria-label={`Día ${d.n}, ${fechaCorta(d.fecha)}: ${d.vacio ? 'caja vacía' : d.titulo}`}>
                  <span className="celda-cabeza">
                    <span className={`sello mini ${especial ? 'vino' : ''} ${d.vacio ? 'vacio' : ''}`}>{d.n}</span>
                    <span className="celda-fecha">{diaMes(d.fecha)}</span>
                  </span>
                  <span className="celda-titulo">{d.vacio ? 'Caja vacía' : d.titulo}</span>
                  <span className="celda-iconos" aria-hidden="true">
                    {d.vacio ? <PackageOpen size={14} /> : (
                      <>
                        <span className={d.retoListo ? 'ok' : 'falta'} title={d.retoListo ? 'Reto listo' : 'Sin reto'}>R</span>
                        <span className={contenidoListo(d) ? 'ok' : 'falta'} title={contenidoListo(d) ? 'Contenido listo' : 'Sin contenido'}>C</span>
                        {d.fisico.tiene && <Gift size={13} />}
                      </>
                    )}
                    {d.estado === 'abierto' ? <Check size={13} className="ok" /> : d.estado === 'bloqueado' ? <Lock size={12} /> : <span className="punto-hoy" title="Disponible" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <ul className="lista-dias" hidden={vista === 'cuadricula'}>
        {visibles.map((d) => {
          const especial = datos.config.especiales?.[d.n];
          if (d.vacio) {
            return (
              <li key={d.n}>
                <button className="fila-dia caja-vacia" onClick={() => onEditar(d.n)} aria-label={`Día ${d.n}, ${fechaCorta(d.fecha)}: caja vacía, toca para preparar`}>
                  <span className={`sello mini vacio ${especial ? 'vino' : ''}`}>{d.n}</span>
                  <span className="fila-texto">
                    <span className="fila-fecha">{fechaCorta(d.fecha)}{especial ? ` · ${especial}` : ''}</span>
                    <strong className="vacia-titulo"><PackageOpen size={16} aria-hidden="true" /> Caja vacía</strong>
                    <span className="vacia-sub">Toca para preparar este día</span>
                  </span>
                  <span className="vacia-mas" aria-hidden="true"><Plus size={18} /></span>
                </button>
              </li>
            );
          }
          return (
            <li key={d.n}>
              <button className="fila-dia" onClick={() => onEditar(d.n)}>
                <span className={`sello mini ${especial ? 'vino' : ''}`}>{d.n}</span>
                <span className="fila-texto">
                  <span className="fila-fecha">{fechaCorta(d.fecha)}{especial ? ` · ${especial}` : ''}</span>
                  <strong>{d.titulo}</strong>
                  <span className="fila-chips">
                    <Estado ok={d.retoListo} si="Reto" no="Sin reto" />
                    <Estado ok={contenidoListo(d)} si="Contenido" no="Sin contenido" />
                    {d.fisico.tiene && <span className="mini-chip"><Gift size={12} aria-hidden="true" /> Físico</span>}
                    {d.estado === 'abierto' && <span className="mini-chip ok"><Check size={12} aria-hidden="true" /> Abierto</span>}
                    {d.estado === 'bloqueado' && <span className="mini-chip"><Lock size={12} aria-hidden="true" /> Sellado</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

const Estado = ({ ok, si, no }) => (
  <span className={`mini-chip ${ok ? 'ok' : 'falta'}`}>{ok ? <Check size={12} aria-hidden="true" /> : <CircleAlert size={12} aria-hidden="true" />} {ok ? si : no}</span>
);

function ActividadVista({ datos, onRecargar }) {
  const filas = datos.dias.map((d) => ({ d, e: datos.estado[d.n] })).filter((x) => x.e);
  return (
    <>
      <header className="panel-cabeza">
        <div><p className="eyebrow">Lo que hace Sara</p><h1>Actividad</h1></div>
        <button className="btn btn-borde" onClick={onRecargar}><RotateCw size={16} aria-hidden="true" /> Actualizar</button>
      </header>
      {filas.length === 0 && <p className="vacio">Aún no ha abierto ningún sobre. El primero se activa el {fechaHora(new Date(`${datos.dias[0].fecha}T06:00:00Z`).getTime())}.</p>}
      <ul className="lista-actividad">
        {filas.map(({ d, e }) => (
          <li key={d.n} className="tarjeta">
            <div className="act-cabeza">
              <span className="sello mini">{d.n}</span>
              <div>
                <strong>{d.titulo}</strong>
                <p className="muted" style={{ margin: '2px 0 0', fontSize: 13 }}>
                  {e.abiertoAt ? `Abierto ${fechaHora(e.abiertoAt)}` : `Lo vio ${fechaHora(e.vistoAt)} · aún sin abrir`}
                  {e.intentos ? ` · ${e.intentos} ${e.intentos === 1 ? 'intento fallido' : 'intentos fallidos'}` : ''}
                </p>
              </div>
            </div>
            {e.canje && <p className="aviso" style={{ marginTop: 10 }}>{ambienteDe(d.n, d.ambiente) === 'frasco' ? <>🫙 <strong>Su frasco y cápsula:</strong> {(e.canje.pedido || '').replaceAll(' || ', ' — ')} ·</> : ambienteDe(d.n, d.ambiente) === 'rasca' ? <>🪙 <strong>Reclamó:</strong> {e.canje.pedido || ''} ·</> : ambienteDe(d.n, d.ambiente) === 'reyes' ? <>👑 <strong>Reyes:</strong> {e.canje.pedido || ''} ·</> : ambienteDe(d.n, d.ambiente) === 'premios' ? <>🎤 <strong>Su discurso:</strong> {(e.canje.pedido || '').replace(/^Discurso:\s*/, '')} ·</> : ambienteDe(d.n, d.ambiente) === 'radio' ? <>📻 <strong>Llamó a la cabina:</strong> {(e.canje.pedido || '').replace(/^Pedido a la radio:\s*/, '')} ·</> : ambienteDe(d.n, d.ambiente) === 'deseos' ? <>🎋 <strong>Sus deseos 2027:</strong> {(e.canje.pedido || '').replaceAll(' ; ', ' · ').replace(' || ', ' — ')} ·</> : ambienteDe(d.n, d.ambiente) === 'pedicura' ? <>💅 <strong>Su pedicura:</strong> {e.canje.pedido || ''} ·</> : ambienteDe(d.n, d.ambiente) === 'salon' ? <>💇‍♀️ <strong>Su día de salón:</strong> {(e.canje.pedido || '').replace(/^Servicios:\s*/, '')} ·</> : ambienteDe(d.n, d.ambiente) === 'cercanos' ? <>💌 <strong>Sus reacciones:</strong> {(e.canje.pedido || '').replace(/^Reacciones:\s*/, '')} ·</> : ambienteDe(d.n, d.ambiente) === 'navidad' ? <>✈️ <strong>Sus respuestas para el viaje:</strong> {e.canje.pedido || ''} ·</> : ambienteDe(d.n, d.ambiente) === 'planes' ? <>🗓️ <strong>Su plan 2027:</strong> {e.canje.pedido || ''} ·</> : ambienteDe(d.n, d.ambiente) === 'nochebuena' ? <>⭐ <strong>Su deseo:</strong> {(e.canje.pedido || '').replace(/^Deseo:\s*/, '')} ·</> : ambienteDe(d.n, d.ambiente) === 'cafe' ? <>☕ <strong>Eligió su bebida:</strong> {e.canje.pedido || ''} ·</> : ambienteDe(d.n, d.ambiente) === 'gatitos' ? <>🐾 <strong>Activó el vale de los michis:</strong> {e.canje.pedido || 'lo que necesiten'} ·</> : ambienteDe(d.n, d.ambiente) === 'anio' ? <>💖 <strong>Su recuerdo favorito del año:</strong> {(e.canje.pedido || '').replace(/^Favorito:\s*/, '')} ·</> : ambienteDe(d.n, d.ambiente) === 'trivia' ? <>🍳 <strong>Pidió su desayuno:</strong> {e.canje.pedido || 'sin detalles'} ·</> : ambienteDe(d.n, d.ambiente) === 'cine' ? <>🎟️ <strong>¡Usó su boleto de cine!</strong></> : <>💆‍♀️ <strong>¡Cobró su vale!</strong></>} {fechaHora(e.canje.at)}</p>}
            {e.cartas && Object.keys(e.cartas).length > 0 && (
              <p className="aviso" style={{ marginTop: 10 }}>💌 <strong>Cartas que abrió:</strong>{' '}
                {Object.entries(e.cartas).map(([id, veces]) => `${emocionDe(id).cuando} (${veces.length === 1 ? fechaHora(veces[0]) : `${veces.length} veces, la última ${fechaHora(veces.at(-1))}`})`).join(' · ')}
              </p>
            )}
            {e.puntaje && <p className="aviso" style={{ marginTop: 10 }}>🏆 <strong>Trivia: {e.puntaje.aciertos} de {e.puntaje.total}</strong>{e.puntaje.intentos > 1 ? ` · jugó ${e.puntaje.intentos} veces, su mejor: ${e.puntaje.mejor}` : ''} · {fechaHora(e.puntaje.at)}</p>}
            {e.eleccion && (
              <p className="aviso" style={{ marginTop: 10 }}>📅 <strong>Eligió su día:</strong> {fechaCorta(e.eleccion.fecha)}{e.eleccion.deseos ? ` · “${e.eleccion.deseos}”` : ''}</p>
            )}
            {e.respuestas?.length > 0 && (
              <ul className="respuestas">
                {e.respuestas.map((r, i) => (
                  <li key={i} className={r.correcta ? 'ok' : ''}><span>{r.correcta ? '✓' : '✗'}</span> <span className="resp-texto">{r.texto || '(sin texto)'}</span> <small className="muted num">{fechaHora(r.at)}</small></li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Ajustes({ datos, tema, setTema, onSalir, onGuardado, toast }) {
  const [cfg, setCfg] = useState({ titulo: datos.config.titulo, subtitulo: datos.config.subtitulo, hora: datos.config.hora });
  const [pin, setPin] = useState({ sara: '', admin: '' });
  const [uso, setUso] = useState(null);
  const [subiendo, setSubiendo] = useState(false);

  useEffect(() => { api('admin', '/admin/uso').then(setUso).catch(() => {}); }, []);

  async function guardar(extra = {}) {
    try { await api('admin', '/admin/config', { method: 'PUT', body: { ...cfg, ...extra } }); toast('Ajustes guardados'); onGuardado(); } catch (e) { toast(e.message); }
  }
  async function cambiarPin(rol) {
    try { await api('admin', '/admin/pin', { method: 'POST', body: { rol, pin: pin[rol] } }); setPin({ ...pin, [rol]: '' }); toast(rol === 'sara' ? 'Código de Sara actualizado' : 'Tu PIN fue actualizado'); } catch (e) { toast(e.message); }
  }
  async function subirMusica(file) {
    if (!file) return;
    setSubiendo(true);
    try { const r = await subirArchivo(file); await guardar({ musica: r.clave }); } catch (e) { toast(e.message); } finally { setSubiendo(false); }
  }

  const mb = (b) => (b / 1048576).toFixed(1);
  return (
    <>
      <header className="panel-cabeza"><div><p className="eyebrow">Configuración</p><h1>Ajustes</h1></div></header>
      <section className="tarjeta form-grid">
        <h3>Calendario</h3>
        <label className="campo">Título<input className="input" value={cfg.titulo} onChange={(e) => setCfg({ ...cfg, titulo: e.target.value })} /></label>
        <label className="campo">Frase de portada<input className="input" value={cfg.subtitulo} onChange={(e) => setCfg({ ...cfg, subtitulo: e.target.value })} /></label>
        <label className="campo">Hora en que se abre cada sobre (El Salvador)<input className="input" type="time" value={cfg.hora} onChange={(e) => setCfg({ ...cfg, hora: e.target.value })} /></label>
        <button className="btn btn-primario" onClick={() => guardar()}>Guardar</button>
      </section>

      <section className="tarjeta form-grid">
        <h3><Music2 size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Nuestra canción de fondo</h3>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>Un audio que Sara puede poner con el botón de música. Máx. 95 MB.</p>
        {datos.config.musica && <audio controls src={datos.urls[datos.config.musica]} className="media" />}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <label className="btn btn-suave"><Upload size={16} aria-hidden="true" /> {subiendo ? 'Subiendo…' : datos.config.musica ? 'Cambiar audio' : 'Subir audio'}<input type="file" accept={ACEPTA_AUDIO} hidden onChange={(e) => subirMusica(e.target.files[0])} /></label>
          {datos.config.musica && <button className="btn btn-borde" onClick={() => guardar({ musica: null })}><Trash2 size={16} aria-hidden="true" /> Quitar</button>}
        </div>
      </section>

      <section className="tarjeta form-grid">
        <h3>Códigos de acceso</h3>
        <label className="campo">Nuevo código de Sara (letras y/o números)<input className="input" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={pin.sara} onChange={(e) => setPin({ ...pin, sara: e.target.value })} placeholder="Mínimo 4 caracteres" /></label>
        <button className="btn btn-suave" disabled={pin.sara.length < 4} onClick={() => cambiarPin('sara')}>Cambiar código de Sara</button>
        <label className="campo">Nuevo PIN del panel<input className="input" type="password" value={pin.admin} onChange={(e) => setPin({ ...pin, admin: e.target.value })} /></label>
        <button className="btn btn-suave" disabled={pin.admin.length < 4} onClick={() => cambiarPin('admin')}>Cambiar mi PIN</button>
      </section>

      <EnlacePlan toast={toast} />

      {datos.hayRespaldo && (
        <section className="tarjeta form-grid">
          <h3>Lo que tenían antes los días 11–30</h3>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Los vacié como pediste y guardé una copia. Si te hace falta, la recupero (solo en los días que sigan vacíos).</p>
          <button className="btn btn-borde" onClick={async () => { if (!confirm('¿Recuperar lo anterior en los días que siguen vacíos?')) return; try { await api('admin', '/admin/restaurar-vaciado', { method: 'POST' }); toast('Recuperado'); onGuardado(); } catch (e) { toast(e.message); } }}>Recuperar lo anterior</button>
        </section>
      )}

      <section className="tarjeta form-grid">
        <h3>Apariencia y sistema</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><BotonTema modo={tema} setModo={setTema} /> <span>Tema: {tema}</span></div>
        {uso && <p className="muted" style={{ margin: 0 }}><HardDrive size={15} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> {uso.archivos} archivos · {mb(uso.bytes)} MB guardados</p>}
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>Versión {VERSION}</p>
        <button className="btn btn-borde" onClick={onSalir}><LogOut size={16} aria-hidden="true" /> Cerrar sesión</button>
      </section>
    </>
  );
}


// Enlace privado de solo lectura para que Claude lea el plan día por día
function EnlacePlan({ toast }) {
  const [token, setToken] = useState(undefined);
  useEffect(() => { api('admin', '/admin/plan-enlace').then((r) => setToken(r.token)).catch(() => setToken(null)); }, []);
  const enlace = token ? `${location.origin}/api/plan/${token}` : '';
  async function copiar(texto, aviso) {
    try { await navigator.clipboard.writeText(texto); toast(aviso); } catch { prompt('Copia esto:', texto); }
  }
  async function crear() {
    try { const r = await api('admin', '/admin/plan-enlace', { method: 'POST' }); setToken(r.token); copiar(`${location.origin}/api/plan/${r.token}`, 'Enlace copiado: pégalo en el chat con Claude'); } catch (e) { toast(e.message); }
  }
  async function quitar() {
    if (!confirm('¿Desactivar el enlace? Claude ya no podrá leer el plan con él.')) return;
    try { await api('admin', '/admin/plan-enlace', { method: 'DELETE' }); setToken(null); toast('Enlace desactivado'); } catch (e) { toast(e.message); }
  }
  async function copiarResumen() {
    try { const r = await api('admin', '/admin/plan-texto'); copiar(r.texto, 'Resumen copiado: pégalo en el chat con Claude'); } catch (e) { toast(e.message); }
  }
  return (
    <section className="tarjeta form-grid">
      <h3><Link2 size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Compartir el plan con Claude</h3>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>Un enlace privado, solo de lectura, con lo que elegiste para cada día y lo que me pides en “Para Claude”. No muestra los códigos ni las respuestas de los retos. Pégalo una vez en el chat y desde ahí lo reviso cuando me digas.</p>
      {token === undefined ? <div className="esqueleto" style={{ height: 44, borderRadius: 12 }} /> : token ? (
        <>
          <input className="input" readOnly value={enlace} onFocus={(e) => e.target.select()} aria-label="Enlace del plan" />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primario" onClick={() => copiar(enlace, 'Enlace copiado')}><Copy size={16} aria-hidden="true" /> Copiar enlace</button>
            <button className="btn btn-borde" onClick={quitar}><Unlink size={16} aria-hidden="true" /> Desactivar</button>
          </div>
        </>
      ) : <button className="btn btn-primario" onClick={crear}><Link2 size={16} aria-hidden="true" /> Crear enlace para Claude</button>}
      <button className="btn btn-suave" onClick={copiarResumen}><Copy size={16} aria-hidden="true" /> Copiar resumen en texto</button>
    </section>
  );
}
