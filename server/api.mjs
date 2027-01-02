// API única del calendario. Todas las reglas (fecha, retos, acceso) se validan aquí, nunca en el celular.
import crypto from 'node:crypto';
import { PARTE, archivos, leer, guardar, usarEntorno, variable } from './lib/store.mjs';
import { crearToken, leerToken, hashPin, pinCorrecto, urlArchivo, archivoValido } from './lib/seguridad.mjs';
import {
  TOTAL_DIAS, CONFIG_INICIAL, diasIniciales, diaVacio, estaVacio, fechaDia, momentoDesbloqueo, ahora, estadoDia,
  revisarRespuesta, retoPublico, tipoReto,
} from './lib/calendario.mjs';
import { RETOS, REGALOS } from './lib/banco.mjs';
import { conEscena } from './lib/escenas.mjs';

const MAX_ARCHIVO = 95 * 1024 * 1024; // los grandes se guardan en pedazos (Workers acepta subidas de hasta 100 MB)
const TIPOS_ARCHIVO = /^(image|audio|video)\//;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const error = (msg, status = 400, extra = {}) => json({ error: msg, ...extra }, status);

const cargarConfig = async () => ({ ...CONFIG_INICIAL, ...(await leer('config', {})) });
// Una sola vez al pasar de 31 a 30 sobres: el salón que estaba en el sobre 30 baja al 29 (7 ene)
// y el 30 (8 ene) queda libre para el gran final. Lo que hubiera en el 31 se guarda en un respaldo.
let migrado30 = false;
async function migrarA30(d) {
  if (migrado30 || !d) return d;
  if (await leer('migracion-30', null)) { migrado30 = true; return d; }
  const copia = [...d];
  if (copia[30] && !estaVacio(copia[30])) await guardar('respaldo-dia-31', copia[30]);
  const d30 = copia[29];
  if (d30?.ambiente === 'salon' && estaVacio(copia[28])) {
    copia[28] = { ...d30, n: 29 };
    copia[29] = diaVacio(30);
  }
  const final = copia.slice(0, TOTAL_DIAS);
  await guardar('dias', final);
  await guardar('migracion-30', { at: Date.now(), movioSalon: final[28]?.ambiente === 'salon' && d30?.ambiente === 'salon' });
  migrado30 = true;
  return final;
}
const cargarDias = async () => leer('dias', null).then(migrarA30).then((d) => (d || diasIniciales()).slice(0, TOTAL_DIAS).map(conEscena));
const cargarEstado = async () => leer('estado', {});

function regaloPublico(cfg, dia, est = {}) {
  const g = dia.regalo || {};
  return {
    n: dia.n,
    titulo: dia.titulo,
    tipo: dia.tipo,
    fecha: fechaDia(cfg, dia.n),
    especial: cfg.especiales?.[dia.n] || null,
    mensaje: g.mensaje || '',
    revelacion: g.revelacion || '',
    imagenes: (g.imagenes || []).map((k) => urlArchivo(k)),
    audio: urlArchivo(g.audio),
    video: urlArchivo(g.video),
    enlace: g.enlace || '',
    enlaceTexto: g.enlaceTexto || '',
    fisico: dia.fisico?.tiene ? { pista: dia.fisico.pista || '', imagen: urlArchivo(dia.fisico.imagen) } : null,
    ambiente: dia.ambiente || '',
    elegirFecha: !!g.elegirFecha,
    fotosPos: g.fotosPos || '',
    musicaPos: g.musicaPos || '',
    musicaIcono: g.musicaIcono || '',
    eleccion: est.eleccion || null,
    canje: est.canje || null,
    puntaje: est.puntaje || null,
    cartas: (g.cartas || []).map((x) => ({ emocion: x.emocion, titulo: x.titulo, texto: x.texto, cancion: x.cancion, foto: urlArchivo(x.foto), pie: x.pie || '' })),
    cartasAbiertas: est.cartas || {},
    personas: (g.personas || []).map((x) => ({
      nombre: x.nombre, relacion: x.relacion, mensaje: x.mensaje,
      foto: urlArchivo(x.foto), media: urlArchivo(x.media), tipo: x.tipo, enlace: x.enlace,
    })),
  };
}

