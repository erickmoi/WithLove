// Banco de ideas inicial. Erick puede agregar las suyas y ocultar las que no quiera desde el panel.
// Lo que va entre [corchetes] lo completa Erick con algo de ustedes.

export const RETOS = [
  // Preguntas de recuerdo
  { id: 'r-primera-cita', tipo: 'pregunta', titulo: 'Nuestra primera cita', pregunta: '¿Dónde fue nuestra primera cita?', ayuda: 'El nombre del lugar, con variantes (ej. "la pupusería", "pupuseria").', pista: 'Empieza con la letra [_]', dificultad: 1 },
  { id: 'r-primer-beso', tipo: 'pregunta', titulo: 'El primer beso', pregunta: '¿Dónde nos dimos nuestro primer beso?', ayuda: 'El lugar exacto, en pocas palabras.', pista: 'Fue cerca de [pista]', dificultad: 2 },
  { id: 'r-fecha-novios', tipo: 'pregunta', titulo: 'Nuestra fecha', pregunta: '¿En qué fecha nos hicimos novios?', ayuda: 'La fecha escrita de varias formas (ej. "10 de diciembre" y en números).', pista: 'Piensa en el día que empezó todo', dificultad: 1 },
  { id: 'r-primera-peli', tipo: 'pregunta', titulo: 'Primera película', pregunta: '¿Cuál fue la primera película que vimos juntos?', ayuda: 'El título y cómo lo diría ella (en español o inglés).', pista: 'Era de [género]', dificultad: 2 },
  { id: 'r-apodo', tipo: 'pregunta', titulo: 'Tu apodo', pregunta: '¿Cómo te digo cuando estoy de buen humor?', ayuda: 'El apodo y sus variantes.', pista: '', dificultad: 1 },
  { id: 'r-comida', tipo: 'pregunta', titulo: 'Nuestra comida', pregunta: '¿Qué pedimos siempre cuando no sabemos qué comer?', ayuda: 'La comida o el lugar.', pista: '', dificultad: 1 },
  { id: 'r-primer-mensaje', tipo: 'pregunta', titulo: 'Primer mensaje', pregunta: '¿Qué fue lo primero que te escribí?', ayuda: 'Una o dos palabras clave del mensaje.', pista: 'Tenía un emoji de [emoji]', dificultad: 3 },
  { id: 'r-lugar-favorito', tipo: 'pregunta', titulo: 'Nuestro lugar', pregunta: '¿Cuál es nuestro lugar favorito para pasear?', ayuda: 'El nombre del lugar.', pista: '', dificultad: 1 },
  { id: 'r-cancion', tipo: 'pregunta', titulo: 'Nuestra canción', pregunta: '¿Cuál es nuestra canción?', ayuda: 'El nombre de la canción (y el artista como otra respuesta).', pista: 'La canta [artista]', dificultad: 1 },
  { id: 'r-frase', tipo: 'pregunta', titulo: 'Mi frase típica', pregunta: 'Completa mi frase típica: “[inicio de tu frase]…”', ayuda: 'El final de la frase.', pista: '', dificultad: 2 },
  { id: 'r-primer-viaje', tipo: 'pregunta', titulo: 'Primer viaje', pregunta: '¿A dónde fue nuestro primer viaje juntos?', ayuda: 'El lugar.', pista: 'Llegamos en [cómo llegaron]', dificultad: 1 },
  { id: 'r-primer-regalo', tipo: 'pregunta', titulo: 'Primer regalo', pregunta: '¿Qué fue lo primero que te regalé?', ayuda: 'El objeto en una o dos palabras.', pista: '', dificultad: 2 },
  { id: 'r-adivinanza', tipo: 'pregunta', titulo: 'Adivinanza nuestra', pregunta: '[Escribe una adivinanza cuya respuesta sea algo de ustedes]', ayuda: 'La respuesta de la adivinanza.', pista: '', dificultad: 3 },
  // Opción múltiple
  { id: 'r-te-amo', tipo: 'opciones', titulo: '¿Quién lo dijo primero?', pregunta: '¿Quién dijo “te amo” primero?', opciones: ['Yo', 'Tú', 'Al mismo tiempo'], ayuda: 'Marca la correcta.', dificultad: 1 },
  { id: 'r-dias-juntos', tipo: 'opciones', titulo: 'Días juntos', pregunta: '¿Cuántos días cumplimos juntos este 10 de diciembre?', opciones: ['365', '730', '1000'], correcta: 1, ayuda: 'Calcula los días desde su fecha y pon la correcta.', dificultad: 2 },
  { id: 'r-verdad-mentira', tipo: 'opciones', titulo: 'Verdadero o falso', pregunta: 'Verdadero o falso: [un dato curioso de ustedes]', opciones: ['Verdadero', 'Falso'], ayuda: 'Marca la correcta.', dificultad: 2 },
  { id: 'r-que-llevaba', tipo: 'opciones', titulo: 'El día que nos conocimos', pregunta: '¿Qué color llevaba yo el día que nos conocimos?', opciones: ['[Color 1]', '[Color 2]', '[Color 3]'], ayuda: 'Cambia las opciones y marca la correcta.', dificultad: 3 },
  { id: 'r-emoji', tipo: 'opciones', titulo: 'Nuestro emoji', pregunta: '¿Cuál es el emoji que más te mando?', opciones: ['❤️', '🥺', '😂', '🙈'], ayuda: 'Ajusta los emojis y marca el correcto.', dificultad: 1 },
  { id: 'r-quien-mas', tipo: 'opciones', titulo: '¿Quién es más…?', pregunta: '¿Quién de los dos es más [dormilón / celoso / chistoso]?', opciones: ['Yo', 'Tú', 'Empate'], ayuda: 'Cualquier respuesta puede ser la “correcta” para reírse.', dificultad: 1 },
  // Código del regalo físico
  { id: 'r-almohada', tipo: 'codigo', titulo: 'Bajo la almohada', pregunta: 'El código está escrito en una tarjetita debajo de tu almohada.', ayuda: 'El código de la tarjeta (ej. AMOR10).', pista: 'Revisa bien la funda 😉', dificultad: 1 },
  { id: 'r-flores', tipo: 'codigo', titulo: 'Entre las flores', pregunta: 'Busca la tarjetita escondida entre las flores.', ayuda: 'El código de la tarjeta.', pista: '', dificultad: 1 },
  { id: 'r-caja', tipo: 'codigo', titulo: 'Dentro de la caja', pregunta: 'El código está dentro de la caja que te di hoy.', ayuda: 'El código escrito dentro de la caja.', pista: 'Mira debajo del papel', dificultad: 1 },
  { id: 'r-bolso', tipo: 'codigo', titulo: 'En tu bolso', pregunta: 'Revisa el bolsillo pequeño de tu bolso.', ayuda: 'El código del papelito.', pista: '', dificultad: 1 },
  { id: 'r-beso', tipo: 'codigo', titulo: 'Código por un beso', pregunta: 'Hoy el código te lo digo yo… a cambio de un beso.', ayuda: 'El código que le dirás en persona.', pista: '', dificultad: 1 },
  { id: 'r-busqueda', tipo: 'codigo', titulo: 'Búsqueda del tesoro', pregunta: 'Sigue las pistas por la casa: la primera está en [lugar].', ayuda: 'El código de la última pista.', pista: '', dificultad: 3 },
  // Escríbeme
  { id: 'r-recuerdo-ano', tipo: 'escribeme', titulo: 'Recuerdo del año', pregunta: 'Cuéntame tu recuerdo favorito de nosotros este año.', dificultad: 1 },
  { id: 'r-deseo-2027', tipo: 'escribeme', titulo: 'Deseo 2027', pregunta: 'Escribe un deseo para nosotros en 2027.', dificultad: 1 },
  { id: 'r-tres-cosas', tipo: 'escribeme', titulo: 'Tres cosas', pregunta: 'Escribe 3 cosas que te gustan de mí.', dificultad: 1 },
  { id: 'r-cita-sueno', tipo: 'escribeme', titulo: 'Cita soñada', pregunta: 'Describe tu cita soñada (puede que se haga realidad 👀).', dificultad: 1 },
  { id: 'r-cancion-ella', tipo: 'escribeme', titulo: 'Tu canción', pregunta: '¿Qué canción te recuerda a mí y por qué?', dificultad: 1 },
  { id: 'r-promesa', tipo: 'escribeme', titulo: 'Una promesa', pregunta: 'Escríbeme una promesa para el próximo año.', dificultad: 1 },
  { id: 'r-pelicula-plan', tipo: 'escribeme', titulo: 'Elige la película', pregunta: '¿Qué película quieres ver en nuestra noche de películas?', dificultad: 1 },
  // Sin reto
  { id: 'r-sin-reto', tipo: 'ninguno', titulo: 'Solo romper el sello', pregunta: '', ayuda: 'Ideal para días especiales o cuando el regalo es la sorpresa.', dificultad: 0 },
];

