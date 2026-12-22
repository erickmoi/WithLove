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

// Un valor de KV aguanta 25 MiB: los archivos más grandes se guardan en pedazos de 20 MiB
// ("parte:<id>:<n>") y "archivo:<id>" solo guarda los datos (metadata.partes = cuántos pedazos).
export const PARTE = 20 * 1024 * 1024;

export const archivos = {
  async guardar(id, datos, metadata) {
    const buf = datos instanceof Uint8Array ? datos : new Uint8Array(datos);
    if (buf.byteLength <= PARTE) {
      await kv().put(`archivo:${id}`, buf, { metadata });
      return;
    }
    const partes = Math.ceil(buf.byteLength / PARTE);
    for (let i = 0; i < partes; i++) {
      await kv().put(`parte:${id}:${i}`, buf.subarray(i * PARTE, Math.min((i + 1) * PARTE, buf.byteLength)));
    }
    await kv().put(`archivo:${id}`, new Uint8Array(0), { metadata: { ...metadata, partes } });
  },
  // Solo los datos (sin bajar el archivo)
  async info(id) {
    const r = await kv().getWithMetadata(`archivo:${id}`, 'arrayBuffer');
    if (!r.value) return null;
    return { metadata: r.metadata || {}, data: r.metadata?.partes ? null : r.value };
  },
  async parte(id, i) {
    return kv().get(`parte:${id}:${i}`, 'arrayBuffer');
  },
  async leer(id) {
    const r = await this.info(id);
    if (!r) return null;
    if (r.data) return { data: r.data, metadata: r.metadata };
    const pedazos = [];
    for (let i = 0; i < r.metadata.partes; i++) pedazos.push(new Uint8Array(await this.parte(id, i)));
    const total = new Uint8Array(pedazos.reduce((t, p) => t + p.byteLength, 0));
    let o = 0;
    pedazos.forEach((p) => { total.set(p, o); o += p.byteLength; });
    return { data: total.buffer, metadata: r.metadata };
  },
  async borrar(id) {
    const r = await kv().getWithMetadata(`archivo:${id}`, 'arrayBuffer').catch(() => null);
    const partes = r?.metadata?.partes || 0;
    for (let i = 0; i < partes; i++) await kv().delete(`parte:${id}:${i}`);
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