// ---------- Acceso ----------
async function login(req) {
  const { rol, pin } = await req.json().catch(() => ({}));
  if (!['sara', 'admin', 'auto'].includes(rol) || !pin) return error('Escribe el código');

  const bloqueos = await leer('bloqueos', {});
  const b = bloqueos[rol] || { fallos: 0, hasta: 0 };
  if (b.hasta > Date.now()) return error('Demasiados intentos. Espera un momento.', 429, { bloqueadoSeg: Math.ceil((b.hasta - Date.now()) / 1000) });

  const seg = await leer('seguridad', {});
  const pinDe = (r) => pinCorrecto(pin, seg[r], r === 'sara' ? variable('SARA_PIN') : variable('ADMIN_PIN'));
  // "auto": la pantalla de entrada única acepta el código de Sara o el PIN de Erick (código mágico).
  const rolFinal = rol === 'auto' ? (pinDe('sara') ? 'sara' : pinDe('admin') ? 'admin' : null) : pinDe(rol) ? rol : null;
  const ok = !!rolFinal;
  if (!ok) {
    b.fallos += 1;
    if (b.fallos >= 5) b.hasta = Date.now() + Math.min(15 * 60, 60 * 2 ** (b.fallos - 5)) * 1000;
    bloqueos[rol] = b;
    await guardar('bloqueos', bloqueos);
    return error(rol === 'admin' ? 'PIN incorrecto.' : 'Ese código no es correcto. Inténtalo de nuevo, mi cielo.', 401, {
      intentosRestantes: Math.max(0, 5 - b.fallos),
    });
  }
  if (b.fallos) {
    bloqueos[rol] = { fallos: 0, hasta: 0 };
    await guardar('bloqueos', bloqueos);
  }
  return json({ token: crearToken(rolFinal), rol: rolFinal });
}

// ---------- Archivos privados (con soporte de rangos para audio/video en iPhone) ----------
async function servirArchivo(req, clave, url) {
  if (!archivoValido(clave, url.searchParams.get('exp'), url.searchParams.get('sig'))) return error('Enlace vencido', 403);
  const info = await archivos.info(clave);
  if (!info) return error('No existe', 404);
  if (info.metadata?.partes) return servirEnPartes(req, clave, info.metadata);
  const r = { data: info.data, metadata: info.metadata };
  const buf = new Uint8Array(r.data);
  const base = {
    'content-type': r.metadata?.tipo || 'application/octet-stream',
    'accept-ranges': 'bytes',
    'cache-control': 'private, max-age=86400',
  };
  const rango = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (rango) {
    const inicio = rango[1] ? Number(rango[1]) : Math.max(0, buf.length - Number(rango[2]));
    const fin = rango[1] && rango[2] ? Math.min(Number(rango[2]), buf.length - 1) : buf.length - 1;
    if (inicio >= buf.length || inicio > fin) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${buf.length}` } });
    return new Response(buf.subarray(inicio, fin + 1), {
      status: 206,
      headers: { ...base, 'content-range': `bytes ${inicio}-${fin}/${buf.length}`, 'content-length': String(fin - inicio + 1) },
    });
  }
  return new Response(buf, { headers: { ...base, 'content-length': String(buf.length) } });
}

// Archivo grande guardado en pedazos: cada respuesta entrega como máximo un pedazo (206),
// el reproductor pide el siguiente solo. Sin "Range" se manda completo, pedazo por pedazo.
async function servirEnPartes(req, clave, meta) {
  const total = meta.peso;
  const base = { 'content-type': meta.tipo || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400' };
  const rango = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!rango) {
    let i = 0;
    const flujo = new ReadableStream({
      async pull(ctrl) {
        if (i >= meta.partes) { ctrl.close(); return; }
        ctrl.enqueue(new Uint8Array(await archivos.parte(clave, i)));
        i += 1;
      },
    });
    return new Response(flujo, { headers: { ...base, 'content-length': String(total) } });
  }
  const inicio = rango[1] ? Number(rango[1]) : Math.max(0, total - Number(rango[2]));
  if (inicio >= total) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${total}` } });
  const n = Math.floor(inicio / PARTE);
  const finPedazo = Math.min(total, (n + 1) * PARTE) - 1;
  const fin = Math.min(rango[1] && rango[2] ? Number(rango[2]) : finPedazo, finPedazo);
  const pedazo = new Uint8Array(await archivos.parte(clave, n));
  const desde = inicio - n * PARTE;
  return new Response(pedazo.subarray(desde, desde + (fin - inicio + 1)), {
    status: 206,
    headers: { ...base, 'content-range': `bytes ${inicio}-${fin}/${total}`, 'content-length': String(fin - inicio + 1) },
  });
}