export const REGALOS = [
  // Cartas y mensajes
  { id: 'g-carta-amor', categoria: 'Cartas', titulo: 'Una carta de amor', tipo: 'Carta', costo: 'Gratis', preparar: 'Escribe una carta sincera: cómo te sientes hoy con ella y qué admiras de ella.', reto: 'r-sin-reto' },
  { id: 'g-diez-razones', categoria: 'Cartas', titulo: 'Diez razones para amarte', tipo: 'Mensaje', costo: 'Gratis', preparar: 'Escribe 10 razones, una por línea, cortas y concretas (momentos reales, no frases genéricas).', reto: 'r-tres-cosas' },
  { id: 'g-carta-futuro', categoria: 'Cartas', titulo: 'Una carta para nuestro futuro', tipo: 'Carta', costo: 'Gratis', preparar: 'Lo que sueñas construir con ella: lugares, planes, la vida que imaginas.', reto: 'r-deseo-2027' },
  { id: 'g-poema', categoria: 'Cartas', titulo: 'Un poema', tipo: 'Carta', costo: 'Gratis', preparar: 'Algo escrito por ti, sin necesidad de ser poeta. Puede ser corto.', reto: 'r-frase' },
  { id: 'g-nunca-dije', categoria: 'Cartas', titulo: 'Algo que nunca te he dicho', tipo: 'Carta', costo: 'Gratis', preparar: 'Una confesión bonita: algo que pensaste de ella y nunca le contaste.', reto: 'r-primer-mensaje' },
  { id: 'g-abrir-cuando', categoria: 'Cartas', titulo: 'Cartas para abrir cuando…', tipo: 'Físico', costo: '$', fisico: true, preparar: 'Sobres con cartas: “cuando estés triste”, “cuando me extrañes”, “cuando estés estresada”…', pistaFisica: 'Están en [lugar], atadas con un lazo.', reto: 'r-caja' },
  { id: 'g-audio', categoria: 'Cartas', titulo: 'Un audio para ti', tipo: 'Audio', costo: 'Gratis', preparar: 'Graba una nota de voz de 1–2 minutos diciéndole lo que sientes. Súbela como audio.', reto: 'r-apodo' },
  // Música
  { id: 'g-nuestra-cancion', categoria: 'Música', titulo: 'Nuestra canción', tipo: 'Canción', costo: 'Gratis', preparar: 'Enlace a la canción en Spotify/YouTube y un mensaje de por qué te recuerda a ella.', reto: 'r-cancion' },
  { id: 'g-playlist', categoria: 'Música', titulo: 'Nuestra playlist', tipo: 'Canción', costo: 'Gratis', preparar: 'Una playlist con canciones de su historia; en el mensaje explica 3 de ellas.', reto: 'r-cancion-ella' },
  { id: 'g-cancion-tuya', categoria: 'Música', titulo: 'Una canción cantada por mí', tipo: 'Audio', costo: 'Gratis', preparar: 'Grábate cantando o tocando su canción favorita (aunque salga chistoso).', reto: 'r-sin-reto' },
  // Fotos y recuerdos
  { id: 'g-recuerdo', categoria: 'Fotos', titulo: 'Un recuerdo', tipo: 'Fotografía', costo: 'Gratis', preparar: 'Una foto de ustedes y la historia de ese momento.', reto: 'r-lugar-favorito' },
  { id: 'g-antes-ahora', categoria: 'Fotos', titulo: 'Nuestra primera foto y la última', tipo: 'Fotografía', costo: 'Gratis', preparar: 'La primera foto juntos y una reciente, con lo que cambió (y lo que no).', reto: 'r-dias-juntos' },
  { id: 'g-linea-tiempo', categoria: 'Fotos', titulo: 'Nuestra historia en 10 fotos', tipo: 'Fotografía', costo: 'Gratis', preparar: 'Diez fotos en orden, con una frase para cada una en el mensaje.', reto: 'r-primer-viaje' },
  { id: 'g-mini-album', categoria: 'Fotos', titulo: 'Un mini álbum', tipo: 'Físico', costo: '$$', fisico: true, preparar: 'Imprime sus mejores fotos y ármalo en un álbum pequeño.', pistaFisica: 'Te lo entrego hoy en persona 📸', reto: 'r-caja' },
  { id: 'g-foto-marco', categoria: 'Fotos', titulo: 'Una foto enmarcada', tipo: 'Físico', costo: '$', fisico: true, preparar: 'Su foto favorita de ustedes, impresa y en un marco bonito.', pistaFisica: 'Busca en [lugar].', reto: 'r-que-llevaba' },
  // Experiencias y vales
  { id: 'g-cita-aniversario', categoria: 'Experiencias', titulo: 'Nuestra cita especial', tipo: 'Aniversario', costo: '$$', preparar: 'Cena o salida para celebrar el aniversario. Reserva con tiempo.', reto: 'r-fecha-novios' },
  { id: 'g-vale-masaje', categoria: 'Experiencias', titulo: 'Vale por un masaje', tipo: 'Vale', costo: 'Gratis', preparar: 'Un vale canjeable cuando ella quiera. Escribe las “condiciones” con humor.', reto: 'r-beso' },
  { id: 'g-vale-cita', categoria: 'Experiencias', titulo: 'Vale por una cita sorpresa', tipo: 'Vale', costo: '$', preparar: 'Tú planeas todo; ella solo elige el día.', reto: 'r-cita-sueno' },
  { id: 'g-vale-si', categoria: 'Experiencias', titulo: 'Vale por un “sí”', tipo: 'Vale', costo: 'Gratis', preparar: 'Un “sí” a lo que ella pida (dentro de lo razonable 😄).', reto: 'r-quien-mas' },
  { id: 'g-peliculas', categoria: 'Experiencias', titulo: 'Noche de películas', tipo: 'Experiencia', costo: '$', preparar: 'Ella elige la película; tú preparas cobijas, snacks y luces.', reto: 'r-pelicula-plan' },
  { id: 'g-picnic', categoria: 'Experiencias', titulo: 'Un picnic juntos', tipo: 'Experiencia', costo: '$', preparar: 'Una salida con sus comidas favoritas. Revisa el clima.', reto: 'r-comida' },
  { id: 'g-desayuno', categoria: 'Experiencias', titulo: 'Desayuno en la cama', tipo: 'Experiencia', costo: '$', preparar: 'Prepara su desayuno favorito y llévaselo.', reto: 'r-sin-reto' },
  { id: 'g-cocinar', categoria: 'Experiencias', titulo: 'Cocinemos juntos', tipo: 'Experiencia', costo: '$', preparar: 'Elige una receta nueva y compren los ingredientes juntos.', reto: 'r-comida' },
  { id: 'g-sin-celular', categoria: 'Experiencias', titulo: 'Una tarde sin celulares', tipo: 'Experiencia', costo: 'Gratis', preparar: 'Una tarde solo para ustedes: juegos de mesa, caminar, conversar.', reto: 'r-recuerdo-ano' },
  { id: 'g-proximo-viaje', categoria: 'Experiencias', titulo: 'Nuestro próximo viaje', tipo: 'Experiencia', costo: '$$', preparar: 'Propón un destino con fotos y un pequeño plan.', reto: 'r-primer-viaje' },
  // Físicos
  { id: 'g-flores', categoria: 'Físicos', titulo: 'Flores para ti', tipo: 'Físico', costo: '$', fisico: true, preparar: 'Un ramo de sus flores favoritas, con una tarjetita con el código.', pistaFisica: 'Te esperan en [lugar] 💐', reto: 'r-flores' },
  { id: 'g-dulce', categoria: 'Físicos', titulo: 'Tu dulce favorito', tipo: 'Físico', costo: '$', fisico: true, preparar: 'Chocolates, postre o algo que le encante.', pistaFisica: 'Revisa [lugar] 🍫', reto: 'r-bolso' },
  { id: 'g-joyita', categoria: 'Físicos', titulo: 'Una joyita', tipo: 'Físico', costo: '$$', fisico: true, preparar: 'Collar, pulsera o accesorio para conservar.', pistaFisica: 'Te lo doy en persona ✨', reto: 'r-beso' },
  { id: 'g-perfume', categoria: 'Físicos', titulo: 'Un perfume', tipo: 'Físico', costo: '$$', fisico: true, preparar: 'Una fragancia que te guste en ella.', pistaFisica: 'Está en [lugar].', reto: 'r-caja' },
  { id: 'g-consentirte', categoria: 'Físicos', titulo: 'Un día para consentirte', tipo: 'Físico', costo: '$$', fisico: true, preparar: 'Kit de cuidado personal (mascarillas, crema, velas) o una experiencia relajante.', pistaFisica: 'Busca en [lugar] 🛁', reto: 'r-almohada' },
  { id: 'g-personalizado', categoria: 'Físicos', titulo: 'Algo personalizado', tipo: 'Físico', costo: '$$', fisico: true, preparar: 'Un accesorio con sus iniciales o una fecha especial (pídelo con días de anticipación).', pistaFisica: 'Te lo entrego hoy.', reto: 'r-fecha-novios' },
  { id: 'g-misteriosa', categoria: 'Físicos', titulo: 'Una sorpresa misteriosa', tipo: 'Físico', costo: '$$', fisico: true, preparar: 'Una caja que no sepa qué contiene hasta abrirla.', pistaFisica: 'Busca la caja en [lugar].', reto: 'r-busqueda' },
  { id: 'g-pijamas', categoria: 'Físicos', titulo: 'Pijamas navideñas a juego', tipo: 'Físico', costo: '$', fisico: true, preparar: 'Pijamas o calcetines navideños iguales para los dos.', pistaFisica: 'Están en [lugar] 🎄', reto: 'r-quien-mas' },
  { id: 'g-taza', categoria: 'Físicos', titulo: 'Nuestra taza', tipo: 'Físico', costo: '$', fisico: true, preparar: 'Una taza con una foto o frase de ustedes.', pistaFisica: 'Revisa la cocina ☕', reto: 'r-almohada' },
  // Digitales
  { id: 'g-cielo', categoria: 'Digitales', titulo: 'Nuestro cielo', tipo: 'Digital', costo: 'Gratis', preparar: 'Imagen del cielo estrellado de su fecha especial (o enlace a Our Sky) con un mensaje.', reto: 'r-fecha-novios' },
  { id: 'g-ilustracion', categoria: 'Digitales', titulo: 'Nuestra ilustración', tipo: 'Digital', costo: '$', preparar: 'Un retrato ilustrado de ustedes dos (encárgalo con una semana de anticipación).', reto: 'r-sin-reto' },
  { id: 'g-pelicula', categoria: 'Digitales', titulo: 'Nuestra película', tipo: 'Video', costo: 'Gratis', preparar: 'Un video con fotos y clips de ustedes. Si pesa más de 24 MB, súbelo a YouTube oculto y pon el enlace.', reto: 'r-primera-peli' },
  { id: 'g-video-amigos', categoria: 'Digitales', titulo: 'Mensajes de tus personas favoritas', tipo: 'Video', costo: 'Gratis', preparar: 'Pide a familia y amigos un video corto para ella y únelos.', reto: 'r-sin-reto' },
  { id: 'g-fondo', categoria: 'Digitales', titulo: 'Un fondo de pantalla nuestro', tipo: 'Digital', costo: 'Gratis', preparar: 'Diseña un fondo para su celular con una foto o frase de ustedes.', reto: 'r-emoji' },
  // Días especiales
  { id: 'g-navidad', categoria: 'Especiales', titulo: 'Feliz Navidad', tipo: 'Navidad', costo: '$$', fisico: true, preparar: 'Tu regalo principal de Navidad, una carta y una foto de ustedes en diciembre.', pistaFisica: 'Está bajo el árbol 🎄', reto: 'r-sin-reto' },
  { id: 'g-ano-nuevo', categoria: 'Especiales', titulo: 'Feliz año nuevo', tipo: 'Año nuevo', costo: 'Gratis', preparar: 'Una lista de metas y sueños para los dos en 2027.', reto: 'r-deseo-2027' },
  { id: 'g-gran-final', categoria: 'Especiales', titulo: 'La última sorpresa', tipo: 'Gran final', costo: '$$', fisico: true, preparar: 'Una carta especial, un regalo importante y una promesa para seguir construyendo su historia.', pistaFisica: '[Dónde la espera la última sorpresa]', reto: 'r-promesa' },
];
