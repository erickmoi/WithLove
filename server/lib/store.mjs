// Datos y archivos en Cloudflare Workers KV (un solo namespace, enlazado como env.KV).
// Claves: "dato:<nombre>" para JSON y "archivo:<id>" para fotos, audio y video.

let entorno = {};

// Se llama al inicio de cada petición con el `env` del Worker.
export function usarEntorno(env) {
  entorno = env || {};
}

// Variables y secretos (SARA_PIN, ADMIN_PIN, SESSION_SECRET, LOCAL, FECHA_SIMULADA)
export const variable = (nombre) => entorno[nombre] ?? globalThis.process?.env?.[nombre];

const kv = () => {
  if (!entorno.KV) throw new Error('Falta el enlace KV en wrangler.jsonc');
  return entorno.KV;
};

export async function leer(clave, porDefecto) {
  const v = await kv().get(`dato:${clave}`, 'json');
  return v ?? porDefecto;
}

export async function guardar(clave, valor) {
  await kv().put(`dato:${clave}`, JSON.stringify(valor));
  return valor;
}

export const archivos = {
  async guardar(id, datos, metadata) {
    await kv().put(`archivo:${id}`, datos, { metadata });
  },
  async leer(id) {
    const r = await kv().getWithMetadata(`archivo:${id}`, 'arrayBuffer');
    return r.value ? { data: r.value, metadata: r.metadata || {} } : null;
  },
  async borrar(id) {
    await kv().delete(`archivo:${id}`);
  },
  async listar() {
    const todos = [];
    let cursor;
    do {
      const r = await kv().list({ prefix: 'archivo:', cursor });
      todos.push(...r.keys);
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor);
    return todos.map((k) => ({ id: k.name.slice(8), metadata: k.metadata || {} }));
  },
};