// ---------- Sara ----------
async function calendario(sesion) {
  const [cfg, dias, est] = await Promise.all([cargarConfig(), cargarDias(), cargarEstado()]);
  const t = ahora();
  const lista = dias.map((d) => {
    let estado = estadoDia(cfg, d.n, est[d.n], t);
    if (estado === 'disponible' && ((d.n >= 9 && estaVacio(d)) || enPausa(d))) estado = 'preparando'; // aún no hay nada que abrir
    return {
      n: d.n,
      fecha: fechaDia(cfg, d.n),
      desde: momentoDesbloqueo(cfg, d.n),
      especial: cfg.especiales?.[d.n] || null,
      estado,
      titulo: estado === 'abierto' ? d.titulo : null,
      ambiente: estado === 'abierto' ? (d.ambiente || null) : null,
    };
  });
  const proximo = lista.find((d) => d.estado === 'bloqueado');
  return json({
    titulo: cfg.titulo,
    subtitulo: cfg.subtitulo,
    total: TOTAL_DIAS,
    ahora: t,
    proximo: proximo ? { n: proximo.n, en: momentoDesbloqueo(cfg, proximo.n) } : null,
    musica: urlArchivo(cfg.musica, 24),
    dias: lista,
    rol: sesion.rol,
  });
}

async function verDia(sesion, n) {
  const [cfg, dias, est] = await Promise.all([cargarConfig(), cargarDias(), cargarEstado()]);
  const dia = dias[n - 1];
  const e = est[n] || {};
  const estado = estadoDia(cfg, n, e);
  if (estado === 'bloqueado') return error('Este sobre todavía está sellado', 403, { desbloqueo: momentoDesbloqueo(cfg, n) });
  if (estado === 'abierto') return json({ estado, regalo: regaloPublico(cfg, dia, e) });
  if (sesion.rol === 'sara' && ((n >= 9 && estaVacio(dia)) || enPausa(dia))) return error('Este sobre todavía se está preparando 💌', 423);
  if (sesion.rol === 'sara' && !e.vistoAt) {
    est[n] = { ...e, vistoAt: ahora() };
    await guardar('estado', est);
  }
  return json({ estado, n, fecha: fechaDia(cfg, n), especial: cfg.especiales?.[n] || null, ambiente: dia.ambiente || '', reto: retoPublico(dia, e) });
}

async function abrirDia(req, sesion, n) {
  if (sesion.rol !== 'sara') return error('Usa la vista previa del panel', 403);
  const { respuesta } = await req.json().catch(() => ({}));
  const [cfg, dias, est] = await Promise.all([cargarConfig(), cargarDias(), cargarEstado()]);
  const dia = dias[n - 1];
  const e = est[n] || {};
  const estado = estadoDia(cfg, n, e);
  if (estado === 'bloqueado') return error('Este sobre todavía está sellado', 403);
  if (estado === 'abierto') return json({ ok: true, regalo: regaloPublico(cfg, dia, e) });
  if ((n >= 9 && estaVacio(dia)) || enPausa(dia)) return error('Este sobre todavía se está preparando 💌', 423);

  const ok = revisarRespuesta(dia, respuesta);
  const texto = typeof respuesta === 'string' ? respuesta.slice(0, 2000) : String(respuesta ?? '');
  const registro = { texto: tipoReto(dia) === 'opciones' ? dia.reto.opciones[Number(respuesta)] || texto : texto, correcta: ok, at: ahora() };
  const nuevo = { ...e, intentos: (e.intentos || 0) + (ok ? 0 : 1), respuestas: [...(e.respuestas || []), registro].slice(-30) };
  if (ok) nuevo.abiertoAt = ahora();
  est[n] = nuevo;
  await guardar('estado', est);

  if (!ok) return json({ ok: false, reto: retoPublico(dia, nuevo) });
  return json({ ok: true, regalo: regaloPublico(cfg, dia, nuevo) });
}

// Sara termina la trivia: se guarda su puntaje (el primero y el mejor)
async function puntuarDia(req, sesion, n) {
  if (sesion.rol !== 'sara') return error('Solo Sara puede jugar', 403);
  const { aciertos, total } = await req.json().catch(() => ({}));
  const a = Math.max(0, Math.min(50, Number(aciertos) | 0));
  const t = Math.max(1, Math.min(50, Number(total) | 0));
  const [cfg, est] = await Promise.all([cargarConfig(), cargarEstado()]);
  if (estadoDia(cfg, n, est[n]) !== 'abierto') return error('Primero abre el sobre', 403);
  const previo = est[n].puntaje;
  const intento = { aciertos: Math.min(a, t), total: t, at: ahora() };
  const puntaje = previo
    ? { ...previo, intentos: (previo.intentos || 1) + 1, mejor: Math.max(previo.mejor ?? previo.aciertos, intento.aciertos), ultimo: intento }
    : { ...intento, intentos: 1, mejor: intento.aciertos };
  est[n] = { ...est[n], puntaje };
  await guardar('estado', est);
  return json({ ok: true, puntaje });
}

