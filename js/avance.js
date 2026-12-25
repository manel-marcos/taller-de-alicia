'use strict';
/* El hilo de la partida: en qué orden llegan los cajones, qué se gana con cada uno y quién lo encarga.
   Todo se deduce de lo que ya está guardado (cajones cerrados y obras hechas), así que nada se puede perder. */

/** Orden de la partida. Dos cajones seguidos nunca piden lo mismo; la obra llega al completar sus cuatro cajones. */
const RUTA = ['1.1', '2.1', '1.2', '3.1', '1.3', '4.1', '1.4', 'o1', '5.1', '2.2', '3.2', '2.3', '4.2', '2.4', 'o2', '3.3', '5.2', '3.4', 'o3', '4.3', '5.3', '4.4', 'o4', '5.4', 'o5', '6.1', '6.2', '6.3', '6.4'];

/** Lo que llega al taller con cada paso, en orden. `util` es una herramienta que cambia cómo se juega. */
const PREMIOS = [
  { d: 'papel1', util: 'pinzas' }, { d: 'maquina' }, { d: 'gato' }, { d: 'banderines', musica: 1 }, { d: 'tarros', util: 'iman' }, { d: 'papel2' }, { d: 'botes' }, { d: 'farolillos', musica: 2 },
  { d: 'libros', util: 'soplo' }, { d: 'papel0' }, { d: 'telas' }, { d: 'cortinas', musica: 3 }, { d: 'herramientas', util: 'gemelas' }, { d: 'sillon' }, { d: 'cuco' },
  { d: 'radio', musica: 4 }, { d: 'suelo' }, { d: 'cajas' }, { d: 'macetas' }, { d: 'gatitos', musica: 5 }, { d: 'flexo' }, { d: 'libreria' }, { d: 'colores' }, { d: 'bobinas' }, { d: 'tocadiscos', musica: 6 },
  { d: 'lavanda' }, { d: 'lampara' }, { d: 'alfombra' }, { d: 'luces' },
];
const RANGOS = [[1, 'Aprendiz'], [5, 'Ayudante'], [10, 'Oficiala'], [16, 'Artesana'], [22, 'Maestra'], [28, 'Gran maestra']];
const UTILES = {
  pinzas: { n: 'Pinzas', t: 'Toca varias piezas y envíalas juntas.', s: () => P('M11 1H15L20 17L16 20L13 8L10 20L6 17Z', '#c9d3dc', BO(1.4)) + L('M12 3L8 16', '#fff', 1.4) + E(13, 21, 4, 4, '#d8483e', BO(1.4)) + R(11.6, 19.6, 1.6, 1.6, 0, '#fff') },
  iman: { n: 'Imán', t: 'Las piezas saltan a su hueco desde más lejos.', s: () => P('M3 3H10V13A3 3 0 0 0 16 13V3H23V13A10 10 0 0 1 3 13Z', '#d8483e', BO(1.5)) + R(3, 3, 7, 5, 0, '#e9eef2', BO(1.4)) + R(16, 3, 7, 5, 0, '#e9eef2', BO(1.4)) },
  soplo: { n: 'Plumero', t: 'Al repasar, arregla también lo que está al lado.', s: () => R(11.5, 13, 4, 11, 0, '#a5723c', BO(1.3)) + P('M13 1Q22 3 21 10Q20 15 13.5 15Q7 15 6 10Q5 3 13 1Z', '#e88fb0', BO(1.4)) + L('M10 6V11M14 5V12M18 6V11', '#fbd0e0', 1.4) },
  gemelas: { n: 'Lupa de gemelas', t: 'Toca dos veces una pieza y coges todas las iguales.', s: () => L('M16 16L23 23', '#6e4526', 4) + E(10, 10, 8, 8, '#bfe6ee', BO(2)) + L('M6 8Q7 5 11 5', '#fff', 1.8) },
};

