'use strict';
/* Dibujo de los materiales. Cada pieza es una ficha de atributos; aquí se convierte en SVG.
   Todo se dibuja centrado en (0,0), con la luz arriba a la izquierda: color plano debajo y, encima, un velo
   de luz crema y sombra ciruela que da el volumen. */

const TINTA = CIRUELA;
const g = (t, s) => `<g${t ? ` transform="${t}"` : ''}>${s}</g>`;
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (x, y, a, b, f, z = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${z}/>`;
const R = (x, y, w, h, r, f, z = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${f}" ${z}/>`;
const SOM = 'opacity=".2" transform="translate(1.4 2.6)"';
/** Contorno del propio color, oscurecido. */
const bo = (c, w = 1.2) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/** Velos de volumen: esfera, cilindro, tapa plana, hondo y brillo de papel. */
const V = { esf: 'url(#v-esf)', cil: 'url(#v-cil)', lin: 'url(#v-lin)', hon: 'url(#v-hon)', ver: 'url(#v-ver)', som: 'url(#v-som)' };
const suelo_ = (x, y, a, b, o = 1) => E(x, y, a, b, V.som, o < 1 ? `opacity="${o}"` : '');

/* ---------- siluetas compartidas ---------- */
const poli = (n, r, a0 = 0, r2 = r) => { let d = ''; const m = r2 === r ? n : n * 2; for (let i = 0; i < m; i++) { const a = a0 + i * 2 * Math.PI / m, q = m === n || i % 2 === 0 ? r : r2; d += (i ? 'L' : 'M') + r1(q * Math.cos(a)) + ' ' + r1(q * Math.sin(a)); } return d + 'Z'; };
/** Flor de n pétalos redondos y entrantes suaves. */
const petalos = (n, r, h = .62, a0 = -Math.PI / 2) => { let d = ''; const e = r * h, k = Math.PI / n, q = (r - e) * 1.02, pt = a => `${r1(e * 1.16 * Math.cos(a))} ${r1(e * 1.16 * Math.sin(a))}`; void q; for (let i = 0; i <= n; i++) { const a = a0 + (2 * i - 1) * k, R_ = r1(Math.max(e * 1.16 * Math.sin(k) * 1.02, r * .3)); d += i ? `A${R_} ${R_} 0 0 1 ${pt(a)}` : `M${pt(a)}`; } return d + 'Z'; };
function silueta(f, r) {
  if (f === 'cuadrado') { const a = r1(r * .9), q = r1(r * .36), b = r1(a - q); return `M${-b} ${-a}H${b}Q${a} ${-a} ${a} ${-b}V${b}Q${a} ${a} ${b} ${a}H${-b}Q${-a} ${a} ${-a} ${b}V${-b}Q${-a} ${-a} ${-b} ${-a}Z`; }
  if (f === 'hexagonal') { const v = rep(6, i => { const a = Math.PI / 6 + i * Math.PI / 3; return [r * 1.04 * Math.cos(a), r * 1.04 * Math.sin(a)]; }), m = (p, q, t) => `${r1(mezcla(p[0], q[0], t))} ${r1(mezcla(p[1], q[1], t))}`; return 'M' + m(v[5], v[0], .84) + v.map((p, i) => `Q${r1(p[0])} ${r1(p[1])} ${m(p, v[(i + 1) % 6], .16)}L${m(p, v[(i + 1) % 6], .84)}`).join('') + 'Z'; }
  if (f === 'flor') return petalos(6, r, .7);
  return `M${r1(-r)} 0A${r1(r)} ${r1(r)} 0 1 1 ${r1(r)} 0A${r1(r)} ${r1(r)} 0 1 1 ${r1(-r)} 0Z`;
}
const ESTRELLA = 'M0 -24Q2 -24 3 -21.6L7.4 -11.4L18.6 -10.3Q24 -9.6 20 -5.6L11.7 1.9L14.2 13Q15 18.6 10.2 15.8L0 9.8L-10.2 15.8Q-15 18.6 -14.2 13L-11.7 1.9L-20 -5.6Q-24 -9.6 -18.6 -10.3L-7.4 -11.4L-3 -21.6Q-2 -24 0 -24Z';
const RECORTES = {
  etiqueta: 'M-20 -8.6Q-20 -10 -19 -11L-12.4 -19Q-11.6 -20 -10 -20H10Q11.6 -20 12.4 -19L19 -11Q20 -10 20 -8.6V16Q20 20 16 20H-16Q-20 20 -20 16Z',
  sobre: 'M-23 -13Q-23 -15.5 -20.5 -15.5H20.5Q23 -15.5 23 -13V14Q23 16.5 20.5 16.5H-20.5Q-23 16.5 -23 14Z',
  'círculo': 'M-21 0A21 21 0 1 1 21 0A21 21 0 1 1 -21 0Z',
  estrella: ESTRELLA,
};
/* Defs globales: recortes, estampados y velos. Se usan desde cualquier SVG de la página. */
function defsGlobales() {
  const pt = (id, w, h, s, t = '') => ['w', 'd'].map(k => `<pattern id="pt-${id}-${k}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${t}>${s.replace(/COL/g, k === 'w' ? '#fffaf0' : '#a5789a')}</pattern>`).join('');
  const pa = l => l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c === 'l' ? '#fffaf0' : CIRUELA}" stop-opacity="${a}"/>`).join('');
  return pt('rayas', 8, 8, '<rect width="4" height="8" fill="COL"/>')
    + pt('topos', 12, 12, '<circle cx="3" cy="3" r="2.6" fill="COL"/><circle cx="9" cy="9" r="2.6" fill="COL"/>')
    + pt('vichy', 11, 11, '<rect width="11" height="5.5" fill="COL" opacity=".55"/><rect width="5.5" height="11" fill="COL" opacity=".55"/>')
    + pt('zigzag', 12, 10, '<path d="M-1 9L6 2L13 9" fill="none" stroke="COL" stroke-width="3.2" stroke-linejoin="round"/>')
    + `<radialGradient id="v-esf" cx=".32" cy=".27" r=".86">${pa([[0, 'l', .6], [.36, 'l', .08], [.52, 'p', 0], [.8, 'p', .22], [1, 'p', .44]])}</radialGradient>`
    + `<linearGradient id="v-cil">${pa([[0, 'l', .1], [.2, 'l', .5], [.46, 'l', 0], [.6, 'p', .02], [1, 'p', .36]])}</linearGradient>`
    + `<linearGradient id="v-lin" x2="1" y2="1">${pa([[0, 'l', .46], [.45, 'l', 0], [.55, 'p', 0], [1, 'p', .25]])}</linearGradient>`
    + `<linearGradient id="v-hon" x2="1" y2="1">${pa([[0, 'p', .3], [.5, 'p', .02], [.6, 'l', .02], [1, 'l', .34]])}</linearGradient>`
    + `<linearGradient id="v-ver" x2="0" y2="1">${pa([[0, 'l', .4], [.5, 'l', 0], [.6, 'p', 0], [1, 'p', .2]])}</linearGradient>`
    + `<radialGradient id="v-som">${pa([[0, 'p', .42], [.55, 'p', .24], [1, 'p', 0]])}</radialGradient>`
    + Object.entries(RECORTES).map(([k, d]) => `<clipPath id="cp-${k}"><path d="${d}"/></clipPath>`).join('')
    + `<clipPath id="cp-rollo"><path d="M-20 -8V12A20 7 0 0 0 20 12V-8Z"/></clipPath><clipPath id="cp-ov"><circle r="20.2"/></clipPath><clipPath id="cp-ov1"><ellipse cx="4" cy="5" rx="21" ry="12.6" transform="rotate(43)"/></clipPath><clipPath id="cp-ov2"><ellipse cx="-7.6" cy="-2.4" rx="10" ry="19" transform="rotate(20)"/></clipPath><clipPath id="cp-papel"><rect x="-22" y="-22" width="44" height="44" rx="2.5"/></clipPath>`;
}
const trama = (e, c) => e && e !== 'liso' ? `url(#pt-${e}-${c.claro ? 'd' : 'w'})` : null;

