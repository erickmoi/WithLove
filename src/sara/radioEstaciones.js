// Estaciones de "Radio Sara" (2 ene) con los audios de Erick, ya limpios, guardados dentro de la app.
// Si en el panel se agregan estaciones al día de la radio, se usan esas en lugar de estas.
const BASE = '/r-412a30813875';
export const ESTACIONES_RADIO = [
  { nombre: 'Radio Sara, al aire', relacion: '88.1 · Apertura', mensaje: 'La única estación que transmite solo para ti.', media: `${BASE}/01.m4a`, tipo: 'audio' },
  { nombre: 'Radio Buenos Días', relacion: '92.3 · Para cuando despiertes', mensaje: 'Para que empieces el día sonriendo.', media: `${BASE}/02.m4a`, tipo: 'audio' },
  { nombre: 'Estación Recuerdos', relacion: '94.7 · Nuestra historia', mensaje: 'Rebobinemos un ratito.', media: `${BASE}/03.m4a`, tipo: 'audio' },
  { nombre: 'Confesiones de medianoche', relacion: '101.5 · Para cuando no estoy cerca', mensaje: 'Lo que siento cuando no estás.', media: `${BASE}/04.m4a`, tipo: 'audio' },
  { nombre: 'Noticiero Gatuno', relacion: '103.3 · Noticias de los michis', mensaje: 'Últimas noticias desde la casa: Draco, Niebla y Neca.', media: `${BASE}/05.m4a`, tipo: 'audio' },
  { nombre: 'Radio Corazón', relacion: '105.9 · Lo que nunca te digo', mensaje: 'Lo que a veces me cuesta decir.', media: `${BASE}/06.m4a`, tipo: 'audio' },
  { nombre: 'Fin de la transmisión', relacion: '107.7 · Despedida', mensaje: 'Gracias por sintonizar. Esta estación no cierra nunca.', media: `${BASE}/07.m4a`, tipo: 'audio' },
];
