// Cliente de la API. Sara y Erick guardan su sesión por separado.
const clave = (rol) => `adviento-sesion-${rol}`;

export const sesion = {
  get: (rol) => localStorage.getItem(clave(rol)),
  set: (rol, t) => localStorage.setItem(clave(rol), t),
  salir: (rol) => localStorage.removeItem(clave(rol)),
};

export async function api(rol, ruta, { method = 'GET', body, archivo } = {}) {
  const headers = {};
  const t = sesion.get(rol);
  if (t) headers.authorization = `Bearer ${t}`;
  let cuerpo;
  if (archivo) {
    headers['content-type'] = archivo.type || 'application/octet-stream';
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

export async function entrar(rol, pin) {
  const r = await api(rol, '/login', { method: 'POST', body: { rol, pin } });
  sesion.set(rol, r.token);
  return r;
}