/* ---------- motivos: a puntadas (14 × 14, una letra por color) para el punto de cruz ---------- */
const TINTES = { K: '#5d3a72', W: '#fffaf0', P: '#f39ab5', Y: '#f4c25c', G: '#4f9a6c', g: '#8ccb92', R: '#e0526e', S: '#a3aec6', s: '#e3e6f0', O: '#f08a55', y: '#ffd0a6', N: '#a5683f', n: '#e2ad6c', B: '#4f86cf', b: '#9fd2ee', D: '#5a4a63', V: '#9a72c9', v: '#cbaee6' };
const MOTIVOS = {
  'flor': ['jardín', '....PP..PP..../...PPPPPPPP.../...PPPYYPPP.../....PYYYYP..../...PPPYYPPP.../...PPPPPPPP.../....PP..PP..../......GG....../..gg..GG..gg../..ggg.GG.ggg../...ggGGGGgg.../.....gGGg...../......GG....../......GG......'],
  'carretilla': ['jardín', '............../KK............/.KK..gGg.gGg../..KRRRRRRRRRK./..KKRRRRRRRK../...KRRRRRRRK../...KKRRRRRK.../....KKKKKKK.../...KKK...KK.../..KSSSK...K.../..KSKSK...K.../..KSSSK...KK../...KKK......../..............'],
  'maceta': ['jardín', '......gg....../..gg..gg..gg../..Ggg.gg.ggG../...GggggggG.../....GgggG...../......GG....../......GG....../..KKKKKKKKKK../..KOOOOOOOOK../..KKKKKKKKKK../...KOOOOOOK.../...KOOOOOOK.../....KOOOOK..../....KKKKKK....'],
  'hoja': ['jardín', '..........KKKK/.......KKKGGGK/.....KKGGGGgGK/....KGGGGGgGGK/...KGGGGGgGGK./..KGGGGGgGGGK./..KGGGGgGGGK../.KGGGGgGGGGK../.KGGGgGGGGK.../.KGGgGGGKK..../.KGgGGKK....../.KNKKK......../KNK.........../NK............'],
  'concha': ['mar', '....KKKKKK..../..KKPPWPPPKK../.KPPWPPWPPWPK./.KPPWPPWPPWPK./KPWPPWPPWPPWPK/KPWPPWPPWPPWPK/KPPWPWPPWPWPPK/.KPPWPWWPWPPK./..KPPWWWWPPK../...KPPWWPPK.../....KPPPPK..../...KPPPPPPK.../...KKKKKKKK.../..............'],
  'ancla': ['mar', '......BB....../.....BBBB...../.....B..B...../.....BBBB...../...BBBBBBBB.../...BBBBBBBB.../......BB....../B.....BB.....B/BB....BB....BB/BBB...BB...BBB/.BB...BB...BB./.BBBB.BB.BBBB./...BBBBBBBB.../.....BBBB.....'],
  'barco': ['mar', '......K......./......KWK...../.....KKWWK..../....KRKWWK..../...KRRKWWWK.../...KRRKWWWWK../..KRRRKWWWWK../.KRRRRKWWWWWK./.KKKKKKKKKKKK./......K......./KKKKKKKKKKKKKK/.KNNNNNNNNNNK./..KNNNNNNNNK../bbbKKKKKKKKbbb'],
  'faro': ['mar', '.....KKKK...../....KRRRRK..../...KKKKKKKK.../YY..KYYYYK..YY/YYY.KYYYYK.YYY/...KKKKKKKK.../....KWWWWK..../....KRRRRK..../....KRRRRK..../...KWWWWWWK.../...KRRRRRRK.../...KRRRRRRK.../..KWWWWWWWWK../..KKKKKKKKKK..'],
  'cazo': ['cocina', '...S..S..S..../..S..S..S...../...S..S..S..../............../KKKKKKKKKK..../KSsSSSSSSK..../KKKKKKKKKKKKKK/KSsSSSSSSKNNNK/KSsSSSSSSKKKKK/KSsSSSSSSK..../KSsSSSSSSK..../.KSSSSSSK...../.KKKKKKKK...../..............'],
  'rodillo': ['cocina', '...........KK./..........KRRK/.........KRRK./......KKKKRK../.....KnnnKK.../....KnnnnnK.../...KnnnnnnK.../..KnnnnnnK..../..KnnnnnK...../..KnnnnK....../.KRKKKK......./KRRK........../KRK.........../.K............'],
  'batidor': ['cocina', '....KKKKKK..../...KsSssSsK.../..KsSssssSsK../..KsSssssSsK../..KsSssssSsK../..KsSssssSsK../...KsSssSsK.../....KsSSsK..../.....KKKK...../.....KRRK...../.....KRRK...../.....KRRK...../.....KRRK...../.....KKKK.....'],
  'tetera': ['cocina', '......KK....../.....KYYK...../....KKKKKK..../...KBBBBBBK.../KK.KBbBBBBKKK./KBKBbBBBBBK.KK/.KBBbBBBBBK..K/.KBBBBBBBBK..K/..KBBBBBBBK.KK/...KBBBBBBKKK./...KBBBBBBK.../....KKKKKK..../...KKKKKKKK.../..............'],
  'dedal': ['costura', '....KKKKKK..../...KYYYYYYK.../..KYYnYYnYYK../..KYYYYYYYYK../..KYnYYnYYnK../..KYYYYYYYYK../..KYYnYYnYYK../.KYYYYYYYYYYK./.KYnYYnYYnYYK./.KYYYYYYYYYYK./.KKKKKKKKKKKK./KNNNNNNNNNNNNK/KKKKKKKKKKKKKK/..............'],
  'aguja': ['costura', '....KK......../...KSSK......./...KRRKRRR..../...KSSK..RR.../...KSSK...RR../...KSSK...RR../...KSSK..RR.../...KSSK.RR..../...KSSK.RR..../...KSSK..RR.RR/...KSSK...RRR./....KK......../....KK......../....K.........'],
  'botón': ['costura', '....KKKKKK..../..KKOOOOOOKK../.KOOyyyyyyOOK./.KOyOOOOOOyOK./KOOOKKOOKKOOOK/KOOOKKOOKKOOOK/KOOOOOOOOOOOOK/KOOOOOOOOOOOOK/KOOOKKOOKKOOOK/KOOOKKOOKKOOOK/.KOOOOOOOOOOK./.KOOOOOOOOOOK./..KKOOOOOOKK../....KKKKKK....'],
  'bobina': ['costura', '..KKKKKKKKKK../..KnnnnnnnnK../..KKKKKKKKKK../...KVVVVVVK.../...KvvvvvvK.../...KVVVVVVK.../...KvvvvvvKK../...KVVVVVVK.K./...KvvvvvvK.K./...KVVVVVVKK../..KKKKKKKKKK../..KnnnnnnnnK../..KKKKKKKKKK../..............'],
};
const TEMAS = ['jardín', 'mar', 'cocina', 'costura'];
const motivosDe = t => Object.keys(MOTIVOS).filter(k => MOTIVOS[k][0] === t);

