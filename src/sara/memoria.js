// Antes se guardaba aquí qué partes de cada día ya se habían abierto (sobres, uvas, premios…).
// Ahora no se guarda nada: cada vez que Sara vuelve a abrir un día, las animaciones empiezan de nuevo.
// Lo que ella elige o envía (vales, deseos, respuestas) sí queda guardado en el servidor.
export const memoria = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
