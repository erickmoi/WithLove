import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from './ui.jsx';
import SaraApp from './sara/SaraApp.jsx';
import '@fontsource/gloock/400.css';
import '@fontsource/shantell-sans/500.css';
import '@fontsource/shantell-sans/700.css';
import '@fontsource/cherry-bomb-one/400.css';
import '@fontsource/uncial-antiqua/400.css';
import '@fontsource/italiana/400.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/atkinson-hyperlegible/400-italic.css';
import '@fontsource/parisienne/400.css';
import '@fontsource/pinyon-script/400.css';
import '@fontsource/fraunces/400-italic.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import '@fontsource/young-serif/400.css';
import '@fontsource/marcellus/400.css';
import '@fontsource/shrikhand/400.css';
import '@fontsource/gochi-hand/400.css';
import '@fontsource/limelight/400.css';
import '@fontsource/bungee/400.css';
// Títulos de cada día (una letra distinta según la ocasión)
import '@fontsource/homemade-apple/400.css';
import '@fontsource/yesteryear/400.css';
import '@fontsource/varela-round/400.css';
import '@fontsource/cinzel/600.css';
import '@fontsource/mountains-of-christmas/700.css';
import '@fontsource/great-vibes/400.css';
import '@fontsource/gaegu/400.css';
import '@fontsource/gaegu/700.css';
import '@fontsource/sniglet/800.css';
import '@fontsource/klee-one/400.css';
import '@fontsource/fascinate/400.css';
import '@fontsource/bodoni-moda/700-italic.css';
import '@fontsource/bodoni-moda/400-italic.css';
import '@fontsource/gloock/400.css';
import '@fontsource/share-tech-mono/400.css';
import '@fontsource/klee-one/600.css';
import '@fontsource/rozha-one/400.css';
import '@fontsource/special-elite/400.css';
import '@fontsource/nothing-you-could-do/400.css';
import '@fontsource/bricolage-grotesque/800.css';
import '@fontsource/sacramento/400.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import './styles.css';

// El panel se carga aparte: su código no llega al celular de Sara.
const Admin = lazy(() => import('./admin/Admin.jsx'));
const esAdmin = location.pathname.startsWith('/admin');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      {esAdmin ? <Suspense fallback={null}><Admin /></Suspense> : <SaraApp />}
    </ToastProvider>
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}

// Si publicamos una versión nueva mientras la app estaba abierta (pasa mucho en el iPhone),
// al volver a la app revisa y recarga para no quedarse con el código viejo.
async function revisarVersion() {
  try {
    const html = await fetch('/', { cache: 'no-store' }).then((r) => r.text());
    const nuevo = html.match(/assets\/index-[\w-]+\.js/)?.[0];
    const actual = [...document.scripts].map((s) => s.src).find((s) => /assets\/index-/.test(s));
    if (nuevo && actual && !actual.includes(nuevo)) location.reload();
  } catch { /* sin conexión: seguimos con lo que hay */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') revisarVersion(); });
setInterval(revisarVersion, 10 * 60 * 1000);
