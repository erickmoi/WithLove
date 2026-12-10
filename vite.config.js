import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// npm run dev: Vite con recarga rápida + la API de `wrangler dev` en el puerto 8787.
// Sello de versión: fecha y hora (El Salvador) en que se construyó la app.
const VERSION = new Date().toLocaleString('es-SV', { timeZone: 'America/El_Salvador', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).replace(/\./g, '');

export default defineConfig({
  plugins: [react()],
  define: { __VERSION__: JSON.stringify(VERSION) },
  server: { proxy: { '/api': 'http://localhost:8787' } },
});
