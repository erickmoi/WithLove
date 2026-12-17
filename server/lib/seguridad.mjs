// Sesiones firmadas, PINs con hash y enlaces temporales para archivos.
import crypto from 'node:crypto';
import { variable } from './store.mjs';

const local = () => variable('LOCAL') === '1';

function secreto() {
  const s = variable('SESSION_SECRET');
  if (s && s.length >= 24) return s;
  if (local()) return 'secreto-solo-para-pruebas-locales-1234';
  throw new Error('Falta SESSION_SECRET (mínimo 24 caracteres) en los secretos del Worker');
}

const b64 = (buf) => Buffer.from(buf).toString('base64url');
const firmar = (texto) => crypto.createHmac('sha256', secreto()).update(texto).digest('base64url');

function igual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// Token de sesión: rol + vencimiento, firmado con HMAC.
export function crearToken(rol, dias = 45) {
  const cuerpo = b64(JSON.stringify({ rol, exp: Date.now() + dias * 864e5 }));
  return `${cuerpo}.${firmar(cuerpo)}`;
}

export function leerToken(req) {
  const h = req.headers.get('authorization') || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [cuerpo, firma] = t.split('.');
  if (!cuerpo || !firma || !igual(firma, firmar(cuerpo))) return null;
  try {
    const datos = JSON.parse(Buffer.from(cuerpo, 'base64url').toString());
    return datos.exp > Date.now() ? datos : null;
  } catch {
    return null;
  }
}

// PIN guardado con HMAC + sal (liviano para el límite de CPU de Workers; el login ya limita intentos).
const hmacPin = (pin, sal) => crypto.createHmac('sha256', secreto()).update(`pin:${sal}:${pin}`).digest('hex');
export function hashPin(pin) {
  const sal = crypto.randomBytes(16).toString('hex');
  return { sal, hash: hmacPin(pin, sal) };
}

export function pinCorrecto(pin, guardado, deEntorno) {
  const limpio = String(pin ?? '').trim();
  if (!limpio) return false;
  // 1) la clave cambiada desde el panel (se prueba también sin espacios por si se guardó con uno)
  if (guardado?.sal && (igual(hmacPin(limpio, guardado.sal), guardado.hash) || igual(hmacPin(String(pin), guardado.sal), guardado.hash))) return true;
  // 2) la clave de Cloudflare siempre sirve como respaldo para recuperar el acceso
  return !!deEntorno && igual(limpio, String(deEntorno).trim());
}

// Enlace temporal para un archivo privado (fotos, audio, video).
export function urlArchivo(clave, horas = 12) {
  if (!clave) return null;
  const exp = Date.now() + horas * 36e5;
  return `/api/archivo/${clave}?exp=${exp}&sig=${firmar(`a:${clave}:${exp}`)}`;
}

export function archivoValido(clave, exp, sig) {
  return Number(exp) > Date.now() && !!sig && igual(sig, firmar(`a:${clave}:${exp}`));
}
