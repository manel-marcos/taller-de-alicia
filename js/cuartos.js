'use strict';
/* Las tres habitaciones y sus muebles. El dibujo está en pintura.js; aquí, qué es cada cosa, dónde vive y a qué suena.
   Cada mueble llega con su paso de la ruta, tiene nombre y responde al tocarlo. */
const VIVO = ['#e0526e', '#f2b134', '#63b26a', '#4f9fd8', '#9a72c9', '#f08a55', '#fff1dc', '#3aa6a0'];
const NOMBRES_CUARTO = ['El Almacén', 'El Estudio', 'El Rincón'];

/** c = habitación; son = a qué suena; obra = reforma de la habitación entera; mudo = no se toca. */
const MUEBLES = {
  papel0: { n: 'Papel pintado del Almacén', c: 0, obra: 1 }, papel1: { n: 'Papel pintado del Estudio', c: 1, obra: 1 }, papel2: { n: 'Papel pintado del Rincón', c: 2, obra: 1 }, suelo: { n: 'Suelo de madera nueva', c: 1, obra: 1 },
  tarros: { n: 'Balda de tarros', c: 0, son: 'tarro' }, telas: { n: 'Rollos de tela', c: 0, son: 'hilo' }, cajas: { n: 'Cajas etiquetadas', c: 0, son: 'madera' }, bobinas: { n: 'Bobinero', c: 0, son: 'hilo' }, lavanda: { n: 'Ramos de lavanda', c: 0, son: 'papel' }, cuco: { n: 'Reloj de cuco', c: 0, son: 'cuco' }, luces: { n: 'Luces de fiesta', c: 0, son: 'luz' },
  banderines: { n: 'Banderines', c: 1, son: 'papel' }, herramientas: { n: 'Panel de herramientas', c: 1, son: 'madera', libre: 'b3' }, colores: { n: 'Rueda de color', c: 1, son: 'agua', libre: 'b5' }, libros: { n: 'Libros de labores', c: 1, son: 'hoja' }, radio: { n: 'Radio', c: 1, son: 'radio' }, maquina: { n: 'Máquina de coser', c: 1, son: 'maquina' }, botes: { n: 'Botes de pinceles', c: 1, son: 'pincel' }, flexo: { n: 'Flexo', c: 1, son: 'luz' },
  cortinas: { n: 'Cortinas', c: 2, son: 'papel' }, macetas: { n: 'Macetas del alféizar', c: 2, son: 'papel' }, farolillos: { n: 'Farolillos', c: 2, son: 'luz' }, sillon: { n: 'Sillón de leer', c: 2, son: 'fieltro' }, lampara: { n: 'Lámpara de pie', c: 2, son: 'luz' }, libreria: { n: 'Librería', c: 2, son: 'hoja' }, tocadiscos: { n: 'Tocadiscos', c: 2, son: 'disco' }, alfombra: { n: 'Alfombra de trapillo', c: 2, son: 'fieltro' }, gato: { n: 'Gato', c: 2, son: 'gato' }, gatitos: { n: 'Dos gatitos', c: 2, son: 'gatito' },
};
/** De atrás hacia delante. «|» marca dónde van las obras colgadas. */
const CAPAS = [['luces', 'lavanda', 'cuco', 'bobinas', 'cajas', 'tarros', 'telas'], ['banderines', '|', 'herramientas', 'colores', 'libros', 'radio', 'flexo', 'maquina', 'botes'], ['farolillos', 'alfombra', '|', 'cortinas', 'macetas', 'libreria', 'tocadiscos', 'lampara', 'sillon', 'gatitos', 'gato']];

/* ---------- el tiempo y la hora ---------- */
/** La partida atraviesa un año: empieza en otoño y termina en verano. */
const estacion = (p = Avance.vistos()) => p < 8 ? 'otoño' : p < 15 ? 'invierno' : p < 22 ? 'primavera' : 'verano';
/** Lo que cae al otro lado del cristal. En el encargo de lluvia, llueve. */
const cae = (p = Avance.vistos()) => Avance.sigue() === '2.3' ? 'lluvia' : { otoño: 'hojas', invierno: 'nieve', primavera: 'petalos', verano: 'motas' }[estacion(p)];
const HOJAS = ['#f0a04b', '#f4c25c', '#e07a5f'];
const NUBE = (no, tarde) => { const c = no ? '#6a6bb0' : tarde ? '#ffe6d2' : '#fffaf2'; return `<svg viewBox="0 0 60 24" aria-hidden="true">${P('M6 22Q0 22 2 15Q6 9 14 12Q18 1 30 4Q40 5 41 12Q52 8 56 16Q58 22 52 22Z', c)}${P('M6 22Q2 21 3 18Q30 22 56 17Q57 22 52 22Z', som(c, .1))}</svg>`; };

/* ---------- el gato de pie: para pasear por las habitaciones y por la mesa ---------- */
const gatoAnda = f => { const a = '#eea45c', b = '#d07a3a', o = '#8a4a3a', pata = (x, y) => L(`M${x} 32L${y} 44`, o, 7) + L(`M${x} 32L${y} 43.4`, luz(a, .12), 4.8); return `<svg viewBox="0 0 64 48" aria-hidden="true">${L(f ? 'M14 29Q3 26 5 11' : 'M14 29Q1 22 8 9', o, 6.6) + L(f ? 'M14 29Q3 26 5 11' : 'M14 29Q1 22 8 9', a, 4.4) + (f ? [[17, 21], [25, 20], [38, 43], [45, 41]] : [[18, 14], [26, 30], [37, 33], [46, 50]]).map(([x, y]) => pata(x, y)).join('') + P('M12 27Q11 18 23 19H42Q52 20 51 29Q50 38 41 38Q30 40 20 38Q12 37 12 27Z', a, BO(1.2, o)) + P('M16 34Q30 40 47 34Q44 38 41 38Q30 40 20 38Q17 37 16 34Z', som(a, .12)) + L('M23 20.4V26M30 20V27M37 20V26', b, 2.6) + P('M41 14L41.6 2.4L48.6 7.4H53.4L60.4 2.4L61 14Q63 27 51 27Q39 27 41 14Z', luz(a, .2), BO(1.2, o)) + P('M43.4 8L43.6 5.4L46.6 8ZM58.6 8L58.4 5.4L55.4 8Z', '#f6b7b0') + E(51, 21, 6, 4.4, '#fff3e0') + E(46.4, 15, 1.8, 2.6, TINTA) + E(55.6, 15, 1.8, 2.6, TINTA) + E(45.9, 14, .7, .9, '#fff') + E(55.1, 14, .7, .9, '#fff') + P('M49.4 18.2H52.6L51 20Z', '#e0707c') + L('M51 20Q49.6 22.4 48 21.4M51 20Q52.4 22.4 54 21.4', '#5b2f3a', .9)}</svg>`; };

/* ---------- miniaturas ---------- */
/** Dibujo pequeño de cualquier premio: para la tarjeta de llegada y para el cuaderno. */
const iconoMueble = k => `<img alt="" draggable="false" src="${MUEBLES[k].obra ? Pinta.muestra(k === 'suelo' ? 3 : MUEBLES[k].c) : Pinta.icono('m:' + k)}">`;
