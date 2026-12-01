// Acceso a Netlify Blobs. En local se conecta al servidor de Blobs que levanta scripts/dev-local.mjs.
import { getStore } from '@netlify/blobs';

function opciones(name) {
  const local = process.env.LOCAL_BLOBS_URL;
  if (local) {
    return { name, edgeURL: local, uncachedEdgeURL: local, siteID: 'local', token: 'local', consistency: 'strong' };
  }
  return { name, consistency: 'strong' };
}

export const datos = () => getStore(opciones('adviento'));
export const archivos = () => getStore(opciones('adviento-media'));

export async function leer(clave, porDefecto) {
  const v = await datos().get(clave, { type: 'json' });
  return v ?? porDefecto;
}

export async function guardar(clave, valor) {
  await datos().setJSON(clave, valor);
  return valor;
}