/* ---------- los mismos motivos, ilustrados: caben en un cuadro de 28 ---------- */
const K_ = (d, f, w = 1) => P(d, f, bo(lin(f), w)), C_ = (x, y, a, b, f, w = 1) => E(x, y, a, b, f, bo(lin(f), w)), Q_ = (x, y, w, h, r, f, q = 1) => R(x, y, w, h, r, f, bo(lin(f), q));
const VERDES = ['#5fa46b', '#8ccb92'], hojita = (x, y, a, k = 1, f = VERDES[0]) => g(`translate(${x} ${y}) rotate(${a}) scale(${k})`, K_('M0 0C2 -3.4 6.4 -3.6 9 0C6.4 3.4 2 3 0 0Z', f, .9) + L('M1.4 0H6.6', lin(f), .7, 'opacity=".6"'));
const ILUSTRA = {
  'flor': () => L('M0 1V13', lin(VERDES[0]), 1.9) + hojita(0, 11, -28, .95) + hojita(0, 11, 208, .95, VERDES[1]) + P(petalos(6, 9), '#f39ab5', `${bo(lin('#f39ab5'), 1)} transform="translate(0 -4.4)"`) + C_(0, -4.4, 3.2, 3.2, '#f4c25c', .9),
  'carretilla': () => L('M-13 -5L-7 -3M5 5L9 10', lin('#a5683f'), 2) + hojita(-1, -3, -70, .9, VERDES[1]) + hojita(3, -3, -40, .8) + hojita(-3, -3, -120, .8) + C_(5, -8, 2.6, 2.6, '#f4c25c', .8) + K_('M-8 -3H12L8 6H-3Z', '#e0526e') + L('M-6 -1H9', luz('#e0526e', .5), 1.2) + C_(-4, 9, 4, 4, '#a3aec6') + E(-4, 9, 1.2, 1.2, CIRUELA),
  'maceta': () => hojita(0, 1, -90, 1.2) + hojita(0, 1, -145, 1.1, VERDES[1]) + hojita(0, 1, -35, 1.1, VERDES[1]) + hojita(0, 1, -172, .8) + hojita(0, 1, -8, .8) + K_('M-6.4 3H6.4L4.8 13H-4.8Z', '#f08a55') + Q_(-8, .4, 16, 4.2, 1.2, luz('#f08a55', .25)),
  'hoja': () => g('rotate(-42)', L('M-13 0H-7', lin('#4f9a6c'), 2) + K_('M-9 0C-5 -8.6 5 -9.4 13 0C5 9 -5 8.6 -9 0Z', '#63b26a') + L('M-8 0H9M-3 0L1 -4.6M-3 0L1 4.6M2.4 0L6 -3.6M2.4 0L6 3.6', luz('#63b26a', .6), 1.1)),
  'concha': () => K_('M0 11C-4 11 -4.6 8.6 -4 7.4C-10 5 -13 -1 -11.4 -4.6C-9.8 -8.4 -6 -7.6 -5.6 -7.4C-4.6 -10.4 -1.6 -11 0 -9.6C1.6 -11 4.6 -10.4 5.6 -7.4C6 -7.6 9.8 -8.4 11.4 -4.6C13 -1 10 5 4 7.4C4.6 8.6 4 11 0 11Z', '#f7b0bf') + L('M0 7V-7M-2 6.6L-5 -5M2 6.6L5 -5M-3.6 6L-9.4 -2.4M3.6 6L9.4 -2.4', lin('#f39ab5'), .9, 'opacity=".55"') + L('M-7 -4Q-5 -6 -4 -5', '#fffaf0', 1.4),
  'ancla': () => L('M0 -6V11M-6 -2.4H6M-10.4 3.4C-9.6 9 -4 11.4 0 11.6C4 11.4 9.6 9 10.4 3.4', lin('#4f86cf'), 4.4) + L('M0 -6V11M-6 -2.4H6M-10.4 3.4C-9.6 9 -4 11.4 0 11.6C4 11.4 9.6 9 10.4 3.4', '#6fa3e0', 2.4) + E(0, -9, 3, 3, 'none', bo(lin('#4f86cf'), 3.4)) + E(0, -9, 3, 3, 'none', bo('#6fa3e0', 1.6)),
  'barco': () => K_('M-1 -13V3H-10Q-7 -6 -1 -13Z', '#e0526e') + K_('M1.4 -9.6Q8 -4 9.6 3H1.4Z', '#fffaf0') + L('M.2 -13V6', lin('#a5683f'), 1.5) + K_('M-12 5.4H12L8.6 11.6H-8.4Z', '#c98a4e') + L('M-13.4 13Q-10 10.8 -6.6 13T0 13T6.8 13T13.4 13', '#6fa3e0', 1.8),
  'faro': () => P('M-4 -8L-14 -12V-3ZM4 -8L14 -12V-3Z', '#f7d98a', 'opacity=".8"') + K_('M-3.8 -5H3.8L6.2 12H-6.2Z', '#fffaf0') + P('M-4.4 -1H4.4L5 3.4H-5ZM-5.6 7.6H5.6L6 12H-6Z', '#e0526e') + Q_(-3.4, -10.4, 6.8, 5.4, .6, '#f4c25c') + K_('M-5 -10H5L0 -14Z', '#e0526e') + L('M-8 12.4H8', lin('#a3aec6'), 2),
  'cazo': () => L('M-5 -12Q-7 -10 -5 -8T-5 -4M0 -12Q-2 -10 0 -8T0 -4', '#b9a7d6', 1.5) + L('M5 1.6H13', lin('#a5683f'), 4) + L('M5.4 1.6H13', '#c98a4e', 2.2) + K_('M-10.4 -1H5.4V8Q5.4 11.6 1.8 11.6H-6.8Q-10.4 11.6 -10.4 8Z', '#7f9be0') + Q_(-11.4, -2.6, 17.8, 3.4, 1.4, luz('#7f9be0', .4)) + L('M-7.6 3V8', '#fffaf0', 1.6, 'opacity=".7"'),
  'rodillo': () => g('rotate(-45)', Q_(-14, -1.8, 28, 3.6, 1.8, '#e0526e') + Q_(-8.4, -4.4, 16.8, 8.8, 2.4, '#e6b273') + L('M-6 -2.4H6', '#fffaf0', 1.4, 'opacity=".7"')),
  'batidor': () => L('M0 3C-9 -2 -8 -13 0 -13C8 -13 9 -2 0 3ZM0 3C-4 -3 -3.4 -13 0 -13C3.4 -13 4 -3 0 3Z', lin('#a3aec6'), 1.5) + L('M0 3C-9 -2 -8 -13 0 -13C8 -13 9 -2 0 3Z', '#c9d0e4', .7) + Q_(-2, 2.6, 4, 11, 1.8, '#e0526e') + L('M-.6 5V10.6', luz('#e0526e', .6), .9),
  'tetera': () => L('M8 -2.6C13.4 -4.6 13.8 4.6 6.6 6', lin('#4f86cf'), 3) + L('M8 -2.6C13.4 -4.6 13.8 4.6 6.6 6', '#7fb0e8', 1.4) + K_('M-7 1.4C-10 1 -11 -3 -13.4 -4.4L-10.6 -6C-8.4 -4.4 -8 -2.4 -6.4 -2.4Z', '#7fb0e8') + K_('M-8 2C-8 -4 -5 -6.4 0 -6.4C5 -6.4 8 -4 8 2C8 8 5.4 10.6 0 10.6C-5.4 10.6 -8 8 -8 2Z', '#7fb0e8') + K_('M-5 -6Q0 -10.4 5 -6Z', '#a9cdf2') + C_(0, -10, 1.7, 1.7, '#f4c25c', .9) + L('M-5 1.4Q-4.6 -2 -2 -3', '#fffaf0', 1.5, 'opacity=".8"') + P(petalos(5, 3.2), '#fffaf0', 'transform="translate(1.6 4)"') + E(1.6, 4, 1, 1, '#f4c25c'),
  'dedal': () => K_('M-5.4 -7Q0 -13 5.4 -7L8 8H-8Z', '#f4c25c') + rep(3, j => rep(4 + (j > 0), i => E(r1((i - (3 + (j > 0)) / 2) * 3.1), -4 + j * 3.4, .8, .8, lin('#f4c25c'), 'opacity=".6"')).join('')).join('') + Q_(-9.4, 7, 18.8, 4.4, 1.8, '#f7d98a') + L('M-4 -7Q-2.6 -9 0 -9.4', '#fffaf0', 1.4),
  'aguja': () => L('M-6 -7C2 -13 11 -7 7 -1C3 5 -2 4 1 9Q4 13 11 10', lin('#e0526e'), 2.6) + L('M-6 -7C2 -13 11 -7 7 -1C3 5 -2 4 1 9Q4 13 11 10', '#ef7f86', 1.4) + g('rotate(-24 -5 0)', K_('M-7 -9Q-5 -13 -3 -9L-4.4 11L-5 13.4L-5.6 11Z', '#c9d0e4') + E(-5, -8, .8, 2.2, CIRUELA)),
  'botón': () => dBoton({ m: 'botón', lch: [.74, .15, 48], agujeros: 4, d: 24 }),
  'bobina': () => C_(0, 9, 8, 3, '#e2ad6c') + Q_(-6, -8, 12, 16, 1.6, '#9a72c9') + R(-6, -8, 12, 16, 1.6, V.cil) + L('M-5.6 -5Q0 -3.6 5.6 -5M-5.6 -1.4Q0 0 5.6 -1.4M-5.6 2.2Q0 3.6 5.6 2.2M-5.6 5.8Q0 7.2 5.6 5.8', luz('#9a72c9', .5), .9) + C_(0, -9, 8, 3, '#f3cf97') + E(0, -9, 2.2, .9, '#8a5a3a') + L('M6 4Q12 5 11 11', '#9a72c9', 1.4),
};
const motivo = (k, s) => g(`scale(${Math.round(s / 28 * 1000) / 1000})`, ILUSTRA[k]());
/** El motivo a puntadas, para los bordados. */
const motivoCruz = k => MOTIVOS[k][1].split('/').map(f => [...f].map(c => TINTES[c] || null));

