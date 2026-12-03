import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// npm run dev: Vite con recarga rápida + la API de `wrangler dev` en el puerto 8787.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8787' } },
});
