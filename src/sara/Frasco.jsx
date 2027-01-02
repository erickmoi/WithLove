import { useState } from 'react';
import { Lock, Send, Sparkles } from 'lucide-react';
import { sonidoTic, sonidoPop, sonidoPapel, sonidoAcierto, sonidoCampanas } from './sonido.js';
import { partirPrefijos } from './prefijos.js';

// ===== Día 25 · 3 ene · Frasco de lo que me encantó de 2026 + cápsula del tiempo para 2028 =====

export const MOMENTOS_DEFECTO = [
  'Cuando nos reímos tanto que nos dolió la panza',
  'Tu cara cuando probaste algo rico por primera vez',
  'Los domingos sin prisa contigo',
  'Cada vez que me dijiste "te amo" sin razón',
  'Verte lograr lo que te propusiste',
  'Nuestras pláticas largas de noche',
  'Cómo cuidas a tus michis',
  'Tu abrazo después de un día pesado',
  'Las canciones que cantamos a todo pulmón en el carro',
  'Saber que, pase lo que pase, nos tenemos',
];
export const partirFrasco = (texto) => {
  const r = partirPrefijos(texto, ['Momento']);
  return { momentos: r.Momento.length ? r.Momento : MOMENTOS_DEFECTO, nota: r.nota };
};

const PAPELES = ['#ffd6d6', '#ffe8a8', '#cdeccf', '#cfe2ff', '#e6d4ff', '#ffd9b8', '#c8f0ea', '#fbd3ec'];

function leer(pedido = '') {
  const r = { suyo: '', carta: '', palabra: '' };
  pedido.split(' || ').forEach((p) => {
    if (p.startsWith('Me encantó: ')) r.suyo = p.slice(12);
    if (p.startsWith('Para la Sara de 2028: ')) r.carta = p.slice(22);
    if (p.startsWith('Palabra: ')) r.palabra = p.slice(9);
  });
  return r;
}