// Sara abre una carta de "Ábrelo cuando…": Erick ve cuál y cuándo
async function abrirCarta(req, sesion, n) {
  if (sesion.rol !== 'sara') return json({ ok: true });
  const { emocion } = await req.json().catch(() => ({}));
  if (!/^[a-z]{2,20}$/.test(emocion || '')) return error('Carta no válida');
  const [cfg, est] = await Promise.all([cargarConfig(), cargarEstado()]);
  if (estadoDia(cfg, n, est[n]) !== 'abierto') return error('Primero abre el sobre', 403);
  const cartas = { ...(est[n].cartas || {}) };
  cartas[emocion] = [...(cartas[emocion] || []), ahora()].slice(-20);
  est[n] = { ...est[n], cartas };
  await guardar('estado', est);
  return json({ ok: true, cartas });
}

// Sara cobra un vale (masaje, etc.): queda registrado con fecha y hora
async function canjearDia(req, sesion, n) {
  if (sesion.rol !== 'sara') return error('Solo Sara puede cobrar el vale', 403);
  const [cfg, est] = await Promise.all([cargarConfig(), cargarEstado()]);
  if (estadoDia(cfg, n, est[n]) !== 'abierto') return error('Primero abre el sobre', 403);
  const { pedido, cambiar } = await req.json().catch(() => ({}));
  if (est[n].canje && !(cambiar && pedido)) return json({ ok: true, canje: est[n].canje });
  est[n] = { ...est[n], canje: { at: ahora(), ...(pedido ? { pedido: String(pedido).slice(0, 1500) } : {}) } };
  await guardar('estado', est);
  return json({ ok: true, canje: est[n].canje });
}

// Sara elige la fecha de su vale (día 5 u otros días con "elegir fecha")
async function elegirDia(req, sesion, n) {
  if (sesion.rol !== 'sara') return error('Solo Sara puede reservar', 403);
  const { fecha, deseos } = await req.json().catch(() => ({}));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return error('Elige una fecha válida');
  const [cfg, est] = await Promise.all([cargarConfig(), cargarEstado()]);
  if (estadoDia(cfg, n, est[n]) !== 'abierto') return error('Primero abre el sobre', 403);
  const eleccion = { fecha, deseos: String(deseos || '').slice(0, 500), at: ahora() };
  est[n] = { ...est[n], eleccion };
  await guardar('estado', est);
  return json({ ok: true, eleccion });
}

// ---------- Panel de Erick ----------
// Un día en pausa se ve "preparando" para Sara aunque ya sea su hora (solo si Erick lo pausó desde el panel)
const enPausa = (d) => !!(d?.pausaManual && d?.pausado);

