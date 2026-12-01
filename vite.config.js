import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En local (npm run dev:local) la API corre dentro de Vite, igual que en Netlify.
function apiLocal() {
  const middleware = async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next();
    const { default: handler } = await import('./netlify/functions/api.mjs');
    const trozos = [];
    for await (const t of req) trozos.push(t);
    const headers = Object.fromEntries(Object.entries(req.headers).filter(([, v]) => typeof v === 'string'));
    const sinCuerpo = ['GET', 'HEAD'].includes(req.method);
    const r = await handler(new Request(`http://localhost${req.url}`, { method: req.method, headers, body: sinCuerpo ? undefined : Buffer.concat(trozos) }));
    res.statusCode = r.status;
    r.headers.forEach((v, k) => res.setHeader(k, v));
    res.end(Buffer.from(await r.arrayBuffer()));
  };
  return {
    name: 'api-local',
    configureServer(s) { if (process.env.LOCAL_BLOBS_URL) s.middlewares.use(middleware); },
    configurePreviewServer(s) { if (process.env.LOCAL_BLOBS_URL) s.middlewares.use(middleware); },
  };
}

export default defineConfig({ plugins: [react(), apiLocal()] });
