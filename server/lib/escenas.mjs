// Días con escena hecha por Claude. Si Erick todavía no escribió el contenido,
// se usa este texto de base para que la animación nunca se vea vacía.
export const ESCENAS_CLAUDE = {
  9: {
    titulo: 'Noche de cine', tipo: 'Experiencia', ambiente: 'cine',
    mensaje: 'Película: La que tú elijas\nHora: 7:30 p. m.\nHoy la pantalla grande es nuestra. Palomitas grandes, tu bebida favorita y mi mano para cuando dé miedo (o para cuando no).\nTú eliges la película; yo solo pongo el abrazo.',
  },
  10: {
    titulo: 'Gracias', tipo: 'Carta', ambiente: 'gracias',
    mensaje: 'Mi amor:\nHoy no hay regalo envuelto, hay algo que te debo decir más seguido.\n---\n1. Gracias por cuidarme cuando ni yo me cuido\n2. Gracias por tu paciencia en mis días difíciles\n3. Gracias por reírte de mis chistes malos\n4. Gracias por creer en mis ideas locas\n5. Gracias por hacer de cualquier lugar un hogar\n6. Gracias por cada abrazo que llega justo a tiempo\n7. Gracias por elegirnos, incluso cuando es difícil\n8. Gracias por ser tú',
  },
};

// Completa lo que falte de un día con escena de Claude (sin pisar nada de lo que Erick escribió).
export function conEscena(d) {
  const e = d && ESCENAS_CLAUDE[d.n];
  if (!e) return d;
  return {
    ...d,
    titulo: d.titulo || e.titulo,
    tipo: d.tipo || e.tipo,
    ambiente: d.ambiente || e.ambiente,
    regalo: { ...(d.regalo || {}), mensaje: d.regalo?.mensaje || e.mensaje },
  };
}
