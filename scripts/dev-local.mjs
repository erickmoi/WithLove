// Prueba local completa sin Netlify: levanta un servidor de Blobs en .blobs/ y Vite con la API.
// Uso: npm run dev:local   |   npm run preview:local (después de npm run build)
// Variables opcionales: FECHA_SIMULADA=2026-12-14T09:00:00-06:00
import { BlobsServer } from '@netlify/blobs/server';
import { createServer, preview } from 'vite';

const blobs = new BlobsServer({ directory: '.blobs', token: 'local', port: 8971 });
const { port } = await blobs.start();

process.env.LOCAL_BLOBS_URL = `http://localhost:${port}`;
process.env.SARA_PIN ??= '101224';
process.env.ADMIN_PIN ??= 'erick-local';

const esPreview = process.argv.includes('--preview');
const server = esPreview ? await preview({ preview: { port: 4173, host: true } }) : await createServer({ server: { port: 5173, host: true } });
if (!esPreview) await server.listen();
server.printUrls();
console.log(`\nPIN Sara: ${process.env.SARA_PIN} · PIN admin: ${process.env.ADMIN_PIN} · Panel: /admin`);
if (process.env.FECHA_SIMULADA) console.log(`Fecha simulada: ${process.env.FECHA_SIMULADA}`);
