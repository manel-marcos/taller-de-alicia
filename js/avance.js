'use strict';
/* El hilo de la partida: en qué orden llegan los cajones, qué se gana con cada uno y quién lo encarga.
   Todo se deduce de lo que ya está guardado (cajones cerrados y obras hechas), así que nada se puede perder. */

/** Orden de la partida. Dos encargos seguidos nunca piden lo mismo, cada poco hay un puzle (1.2, 1.3, 4.1, 3.2, 4.3 y 6.3)
    y la obra llega al completar sus cuatro cajones. */
const RUTA = ['1.1', '1.2', '2.1', '1.3', '3.1', '4.1', '1.4', 'o1', '5.1', '2.2', '3.2', '2.3', '4.2', '2.4', 'o2', '3.3', '4.3', '5.2', '3.4', 'o3', '5.3', '4.4', 'o4', '5.4', 'o5', '6.1', '6.3', '6.2', '6.4'];

/** Lo que llega al taller con cada paso, en orden. `util` es una herramienta que cambia cómo se juega. */
const PREMIOS = [
  { d: 'papel1', util: 'pinzas' }, { d: 'maquina' }, { d: 'gato' }, { d: 'banderines', musica: 1 }, { d: 'tarros', util: 'iman' }, { d: 'papel2' }, { d: 'botes' }, { d: 'farolillos', musica: 2 },
  { d: 'libros', util: 'soplo' }, { d: 'papel0' }, { d: 'telas' }, { d: 'cortinas', musica: 3 }, { d: 'herramientas', util: 'gemelas' }, { d: 'sillon' }, { d: 'cuco' },
  { d: 'radio', musica: 4 }, { d: 'suelo' }, { d: 'cajas' }, { d: 'macetas' }, { d: 'gatitos', musica: 5 }, { d: 'flexo' }, { d: 'libreria' }, { d: 'colores' }, { d: 'bobinas' }, { d: 'tocadiscos', musica: 6 },
  { d: 'lavanda' }, { d: 'lampara' }, { d: 'alfombra' }, { d: 'luces' },
];
const RANGOS = [[1, 'Aprendiz'], [5, 'Ayudante'], [10, 'Oficiala'], [16, 'Artesana'], [22, 'Maestra'], [28, 'Gran maestra']];
const UTILES = {
  pinzas: { n: 'Pinzas', t: 'Toca varias piezas y envíalas juntas.', s: () => PB('M10.4 1.6Q13 -.4 15.6 1.6L20.4 18.4L17 22L13 8.4L9 22L5.6 18.4Z', '#c3cbe0', 1.2) + L('M11.6 3.6L8 16.4', '#fff', 1.4) + EB(13, 21.4, 4.2, 4.2, '#ef7f86', 1.2) + E(11.8, 20, 1.2, .9, '#fff', 'opacity=".8"') },
  iman: { n: 'Imán', t: 'Las piezas saltan a su hueco desde más lejos.', s: () => PB('M2.6 3.4H10V13A3 3 0 0 0 16 13V3.4H23.4V13A10.4 10.4 0 0 1 2.6 13Z', '#ef7f86', 1.3) + PB('M2.6 3.4H10V8.4H2.6ZM16 3.4H23.4V8.4H16Z', '#fff4e4', 1.2) + L('M5 11V13.4A8 8 0 0 0 8 19.4', '#ffc4c6', 1.6) },
  soplo: { n: 'Plumero', t: 'Al repasar, arregla también lo que está al lado.', s: () => RB(11.6, 13, 3.4, 12, '#e9b97d', 1.1) + PB('M13.2 .8Q17 -.4 18.4 2.8Q22.4 3.4 21.4 7.4Q23.6 11 20 12.8Q18 16.4 13.3 15.4Q8.4 16.4 6.6 12.8Q3 11 5.2 7.4Q4.2 3.4 8.2 2.8Q9.6 -.4 13.2 .8Z', '#f7a9bd', 1.2) + L('M10 5V10.6M13.6 3.6V11.6M17 5V10.6', '#ffe0e8', 1.5) },
  gemelas: { n: 'Lupa de gemelas', t: 'Toca dos veces una pieza y coges todas las iguales.', s: () => L('M16.4 16.4L23 23', '#a5673f', 5) + L('M16.4 16.4L23 23', '#e9b97d', 2.8) + EB(10.4, 10.4, 8.8, 8.8, '#f4c25c', 1.2) + EB(10.4, 10.4, 6.4, 6.4, '#d6f0f6', 1) + L('M6.6 9.4Q7.4 6.6 10.6 6', '#fff', 1.8) },
};