/* ---------- botón ---------- */
const AGUJ = { 2: [[-1, 0], [1, 0]], 3: [[0, -1.05], [.95, .62], [-.95, .62]], 4: [[-.82, -.82], [.82, -.82], [.82, .82], [-.82, .82]] };
function dBoton(p) {
  const r = (p.d || 44) / 2 - .4, c = tinte(lchDe(p)), f = p.forma || 'redondo', d = silueta(f, r), d2 = silueta(f, r * .78);
  let s = suelo_(r1(r * .08), r1(r * .16), r1(r * 1.12), r1(r * 1.1)) + P(d, c.b, bo(c.o, r1(Math.max(1, r * .06)))) + P(d, V.lin) + L(d2, som(c.b, .3), r1(r * .07)) + P(silueta(f, r * .75), V.hon);
  if (p.agujeros === 'pie') {
    s += suelo_(r1(r * .06), r1(r * .12), r1(r * .62), r1(r * .6)) + E(0, 0, r1(r * .5), r1(r * .5), c.b, bo(c.o, r1(r * .055))) + E(0, 0, r1(r * .5), r1(r * .5), V.esf) + P(petalos(5, r1(r * .3)), c.l, 'opacity=".7"') + E(0, 0, r1(r * .09), r1(r * .09), c.s);
  } else {
    const q = r * .25, a = r * (p.agujeros === 2 ? .15 : .125);
    for (const [x, y] of AGUJ[p.agujeros || 4]) s += E(r1(x * q * 1.1 + r * .03), r1(y * q * 1.1 + r * .045), r1(a * 1.08), r1(a * 1.08), c.l) + E(r1(x * q * 1.1), r1(y * q * 1.1), r1(a), r1(a), c.p);
  }
  return s + L(`M${r1(-r * .78)} ${r1(-r * .36)}A${r1(r * .87)} ${r1(r * .87)} 0 0 1 ${r1(-r * .24)} ${r1(-r * .83)}`, '#fffaf0', r1(r * .085), 'opacity=".78"');
}

/* ---------- hilos ---------- */
const BANDAS = [
  'M-11 0A11 7 0 1 1 11 0A11 7 0 1 1 -11 0Z', 'M-9 -5.5Q-9 -7.5 -7 -7.5H7Q9 -7.5 9 -5.5V5.5Q9 7.5 7 7.5H-7Q-9 7.5 -9 5.5Z', 'M0 -10L11 0L0 10L-11 0Z',
  'M0 -9.5L11 8H-11Z', 'M-5.5 -8.5H5.5L11 0L5.5 8.5H-5.5L-11 0Z', 'M-4 -9H4V-4H10V4H4V9H-4V4H-10V-4H-4Z'];