function limpiarDia(n, d) {
  const txt = (v, max = 4000) => String(v ?? '').slice(0, max);
  const r = d.reto || {};
  const g = d.regalo || {};
  return {
    n,
    titulo: txt(d.titulo, 120),
    pausado: !!d.pausado,
    pausaManual: !!d.pausaManual,
    tipo: txt(d.tipo, 40),
    reto: {
      tipo: ['ninguno', 'pregunta', 'opciones', 'codigo', 'escribeme'].includes(r.tipo) ? r.tipo : 'ninguno',
      pregunta: txt(r.pregunta, 500),
      respuestas: (r.respuestas || []).map((x) => txt(x, 120)).filter((x) => x.trim()).slice(0, 20),
      opciones: (r.opciones || []).map((x) => txt(x, 160)).slice(0, 6),
      correcta: Number(r.correcta) || 0,
      pista: txt(r.pista, 300),
    },
    regalo: {
      mensaje: txt(g.mensaje, 20000),
      revelacion: txt(g.revelacion, 1000),
      imagenes: (g.imagenes || []).filter((k) => typeof k === 'string').slice(0, 60),
      audio: g.audio || null,
      video: g.video || null,
      enlace: /^https?:\/\//.test(g.enlace || '') ? txt(g.enlace, 500) : '',
      enlaceTexto: txt(g.enlaceTexto, 60),
      elegirFecha: !!g.elegirFecha,
      fotosPos: ['inicio', 'final'].includes(g.fotosPos) ? g.fotosPos : '',
      musicaPos: ['inicio', 'final'].includes(g.musicaPos) ? g.musicaPos : '',
      musicaIcono: ['mostrar', 'oculto'].includes(g.musicaIcono) ? g.musicaIcono : '',
      cartas: (Array.isArray(g.cartas) ? g.cartas : []).slice(0, 16).map((x) => ({
        emocion: /^[a-z]{2,20}$/.test(x?.emocion || '') ? x.emocion : 'otra',
        titulo: txt(x?.titulo, 80),
        texto: txt(x?.texto, 4000),
        cancion: /^https?:\/\//.test(x?.cancion || '') ? txt(x.cancion, 500) : '',
        foto: typeof x?.foto === 'string' ? x.foto : null,
        pie: txt(x?.pie, 120),
      })).filter((x) => x.texto.trim() || x.titulo.trim()),
      personas: (Array.isArray(g.personas) ? g.personas : []).slice(0, 24).map((x) => ({
        nombre: txt(x?.nombre, 60),
        relacion: txt(x?.relacion, 40),
        mensaje: txt(x?.mensaje, 600),
        foto: typeof x?.foto === 'string' ? x.foto : null,
        media: typeof x?.media === 'string' ? x.media : null,
        tipo: ['video', 'audio'].includes(x?.tipo) ? x.tipo : null,
        enlace: /^https?:\/\//.test(x?.enlace || '') ? txt(x.enlace, 500) : '',
      })).filter((x) => x.nombre || x.media || x.enlace || x.mensaje || x.foto),
    },
    fisico: { tiene: !!d.fisico?.tiene, pista: txt(d.fisico?.pista, 500), imagen: typeof d.fisico?.imagen === 'string' ? d.fisico.imagen : null },
    nota: txt(d.nota, 2000), // solo la ve Erick
    paraClaude: txt(d.paraClaude, 3000), // lo que Erick le pide a Claude para la escena
    ambiente: ['clasico', 'flores', 'corazones', 'carta', 'musica', 'tratamiento', 'tiempo', 'razones', 'masaje', 'playlist', 'cine', 'gracias', 'trivia', 'anio', 'cercanos', 'cuando', 'gatitos', 'cafe', 'planes', 'deseos', 'radio', 'premios', 'frasco', 'rasca', 'reyes', 'final', 'pedicura', 'salon', 'estrellas', 'nochebuena', 'navidad', 'anonuevo'].includes(d.ambiente) ? d.ambiente : '',
    origen: { reto: txt(d.origen?.reto, 60), regalo: txt(d.origen?.regalo, 60) },
  };
}

// ---------- Banco de ideas ----------
const BANCO_VACIO = { retos: [], regalos: [], ocultos: [] };

async function verBanco() {
  const b = { ...BANCO_VACIO, ...(await leer('banco', {})) };
  const ocultos = new Set(b.ocultos);
  return {
    retos: [...RETOS.filter((x) => !ocultos.has(x.id)), ...b.retos.map((x) => ({ ...x, propio: true }))],
    regalos: [...REGALOS.filter((x) => !ocultos.has(x.id)), ...b.regalos.map((x) => ({ ...x, propio: true }))],
    ocultos: b.ocultos.length,
  };
}

function limpiarIdea(clase, i) {
  const txt = (v, max = 500) => String(v ?? '').slice(0, max);
  const id = `p-${crypto.randomUUID().slice(0, 8)}`;
  if (clase === 'retos') {
    const tipo = ['pregunta', 'opciones', 'codigo', 'escribeme', 'ninguno'].includes(i.tipo) ? i.tipo : 'pregunta';
    return { id, tipo, titulo: txt(i.titulo, 80) || 'Mi reto', pregunta: txt(i.pregunta), opciones: (i.opciones || []).map((o) => txt(o, 160)).filter(Boolean).slice(0, 6), correcta: 0, ayuda: txt(i.ayuda, 200), pista: txt(i.pista, 300), dificultad: 1 };
  }
  return { id, categoria: txt(i.categoria, 30) || 'Mías', titulo: txt(i.titulo, 120) || 'Mi regalo', tipo: txt(i.tipo, 40), costo: txt(i.costo, 10), fisico: !!i.fisico, preparar: txt(i.preparar, 1000), pistaFisica: txt(i.pistaFisica, 300), reto: '' };
}

// Una sola vez: los días 11–31 quedan como cajas vacías (lo anterior se guarda en un respaldo).
async function vaciarDiasFuturos() {
  if (await leer('migracion-vaciado-11', null)) return;
  const dias = await cargarDias();
  await guardar('respaldo-vaciado-11', dias.slice(10));
  for (let n = 11; n <= TOTAL_DIAS; n++) dias[n - 1] = diaVacio(n);
  await guardar('dias', dias);
  await guardar('migracion-vaciado-11', { at: Date.now() });
}

