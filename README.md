# Un diciembre para nosotros

Calendario de Adviento para Sara: 31 sobres, del 10 de diciembre de 2026 al 9 de enero de 2027. Cada sobre se abre a las 12:00 a. m. (hora de El Salvador) y se desbloquea resolviendo un reto.

## Stack
- React 19 + Vite 8 (PWA: manifest, service worker, íconos).
- Netlify Functions (`netlify/functions/api.mjs`) + Netlify Blobs para datos y archivos. Sin Supabase.

## Estructura
- `netlify/functions/api.mjs`: API (acceso, calendario, retos, panel, archivos).
- `netlify/lib/`: reglas del calendario, seguridad (sesiones, PIN con hash, enlaces firmados) y Blobs.
- `src/sara/`: pantallas de Sara (entrada, calendario, reto y regalo).
- `src/admin/`: panel de Erick (sobres, editor, actividad, ajustes). Se carga aparte; su código no llega al celular de Sara.

## Probar en local (sin Netlify)
```bash
npm install
npm run dev:local                       # http://localhost:5173  ·  panel en /admin
FECHA_SIMULADA=2026-12-14T21:00:00-06:00 npm run dev:local   # simula una fecha
```
PIN local de Sara: `101224` · PIN local del panel: `erick-local`. Los datos locales quedan en `.blobs/`.

## Variables en Netlify (Site settings → Environment variables)
| Variable | Valor |
|---|---|
| `SARA_PIN` | Código de Sara (ej. la fecha DDMMAA) |
| `ADMIN_PIN` | PIN del panel (largo, solo tú lo sabes) |
| `SESSION_SECRET` | Texto aleatorio de 32+ caracteres |

Los PIN también se pueden cambiar desde Ajustes del panel (se guardan con hash y reemplazan a los de Netlify).

## Seguridad
- La fecha se valida en el servidor; cambiar la hora del iPhone no abre sobres.
- Las respuestas de los retos y el contenido de cada regalo nunca se envían antes de resolver el reto.
- Fotos, audio y video son privados y se sirven con enlaces firmados que vencen.
- Login con límite de 5 intentos y bloqueo temporal.

## Límites
- Archivos de máximo 5.8 MB (límite de Netlify Functions). Las fotos se comprimen solas; para videos largos usa un enlace.
- Plan gratis de Netlify: 300 créditos al mes. Publicar en paquetes.