const banda = (n, k = 1) => n == null ? '' : g(`scale(${k})`, P(BANDAS[n], CIRUELA, 'opacity=".22" transform="translate(.8 1.6)"') + P(BANDAS[n], '#fff6ea', bo('#a5789a', 1.1)));
/** Tres madejas que se cruzan: hebras de luz, de sombra y de fondo, siempre en el mismo sitio. */
const HEBRAS = (() => {
  const fam = (a, n, cu, t0) => { const o = ['', '', ''], co = Math.cos(a), si = Math.sin(a), pt = (x, y) => `${r1((x * co - y * si) * 20.2)} ${r1((x * si + y * co) * 20.2)}`; for (let i = 0; i < n; i++) { const v = (-1 + 2 * (i + .5) / n) * 1.05; o[(i + t0) % 3] += `M${pt(-1.1, v + cu * .5)}Q${pt(0, v - cu * .55)} ${pt(1.1, v + cu * .5)}`; } return o; };
  return [fam(-.32, 13, .5, 0), fam(.95, 14, .42, 1), fam(1.85, 13, .3, 2)];
})();
function dOvillo(p, suelto) {
  const c = tinte(lchDe(p)), k = (p.d || 44) / 44, l3 = luz(c.b, .45), s1 = som(c.b, .26), s2 = som(c.b, .44), cabo = suelto ? 'M13 15Q22 13 21.6 19.6Q18 26 12 22.8Q7 20 3.4 24.8' : 'M14 15Q9.4 21.4 1 20.6', f = ([a, b, d]) => L(a, l3, 1.05, 'opacity=".8"') + L(b, s1, .95, 'opacity=".7"') + L(d, s2, .95, 'opacity=".6"');
  const s = suelo_(1.6, 4, 23, 22) + E(0, 0, 20.4, 20.4, c.b, bo(c.o, 1.1)) + `<g clip-path="url(#cp-ov)">${f(HEBRAS[0])}<g clip-path="url(#cp-ov1)">${E(0, 0, 21, 21, c.b, 'opacity=".94"')}${f(HEBRAS[1])}</g><g clip-path="url(#cp-ov2)">${E(0, 0, 21, 21, luz(c.b, .14), 'opacity=".92"')}${f(HEBRAS[2])}</g></g>` + E(0, 0, 20.3, 20.3, V.esf, 'opacity=".9"') + L(cabo, c.o, 4) + L(cabo, c.b, 2.5) + L(cabo, c.l, .8, 'opacity=".8"');
  return g(k === 1 ? '' : `scale(${r1(k * 100) / 100})`, s + banda(p.banda, .95));
}
/** Lana o cordón de pie, con su grosor real y una vitola de papel. */
function dHebra(p, h, suelto) {
  const c = tinte(lchDe(p)), q = p.grosor, a = -h / 2, b = h / 2, x = q / 2, r = Math.min(x, 9); let d1 = '', d2 = '';
  const paso = Math.max(4.2, q * .7);
  if (q > 3.4) for (let y = a + paso * .7; y < b - paso * .4; y += paso) {
    if (p.trenza) d1 += `M${r1(-x * .8)} ${r1(y)}L0 ${r1(y + paso * .5)}L${r1(x * .8)} ${r1(y)}`;
    else { d1 += `M${r1(-x * .78)} ${r1(y - paso * .3)}Q0 ${r1(y)} ${r1(x * .78)} ${r1(y + paso * .34)}`; d2 += `M${r1(-x * .6)} ${r1(y + paso * .02)}Q0 ${r1(y + paso * .3)} ${r1(x * .6)} ${r1(y + paso * .6)}`; }
  }
  let s = R(-x + 1.6, a + 2.4, q, h, r, CIRUELA, 'opacity=".18"') + R(-x, a, q, h, r, c.b, bo(c.o, 1.1)) + L(d1, som(c.b, .42), lim(q * .1, .9, 1.9), 'opacity=".75"') + (d2 ? L(d2, luz(c.b, .5), lim(q * .09, .7, 1.7), 'opacity=".75"') : '') + R(-x, a, q, h, r, V.cil);
  const w = Math.max(q + 5, 11); s += R(-w / 2 + .8, -6.4, w, 14, 2, CIRUELA, 'opacity=".18"') + R(-w / 2, -7.4, w, 14, 2, '#fff6ea', bo('#a5789a', 1)) + E(0, -.4, 2.6, 2.6, c.b);
  if (suelto) s += L(`M${r1(x * .3)} ${b - 3}q8 5 1 8t-9 1`, c.o, 3) + L(`M${r1(x * .3)} ${b - 3}q8 5 1 8t-9 1`, c.b, 1.6);
  return s;
}

/* ---------- papeles ---------- */
function dWashi(p, suelto) {
  const c = tinte(lchDe(p)), t = trama(p.estampado, c), cuerpo = 'M-20 -8V12A20 7 0 0 0 20 12V-8Z';
  let s = suelo_(1.5, 16, 25, 9) + P(cuerpo, c.b); if (t) s += R(-20, -9, 40, 29, 0, t, 'clip-path="url(#cp-rollo)"');
  s += P(cuerpo, V.cil) + P(cuerpo, 'none', bo(c.o, 1.2)) + E(0, -8, 20, 7, c.l, bo(c.o, 1.2)) + E(0, -8, 16.4, 5.6, 'none', `stroke="${c.b}" stroke-width=".8" opacity=".7"`) + E(0, -8, 12.6, 4.3, '#eccb98', bo('#a8764f', 1)) + E(0, -7.3, 9.6, 2.9, '#8f6250') + L('M-18 -9.6Q-13 -13.4 -6 -14', '#fffaf0', 1.3, 'opacity=".8"');
  s += suelto ? P('M20 -4Q27 -7 27 1Q27 11 20 14L22 10L19 7L22 4L19 1Z', c.l, bo(c.o, 1.1)) : L('M20 -7V11', c.o, 1.5);
  return s;
}
function dPapel(p, suelto) {
  const c = tinte(lchDe(p)), t = trama(p.estampado, c), d = suelto ? 'M-22 -19.5Q-22 -22 -19.5 -22H8L22 -8V19.5Q22 22 19.5 22H-19.5Q-22 22 -22 19.5Z' : 'M-22 -19.5Q-22 -22 -19.5 -22H19.5Q22 -22 22 -19.5V19.5Q22 22 19.5 22H-19.5Q-22 22 -22 19.5Z';
  let s = P(d, CIRUELA, SOM) + P(d, c.b) + (t ? P(d, t) : '') + P(d, V.lin) + P(d, 'none', bo(c.o, 1.1));
  if (p.motivo) s += E(.8, 1.6, 16.4, 16.4, CIRUELA, 'opacity=".16"') + E(0, 0, 16.4, 16.4, '#fffaf0', bo(c.o, 1)) + motivo(p.motivo, 27);
  if (suelto) s += P('M8 -22L22 -8H10.5Q8 -8 8 -10.5Z', '#fff6ea', bo(c.o, 1));
  return s;
}
function dRecorte(p) {
  const c = tinte(lchDe(p)), t = trama(p.estampado, c), d = RECORTES[p.silueta];
  let s = P(d, CIRUELA, SOM) + P(d, c.b) + (t ? R(-25, -25, 50, 50, 0, t, `clip-path="url(#cp-${p.silueta})"`) : '') + P(d, V.lin) + P(d, 'none', bo(c.o, 1.3));
  if (p.silueta === 'sobre') s += P('M-22.4 -14.6L-1.6 3Q0 4.2 1.6 3L22.4 -14.6Z', c.l, bo(c.o, 1.2)) + E(0, 1.4, 3.4, 3.4, '#f4c25c', bo(lin('#f4c25c'), .9));
  if (p.silueta === 'etiqueta') s += E(0, -12, 4.6, 4.6, '#fff6ea', bo(c.o, 1)) + E(0, -12, 2.2, 2.2, c.p);
  return s;
}

