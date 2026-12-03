// Punto de entrada en Cloudflare: /api/* va al servidor; todo lo demás son los archivos de la app (dist/).
import { manejar } from '../server/api.mjs';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) return manejar(req, env);
    return env.ASSETS.fetch(req);
  },
};
