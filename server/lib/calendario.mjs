// Reglas del calendario: fechas, desbloqueo, contenido inicial y validación de retos.
import { variable } from './store.mjs';

export const TOTAL_DIAS = 31;
const DESFASE_EL_SALVADOR_H = 6; // UTC-6 todo el año, sin horario de verano

export const CONFIG_INICIAL = {
  titulo: 'Un diciembre para nosotros',
  subtitulo: 'Cada día una sorpresa, cada día más amor.',
  inicio: '2026-12-10',
  hora: '00:00',
  musica: null,
  especiales: { 1: 'Nuestro aniversario', 16: 'Navidad', 23: 'Año nuevo' },
};

// Títulos de relleno que traía la primera versión: no cuentan como contenido.
const TITULOS_RELLENO = new Set([
  'Nuestro aniversario', 'Una carta para ti', 'Nuestra canción', 'Un recuerdo', 'Un vale especial', 'Diez razones para amarte',
  'Un detalle para ti', 'Una noche juntos', 'Nuestra ilustración', 'Flores para ti', 'Nuestra playlist', 'Tu dulce favorito',
  'Una carta para nuestro futuro', 'Un día para consentirte', 'Nuestro próximo viaje', 'Feliz Navidad', 'Un mini álbum', 'Nuestro cielo',
  'Una sorpresa para ti', 'Unas palabras bonitas', 'Un plan juntos', 'Un detalle personalizado', 'Feliz año nuevo', 'Nuestra película',
  'Una sorpresa misteriosa', 'Una joyita', 'Noche de películas', 'Un perfume', 'Un poema', 'Un picnic juntos', 'La última sorpresa', 'Sorpresa por definir',
]);

// Caja vacía: sin título propio, sin idea elegida y sin nada de contenido.
export function diaVacio(n) {
  return {
    n,
    titulo: '',
    tipo: '',
    reto: { tipo: 'ninguno', pregunta: '', respuestas: [], opciones: [], correcta: 0, pista: '' },
    regalo: { mensaje: '', revelacion: '', imagenes: [], audio: null, video: null, enlace: '', enlaceTexto: '', elegirFecha: false, fotosPos: '', musicaPos: '', musicaIcono: '', personas: [], cartas: [] },
    fisico: { tiene: false, pista: '', imagen: null },
    nota: '',
    paraClaude: '',
    ambiente: '',
    origen: { reto: '', regalo: '' },
  };
}

export function estaVacio(d) {
  if (!d) return true;
  const g = d.regalo || {};
  const tituloPropio = d.titulo && !TITULOS_RELLENO.has(d.titulo) && !/^Día \d+$/.test(d.titulo);
  return !tituloPropio && !d.origen?.regalo && !d.origen?.reto && !d.reto?.pregunta && !d.ambiente && !d.nota && !d.paraClaude
    && !g.mensaje && !g.revelacion && !(g.imagenes || []).length && !g.audio && !g.video && !g.enlace && !(g.personas || []).length && !(g.cartas || []).length
    && !d.fisico?.pista && !d.fisico?.imagen;
}

export const diasIniciales = () => Array.from({ length: TOTAL_DIAS }, (_, i) => diaVacio(i + 1));

export function fechaDia(cfg, n) {
  const [y, m, d] = cfg.inicio.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n - 1)).toISOString().slice(0, 10);
}

export function momentoDesbloqueo(cfg, n) {
  const [y, m, d] = fechaDia(cfg, n).split('-').map(Number);
  const [h, mi] = (cfg.hora || '00:00').split(':').map(Number);
  return Date.UTC(y, m - 1, d, h + DESFASE_EL_SALVADOR_H, mi);
}

// Hora actual del servidor. En local se puede simular con FECHA_SIMULADA (ej. 2026-12-14T09:00:00-06:00).
export function ahora() {
  const sim = variable('LOCAL') === '1' && variable('FECHA_SIMULADA');
  return sim ? new Date(sim).getTime() : Date.now();
}

export function estadoDia(cfg, n, est, t = ahora()) {
  if (est?.abiertoAt) return 'abierto';
  return t >= momentoDesbloqueo(cfg, n) ? 'disponible' : 'bloqueado';
}

// Quita tildes, mayúsculas, signos y espacios de más: "¡La Pupusería!" → "la pupuseria"
export const normalizar = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function tipoReto(dia) {
  const r = dia.reto || {};
  if (r.tipo === 'pregunta' || r.tipo === 'codigo') return r.respuestas?.some((x) => normalizar(x)) ? r.tipo : 'ninguno';
  if (r.tipo === 'opciones') return r.opciones?.filter((o) => o.trim()).length >= 2 ? 'opciones' : 'ninguno';
  if (r.tipo === 'escribeme') return 'escribeme';
  return 'ninguno';
}

export function revisarRespuesta(dia, respuesta) {
  const r = dia.reto || {};
  switch (tipoReto(dia)) {
    case 'pregunta':
    case 'codigo':
      return r.respuestas.map(normalizar).filter(Boolean).includes(normalizar(respuesta));
    case 'opciones':
      return Number(respuesta) === Number(r.correcta);
    case 'escribeme':
      return String(respuesta ?? '').trim().length > 0;
    default:
      return true;
  }
}

// Lo que Sara ve antes de resolver: nunca incluye respuestas.
export function retoPublico(dia, est) {
  const r = dia.reto || {};
  const tipo = tipoReto(dia);
  const intentos = est?.intentos || 0;
  return {
    tipo,
    pregunta: r.pregunta || '',
    opciones: tipo === 'opciones' ? r.opciones.filter((o) => o.trim()) : [],
    pista: intentos >= 3 && r.pista ? r.pista : null,
    hayPista: !!r.pista,
    intentos,
  };
}
