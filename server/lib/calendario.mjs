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

const BORRADORES = [
  ['Nuestro aniversario', 'Aniversario'], ['Una carta para ti', 'Carta'], ['Nuestra canción', 'Canción'],
  ['Un recuerdo', 'Fotografía'], ['Un vale especial', 'Experiencia'], ['Diez razones para amarte', 'Mensaje'],
  ['Un detalle para ti', 'Físico'], ['Una noche juntos', 'Experiencia'], ['Nuestra ilustración', 'Digital'],
  ['Flores para ti', 'Físico'], ['Nuestra playlist', 'Canción'], ['Tu dulce favorito', 'Físico'],
  ['Una carta para nuestro futuro', 'Carta'], ['Un día para consentirte', 'Físico'], ['Nuestro próximo viaje', 'Experiencia'],
  ['Feliz Navidad', 'Navidad'], ['Un mini álbum', 'Físico'], ['Nuestro cielo', 'Digital'],
  ['Una sorpresa para ti', 'Físico'], ['Unas palabras bonitas', 'Carta'], ['Un plan juntos', 'Experiencia'],
  ['Un detalle personalizado', 'Físico'], ['Feliz año nuevo', 'Año nuevo'], ['Nuestra película', 'Video'],
  ['Una sorpresa misteriosa', 'Físico'], ['Una joyita', 'Físico'], ['Noche de películas', 'Experiencia'],
  ['Un perfume', 'Físico'], ['Un poema', 'Carta'], ['Un picnic juntos', 'Experiencia'],
  ['La última sorpresa', 'Gran final'],
];

export function diaVacio(n) {
  const [titulo, tipo] = BORRADORES[n - 1] || ['Sorpresa por definir', 'Sorpresa'];
  return {
    n,
    titulo,
    tipo,
    reto: { tipo: 'ninguno', pregunta: '', respuestas: [], opciones: [], correcta: 0, pista: '' },
    regalo: {
      mensaje: n === 1
        ? 'Hoy celebramos nuestra historia. Gracias por cada momento, cada risa y todo lo que seguimos construyendo. Feliz aniversario, mi cielo. ❤️'
        : '',
      revelacion: '',
      imagenes: [],
      audio: null,
      video: null,
      enlace: '',
      enlaceTexto: '',
    },
    fisico: { tiene: tipo === 'Físico', pista: '' },
    nota: '',
    origen: { reto: '', regalo: '' },
  };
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