/* ---------- vecinos y encargos ---------- */
const VECINOS = {
  Rosa: { o: 'modista', piel: '#f0b98f', pelo: '#7a3b2e', ropa: '#c8453b', x: () => E(13, 5, 4.4, 3.6, '#7a3b2e', BO(1.2)) + L('M19 21L22 17', '#ffc93c', 1.6) },
  Bruno: { o: 'panadero', piel: '#d99a6c', pelo: '#3b2a3f', ropa: '#f4ecd8', x: () => P('M6 8Q3 2 9 2Q13 -1 17 2Q23 2 20 8Z', '#fffdf6', BO(1.2)) + L('M10 16.6Q13 15 16 16.6', '#3b2a3f', 1.6) },
  'Inés': { o: 'vecina del segundo', piel: '#f3c7a2', pelo: '#e0a03a', ropa: '#4f8f6b', x: () => E(4.6, 13, 2.8, 4, '#e0a03a', BO(1.2)) + E(21.4, 13, 2.8, 4, '#e0a03a', BO(1.2)) + R(3, 9, 3.4, 2, 0, '#c8453b') + R(20, 9, 3.4, 2, 0, '#c8453b') },
  Julio: { o: 'relojero', piel: '#efc3a0', pelo: '#d9d6dd', ropa: '#4a5f94', x: () => E(9.6, 12.4, 2.9, 2.9, 'none', 'stroke="#3b2a3f" stroke-width="1.2"') + E(16.4, 12.4, 2.9, 2.9, 'none', 'stroke="#3b2a3f" stroke-width="1.2"') + P('M9 17Q13 15 17 17L15.6 18.8H10.4Z', '#d9d6dd') },
  Carmen: { o: 'florista', piel: '#b9764a', pelo: '#2a1f33', ropa: '#8f5fb0', x: () => E(19.6, 6.4, 2.8, 2.8, '#ff8fab', BO(1)) + E(19.6, 6.4, 1, 1, '#ffc93c') },
  Teo: { o: 'cartero', piel: '#e8b087', pelo: '#8a5a34', ropa: '#2f6f9f', x: () => P('M5 8Q6 2 13 2Q20 2 21 8Z', '#2f6f9f', BO(1.2)) + R(4, 7.4, 18, 2.4, 0, '#234f73') + R(11.4, 4, 3.4, 2.6, 0, '#ffc93c') },
};
const retrato = n => { const v = VECINOS[n]; return `<svg viewBox="0 0 26 26" aria-hidden="true">${Pixel.marca(P('M3 27Q3 19 13 19Q23 19 23 27Z', v.ropa, BO(1.2)) + E(13, 9.6, 8.6, 7.8, v.pelo, BO(1.2)) + E(13, 12.6, 6.8, 7, v.piel, BO(1.2)) + P('M6.4 10Q7 5 13 5.4Q19 5 19.6 10Q15 7.4 13 7.6Q10 7.4 6.4 10Z', v.pelo) + R(9.2, 11.6, 1.6, 2.2, 0, '#2a1f33') + R(15.2, 11.6, 1.6, 2.2, 0, '#2a1f33') + L('M11 16.4Q13 17.8 15 16.4', '#8a3b34', 1) + v.x(), 0, 0, 26, 26, 1)}</svg>`; };
/** Quién encarga cada cajón, qué pide y qué dice al recibirlo. */
const ENCARGOS = {
  1.1: ['Rosa', '¡Reabres el taller! Te dejo esta caja. ¿La separas por colores?', '¡Qué gusto verlo así! Vuelvo mañana con más.'],
  2.1: ['Carmen', 'Busco un azul para un ramo. Ponlos del más oscuro al más claro.', '¡El tercero! Justo ese azul.'],
  1.2: ['Rosa', 'Se me ha volcado el costurero entero. ¿Me ayudas?', 'Hasta los pequeñitos en su sitio.'],
  3.1: ['Teo', 'Traigo estampas de cuatro temas, todas revueltas.', 'Así sé qué carta lleva cada una.'],
  1.3: ['Julio', 'A mí el color me da igual. Yo miro los agujeros.', 'Precisión de relojero. Mis respetos.'],
  4.1: ['Inés', '¡Quiero hacer pulseras! Pero no encuentro nada.', '¡Hala! ¡Parece una tienda!'],
  1.4: ['Rosa', 'Estos son para ti. Ordénalos como te apetezca.', 'Nunca los habría puesto así. Me encanta.'],
  5.1: ['Bruno', 'Pinto las tartas con estos pinceles. ¿Ves en qué se parecen?', 'La punta, claro. Ya no me lío.'],
  2.2: ['Carmen', 'Necesito cordeles: de los finos a los gordos.', 'Ahora los ramos no se me caen.'],
  3.2: ['Teo', 'Rollos y rollos de cinta. Fíjate en el dibujo.', 'Mis paquetes van a ser los más bonitos.'],
  2.3: ['Rosa', 'Llueve y se me han juntado dos gamas de lana.', 'Un abrigo cálido y otro frío. Listos.'],
  4.2: ['Inés', 'Cada cuenta tiene un hueco. ¡Solo uno!', '¡No sobra ninguna! ¡Ninguna!'],
  2.4: ['Carmen', 'Del amarillo salen dos caminos. ¿Los encuentras?', 'Es como un atardecer partido en dos.'],
  3.3: ['Teo', 'Estos papeles no llevan etiqueta. Tú mandas.', 'Oye, pues tiene toda la lógica.'],
  5.2: ['Bruno', 'Mis tubos de color para glasear. El color no importa.', '¡Ya sé cuáles tengo que comprar!'],
  3.4: ['Inés', 'Recortes para mi álbum. Haz los montones que quieras.', 'Voy a pegar uno de cada montón.'],
  4.3: ['Julio', 'Piezas pequeñas, medianas y grandes. Buen pulso.', 'Encajan como un engranaje.'],
  5.3: ['Bruno', 'Aquí hay algo que crece. No te digo qué.', '¡Lo has visto a la primera!'],
  4.4: ['Inés', 'He borrado los nombres de las filas. ¡Adivina!', '¿Cómo lo haces?'],
  5.4: ['Julio', 'Hágase dos preguntas y todo cuadrará.', 'Y cuadra. Enhorabuena.'],
  6.1: ['Rosa', 'El barrio entero ha traído sus cosas. Son muchas.', 'Todo el barrio habla de tu taller.'],
  6.2: ['Carmen', 'El muestrario grande. Con calma, que luce mucho.', 'Dan ganas de enmarcarlo.'],
  6.3: ['Julio', 'Material y color a la vez. Solo lo confío a una maestra.', 'Impecable.'],
  6.4: ['Teo', 'Última entrega. La mesa entera es tuya.', 'Cada cosa en su sitio. Y tú, en el tuyo.'],
};