// Resumen en texto del plan, para que Claude lo lea (enlace privado) o para copiarlo al chat.
async function textoPlan() {
  const [cfg, dias, est, b] = await Promise.all([cargarConfig(), cargarDias(), cargarEstado(), leer('banco', {})]);
  const ideas = [...REGALOS, ...(b.regalos || [])];
  const retos = [...RETOS, ...(b.retos || [])];
  const t = ahora();
  const corto = (s, max = 600) => (s && s.length > max ? `${s.slice(0, max)}…` : s);
  const lineas = [`# Plan de "${cfg.titulo}"`, `Generado: ${new Date(t).toLocaleString('es-SV', { timeZone: 'America/El_Salvador' })}`, ''];
  dias.forEach((d) => {
    const fecha = new Date(`${fechaDia(cfg, d.n)}T12:00:00Z`).toLocaleDateString('es-SV', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
    const especial = cfg.especiales?.[d.n] ? ` · ${cfg.especiales[d.n]}` : '';
    const sara = est[d.n]?.abiertoAt ? ' · ya lo abrió' : estadoDia(cfg, d.n, est[d.n], t) === 'bloqueado' ? '' : ' · ya disponible';
    if (estaVacio(d)) { lineas.push(`## Día ${d.n} (${fecha}${especial}) — VACÍO${sara}`, ''); return; }
    const idea = ideas.find((x) => x.id === d.origen?.regalo);
    const reto = retos.find((x) => x.id === d.origen?.reto);
    const g = d.regalo || {};
    lineas.push(`## Día ${d.n} (${fecha}${especial}) — ${d.titulo || 'Sin título'}${sara}`);
    if (idea) lineas.push(`- Idea elegida: ${idea.titulo}${idea.escena ? ` (escena sugerida: ${idea.escena})` : ''}`);
    if (d.ambiente) lineas.push(`- Ambientación: ${d.ambiente}`);
    if (d.paraClaude) lineas.push(`- PARA CLAUDE: ${d.paraClaude}`);
    if (d.nota) lineas.push(`- Qué preparar: ${corto(d.nota, 400)}`);
    if (tipoReto(d) !== 'ninguno') lineas.push(`- Reto (${tipoReto(d)}): ${d.reto.pregunta || reto?.titulo || ''}`);
    if (g.mensaje) lineas.push(`- Mensaje: ${corto(g.mensaje).replace(/\n/g, ' / ')}`);
    const extras = [g.imagenes?.length && `${g.imagenes.length} foto(s)`, g.audio && 'audio', g.video && 'video', g.enlace && `enlace ${g.enlace}`, d.fisico?.tiene && `físico${d.fisico.pista ? `: ${d.fisico.pista}` : ''}`].filter(Boolean);
    if (extras.length) lineas.push(`- Incluye: ${extras.join(', ')}`);
    lineas.push('');
  });
  return lineas.join('\n');
}

async function verPlan(token) {
  const guardado = await leer('enlace-plan', null);
  const ok = guardado?.token && token && token.length === guardado.token.length && crypto.timingSafeEqual(Buffer.from(token), Buffer.from(guardado.token));
  if (!ok) return new Response('Enlace no válido', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  return new Response(await textoPlan(), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' } });
}

function conUrls(dias, cfg) {
  const urls = {};
  const agregar = (k) => k && (urls[k] = urlArchivo(k));
  dias.forEach((d) => {
    d.regalo.imagenes.forEach(agregar);
    agregar(d.regalo.audio);
    agregar(d.regalo.video);
    agregar(d.fisico?.imagen);
    (d.regalo.personas || []).forEach((x) => { agregar(x.foto); agregar(x.media); });
    (d.regalo.cartas || []).forEach((x) => agregar(x.foto));
  });
  agregar(cfg.musica);
  return urls;
}

async function admin(req, url, partes) {
  const [, recurso, a, b] = partes; // /admin/<recurso>/<a>/<b>
  const metodo = req.method;

  if (recurso === 'resumen' && metodo === 'GET') {
    await vaciarDiasFuturos();
    const [cfg, dias, est, respaldo] = await Promise.all([cargarConfig(), cargarDias(), cargarEstado(), leer('respaldo-vaciado-11', null)]);
    const t = ahora();
    return json({
      config: cfg,
      ahora: t,
      dias: dias.map((d) => ({ ...d, fecha: fechaDia(cfg, d.n), estado: estadoDia(cfg, d.n, est[d.n], t), retoListo: tipoReto(d) !== 'ninguno', vacio: estaVacio(d) })),
      hayRespaldo: !!respaldo,
      estado: est,
      urls: conUrls(dias, cfg),
    });
  }

  if (recurso === 'dia' && a && metodo === 'PUT') {
    const n = Number(a);
    if (!(n >= 1 && n <= TOTAL_DIAS)) return error('Día inválido');
    const dias = await cargarDias();
    dias[n - 1] = limpiarDia(n, await req.json());
    await guardar('dias', dias);
    return json({ ok: true, dia: dias[n - 1] });
  }

  if (recurso === 'dia' && a && b === 'vaciar' && metodo === 'POST') {
    const n = Number(a);
    if (!(n >= 1 && n <= TOTAL_DIAS)) return error('Día inválido');
    const dias = await cargarDias();
    dias[n - 1] = diaVacio(n);
    await guardar('dias', dias);
    return json({ ok: true, dia: dias[n - 1] });
  }

  if (recurso === 'restaurar-vaciado' && metodo === 'POST') {
    const respaldo = await leer('respaldo-vaciado-11', null);
    if (!respaldo) return error('No hay nada que recuperar');
    const dias = await cargarDias();
    respaldo.forEach((d) => { if (d?.n >= 11 && estaVacio(dias[d.n - 1])) dias[d.n - 1] = d; }); // no pisa lo que ya preparaste
    await guardar('dias', dias);
    await guardar('respaldo-vaciado-11', null);
    return json({ ok: true });
  }

  if (recurso === 'plan-enlace') {
    if (metodo === 'GET') return json({ token: (await leer('enlace-plan', null))?.token || null });
    if (metodo === 'POST') {
      const token = crypto.randomBytes(18).toString('base64url');
      await guardar('enlace-plan', { token, at: Date.now() });
      return json({ token });
    }
    if (metodo === 'DELETE') { await guardar('enlace-plan', null); return json({ ok: true }); }
  }

  if (recurso === 'plan-texto' && metodo === 'GET') return json({ texto: await textoPlan() });

  if (recurso === 'dia' && a && b === 'reiniciar' && metodo === 'POST') {
    const est = await cargarEstado();
    delete est[Number(a)];
    await guardar('estado', est);
    return json({ ok: true });
  }

  if (recurso === 'preview' && a) {
    const n = Number(a);
    const [cfg, dias] = await Promise.all([cargarConfig(), cargarDias()]);
    const dia = dias[n - 1];
    if (!dia) return error('Día inválido');
    if (metodo === 'GET') return json({ n, fecha: fechaDia(cfg, n), especial: cfg.especiales?.[n] || null, ambiente: dia.ambiente || '', reto: retoPublico(dia, {}) });
    if (metodo === 'POST') {
      const { respuesta } = await req.json().catch(() => ({}));
      const ok = revisarRespuesta(dia, respuesta);
      return json(ok ? { ok, regalo: regaloPublico(cfg, dia) } : { ok, reto: retoPublico(dia, {}) });
    }
  }

  if (recurso === 'archivo' && metodo === 'POST') {
    const tipo = (req.headers.get('content-type') || '').split(';')[0];
    if (!TIPOS_ARCHIVO.test(tipo)) return error('Solo fotos, audio o video');
    const buf = Buffer.from(await req.arrayBuffer());
    if (!buf.length) return error('Archivo vacío');
    if (buf.length > MAX_ARCHIVO) return error('El archivo pesa más de 95 MB. Para videos más largos usa un enlace.', 413);
    const clave = crypto.randomUUID();
    const nombre = decodeURIComponent(req.headers.get('x-nombre') || 'archivo').slice(0, 120);
    await archivos.guardar(clave, buf, { tipo, nombre, peso: buf.length, subido: Date.now() });
    return json({ clave, url: urlArchivo(clave), peso: buf.length });
  }

  if (recurso === 'archivo' && a && metodo === 'DELETE') {
    await archivos.borrar(a);
    return json({ ok: true });
  }

  if (recurso === 'uso' && metodo === 'GET') {
    const lista = await archivos.listar();
    return json({ archivos: lista.length, bytes: lista.reduce((t, x) => t + (x.metadata.peso || 0), 0) });
  }

  if (recurso === 'banco') {
    if (metodo === 'GET' && !a) return json(await verBanco());
    const b = { ...BANCO_VACIO, ...(await leer('banco', {})) };
    if (metodo === 'POST' && !a) {
      const { clase, item } = await req.json().catch(() => ({}));
      if (!['retos', 'regalos'].includes(clase)) return error('Tipo de idea inválido');
      const nueva = limpiarIdea(clase, item || {});
      b[clase].push(nueva);
      await guardar('banco', b);
      return json({ ok: true, item: { ...nueva, propio: true } });
    }
    if (metodo === 'DELETE' && a) {
      const propio = a.startsWith('p-');
      if (propio) { b.retos = b.retos.filter((x) => x.id !== a); b.regalos = b.regalos.filter((x) => x.id !== a); }
      else if (!b.ocultos.includes(a)) b.ocultos.push(a);
      await guardar('banco', b);
      return json({ ok: true });
    }
    if (metodo === 'POST' && a === 'restaurar') {
      const { id, clase, item } = await req.json().catch(() => ({}));
      if (id?.startsWith('p-') && item && ['retos', 'regalos'].includes(clase)) b[clase].push({ ...item, propio: undefined });
      else b.ocultos = id ? b.ocultos.filter((x) => x !== id) : [];
      await guardar('banco', b);
      return json({ ok: true });
    }
  }

  if (recurso === 'config' && metodo === 'PUT') {
    const actual = await cargarConfig();
    const c = await req.json();
    const nueva = {
      ...actual,
      titulo: String(c.titulo ?? actual.titulo).slice(0, 80),
      subtitulo: String(c.subtitulo ?? actual.subtitulo).slice(0, 140),
      hora: /^\d{2}:\d{2}$/.test(c.hora) ? c.hora : actual.hora,
      musica: c.musica === undefined ? actual.musica : c.musica || null,
    };
    await guardar('config', nueva);
    return json({ ok: true, config: nueva });
  }

  if (recurso === 'pin' && metodo === 'POST') {
    const { rol, pin } = await req.json().catch(() => ({}));
    if (!['sara', 'admin'].includes(rol)) return error('Rol inválido');
    const nuevo = String(pin || '').trim();
    if (nuevo.length < 4) return error('Usa al menos 4 caracteres');
    const seg = await leer('seguridad', {});
    seg[rol] = hashPin(nuevo);
    await guardar('seguridad', seg);
    return json({ ok: true });
  }

  return error('Ruta no encontrada', 404);
}

// ---------- Diagnóstico (sin revelar valores) ----------
async function salud() {
  const secreto = (n) => !!variable(n);
  let kv = false;
  try { await leer('config', {}); kv = true; } catch { kv = false; }
  const largo = (variable('SESSION_SECRET') || '').length >= 24;
  return json({ ok: kv && secreto('SARA_PIN') && secreto('ADMIN_PIN') && largo, kv, SARA_PIN: secreto('SARA_PIN'), ADMIN_PIN: secreto('ADMIN_PIN'), SESSION_SECRET: largo });
}

// ---------- Router ----------
async function rutear(req) {
  const url = new URL(req.url);
  const partes = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const [r0, r1, r2] = partes;

  if (r0 === 'salud') return salud();
  if (r0 === 'login' && req.method === 'POST') return login(req);
  if (r0 === 'archivo' && r1 && req.method === 'GET') return servirArchivo(req, r1, url);
  if (r0 === 'plan' && r1 && req.method === 'GET') return verPlan(r1);

  const sesion = leerToken(req);
  if (!sesion) return error('Sesión vencida', 401);

  if (r0 === 'admin') {
    if (sesion.rol !== 'admin') return error('Solo Erick puede entrar aquí', 403);
    return admin(req, url, partes);
  }
  if (r0 === 'calendario' && req.method === 'GET') return calendario(sesion);
  if (r0 === 'dia') {
    const n = Number(r1);
    if (!(n >= 1 && n <= TOTAL_DIAS)) return error('Día inválido');
    if (!r2 && req.method === 'GET') return verDia(sesion, n);
    if (r2 === 'abrir' && req.method === 'POST') return abrirDia(req, sesion, n);
    if (r2 === 'eleccion' && req.method === 'POST') return elegirDia(req, sesion, n);
    if (r2 === 'canje' && req.method === 'POST') return canjearDia(req, sesion, n);
    if (r2 === 'puntaje' && req.method === 'POST') return puntuarDia(req, sesion, n);
    if (r2 === 'carta' && req.method === 'POST') return abrirCarta(req, sesion, n);
  }
  return error('Ruta no encontrada', 404);
}

export async function manejar(req, env) {
  usarEntorno(env);
  try {
    return await rutear(req);
  } catch (e) {
    console.error(e);
    const m = String(e?.message || '');
    if (m.includes('KV')) return error('Falta conectar la base de datos (KV) del Worker.', 500, { codigo: 'KV' });
    if (m.includes('SESSION_SECRET')) return error('Falta el secreto SESSION_SECRET en Cloudflare.', 500, { codigo: 'SECRETO' });
    return error('Algo salió mal en el servidor. Intenta de nuevo.', 500, { codigo: 'OTRO' });
  }
}
