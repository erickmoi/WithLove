// Las cartas de "Ábrelo cuando…": cada emoción con su color, su clima y una carta sugerida
export const EMOCIONES = [
  { id: 'triste', cuando: 'cuando estés triste', emoji: '🌧️', color: '#5b7db1', clima: 'lluvia', accion: 'Que salga el sol',
    sugerida: 'Si estás leyendo esto es porque hoy pesa un poquito más. Está bien estar triste; no tienes que fingir que no.\nQuiero que sepas que no estás sola: aunque no esté a tu lado ahora, te estoy abrazando desde donde esté.\nLlámame, escríbeme o solo mándame un corazón. Voy a llegar.' },
  { id: 'enojada', cuando: 'cuando estés enojada', emoji: '⛈️', color: '#c8553d', clima: 'tormenta', accion: 'Soplar las nubes',
    sugerida: 'Respira. Una vez, dos, tres.\nTienes derecho a estar enojada, y si es conmigo, aquí estoy para escucharte, no para ganar.\nCuando estés lista, hablamos. Mientras tanto: te quiero igual de mucho, aunque ahorita quieras lanzarme un zapato.' },
  { id: 'feliz', cuando: 'cuando estés feliz', emoji: '☀️', color: '#e0a526', clima: 'sol', accion: 'Lanzar confeti',
    sugerida: '¡Qué bonito que estés feliz! Ojalá yo esté a tu lado viendo esa sonrisa.\nGuarda este momento, cuéntamelo todo con detalles y vamos a celebrarlo como se debe.\nTu felicidad es de mis cosas favoritas del mundo.' },
  { id: 'extranas', cuando: 'cuando me extrañes', emoji: '🌙', color: '#7a5c99', clima: 'luna', accion: 'Mandarme un abrazo',
    sugerida: 'Yo también te extraño. Siempre, aunque sea poquito tiempo.\nCierra los ojos y piensa en nuestro último abrazo: ese sigue contando.\nY ahora mismo, escríbeme. Te prometo que estoy pensando en ti.' },
  { id: 'estresada', cuando: 'cuando estés estresada', emoji: '🍃', color: '#3f8f6b', clima: 'hojas', accion: 'Respirar conmigo',
    sugerida: 'Para un momento. Lo que tengas pendiente puede esperar cinco minutos.\nEres capaz, ya lo has demostrado mil veces, y esta vez no va a ser la excepción.\nUna cosa a la vez. Yo creo en ti, incluso los días en que a ti te cuesta.' },
  { id: 'dormir', cuando: 'cuando no puedas dormir', emoji: '✨', color: '#3b3f7a', clima: 'noche', accion: 'Contar ovejitas',
    sugerida: 'Shhh… apaga un ratito la cabeza.\nImagina que estoy a tu lado, que te abrazo por la espalda y que todo lo de mañana ya está resuelto.\nRespira lento. Buenas noches, mi amor. Mañana va a ser un buen día.' },
  { id: 'dudes', cuando: 'cuando dudes de ti', emoji: '🌟', color: '#b5487a', clima: 'brillo', accion: 'Ver lo que yo veo',
    sugerida: 'Te voy a decir lo que yo veo cuando te miro: alguien inteligente, valiente, bonita por dentro y por fuera, y mucho más fuerte de lo que cree.\nNo le creas a esa voz que te dice que no puedes. Créeme a mí.' },
  { id: 'otra', cuando: 'cuando lo necesites', emoji: '💌', color: '#8f5a3c', clima: 'corazones', accion: 'Un abrazo más',
    sugerida: '' },
];
export const emocionDe = (id) => EMOCIONES.find((e) => e.id === id) || EMOCIONES[EMOCIONES.length - 1];