/* ---------- vecinos y encargos ---------- */
/* at = lo que va detrás de la cabeza; pe = flequillo; x = lo suyo, por delante. Cada uno con su color de fondo. */
const VECINOS = {
  Rosa: { o: 'modista', piel: '#ffd9bf', pelo: '#a5604a', ropa: '#ef7f86', fondo: '#ffe3d2', at: p => EB(26, 6.6, 6.4, 5.6, p, 1.1) + EB(26, 18.4, 14.6, 13.4, p, 1.1), pe: 'M12.4 21Q11.6 8.6 26 8.6Q40.4 8.6 39.6 21Q36 13.4 28.4 13.2Q18 14 12.4 21Z', x: () => L('M17.6 37.4Q20 45 18.6 47.4M34.4 37.4Q32 45 33.4 47.4', '#c98a45', 4.2) + L('M17.6 37.4Q20 45 18.6 47.4M34.4 37.4Q32 45 33.4 47.4', '#fbd98a', 2.9) + L('M18 40.6h2M18.6 43.6h2M34 40.6h-2M33.4 43.6h-2', '#a5673f', .8) + E(14.4, 28.4, 1.4, 1.4, '#f4c25c') + E(37.6, 28.4, 1.4, 1.4, '#f4c25c') },
  Bruno: { o: 'panadero', piel: '#eebf95', pelo: '#6b4a4f', ropa: '#fff8ee', fondo: '#fbe6c2', at: p => EB(26, 21, 13.8, 11.4, p, 1.1), pe: '', x: () => PB('M14 16.6Q7.4 13 11.4 7.6Q14.6 4 18.6 5.6Q21.4 .8 26.6 2Q32 .8 34 5.6Q39 4.4 41 8.6Q43.4 13.6 38 16.6Z', '#fffaf2', 1.2) + PB('M13.6 14.2H38.4V18.6H13.6Z', '#f3e2d4', 1.1) + P('M26 28.6Q22 26.6 18.4 30.4Q22.4 32.4 26 30.6Q29.6 32.4 33.6 30.4Q30 26.6 26 28.6Z', '#6b4a4f') + PB('M19 39.4H33V50H19Z', '#9fc6dc', 1) + L('M19 39.4L17 35.6M33 39.4L35 35.6', '#6f9fbd', 2) },
  'Inés': { o: 'vecina del segundo', piel: '#ffe0c8', pelo: '#f0b95a', ropa: '#7fbf8f', fondo: '#d9f0e4', at: p => [[9, 1], [43, -1]].map(([x, d]) => PB(`M${x + 3 * d} 17Q${x - 5 * d} 20 ${x - 2 * d} 31Q${x + 1.4 * d} 35.6 ${x + 3.6 * d} 30Q${x + 5.6 * d} 23 ${x + 3 * d} 17Z`, p, 1.1)).join('') + EB(26, 18.6, 14.2, 13, p, 1.1), pe: 'M12.8 21.4Q12 9 26 9Q40 9 39.2 21.4L35.4 16.4L31.4 19.4L26.6 15.8L21.4 19.4L17 16.4Z', x: () => [[12, 18], [40, 18]].map(([x, y]) => PB(`M${x} ${y}l-4.4 -2.8v5.6ZM${x} ${y}l4.4 -2.8v5.6Z`, '#ef7f86', .9) + E(x, y, 1.3, 1.3, '#ffc4c6')).join('') + rep(3, i => E(23 + i * 3, 27.2 + i % 2 * .8, .5, .5, '#e0936a')).join('') + P('M26 44.4C21 41 22.6 37.6 26 39.8C29.4 37.6 31 41 26 44.4Z', '#fff8ee') },
  Julio: { o: 'relojero', piel: '#ffdcc4', pelo: '#dcd5e4', ropa: '#7e93d0', fondo: '#dfe3fa', at: p => EB(12.8, 23, 4.2, 6, p, 1.1) + EB(39.2, 23, 4.2, 6, p, 1.1) + EB(26, 18, 13, 11, p, 1.1), pe: '', x: () => `<g fill="#fff" fill-opacity=".4" stroke="#8c5a55" stroke-width="1.3"><circle cx="20.4" cy="24" r="4.5"/><circle cx="31.6" cy="24" r="4.5"/></g>` + L('M24.8 23.4Q26 22.6 27.2 23.4', '#8c5a55', 1.3) + PB('M26 29.4Q21.6 27.4 17.4 31.4Q22 33.8 26 31.6Q30 33.8 34.6 31.4Q30.4 27.4 26 29.4Z', '#f1ecf5', .9) + PB('M26 39.6L19.6 36.4V43ZM26 39.6L32.4 36.4V43Z', '#f4c25c', 1) + EB(26, 39.6, 1.8, 1.9, '#fbd98a', .9) },
  Carmen: { o: 'florista', piel: '#d29a72', pelo: '#54395c', ropa: '#b58ad6', fondo: '#efe0f8', at: p => rep(11, i => { const a = Math.PI * (.86 + i * .128); return EB(26 + 14.4 * Math.cos(a), 22 + 12.8 * Math.sin(a), 5.4, 5.4, p, 1); }).join('') + E(26, 19, 14.6, 13, p), pe: 'M13 20.6Q12.4 9.4 26 9.4Q39.6 9.4 39 20.6Q36.6 15.4 32 15.8Q28.6 12.8 24.4 15.6Q18.6 13.8 13 20.6Z', x: () => rep(6, i => EB(38.4 + 3.4 * Math.cos(i * 1.047), 11.4 + 3.4 * Math.sin(i * 1.047), 2.5, 2.5, '#ff9fb4', .8)).join('') + EB(38.4, 11.4, 2.2, 2.2, '#fbd98a', .8) + L('M20.4 38.6L24 50M31.6 38.6L28 50', '#fff0d8', 2.2) },
  Teo: { o: 'cartero', piel: '#fbd0ac', pelo: '#a8714c', ropa: '#4f9fc4', fondo: '#d7ecf6', at: p => EB(26, 20, 13.8, 12, p, 1.1), pe: '', x: () => PB('M12.4 15.4Q12 3.4 26 3.4Q40 3.4 39.6 15.4Z', '#4f9fc4', 1.2) + PB('M11 14.8Q26 10.8 41 14.8Q41.6 18.4 39.4 18.8Q26 15.4 12.6 18.8Q10.4 18.4 11 14.8Z', '#35799c', 1.1) + EB(26, 9, 3.4, 2.7, '#fbd98a', .9) + L('M17 37.6L30 47.4', '#8c5a55', 4.4) + L('M17 37.6L30 47.4', '#c98f5c', 3) },
};
/** Retrato de un vecino en su medallón. */
const retrato = n => { const v = VECINOS[n]; return `<svg viewBox="0 0 52 52" aria-hidden="true">${E(26, 27.4, 24, 24, CIRUELA, 'opacity=".14"') + E(26, 26, 24, 24, v.fondo, BO(1.4, som(v.fondo, .26))) + v.at(v.pelo) + PB('M8.2 42A24 24 0 0 0 43.8 42Q41 34.8 26 34.8Q11 34.8 8.2 42Z', v.ropa, 1.2) + P('M21.6 31H30.4V36.4Q26 40.4 21.6 36.4Z', som(v.piel, .1)) + EB(13.2, 24.4, 2.2, 2.8, v.piel, 1) + EB(38.8, 24.4, 2.2, 2.8, v.piel, 1) + EB(26, 22.8, 12.6, 11.8, v.piel, 1.2) + (v.pe ? PB(v.pe, v.pelo, .9) : '') + E(20.4, 24, 1.6, 2.1, CIRUELA) + E(31.6, 24, 1.6, 2.1, CIRUELA) + E(20.9, 23.3, .6, .7, '#fff') + E(32.1, 23.3, .6, .7, '#fff') + E(17.4, 27.8, 2.5, 1.6, '#f58f94', 'opacity=".55"') + E(34.6, 27.8, 2.5, 1.6, '#f58f94', 'opacity=".55"') + L('M23.4 28.8Q26 31.4 28.6 28.8', '#a5505c', 1.3) + v.x()}</svg>`; };
/** Quién encarga cada cajón, qué pide y qué dice al recibirlo. */
const ENCARGOS = {
  1.1: ['Rosa', '¡Reabres el taller! Te dejo esta caja. ¿La separas por colores?', '¡Qué gusto verlo así! Vuelvo mañana con más.'],
  2.1: ['Carmen', 'Busco un azul para un ramo. Ponlos del más oscuro al más claro.', '¡El tercero! Justo ese azul.'],
  1.2: ['Rosa', 'Mis botones se han mezclado en los tarros. ¿Me los separas sin volcarlos?', '¡Ni uno por el suelo! Quédatelos para tu mueble.'],
  3.1: ['Teo', 'Traigo estampas de cuatro temas, todas revueltas.', 'Así sé qué carta lleva cada una.'],
  1.3: ['Julio', 'Encontré esta tela con números al borde. Hay que coser botones, pero ¿dónde?', '¡Así que era un gato! Los botones que sobran, para usted.'],
  4.1: ['Inés', '¡Quiero hacer pulseras! Pero antes mi madre dice que ordene la estantería.', '¡Hala! ¡Parece una tienda! Toma, te doy mis cuentas.'],
  1.4: ['Rosa', 'Estos son para ti. Ordénalos como te apetezca.', 'Nunca los habría puesto así. Me encanta.'],
  5.1: ['Bruno', 'Pinto las tartas con estos pinceles. ¿Ves en qué se parecen?', 'La punta, claro. Ya no me lío.'],
  2.2: ['Carmen', 'Necesito cordeles: de los finos a los gordos.', 'Ahora los ramos no se me caen.'],
  3.2: ['Teo', 'Un mosaico de papel para la entrada. Solo tengo los números.', '¡Es tu taller! Lo pongo en la puerta. El washi que queda, tuyo.'],
  2.3: ['Rosa', 'Llueve y se me han juntado dos gamas de lana.', 'Un abrigo cálido y otro frío. Listos.'],
  4.2: ['Inés', 'Cada cuenta tiene un hueco. ¡Solo uno!', '¡No sobra ninguna! ¡Ninguna!'],
  2.4: ['Carmen', 'Del amarillo salen dos caminos. ¿Los encuentras?', 'Es como un atardecer partido en dos.'],
  3.3: ['Teo', 'Estos papeles no llevan etiqueta. Tú mandas.', 'Oye, pues tiene toda la lógica.'],
  5.2: ['Bruno', 'Mis tubos de color para glasear. El color no importa.', '¡Ya sé cuáles tengo que comprar!'],
  3.4: ['Inés', 'Recortes para mi álbum. Haz los montones que quieras.', 'Voy a pegar uno de cada montón.'],
  4.3: ['Julio', 'Siete colores de cuentas en nueve tarros. Aquí hay que pensar.', 'Encaja como un engranaje. Quédese las cuentas.'],
  5.3: ['Bruno', 'Aquí hay algo que crece. No te digo qué.', '¡Lo has visto a la primera!'],
  4.4: ['Inés', 'He borrado los nombres de las filas. ¡Adivina!', '¿Cómo lo haces?'],
  5.4: ['Julio', 'Hágase dos preguntas y todo cuadrará.', 'Y cuadra. Enhorabuena.'],
  6.1: ['Rosa', 'El barrio entero ha traído sus cosas. Son muchas.', 'Todo el barrio habla de tu taller.'],
  6.2: ['Carmen', 'El muestrario grande. Con calma, que luce mucho.', 'Dan ganas de enmarcarlo.'],
  6.3: ['Julio', 'El escaparate de la fiesta. Solo se lo confío a una maestra.', 'Impecable. Medio barrio está ya en el cristal.'],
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
