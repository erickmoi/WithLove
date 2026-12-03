# WITHLOVE · Un diciembre para nosotros

Calendario de Adviento para Sara: 31 sobres, del 10 de diciembre de 2026 al 9 de enero de 2027. Cada sobre se abre a las 12:00 a. m. (hora de El Salvador) y se desbloquea resolviendo un reto.

## Stack
- React 19 + Vite 8 (PWA: manifest, service worker, íconos).
- Cloudflare Workers con archivos estáticos (`dist/`) + Workers KV para datos, fotos, audio y video.

## Estructura
- `worker/index.js`: entrada del Worker (`/api/*` → servidor, el resto → app).
- `server/api.mjs`: API (acceso, calendario, retos, panel, archivos, banco de ideas).
- `server/lib/`: reglas del calendario, seguridad, banco de ideas y acceso a KV.
- `src/sara/`: pantallas de Sara. `src/admin/`: panel de Erick (se carga aparte).
- `wrangler.jsonc`: configuración de Cloudflare (el namespace KV se crea solo en el primer deploy).

## Probar en local
```bash
npm install
cp .dev.vars.example .dev.vars   # pon tus PIN de prueba
npm run preview                  # app + API en http://localhost:8787 (panel en /admin)
# o, con recarga rápida: en una terminal `npm run dev:api` y en otra `npm run dev` (puerto 5173)
```
Para simular una fecha, agrega `FECHA_SIMULADA=2026-12-14T21:00:00-06:00` en `.dev.vars` (solo funciona con `LOCAL=1`).

## Cloudflare (Workers Builds conectado a GitHub)
- Build command: `npm run build` · Deploy command: `npx wrangler deploy`
- Secretos (Settings → Variables and Secrets, tipo *Secret*): `SARA_PIN`, `ADMIN_PIN`, `SESSION_SECRET` (32+ caracteres aleatorios).
- Los PIN también se pueden cambiar desde Ajustes del panel (reemplazan a los secretos).

## Seguridad
- La fecha se valida en el servidor; cambiar la hora del iPhone no abre sobres.
- Respuestas y regalos nunca salen del servidor antes de resolver el reto.
- Archivos privados con enlaces firmados que vencen. Login con 5 intentos y bloqueo temporal.
- Ningún PIN ni secreto vive en el código.

## Límites (plan gratis)
- Archivos de hasta 24 MB (las fotos se comprimen solas).
- KV: 1 GB, 100 000 lecturas y 1 000 escrituras al día. Worker: 100 000 peticiones al día. Archivos estáticos ilimitados.