/* ---------- cuentas ---------- */
const VAHO = 'M-.95 .1C-.98 -.32 -.62 -.5 -.36 -.3C-.1 -.42 .12 -.18 .02 .08C.22 .26 .08 .56 -.16 .56C-.24 .86 -.62 .8 -.72 .6C-.9 .52 -.98 .36 -.95 .1Z';
const vaho = k => g(`scale(${k})`, P(VAHO, '#fffaf0', 'opacity=".88"') + P('M-.72 .14C-.72 -.1 -.5 -.16 -.36 -.06', 'none', 'stroke="#fff" stroke-width=".1" stroke-linecap="round"'));
const siluetaCuenta = (f, r) => f === 'cubo' ? silueta('cuadrado', r) : f === 'lágrima' ? `M0 ${r1(-r)}C${r1(r * .22)} ${r1(-r * .62)} ${r1(r * .84)} ${r1(-r * .16)} ${r1(r * .84)} ${r1(r * .24)}A${r1(r * .84)} ${r1(r * .76)} 0 0 1 ${r1(-r * .84)} ${r1(r * .24)}C${r1(-r * .84)} ${r1(-r * .16)} ${r1(-r * .22)} ${r1(-r * .62)} 0 ${r1(-r)}Z`
  : f === 'canutillo' ? `M${r1(-r * .42)} ${r1(-r * .8)}V${r1(r * .8)}A${r1(r * .42)} ${r1(r * .15)} 0 0 0 ${r1(r * .42)} ${r1(r * .8)}V${r1(-r * .8)}Z` : silueta('redondo', r);
function dCuenta(p) {
  const r = (p.d || 42) / 2 - .4, c = tinte(lchDe(p)), f = p.forma || 'redonda', w = r1(Math.max(.9, r * .06));
  let d = siluetaCuenta(f, r), s;
  if (f === 'redonda' && p.sup === 'facetada') d = poli(8, r1(r * 1.02), Math.PI / 8);
  s = (f === 'canutillo' ? suelo_(r1(r * .1), r1(r * .9), r1(r * .62), r1(r * .26)) : suelo_(r1(r * .08), r1(r * .18), r1(r * 1.12), r1(r * 1.08))) + P(d, c.b, bo(c.o, w));
  if (f === 'canutillo') return s + P(d, V.cil) + E(0, r1(-r * .8), r1(r * .42), r1(r * .15), c.l, bo(c.o, w)) + E(0, r1(-r * .8), r1(r * .18), r1(r * .07), c.p) + L(`M${r1(-r * .2)} ${r1(-r * .5)}V${r1(r * .5)}`, '#fffaf0', r1(r * .1), 'opacity=".8"');
  if (f === 'redonda' && p.sup === 'estriada') { let a = '', b = ''; for (const [k, v] of [[.24, 0], [.52, 1], [.78, 0]]) { const e = `M0 ${r1(-r * .97)}Q${r1(k * r * 1.5)} 0 0 ${r1(r * .97)}M0 ${r1(-r * .97)}Q${r1(-k * r * 1.5)} 0 0 ${r1(r * .97)}`; if (v) b += e; else a += e; } s += L(a, som(c.b, .4), r1(r * .11), 'opacity=".7"') + L(b, luz(c.b, .55), r1(r * .1), 'opacity=".75"'); }
  if (f === 'redonda' && p.sup === 'topos') for (const [x, y] of [[-.42, -.12], [.12, -.52], [.54, .02], [.02, .24], [-.34, .6], [.42, .62]]) s += E(r1(x * r), r1(y * r), r1(r * .165), r1(r * .165), c.claro ? som(c.b, .4) : '#fff6e2');
  s += P(d, V.esf);
  if (f === 'redonda' && p.sup === 'facetada') { const a = i => `${r1(r * .52 * Math.cos(Math.PI / 8 + i * Math.PI / 4))} ${r1(r * .52 * Math.sin(Math.PI / 8 + i * Math.PI / 4))}`, b = i => `${r1(r * Math.cos(Math.PI / 8 + i * Math.PI / 4))} ${r1(r * Math.sin(Math.PI / 8 + i * Math.PI / 4))}`; s += P(poli(8, r1(r * .52), Math.PI / 8), luz(c.b, .3), 'opacity=".55"') + L(rep(8, i => `M${a(i)}L${b(i)}`).join('') + poli(8, r1(r * .52), Math.PI / 8), luz(c.b, .65), r1(r * .06), 'opacity=".7"'); }
  if (f === 'cubo') s += L(silueta('cuadrado', r * .68), luz(c.b, .6), r1(r * .08), 'opacity=".6"');
  s += E(0, f === 'lágrima' ? r1(r * .16) : 0, r1(r * .15), r1(r * .15), c.p);
  return s + E(r1(-r * .4), r1(f === 'lágrima' ? -r * .1 : -r * .45), r1(r * .2), r1(r * .125), '#fffdf5', `opacity=".9" transform="rotate(-40 ${r1(-r * .4)} ${r1(f === 'lágrima' ? -r * .1 : -r * .45)})"`);
}

