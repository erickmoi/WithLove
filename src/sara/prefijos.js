// Separa del mensaje las líneas "Prefijo: …" (listas editables desde el panel) y deja el resto como nota
export function partirPrefijos(texto = '', prefijos = []) {
  const items = Object.fromEntries(prefijos.map((p) => [p, []]));
  const nota = [];
  String(texto).split('\n').forEach((l) => {
    const p = prefijos.find((x) => new RegExp(`^\\s*${x}\\s*:`, 'i').test(l));
    if (p) { const v = l.slice(l.indexOf(':') + 1).trim(); if (v) items[p].push(v); } else nota.push(l);
  });
  return { ...items, nota: nota.join('\n').trim() };
}
// "🎁 Texto | detalle" → { emoji, texto, detalle }
export function conEmoji(linea, emojiPorDefecto = '✨') {
  const [cab, ...resto] = String(linea).split('|');
  const m = cab.trim().match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f)+)\s*(.*)$/u);
  return { emoji: m && m[2] ? m[1] : emojiPorDefecto, texto: (m && m[2] ? m[2] : cab).trim(), detalle: resto.join('|').trim() };
}