export default function FrascoCapsula({ momentos = MOMENTOS_DEFECTO, canje, onCanjear, vistaPrevia }) {
  const previo = leer(canje?.pedido);
  const [sacados, setSacados] = useState(0);
  const [agitando, setAgitando] = useState(false);
  const [volando, setVolando] = useState(-1);
  const [suyo, setSuyo] = useState(previo.suyo);
  const [suyoDentro, setSuyoDentro] = useState(!!previo.suyo);
  const [carta, setCarta] = useState(previo.carta);
  const [palabra, setPalabra] = useState(previo.palabra);
  const [fase, setFase] = useState(canje?.pedido ? 'enterrada' : 'abierta');
  const [error, setError] = useState('');
  const quedan = momentos.length - sacados;

  function sacudir() {
    if (agitando) return;
    setAgitando(true); sonidoPapel(); navigator.vibrate?.([10, 30, 10, 30]);
    setTimeout(() => {
      setAgitando(false);
      if (sacados < momentos.length) { setVolando(sacados); setSacados((s) => s + 1); sonidoPop(sacados % 8); setTimeout(() => setVolando(-1), 900); }
      else sonidoCampanas();
    }, 520);
  }
  function meterSuyo() {
    if (!suyo.trim()) return;
    sonidoPapel(); setTimeout(() => sonidoPop(3), 300); setSuyoDentro(true);
  }
  async function sellar() {
    setError('');
    const pedido = [suyo.trim() && `Me encantó: ${suyo.trim().replace(/ \|\| /g, ', ')}`, carta.trim() && `Para la Sara de 2028: ${carta.trim().replace(/ \|\| /g, ', ')}`, palabra.trim() && `Palabra: ${palabra.trim()}`].filter(Boolean).join(' || ');
    setFase('cerrando'); sonidoTic(); navigator.vibrate?.(20);
    try { await onCanjear({ pedido, cambiar: true }); } catch (e) { setError(e.message); setFase('abierta'); return; }
    setTimeout(() => { sonidoAcierto(); setFase('enterrando'); }, 1500);
    setTimeout(() => { sonidoCampanas(); setFase('enterrada'); }, 3300);
  }

  return (
    <div className="frasco-dia">
      {/* ---------- El frasco ---------- */}
      <section className="frasco-zona">
        <p className="frasco-titulo">Lo que me encantó de 2026</p>
        <p className="frasco-sub">{quedan > 0 ? `Sacude el frasco · quedan ${quedan} papelitos` : 'Ya sacaste todos… ahora te toca a ti 💛'}</p>
        <button className={`frasco ${agitando ? 'agitando' : ''}`} onClick={sacudir} aria-label={quedan > 0 ? 'Sacudir el frasco para sacar un papelito' : 'Frasco vacío'}>
          <svg viewBox="0 0 160 200" aria-hidden="true">
            <defs><linearGradient id="vidrioF" x1="0" x2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".55" /><stop offset=".35" stopColor="#e8f6ff" stopOpacity=".2" /><stop offset="1" stopColor="#ffffff" stopOpacity=".45" /></linearGradient></defs>
            <rect x="46" y="8" width="68" height="22" rx="5" fill="#c98f5a" /><rect x="46" y="14" width="68" height="4" fill="#a8733f" />
            <path d="M40 30h80v12c14 8 22 20 22 38v90a22 22 0 0 1-22 22H40a22 22 0 0 1-22-22V80c0-18 8-30 22-38z" fill="url(#vidrioF)" stroke="#b7d3e0" strokeWidth="2.5" />
            {PAPELES.concat(PAPELES).slice(0, Math.max(0, quedan + 2)).map((c, i) => (
              <rect key={i} className="papel-frasco" x={34 + (i * 23) % 86} y={180 - Math.floor(i / 4) * 16 - (i % 3) * 3} width="20" height="12" rx="2" fill={c} transform={`rotate(${(i * 37) % 50 - 25} ${44 + (i * 23) % 86} ${186 - Math.floor(i / 4) * 16})`} />
            ))}
            {suyoDentro && <rect className="papel-suyo" x="70" y="120" width="22" height="13" rx="2" fill="#ff8fa3" transform="rotate(-12 81 126)" />}
            <path d="M34 56c4-8 10-12 16-14" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" fill="none" />
            <rect x="56" y="100" width="48" height="26" rx="4" fill="#fffaf0" stroke="#e5d5bf" />
            <text x="80" y="117" textAnchor="middle" fontSize="11" fill="#8a5a3a" fontFamily="'Shantell Sans', sans-serif" fontWeight="700">2026 ♥</text>
          </svg>
          {volando >= 0 && <span className="papel-vuela" style={{ '--c': PAPELES[volando % PAPELES.length] }} aria-hidden="true" />}
        </button>
        <ol className="momentos">
          {momentos.slice(0, sacados).map((m, i) => (
            <li key={i} className="momento" style={{ '--c': PAPELES[i % PAPELES.length], '--r': `${(i % 2 ? 1 : -1) * (1 + (i % 3))}deg` }}>{m}</li>
          ))}
        </ol>
        {(sacados >= Math.min(3, momentos.length)) && (
          <div className="tu-papelito">
            <p className="frasco-mini">Tu turno: ¿qué fue lo que más te encantó de 2026?</p>
            {suyoDentro ? <p className="suyo-listo">📝 “{suyo}” ya está en el frasco</p> : (
              <>
                <textarea className="input papel-input" rows={2} maxLength={200} value={suyo} onChange={(e) => setSuyo(e.target.value)} placeholder="Lo que más me encantó fue…" />
                <button className="btn btn-frasco" disabled={!suyo.trim()} onClick={meterSuyo}>Meterlo al frasco</button>
              </>
            )}
          </div>
        )}
      </section>

      {/* ---------- La cápsula del tiempo ---------- */}
      {(suyoDentro || fase !== 'abierta') && (
        <section className={`capsula-zona fase-${fase}`}>
          <p className="frasco-titulo">Cápsula del tiempo</p>
          <p className="frasco-sub">Se abre en enero de 2028</p>
          <div className="capsula-escena" aria-hidden="true">
            <div className="tierra"><span className="flor f1">🌷</span><span className="flor f2">🌼</span><span className="flor f3">🌸</span></div>
            <div className="capsula">
              <span className="capsula-tapa" />
              <span className="capsula-cuerpo"><i>2028</i></span>
              <span className="capsula-candado"><Lock size={16} /></span>
            </div>
          </div>
          {fase === 'abierta' && (
            <div className="capsula-form">
              <label className="campo">Un mensaje para la Sara de enero 2028
                <textarea className="input papel-input" rows={4} maxLength={800} value={carta} onChange={(e) => setCarta(e.target.value)} placeholder="Querida Sara del futuro: espero que…" />
              </label>
              <label className="campo">Una palabra para recordar este año
                <input className="input" maxLength={30} value={palabra} onChange={(e) => setPalabra(e.target.value)} placeholder="Ej.: Nosotros" />
              </label>
              <button className="btn btn-frasco ancho" disabled={!carta.trim()} onClick={sellar}><Sparkles size={16} aria-hidden="true" /> Sellar la cápsula</button>
              {error && <p className="error">{error}</p>}
              {vistaPrevia && <p className="muted" style={{ fontSize: 12, margin: '6px 0 0', textAlign: 'center' }}>Vista previa: no se guarda.</p>}
            </div>
          )}
          {fase === 'cerrando' && <p className="capsula-estado">Guardando tu mensaje… cerrando la tapa 🔒</p>}
          {fase === 'enterrando' && <p className="capsula-estado">Enterrando la cápsula con cuidado… 🌱</p>}
          {fase === 'enterrada' && (
            <div className="capsula-lista">
              <p className="capsula-sello">SELLADA · ABRIR EN ENERO 2028</p>
              <p>Tu mensaje quedó guardado. Yo lo cuido y te lo entrego dentro de un año, junto con el mío. 💌</p>
              <button className="btn btn-borde btn-chico" onClick={() => { sonidoTic(); setFase('abierta'); }}><Send size={14} aria-hidden="true" /> Cambiar lo que guardé</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