/* ---------- pinceles, tubos, lápices y tarros ---------- */
const VIROLA = ['#cfd5e6', '#eec56a', '#e3a07c'];
function dPincel(p, corto) {
  const c = tinte(lchDe(p)), H = corto ? 46 : 68, y0 = -H / 2, pelo = corto ? 15 : 21, vir = corto ? 7 : 11, w = p.ancho || (p.punta === 'abanico' ? 34 : p.punta === 'plana' ? 17 : 13);
  const v = p.uso === 'usado' ? '#9a93a8' : VIROLA[p.virola || 0], vo = lin(v), cv = lim(w * .42, 3.4, 8), y1 = y0 + pelo, y2 = y1 + vir, fin = H / 2, pe = p.uso === 'usado' ? '#a98a72' : '#c98f58', po = lin(pe);
  let cerda;
  if (p.punta === 'abanico') cerda = `M${-cv} ${y1 + 1}L${-w / 2} ${y0 + 6}Q0 ${y0 - 5} ${w / 2} ${y0 + 6}L${cv} ${y1 + 1}Z`;
  else if (p.punta === 'plana' || p.ancho) { const a = w / 2; cerda = `M${-Math.min(cv, a)} ${y1 + 1}Q${-a} ${y1 - 5} ${-a} ${y0 + 5}V${y0 + 2}Q${-a} ${y0} ${-a + 1.5} ${y0}H${a - 1.5}Q${a} ${y0} ${a} ${y0 + 2}V${y0 + 5}Q${a} ${y1 - 5} ${Math.min(cv, a)} ${y1 + 1}Z`; }
  else cerda = `M${-cv} ${y1 + 1}Q${-w / 2 - 1} ${y1 - 9} 0 ${y0}Q${w / 2 + 1} ${y1 - 9} ${cv} ${y1 + 1}Z`;
  const mango = `M${-cv + 1} ${y2 - 1}H${cv - 1}Q${cv + 1.6} ${r1(mezcla(y2, fin, .3))} 2.6 ${fin - 3}Q0 ${fin + 2} -2.6 ${fin - 3}Q${-cv - 1.6} ${r1(mezcla(y2, fin, .3))} ${-cv + 1} ${y2 - 1}Z`;
  let s = P(mango + cerda, CIRUELA, SOM) + P(mango, c.b, bo(c.o, 1.1)) + P(mango, V.cil) + P(cerda, pe, bo(po, 1.1)) + P(cerda, V.ver);
  s += p.punta === 'abanico' ? L(`M0 ${y1 - 1}V${y0 + 2}M-1.6 ${y1 - 1}L${-w * .26} ${y0 + 3}M1.6 ${y1 - 1}L${w * .26} ${y0 + 3}`, po, 1, 'opacity=".55"') : L(`M0 ${y1 - 1}V${y0 + 5}${w > 14 ? `M${-w * .25} ${y1 - 4}V${y0 + 4}M${w * .25} ${y1 - 4}V${y0 + 4}` : ''}`, po, 1, 'opacity=".5"');
  s += R(-cv, y1, cv * 2, vir, 1.4, v, bo(vo, 1.1)) + R(-cv, y1, cv * 2, vir, 1.4, V.cil) + L(`M${-cv + .6} ${y1 + vir * .62}H${cv - .6}`, vo, .9, 'opacity=".7"');
  if (p.uso === 'usado') { const q = corto ? .62 : 1; s += [['#4f9fd8', -1.5, .16], ['#f2b134', 1.8, .42], ['#e0526e', -1, .66]].map(([f, x, t]) => E(x, r1(mezcla(y2 + 4, fin, t)), 3.4 * q, 2.8 * q, f, bo('#fff6ea', .9))).join(''); }
  else if (p.uso === 'nuevo') s += L(`M${-cv + 1.8} ${y1 + 2}V${y1 + vir - 2}`, '#fffdf5', 1.7);
  return s;
}
function dTubo(p, corto) {
  const c = tinte(lchDe(p)), k = corto ? .7 : 1, e = p.lleno || 'lleno', al = '#eceaf2', as = '#bdb8cf', ao = '#857a9c';
  let s = '', y = -32;
  const tapon = R(-6, y, 12, 8.6, 2, c.s, bo(c.o, 1)) + R(-6, y, 12, 8.6, 2, V.cil) + L(`M-3 ${y + 2}V${y + 6.4}M0 ${y + 2}V${y + 6.4}M3 ${y + 2}V${y + 6.4}`, c.o, .9, 'opacity=".6"'), cuello = R(-3.6, y + 8, 7.2, 3.6, 0, as);
  if (e === 'lleno') {
    const d = 'M-9 -21Q-14 -20 -14 -14L-15 30H15L14 -14Q14 -20 9 -21Z';
    s = P(d, CIRUELA, SOM) + P(d, al, bo(ao, 1.1)) + P('M-14.2 -10L-14.7 18H14.7L14.2 -10Z', c.b) + E(0, 4, 7.4, 7.4, '#fff6ea') + E(0, 4, 4.4, 4.4, c.b) + P(d, V.cil) + R(-15.4, 26, 30.8, 6, 1.4, as, bo(ao, 1.1)) + L('M-9.5 -16L-10 22', '#fffdf5', 2, 'opacity=".75"');
  } else if (e === 'mitad') {
    const d = 'M-9 -21Q-14 -20 -13.4 -12C-12 -2 -15.5 4 -15 14H15C15.5 4 12 -2 13.4 -12Q14 -20 9 -21Z';
    s = P(d + 'M-16 13H16V24H-16Z', CIRUELA, SOM) + P(d, al, bo(ao, 1.1)) + P('M-13.5 -10C-12 -1 -15 4 -15 10H15C15 4 12 -1 13.5 -10Z', c.b) + P(d, V.cil) + L('M-9 -4L3 3M10 -6L1 6', c.o, 1.3, 'opacity=".5"') + R(-16.5, 13, 33, 10, 5, as, bo(ao, 1.1)) + R(-16.5, 13, 33, 10, 5, V.ver) + L('M-13 16.4H12', '#fffdf5', 1.5, 'opacity=".85"');
  } else {
    const d = 'M-9 -21Q-14 -20 -14 -14L-15 -4H15L14 -14Q14 -20 9 -21Z';
    s = P(d + 'M-17 -6H17V16H-17Z', CIRUELA, SOM) + P(d, al, bo(ao, 1.1)) + P('M-14.2 -14L-14.8 -5H14.8L14.2 -14Z', c.b) + P(d, V.cil) + R(-17.5, -6, 35, 21, 10, as, bo(ao, 1.2)) + R(-17, -4.6, 34, 5, 2.5, c.b, 'opacity=".9"') + R(-17.5, -6, 35, 21, 10, V.ver) + L('M-13 4.6H13M-13 9.6H12', ao, 1.2, 'opacity=".6"') + E(17, 4.6, 4.6, 9.4, al, bo(ao, 1.1)) + L('M17 -1.4A2.6 6 0 1 1 15.4 4.6', ao, 1);
  }
  return g(k === 1 ? '' : `scale(${k})`, tapon + cuello + s);
}
function dLapiz(p, corto) {
  const c = tinte(lchDe(p)), H = p.largo || (corto ? 46 : 60), a = -H / 2, b = H / 2, w = 6.5, t = a + 13, cu = `M${-w} ${t}Q${r1(-w * .66)} ${t + 3} ${r1(-w * .33)} ${t}Q0 ${t + 3} ${r1(w * .33)} ${t}Q${r1(w * .66)} ${t + 3} ${w} ${t}V${b - 3}Q${w} ${b} ${w - 3} ${b}H${-w + 3}Q${-w} ${b} ${-w} ${b - 3}Z`;
  return P(`M0 ${a}L${w} ${t}V${b}H${-w}V${t}Z`, CIRUELA, SOM) + P(`M-1.2 ${a + 2}Q0 ${a - .6} 1.2 ${a + 2}L${w} ${t + 1}H${-w}Z`, '#f3d6a6', bo('#a8764f', 1)) + P(`M-1.2 ${a + 2}Q0 ${a - .6} 1.2 ${a + 2}L${r1(w * .42)} ${a + 5.4}H${r1(-w * .42)}Z`, c.b, bo(c.o, .8)) + P(cu, c.b, bo(c.o, 1.1)) + L(`M${r1(-w * .33)} ${t + 3}V${b - 1}M${r1(w * .33)} ${t + 3}V${b - 1}`, som(c.b, .26), .9) + P(cu, V.cil);
}
function dTarro(p) {
  const c = tinte(lchDe(p)), d = 'M-15 -11Q-17.5 -9 -17.5 -5V15Q-17.5 20 -12.5 20H12.5Q17.5 20 17.5 15V-5Q17.5 -9 15 -11Z';
  return suelo_(1.6, 18, 22, 7) + P(d, '#eef6f8', bo('#7f9fb4', 1.2)) + P('M-15.4 -3Q0 -.4 15.4 -3V14.6Q15.4 18 12 18H-12Q-15.4 18 -15.4 14.6Z', c.b) + E(0, -3, 15.4, 2.4, c.l) + P(d, V.cil) + R(-9, 3, 18, 9, 1.6, '#fff6ea', bo('#a5789a', .8)) + E(0, 7.5, 2.4, 2.4, c.b) + R(-17.5, -20, 35, 9.6, 2.8, '#ef7f86', bo(lin('#ef7f86'), 1.1)) + R(-17.5, -20, 35, 9.6, 2.8, V.cil) + L('M-14 -17.4H12', '#fffaf0', 1.3, 'opacity=".6"');
}

