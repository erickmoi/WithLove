// Cliente de la API. Sara y Erick guardan su sesión por separado.
const clave = (rol) => `adviento-sesion-${rol}`;

export const sesion = {
  get: (rol) => localStorage.getItem(clave(rol)),
  set: (rol, t) => localStorage.setItem(clave(rol), t),
  salir: (rol) => localStorage.removeItem(clave(rol)),
};

// Algunos archivos (audios de WhatsApp .m4a/.opus, notas de voz) llegan sin tipo o con uno raro: lo deducimos por la extensión
const EXT_MIME = {
  m4a: 'audio/mp4', mp4a: 'audio/mp4', aac: 'audio/aac', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg',
  caf: 'audio/x-caf', amr: 'audio/amr', flac: 'audio/flac', weba: 'audio/webm', '3gp': 'video/3gpp',
  mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif',
};
const NORMALIZA = { 'audio/x-m4a': 'audio/mp4', 'audio/m4a': 'audio/mp4', 'audio/mp4a-latm': 'audio/mp4', 'audio/x-wav': 'audio/wav', 'audio/opus': 'audio/ogg' };
export function tipoArchivo(file) {
  const t = (file?.type || '').toLowerCase();
  if (NORMALIZA[t]) return NORMALIZA[t];
  if (/^(image|audio|video)\//.test(t)) return t;
  const ext = (file?.name || '').toLowerCase().split('.').pop();
  return EXT_MIME[ext] || t || 'application/octet-stream';
}
export const ACEPTA_AUDIO = 'audio/*,.m4a,.aac,.mp3,.wav,.ogg,.opus,.caf,.amr';
export const ACEPTA_MEDIA = 'video/*,audio/*,.m4a,.aac,.mp3,.wav,.ogg,.opus,.caf,.amr,.mp4,.mov,.m4v';

export async function api(rol, ruta, { method = 'GET', body, archivo } = {}) {
  const headers = {};
  const t = sesion.get(rol);
  if (t) headers.authorization = `Bearer ${t}`;
  let cuerpo;
  if (archivo) {
    headers['content-type'] = tipoArchivo(archivo);
    headers['x-nombre'] = encodeURIComponent(archivo.name || 'archivo');
    cuerpo = archivo;
  } else if (body !== undefined) {
    headers['content-type'] = 'application/json';
    cuerpo = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(`/api${ruta}`, { method, headers, body: cuerpo });
  } catch {
    throw Object.assign(new Error('Sin conexión. Revisa tu internet e intenta de nuevo.'), { sinConexion: true });
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && ruta !== '/login') {
    sesion.salir(rol);
    window.dispatchEvent(new CustomEvent('sesion-vencida', { detail: rol }));
  }
  if (!res.ok) throw Object.assign(new Error(data.error || 'Algo salió mal'), { status: res.status, data });
  return data;
}

// rol "auto": acepta el código de Sara o el PIN de Erick y devuelve cuál fue.
export async function entrar(rol, pin) {
  const r = await api(rol === 'auto' ? 'sara' : rol, '/login', { method: 'POST', body: { rol, pin: String(pin).trim() } });
  sesion.set(r.rol, r.token);
  return r;
}