const Avance = {
  hecho: k => k[0] === 'o' ? !!Guardado.d.obras[k[1]] : Guardado.cerrado(k),
  pasos() { return Guardado.d.fin ? RUTA.length : RUTA.filter(k => this.hecho(k)).length; },
  nivel(p = this.pasos()) { return p + 1; },
  rango(n = this.nivel()) { return RANGOS.filter(([a]) => n >= a).pop()[1]; },
  /** Lo siguiente de la ruta: un cajón ('2.1'), una obra ('o1') o null si ya está todo. */
  sigue() { return RUTA.find(k => !this.hecho(k)) || null; },
  /** Lo ganado hasta ahora: muebles del taller y herramientas. */
  tiene(d, p = this.vistos()) { const i = PREMIOS.findIndex(x => x.d === d); return i >= 0 && i < p; },
  util(u) { const i = PREMIOS.findIndex(x => x.util === u); return i < this.pasos(); },
  /** Capas de la banda sonora que ya suenan: de 0 a 6. */
  capas() { return PREMIOS.slice(0, this.pasos()).filter(x => x.musica).length; },
  titulo(k) { return k[0] === 'o' ? OBRAS[k[1]].t : nivelDe(k).t; },
  /** Premios que ya ha visto llegar. Los demás esperan a que entre en el taller. */
  vistos() { const p = this.pasos(), v = Guardado.d.vistoP; return v == null ? p : Math.min(v, p); },
  porVer() { return PREMIOS.slice(this.vistos(), this.pasos()); },
};