/* ---------- interfaz común ---------- */
const MAT = {
  'botón': { pl: 'botones', son: 'boton' }, ovillo: { pl: 'ovillos', son: 'hilo' }, hebra: { pl: 'lanas', son: 'hilo' }, papel: { pl: 'papeles', son: 'papel' }, recorte: { pl: 'recortes', son: 'papel' },
  washi: { pl: 'rollos de washi', son: 'washi' }, cuenta: { pl: 'cuentas', son: 'cuenta' }, pincel: { pl: 'pinceles', son: 'pincel' }, tubo: { pl: 'tubos', son: 'tubo' }, 'lápiz': { pl: 'lápices', son: 'lapiz' }, tarro: { pl: 'tarros', son: 'tarro' },
};
/** Tamaño de la pieza: es el mismo en la mesa y en su sitio. */
function medida(p) {
  if (p.m === 'hebra') return [Math.max(30, p.grosor + 12), 62];
  if ((p.m === 'pincel' || p.m === 'tubo' || p.m === 'lápiz') && !p.corto) return p.m === 'lápiz' && p.largo ? [30, Math.max(48, p.largo + 4)] : p.ancho ? [44, 74] : [52, 72];
  return [50, 50];
}
/** Marcado SVG de una pieza. `fuera` = le falta el remate (cabo suelto, esquina, vaho). */
function dibuja(p, v = 'mesa', fuera = false, giro = 0) { const s = trazo(p, fuera); return giro ? g(`rotate(${r1(giro)})`, s) : s; }
function trazo(p, fuera) {
  const su = fuera && p.det === 'suelto', s = { 'botón': dBoton, ovillo: dOvillo, papel: dPapel, recorte: dRecorte, washi: dWashi, cuenta: dCuenta }[p.m];
  let q = s ? s(p, su) : p.m === 'hebra' ? dHebra(p, 58, su) : p.m === 'pincel' ? dPincel(p, p.corto) : p.m === 'tubo' ? dTubo(p, p.corto) : p.m === 'lápiz' ? dLapiz(p, p.corto) : dTarro(p);
  if (fuera && p.det === 'vaho') q += vaho(p.m === 'tarro' ? 17 : (p.d || 42) / 2);
  return q;
}
/** Pieza lista para incrustar en otro dibujo, a la escala k. */
const enSitio = (p, x, y, k = 1, rot = 0, v = 'mesa', fuera = false) => g(`translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ''}${k !== 1 ? ` scale(${Math.round(k * 1000) / 1000})` : ''}`, dibuja(p, v, fuera));
const svgPieza = (p, v = 'mesa', fuera = false, extra = '', giro = 0) => { const [w, h] = medida(p); return `<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}" aria-hidden="true" ${extra}>${dibuja(p, v, fuera, giro)}</svg>`; };

/* Relieve por familia para «Marcas de color». */
const MARCA = { rojo: 'M-3.6 0H3.6', amarillo: 'M0 -.1V.1', verde: 'M-3 -3L3 3M3 -3L-3 3', azul: 'M-4 1Q-2 -3 0 0T4 -1', morado: 'M0 -3.4L3.6 2.8H-3.6Z', blanco: 'M-3 0A3 3 0 1 1 3 0A3 3 0 1 1 -3 0Z' };
const marcaColor = f => `<svg viewBox="-7 -7 14 14" class="marca" aria-hidden="true"><rect x="-6.5" y="-6.5" width="13" height="13" rx="3" fill="#fff6ea" stroke="${TINTA}"/>${L(MARCA[f], TINTA, f === 'amarillo' ? 4 : 1.7)}</svg>`;

/** Nombre hablado de una pieza: lo que se lee al ampliarla. */
function nombre(p) {
  const co = p.color ? FAM[p.color].n.toLowerCase() : p.nc || '', fem = co.replace(/^(roj|amarill|morad|blanc)o$/, '$1a'), est = p.estampado === 'rayas' || p.estampado === 'topos' ? 'de ' + p.estampado : p.estampado, sup = p.sup === 'topos' ? 'con topos' : p.sup;
  const con = (a, ...b) => mayus([a.trim(), ...b.filter(Boolean)].join(', '));
  switch (p.m) {
    case 'botón': return con('botón ' + co, p.forma && p.forma !== 'redondo' ? p.forma === 'flor' ? 'de flor' : p.forma : null, p.agujeros === 'pie' ? 'de pie' : { 2: 'dos', 3: 'tres', 4: 'cuatro' }[p.agujeros] + ' agujeros');
    case 'ovillo': return con('ovillo ' + co);
    case 'hebra': return con(p.trenza ? 'cordón' : 'lana', 'de ' + r1(p.grosor).toString().replace('.', ',') + ' mm');
    case 'papel': return con('papel ' + co, p.motivo, p.estampado !== 'liso' ? est : null);
    case 'recorte': return con(p.silueta + ' ' + (/a$/.test(p.silueta) ? fem : co), est === 'liso' && /a$/.test(p.silueta) ? 'lisa' : est);
    case 'washi': return con('washi ' + co, est);
    case 'cuenta': return con('cuenta ' + fem, p.forma, sup, p.tam);
    case 'pincel': return p.corto ? con('pincel ' + co) : p.punta ? con('pincel', p.punta === 'abanico' ? 'de abanico' : 'punta ' + p.punta, p.uso) : con('pincel ' + (p.ancho ? 'de ' + Math.round(p.ancho) + ' mm' : co));
    case 'tubo': return con('tubo ' + co, { lleno: 'lleno', mitad: 'a la mitad', enrollado: 'gastado' }[p.lleno]);
    case 'lápiz': return con('lápiz ' + co, p.largo ? 'de ' + Math.round(p.largo) + ' mm' : null);
    default: return con(p.m + ' ' + co);
  }
}

/* ---------- formas con el contorno de su propio color ---------- */
const BO = (w = 1.4, c = TINTA) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const cB = f => /^#[0-9a-f]{6}$/i.test(f) ? lin(f) : TINTA;
const RB = (x, y, w, h, f, b = 1.2) => R(x, y, w, h, 1.4, f, BO(b, cB(f)));
const EB = (x, y, a, b, f, w = 1.2) => E(x, y, a, b, f, BO(w, cB(f)));
const PB = (d, f, w = 1.2) => P(d, f, BO(w, cB(f)));
