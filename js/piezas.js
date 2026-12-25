'use strict';
/* Dibujo de los materiales. Cada pieza es una ficha de atributos; aquí se convierte en SVG.
   Todo se dibuja centrado en (0,0), con la luz arriba a la izquierda. */

const TINTA = '#20262e';
const g = (t, s) => `<g${t ? ` transform="${t}"` : ''}>${s}</g>`;
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (x, y, a, b, f, z = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${z}/>`;
const R = (x, y, w, h, r, f, z = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${f}" ${z}/>`;
const SOM = 'opacity=".2" transform="translate(1.4 2.4)"';

/* ---------- siluetas compartidas ---------- */
const poli = (n, r, a0 = 0, r2 = r) => { let d = ''; const m = r2 === r ? n : n * 2; for (let i = 0; i < m; i++) { const a = a0 + i * 2 * Math.PI / m, q = m === n || i % 2 === 0 ? r : r2; d += (i ? 'L' : 'M') + r1(q * Math.cos(a)) + ' ' + r1(q * Math.sin(a)); } return d + 'Z'; };
function silueta(f, r) {
  if (f === 'cuadrado') { const a = r1(r * .88), q = r1(r * .34), b = r1(a - q); return `M${-b} ${-a}H${b}Q${a} ${-a} ${a} ${-b}V${b}Q${a} ${a} ${b} ${a}H${-b}Q${-a} ${a} ${-a} ${b}V${-b}Q${-a} ${-a} ${-b} ${-a}Z`; }
  if (f === 'hexagonal') return poli(6, r1(r * 1.02), Math.PI / 6);
  if (f === 'flor') { let d = ''; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + Math.PI / 6 + i * Math.PI / 3, x = r1(r * .8 * Math.cos(a)), y = r1(r * .8 * Math.sin(a)); d += i ? `A${r1(r * .43)} ${r1(r * .43)} 0 0 1 ${x} ${y}` : `M${x} ${y}`; } return d + 'Z'; }
  return `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
}
const ESTRELLA = poli(5, 24, -Math.PI / 2, 11.5);
const RECORTES = {
  etiqueta: 'M-20 -10L-12 -20H12L20 -10V17Q20 20 17 20H-17Q-20 20 -20 17Z',
  sobre: 'M-23 -15H23V16H-23Z',
  'círculo': 'M-21 0A21 21 0 1 1 21 0A21 21 0 1 1 -21 0Z',
  estrella: ESTRELLA,
};
/* Defs globales: recortes y estampados. Se usan desde cualquier SVG de la página. */
function defsGlobales() {
  const pt = (id, w, h, s, t = '') => ['w', 'd'].map(k => `<pattern id="pt-${id}-${k}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${t}>${s.replace(/COL/g, k === 'w' ? '#fffdf6' : '#5d6672')}</pattern>`).join('');
  return pt('rayas', 8, 8, '<rect width="4" height="8" fill="COL"/>')
    + pt('topos', 12, 12, '<circle cx="3" cy="3" r="2.6" fill="COL"/><circle cx="9" cy="9" r="2.6" fill="COL"/>')
    + pt('vichy', 11, 11, '<rect width="11" height="5.5" fill="COL" opacity=".55"/><rect width="5.5" height="11" fill="COL" opacity=".55"/>')
    + pt('zigzag', 12, 10, '<path d="M-1 9L6 2L13 9" fill="none" stroke="COL" stroke-width="3.2"/>')
    + Object.entries(RECORTES).map(([k, d]) => `<clipPath id="cp-${k}"><path d="${d}"/></clipPath>`).join('')
    + `<clipPath id="cp-rollo"><path d="M-20 -8V12A20 7 0 0 0 20 12V-8Z"/></clipPath>`;
}
const trama = (e, c) => e && e !== 'liso' ? `url(#pt-${e}-${c.claro ? 'd' : 'w'})` : null;

/* ---------- motivos de papel: siluetas macizas en una caja de 24 ---------- */
const MOTIVOS = {
  flor: ['jardín', 'M12 9.2C10 5 13.8 2 15 5.6C18.8 4.6 19.6 9 16 10C19 12.6 15.4 15.6 13.2 13V17.2C14.4 15 17 14.6 18.4 15.4C17.6 18 15.2 19 13.2 18.6V22.4H11V18.6C8.8 19 6.4 18 5.6 15.4C7 14.6 9.6 15 10.8 17.2V13C8.6 15.6 5 12.6 8 10C4.4 9 5.2 4.6 9 5.6C10.2 2 14 5 12 9.2Z'],
  carretilla: ['jardín', 'M2 6.4H5.6L7 9H20.5L17.6 15.4H12.4A3.4 3.4 0 1 1 7.2 14.2L4.4 8.4H2ZM17 15.4H19.4L20.4 20.4H18.2Z'],
  maceta: ['jardín', 'M5 11.4H19V14.6H17.8L16.4 22H7.6L6.2 14.6H5ZM11 10.6V7.6C7 8 5.4 5.4 5.4 2.8C8.6 2.6 11 4 11.6 6C12.4 3.4 15 1.8 18.6 2.2C18.8 5.8 16.6 8 13 7.8V10.6Z'],
  hoja: ['jardín', 'M4 20.4C2.6 10.4 9 2.8 20.8 2.6C21.6 14 15 20.8 6.8 19L4.8 22L3 20.8ZM8 16.4L16.4 7.6L15.6 6.8L7.4 15.4Z'],
  concha: ['mar', 'M12 2.6C18.4 2.6 22.4 7.4 21.8 12.4L15 18.4L16.2 21.6H7.8L9 18.4L2.2 12.4C1.6 7.4 5.6 2.6 12 2.6ZM11.4 5H12.6V16.6H11.4ZM6.2 7.4L7.2 6.8L10.4 16.4L9.6 16.8ZM17.8 7.4L16.8 6.8L13.6 16.4L14.4 16.8Z'],
  ancla: ['mar', 'M12 1.8A3 3 0 0 1 13.4 7.4V8.8H17V11.2H13.4V18.8C16 18.2 17.8 16.6 18.4 14.6L16.4 15L19.8 11L22 15.4L20.6 15C19.6 19.4 16 22 12 22.4C8 22 4.4 19.4 3.4 15L2 15.4L4.2 11L7.6 15L5.6 14.6C6.2 16.6 8 18.2 10.6 18.8V11.2H7V8.8H10.6V7.4A3 3 0 0 1 12 1.8Z'],
  barco: ['mar', 'M11 2.4V14H3.6ZM12.8 4.6L20.4 14H12.8ZM2 15.6H22L18.6 21.2H5.6Z'],
  faro: ['mar', 'M9 7.6H15L17.4 22H6.6ZM8.4 5.8H15.6V7H8.4ZM9.4 3.6L12 1.4L14.6 3.6V5.4H9.4ZM16.4 3.4L22 1.8V6.4L16.4 5ZM7.6 3.4L2 1.8V6.4L7.6 5Z'],
  cazo: ['cocina', 'M2 9H15.4V9.8L22.4 6.6L23.2 8.6L15.4 12.4V16.4C15.4 18.6 14 20 12 20H5.4C3.4 20 2 18.6 2 16.4ZM2.6 6.6H14.8V8H2.6Z'],
  rodillo: ['cocina', 'M4.6 15.2L15.2 4.6L19.4 8.8L8.8 19.4ZM17 4.8L19.6 2.2C21 1.4 22.6 3 21.8 4.4L19.2 7ZM7 19.2L4.4 21.8C3 22.6 1.4 21 2.2 19.6L4.8 17Z'],
  batidor: ['cocina', 'M10.8 14.4H13.2L13.8 22.4H10.2ZM12 1.6C16.4 1.6 18.4 5.4 17.4 9C16.8 11.4 15 13 13.6 13.6H10.4C9 13 7.2 11.4 6.6 9C5.6 5.4 7.6 1.6 12 1.6ZM12 3.4C10.8 5 10.6 9.6 11.4 12.4H12.6C13.4 9.6 13.2 5 12 3.4ZM9.4 4.4C8.2 6 8.4 9.6 10 11.6C9.4 9 9.4 6.4 10 4.2ZM14.6 4.4C15.8 6 15.6 9.6 14 11.6C14.6 9 14.6 6.4 14 4.2Z'],
  tetera: ['cocina', 'M7 8H16.4C18 8.6 19 10 19.2 11.4L22.8 7.6L23.6 9L19.2 16C18.4 18.8 16.6 20.4 14.6 20.4H8.8C6.6 20.4 5 18.8 4.4 16.6C1.8 16.4 .6 14.4 .6 12.4C.6 9.8 3 8.4 5.4 9.2ZM4.4 11C3.2 10.8 2.4 11.4 2.4 12.6C2.4 13.8 3.2 14.6 4.2 14.6ZM8 7C8.6 5.4 10 4.8 10.8 4.8A1.4 1.4 0 1 1 12.6 4.8C13.6 4.8 15 5.4 15.6 7Z'],
  dedal: ['costura', 'M7.4 5.4C8 2.8 10 2 12 2S16 2.8 16.6 5.4L19 19H5ZM4 20H20V22.4H4ZM9.6 6.2H11V7.6H9.6ZM13 6.2H14.4V7.6H13ZM8.8 9.8H10.2V11.2H8.8ZM11.4 9.8H12.8V11.2H11.4ZM14 9.8H15.4V11.2H14ZM8.2 13.4H9.6V14.8H8.2ZM11.4 13.4H12.8V14.8H11.4ZM14.6 13.4H16V14.8H14.6Z'],
  aguja: ['costura', 'M20.8 1.8C22.6 3.4 21.6 5.4 20 7L3.4 22L2.2 20.8L17 4C18.4 2.4 19.8 1 20.8 1.8ZM19.8 3.4C19 3.4 17.8 4.8 17.4 5.8C18.4 5.6 20 4.4 19.8 3.4ZM17.6 6.6C22 9 22.8 13 19.4 15C16.4 16.8 14.6 15.4 12.8 17.4C11.4 19 13 21 15.4 21.4L15 23C11 22.6 9 19 11.4 16.4C13.6 14 15.8 15.2 18.4 13.6C20.6 12.2 20 9.6 16.8 8Z'],
  'botón': ['costura', 'M12 2A10 10 0 1 1 12 22A10 10 0 1 1 12 2ZM8.8 7.2A1.6 1.6 0 1 0 8.8 10.4A1.6 1.6 0 1 0 8.8 7.2ZM15.2 7.2A1.6 1.6 0 1 0 15.2 10.4A1.6 1.6 0 1 0 15.2 7.2ZM8.8 13.6A1.6 1.6 0 1 0 8.8 16.8A1.6 1.6 0 1 0 8.8 13.6ZM15.2 13.6A1.6 1.6 0 1 0 15.2 16.8A1.6 1.6 0 1 0 15.2 13.6Z'],
  bobina: ['costura', 'M4.4 2H19.6V5.6H4.4ZM4.4 18.4H19.6V22H4.4ZM6.4 6.6H17.6V8.6H6.4ZM6.4 9.6H17.6V11.6H6.4ZM6.4 12.6H17.6V14.6H6.4ZM6.4 15.4H17.6V17.4H6.4Z'],
};
const TEMAS = ['jardín', 'mar', 'cocina', 'costura'];
const motivosDe = t => Object.keys(MOTIVOS).filter(k => MOTIVOS[k][0] === t);
const motivo = (k, s, f) => g(`scale(${s / 24}) translate(-12 -12)`, P(MOTIVOS[k][1], f, 'fill-rule="evenodd"'));

/* ---------- botón ---------- */
const AGUJ = { 2: [[-1, 0], [1, 0]], 3: [[0, -1.05], [.95, .62], [-.95, .62]], 4: [[-.82, -.82], [.82, -.82], [.82, .82], [-.82, .82]] };
function dBoton(p) {
  const r = (p.d || 44) / 2, c = tinte(lchDe(p)), f = p.forma || 'redondo';
  let s = P(silueta(f, r), TINTA, SOM) + P(silueta(f, r), c.b, `stroke="${c.o}" stroke-width="1.3"`);
  s += L(silueta(f, r * .78), c.s, Math.max(1.2, r * .09)) + L(silueta(f, r * .72), c.l, .9, 'opacity=".55"');
  if (p.agujeros === 'pie') {
    s += E(0, 0, r * .56, r * .56, c.s) + E(-r * .04, -r * .06, r * .5, r * .5, c.b);
    for (let i = 0; i < 6; i++) s += L(`M0 ${r1(-r * .16)}L0 ${r1(-r * .4)}`, c.o, r * .08, `transform="rotate(${i * 60})" opacity=".55"`);
    s += E(-r * .2, -r * .24, r * .2, r * .13, '#fff', 'opacity=".75" transform="rotate(-35)"');
  } else {
    const q = r * .25, a = r * (p.agujeros === 2 ? .15 : .13);
    for (const [x, y] of AGUJ[p.agujeros || 4]) s += E(r1(x * q * 1.1), r1(y * q * 1.1 + a * .4), a * 1.12, a * 1.12, c.l, 'opacity=".8"') + E(r1(x * q * 1.1), r1(y * q * 1.1), a, a, c.p);
  }
  return s + L(`M${r1(-r * .66)} ${r1(-r * .34)}A${r1(r * .76)} ${r1(r * .76)} 0 0 1 ${r1(-r * .2)} ${r1(-r * .72)}`, '#fff', r * .09, 'opacity=".7"');
}

/* ---------- hilos ---------- */
const BANDAS = [
  'M-11 0A11 7 0 1 1 11 0A11 7 0 1 1 -11 0Z', 'M-9 -7.5H9V7.5H-9Z', 'M0 -10L11 0L0 10L-11 0Z',
  'M0 -9.5L11 8H-11Z', 'M-5.5 -8.5H5.5L11 0L5.5 8.5H-5.5L-11 0Z', 'M-4 -9H4V-4H10V4H4V9H-4V4H-10V-4H-4Z'];
const banda = (n, k = 1) => n == null ? '' : g(`scale(${k})`, P(BANDAS[n], TINTA, 'opacity=".25" transform="translate(.8 1.4)"') + P(BANDAS[n], '#fbfaf5', `stroke="${TINTA}" stroke-width="1.1"`));
function dOvillo(p, suelto) {
  const c = tinte(lchDe(p)), k = (p.d || 44) / 44;
  let s = E(0, 0, 20.5, 20.5, TINTA, SOM) + E(0, 0, 20.5, 20.5, c.b, `stroke="${c.o}" stroke-width="1.3"`);
  s += L('M-18 -8Q-2 -18 15 -13M-20 0Q-3 -12 19 -6M-19 8Q-2 -5 20 2', c.s, 2) + L('M-14 -14Q0 -20 10 -17M-19 -4Q-3 -15 17.4 -9.6', c.l, 1.6);
  s += L('M-13 15Q-10 0 2 -4M-5 19.4Q-3 6 9 -1M4 20Q5 10 16 4', c.o, 1.5, 'opacity=".7"') + L('M-9 17.4Q-7 3 5.4 -2.6M-.5 20Q1 8 12.4 1.6', c.l, 1.5, 'opacity=".8"');
  s += suelto ? L('M14 15Q22 14 21 20Q18 26 12 22.6Q7 20 4 24.6', c.o, 4) + L('M14 15Q22 14 21 20Q18 26 12 22.6Q7 20 4 24.6', c.b, 2.4)
    : L('M14 15Q9 21 1 20.4', c.o, 4) + L('M14 15Q9 21 1 20.4', c.b, 2.4);
  return g(k === 1 ? '' : `scale(${r1(k * 100) / 100})`, s + banda(p.banda, .95));
}
/** Madeja abierta en el carril: cuerpo ancho y, en los últimos 44 px, el cabo que suena. */
function dMadeja(p, suelto, w) {
  const c = tinte(lchDe(p)), x0 = -w / 2 + 3, x1 = w / 2 - 40, m = (x0 + x1) / 2;
  let s = R(x0, -17.5, x1 - x0, 36, 15, TINTA, 'opacity=".18" transform="translate(1 2)"') + R(x0, -18, x1 - x0, 36, 15, c.b, `stroke="${c.o}" stroke-width="1.3"`);
  for (const [y, q, o] of [[-12, c.l, .9], [-6, c.s, .9], [0, c.l, .7], [6, c.s, 1], [12, c.o, .45]]) s += L(`M${x0 + 7} ${y}Q${r1(mezcla(x0, m, .5))} ${y - 3} ${m} ${y}T${x1 - 7} ${y}`, q, 1.8, `opacity="${o}"`);
  s += R(m - 8, -18.6, 16, 37.2, 2, '#fbfaf5', `stroke="${c.o}" stroke-width="1"`) + (p.banda == null ? '' : g(`translate(${m} 0)`, P(BANDAS[p.banda], c.o, 'transform="scale(.58)"')));
  const d = suelto ? `M${x1 - 3} 0Q${x1 + 8} -13 ${x1 + 17} -4T${x1 + 33} -9Q${x1 + 39} 3 ${x1 + 28} 12` : `M${x1 - 3} 0H${x1 + 28}`;
  return s + L(d, c.o, 6.4) + L(d, c.b, 4) + (suelto ? '' : E(x1 + 30, 0, 5, 5, c.b, `stroke="${c.o}" stroke-width="1.3"`));
}
/** Lana o cordón con su grosor real. */
function dHebra(p, w, suelto, atada) {
  const c = tinte(lchDe(p)), q = p.grosor, a = -w / 2, b = w / 2, y = q / 2;
  let s = R(a, -y + 1.8, w, q, y, TINTA, 'opacity=".2"') + R(a, -y, w, q, y, c.b, `stroke="${c.o}" stroke-width="1"`);
  const paso = Math.max(4.5, q * .72); let d1 = '', d2 = '';
  if (q > 3.4) for (let x = a + paso * .7; x < b - paso * .5; x += paso) {
    if (p.trenza) { d1 += `M${r1(x)} ${r1(-y * .8)}L${r1(x + paso * .5)} 0L${r1(x)} ${r1(y * .8)}`; }
    else { d1 += `M${r1(x - paso * .35)} ${r1(y * .75)}Q${r1(x)} 0 ${r1(x + paso * .35)} ${r1(-y * .75)}`; d2 += `M${r1(x - paso * .05)} ${r1(y * .6)}Q${r1(x + paso * .3)} 0 ${r1(x + paso * .6)} ${r1(-y * .6)}`; }
  }
  s += L(d1, c.o, lim(q * .1, .9, 2), 'opacity=".75"') + (d2 ? L(d2, c.l, lim(q * .09, .7, 1.8), 'opacity=".7"') : L(`M${a + y} ${r1(-y * .45)}H${b - y}`, c.l, lim(q * .1, .6, 1.8), 'opacity=".7"'));
  if (atada) s += R(-3, -y - 1.4, 6, q + 2.8, 2, '#fbfaf5', `stroke="${TINTA}" stroke-width=".9"`);
  if (suelto) s += L(`M${b - 3} 0q6 -9 9 -1t-3 8`, c.o, 2.6) + L(`M${b - 3} 0q6 -9 9 -1t-3 8`, c.l, 1.2);
  return s;
}

/* ---------- papeles ---------- */
function dWashi(p, suelto) {
  const c = tinte(lchDe(p)), t = trama(p.estampado, c), cuerpo = 'M-20 -8V12A20 7 0 0 0 20 12V-8Z';
  let s = E(1, 17, 21, 6, TINTA, 'opacity=".18"') + P(cuerpo, c.b);
  if (t) s += R(-20, -9, 40, 29, 0, t, 'clip-path="url(#cp-rollo)"');
  s += P('M12 -8H20V12A20 7 0 0 1 12 17.4Z', c.o, 'opacity=".22"') + P(cuerpo, 'none', `stroke="${c.o}" stroke-width="1.3"`);
  s += E(0, -8, 20, 7, c.l, `stroke="${c.o}" stroke-width="1.3"`) + E(0, -8, 13, 4.4, '#d9b98a', 'stroke="#8d6a3f" stroke-width="1"') + E(0, -7.4, 9.6, 2.9, '#6f5231');
  s += suelto ? P('M20 -4Q27 -7 27 1Q27 11 20 14L22 10L19 7L22 4L19 1Z', c.l, `stroke="${c.o}" stroke-width="1.2"`) : L('M20 -7V11', c.o, 1.6);
  return s;
}
function dPapel(p, suelto) {
  const c = tinte(lchDe(p)), t = trama(p.estampado, c), d = 'M-22 -22H22V22H-22Z';
  let s = P(d, TINTA, SOM) + P(d, c.b) + (t ? P(d, t) : '') + P(d, 'none', `stroke="${c.o}" stroke-width="1.2"`);
  if (p.motivo) s += E(0, 0, 15.5, 15.5, '#fffdf8', `stroke="${c.o}" stroke-width="1"`) + motivo(p.motivo, 22, TINTA);
  if (suelto) s += P('M7 -23H23V-7Z', '#dddfdc') + P('M7 -22.4L22.4 -7L8 -8.6Z', '#fffdf8', `stroke="${c.o}" stroke-width="1.1"`);
  return s;
}
function dRecorte(p) {
  const c = tinte(lchDe(p)), t = trama(p.estampado, c), d = RECORTES[p.silueta];
  let s = P(d, TINTA, SOM) + P(d, c.b) + (t ? R(-25, -25, 50, 50, 0, t, `clip-path="url(#cp-${p.silueta})"`) : '') + P(d, 'none', `stroke="${c.o}" stroke-width="1.4" stroke-linejoin="round"`);
  if (p.silueta === 'sobre') s += P('M-23 -15L0 4L23 -15Z', c.l, `stroke="${c.o}" stroke-width="1.3" stroke-linejoin="round"`);
  if (p.silueta === 'etiqueta') s += E(0, -12, 3.4, 3.4, '#dddfdc', `stroke="${c.o}" stroke-width="1.4"`);
  return s;
}

/* ---------- cuentas ---------- */
const VAHO = 'M-.95 .1C-.98 -.32 -.62 -.5 -.36 -.3C-.1 -.42 .12 -.18 .02 .08C.22 .26 .08 .56 -.16 .56C-.24 .86 -.62 .8 -.72 .6C-.9 .52 -.98 .36 -.95 .1Z';
const vaho = k => g(`scale(${k})`, P(VAHO, '#f7f9f8', 'opacity=".9"') + P('M-.72 .14C-.72 -.1 -.5 -.16 -.36 -.06', 'none', 'stroke="#fff" stroke-width=".1" stroke-linecap="round"'));
function dCuenta(p) {
  const r = (p.d || 42) / 2, c = tinte(lchDe(p)), f = p.forma || 'redonda';
  let d;
  if (f === 'cubo') d = silueta('cuadrado', r * 1.02);
  else if (f === 'lágrima') d = `M0 ${-r}C${r1(r * .3)} ${r1(-r * .5)} ${r1(r * .8)} ${r1(-r * .1)} ${r1(r * .8)} ${r1(r * .26)}A${r1(r * .8)} ${r1(r * .74)} 0 0 1 ${r1(-r * .8)} ${r1(r * .26)}C${r1(-r * .8)} ${r1(-r * .1)} ${r1(-r * .3)} ${r1(-r * .5)} 0 ${-r}Z`;
  else if (f === 'canutillo') d = `M${r1(-r * .36)} ${r1(-r * .92)}H${r1(r * .36)}V${r1(r * .92)}H${r1(-r * .36)}Z`;
  else d = silueta('redondo', r);
  let s = P(d, TINTA, SOM) + P(d, c.b, `stroke="${c.o}" stroke-width="1.3" stroke-linejoin="round"`);
  if (f === 'redonda') {
    s += P(`M${r1(r * .8)} ${r1(-r * .3)}A${r1(r * .86)} ${r1(r * .86)} 0 0 1 ${r1(-r * .5)} ${r1(r * .7)}A${r1(r * 1.1)} ${r1(r * 1.1)} 0 0 0 ${r1(r * .8)} ${r1(-r * .3)}Z`, c.s);
    if (p.sup === 'facetada') {
      const q = r * .52, a = i => [r1(q * Math.cos(i * Math.PI / 3)), r1(q * Math.sin(i * Math.PI / 3))], b = i => [r1(r * .97 * Math.cos((i + .5) * Math.PI / 3)), r1(r * .97 * Math.sin((i + .5) * Math.PI / 3))];
      for (let i = 0; i < 6; i++) s += P(`M${a(i)}L${b(i)}L${a(i + 1)}Z`, i > 2 ? c.l : c.o, `opacity="${i > 2 ? .85 : .5}"`);
      s += P(poli(6, r1(q)), c.b, `stroke="${c.o}" stroke-width="1"`);
    } else if (p.sup === 'estriada') {
      let e = ''; for (const k of [-.72, -.38, 0, .38, .72]) e += `M0 ${r1(-r * .93)}Q${r1(k * r * 1.9)} 0 0 ${r1(r * .93)}`;
      s += L(e, c.o, r * .1, 'opacity=".85"');
    } else if (p.sup === 'topos') for (const [x, y] of [[0, 0], [-.56, -.2], [.56, .18], [-.2, .6], [.24, -.6]]) s += E(r1(x * r), r1(y * r), r * .165, r * .165, c.claro ? c.o : '#fffdf6');
  } else if (f === 'cubo') s += P(`M${r1(-r * .62)} ${r1(-r * .5)}H${r1(r * .62)}L${r1(r * .44)} ${r1(-r * .28)}H${r1(-r * .44)}Z`, c.l) + P(`M${r1(r * .66)} ${r1(-r * .4)}V${r1(r * .6)}L${r1(r * .44)} ${r1(r * .4)}V${r1(-r * .2)}Z`, c.s);
  else if (f === 'lágrima') s += P(`M${r1(r * .74)} ${r1(r * .12)}A${r1(r * .74)} ${r1(r * .7)} 0 0 1 ${r1(-r * .4)} ${r1(r * .84)}A${r} ${r} 0 0 0 ${r1(r * .74)} ${r1(r * .12)}Z`, c.s);
  else s += R(r * .1, -r * .9, r * .2, r * 1.8, 0, c.s) + E(0, r1(-r * .92), r * .36, r * .12, c.l, `stroke="${c.o}" stroke-width="1"`) + E(0, r1(-r * .92), r * .18, r * .06, c.p);
  if (f !== 'canutillo' && p.sup !== 'topos' && p.sup !== 'facetada') s += E(0, f === 'lágrima' ? r1(-r * .46) : r1(-r * .7), r * .14, r * .09, c.p);
  return s + E(f === 'canutillo' ? -r * .2 : -r * .38, -r * .34, f === 'canutillo' ? r * .06 : r * .15, r * .24, '#fff', `opacity=".85" transform="rotate(${f === 'canutillo' ? 0 : 32} ${r1(-r * .38)} ${r1(-r * .34)})"`);
}

/* ---------- pinceles, tubos, lápices y tarros ---------- */
const VIROLA = [['#d7dbe0', '#9aa2ac', '#5a636e'], ['#e3c067', '#b28a2f', '#73561a'], ['#d99b77', '#a9683f', '#6b3f23']];
function dPincel(p, corto) {
  const c = tinte(lchDe(p)), H = corto ? 46 : 68, y0 = -H / 2, pelo = corto ? 15 : 21, vir = corto ? 7 : 11, w = p.ancho || (p.punta === 'abanico' ? 34 : p.punta === 'plana' ? 17 : 13);
  const v = p.uso === 'usado' ? ['#858b90', '#6f757a', '#4b5055'] : VIROLA[p.virola || 0], cv = lim(w * .42, 3.2, 8), y1 = y0 + pelo, y2 = y1 + vir, fin = H / 2, pe = p.uso === 'usado' ? '#8c6d4a' : '#a5723c', po = '#5b3d1f';
  let cerda;
  if (p.punta === 'abanico') cerda = `M${-cv} ${y1 + 1}L${-w / 2} ${y0 + 6}Q0 ${y0 - 5} ${w / 2} ${y0 + 6}L${cv} ${y1 + 1}Z`;
  else if (p.punta === 'plana' || p.ancho) { const a = w / 2; cerda = `M${-Math.min(cv, a)} ${y1 + 1}Q${-a} ${y1 - 5} ${-a} ${y0 + 5}V${y0 + 1}H${a}V${y0 + 5}Q${a} ${y1 - 5} ${Math.min(cv, a)} ${y1 + 1}Z`; }
  else cerda = `M${-cv} ${y1 + 1}Q${-w / 2 - 1} ${y1 - 9} 0 ${y0}Q${w / 2 + 1} ${y1 - 9} ${cv} ${y1 + 1}Z`;
  const mango = `M${-cv + 1} ${y2 - 1}H${cv - 1}Q${cv + 1.6} ${mezcla(y2, fin, .3)} 2.6 ${fin - 3}Q0 ${fin + 2} -2.6 ${fin - 3}Q${-cv - 1.6} ${mezcla(y2, fin, .3)} ${-cv + 1} ${y2 - 1}Z`;
  let s = P(mango + cerda, TINTA, SOM) + P(mango, c.b, `stroke="${c.o}" stroke-width="1.2"`) + L(`M${-cv + 2.4} ${y2 + 3}Q${-cv + .8} ${mezcla(y2, fin, .4)} -1 ${fin - 6}`, c.l, 1.5, 'opacity=".9"');
  s += P(cerda, pe, `stroke="${po}" stroke-width="1.2" stroke-linejoin="round"`);
  s += p.punta === 'abanico' ? L(`M0 ${y1 - 1}V${y0 + 2}M-1.6 ${y1 - 1}L${-w * .26} ${y0 + 3}M1.6 ${y1 - 1}L${w * .26} ${y0 + 3}`, po, 1.1, 'opacity=".7"') : L(`M0 ${y1 - 1}V${y0 + 5}${w > 14 ? `M${-w * .25} ${y1 - 4}V${y0 + 4}M${w * .25} ${y1 - 4}V${y0 + 4}` : ''}`, po, 1.1, 'opacity=".6"');
  s += R(-cv, y1, cv * 2, vir, 1.2, v[0], `stroke="${v[2]}" stroke-width="1.1"`) + R(cv * .2, y1 + .8, cv * .66, vir - 1.6, .5, v[1]) + L(`M${-cv} ${y1 + vir * .6}H${cv}`, v[2], 1);
  if (p.uso === 'usado') { const q = corto ? .62 : 1; s += [['#2f7fa8', -1.5, .16], ['#d4a017', 1.8, .42], ['#a83246', -1, .66]].map(([f, x, t]) => E(x, r1(mezcla(y2 + 4, fin, t)), 3.4 * q, 2.8 * q, f, 'stroke="#fffdf6" stroke-width=".9"')).join(''); }
  else if (p.uso === 'nuevo') s += L(`M${-cv + 1.6} ${y1 + 2}V${y1 + vir - 2}`, '#fff', 1.8);
  return s;
}
function dTubo(p, corto) {
  const c = tinte(lchDe(p)), k = corto ? .7 : 1, e = p.lleno || 'lleno', al = '#e6e9ea', as = '#a9b0b5', ao = '#59626b';
  let s = '', y = -32;
  const tapon = R(-6, y, 12, 8, 1.5, TINTA, 'stroke="#0d1116" stroke-width="1"') + L(`M-3 ${y + 1.6}V${y + 6.4}M0 ${y + 1.6}V${y + 6.4}M3 ${y + 1.6}V${y + 6.4}`, '#6a7480', 1), cuello = R(-3.6, y + 8, 7.2, 3.4, 0, as);
  if (e === 'lleno') {
    const d = 'M-9 -21Q-14 -20 -14 -14L-15 30H15L14 -14Q14 -20 9 -21Z';
    s = P(d, TINTA, SOM) + P(d, al, `stroke="${ao}" stroke-width="1.2"`) + P('M-14.2 -10L-14.7 18H14.7L14.2 -10Z', c.b) + P('M8 -10L8.4 18H14.7L14.2 -10Z', c.o, 'opacity=".28"') + R(-15.4, 26, 30.8, 6, 1, as, `stroke="${ao}" stroke-width="1.1"`) + L('M-9.5 -16L-10 22', '#fff', 2.2, 'opacity=".8"');
  } else if (e === 'mitad') {
    const d = 'M-9 -21Q-14 -20 -13.4 -12C-12 -2 -15.5 4 -15 14H15C15.5 4 12 -2 13.4 -12Q14 -20 9 -21Z';
    s = P(d + 'M-16 13H16V24H-16Z', TINTA, SOM) + P(d, al, `stroke="${ao}" stroke-width="1.2"`) + P('M-13.5 -10C-12 -1 -15 4 -15 10H15C15 4 12 -1 13.5 -10Z', c.b) + L('M-9 -4L3 3M10 -6L1 6', c.o, 1.4, 'opacity=".6"') + R(-16.5, 13, 33, 10, 5, as, `stroke="${ao}" stroke-width="1.2"`) + L('M-13 16.4H12', '#fff', 1.6, 'opacity=".8"');
  } else {
    const d = 'M-9 -21Q-14 -20 -14 -14L-15 -4H15L14 -14Q14 -20 9 -21Z';
    s = P(d + 'M-17 -6H17V16H-17Z', TINTA, SOM) + P(d, al, `stroke="${ao}" stroke-width="1.2"`) + P('M-14.2 -14L-14.8 -5H14.8L14.2 -14Z', c.b) + R(-17.5, -6, 35, 21, 10, as, `stroke="${ao}" stroke-width="1.3"`) + R(-17, -4.6, 34, 5, 2.5, c.b, 'opacity=".9"') + L('M-13 4.6H13M-13 9.6H12', ao, 1.3, 'opacity=".7"') + E(17, 4.6, 4.6, 9.4, al, `stroke="${ao}" stroke-width="1.2"`) + L('M17 -1.4A2.6 6 0 1 1 15.4 4.6', ao, 1.1);
  }
  return g(k === 1 ? '' : `scale(${k})`, tapon + cuello + s);
}
function dLapiz(p, corto) {
  const c = tinte(lchDe(p)), H = p.largo || (corto ? 46 : 60), a = -H / 2, b = H / 2, w = 6.5, t = a + 13;
  let s = P(`M0 ${a}L${w} ${t}V${b}H${-w}V${t}Z`, TINTA, SOM) + P(`M0 ${a}L${w} ${t}H${-w}Z`, '#ecd2a6', 'stroke="#8d6a3f" stroke-width="1"') + P(`M0 ${a}L${r1(w * .4)} ${a + 5}H${r1(-w * .4)}Z`, c.b, `stroke="${c.o}" stroke-width=".8"`);
  return s + P(`M${-w} ${t}Q${-w * .66} ${t + 3} ${-w * .33} ${t}Q0 ${t + 3} ${w * .33} ${t}Q${w * .66} ${t + 3} ${w} ${t}V${b - 1}Q0 ${b + 1.6} ${-w} ${b - 1}Z`, c.b, `stroke="${c.o}" stroke-width="1.1"`) + R(-w * .33, t + 2, w * .66, H - 16, 0, c.l, 'opacity=".75"') + R(w * .33, t + 2, w * .6, H - 16, 0, c.s);
}
function dTarro(p) {
  const c = tinte(lchDe(p));
  return P('M-17 -10H17V16Q17 21 12 21H-12Q-17 21 -17 16Z', TINTA, SOM) + P('M-17 -11H17V15Q17 20 12 20H-12Q-17 20 -17 15Z', '#eef2f2', `stroke="#59626b" stroke-width="1.2"`) + P('M-15 -4H15V14.6Q15 18 11.6 18H-11.6Q-15 18 -15 14.6Z', c.b) + P('M7 -4H15V14.6Q15 18 11.6 18H7Z', c.s) + E(0, -4, 15, 2.6, c.l) + R(-18.5, -20, 37, 10, 2.5, TINTA) + L('M-15 -17H8', '#6a7480', 1.6) + L('M-11.5 0V11', '#fff', 2.6, 'opacity=".75"');
}

/* ---------- interfaz común ---------- */
const MAT = {
  'botón': { pl: 'botones', son: 'boton' }, ovillo: { pl: 'ovillos', son: 'hilo' }, hebra: { pl: 'lanas', son: 'hilo' }, papel: { pl: 'papeles', son: 'papel' }, recorte: { pl: 'recortes', son: 'papel' },
  washi: { pl: 'rollos de washi', son: 'washi' }, cuenta: { pl: 'cuentas', son: 'cuenta' }, pincel: { pl: 'pinceles', son: 'pincel' }, tubo: { pl: 'tubos', son: 'tubo' }, 'lápiz': { pl: 'lápices', son: 'lapiz' }, tarro: { pl: 'tarros', son: 'tarro' },
};
/** Tamaño de la pieza según dónde esté. */
function medida(p, v) {
  if (p.m === 'ovillo' && v === 'hueco' && p.madeja) return [p.madeja, 44];
  if (p.m === 'hebra') return v === 'hueco' && p.madeja ? [p.madeja, 44] : [52, 48];
  if ((p.m === 'pincel' || p.m === 'tubo' || p.m === 'lápiz') && !p.corto) return p.m === 'lápiz' && p.largo ? [30, Math.max(48, p.largo + 4)] : p.ancho ? [44, 74] : [52, 72];
  return [50, 50];
}
/** Marcado SVG de una pieza. `fuera` = le falta el remate (cabo suelto, esquina, vaho). */
function dibuja(p, v = 'mesa', fuera = false) {
  const su = fuera && p.det === 'suelto';
  let s;
  switch (p.m) {
    case 'botón': s = dBoton(p); break;
    case 'ovillo': s = v === 'hueco' && p.madeja ? dMadeja(p, su, p.madeja) : dOvillo(p, su); break;
    case 'hebra': s = v === 'hueco' && p.madeja ? dHebra(p, p.madeja - 12, su, false) : dHebra(p, 48, su, true); break;
    case 'papel': s = dPapel(p, su); break;
    case 'recorte': s = dRecorte(p); break;
    case 'washi': s = dWashi(p, su); break;
    case 'cuenta': s = dCuenta(p); break;
    case 'pincel': s = dPincel(p, p.corto); break;
    case 'tubo': s = dTubo(p, p.corto); break;
    case 'lápiz': s = dLapiz(p, p.corto); break;
    default: s = dTarro(p);
  }
  if (fuera && p.det === 'vaho') s += vaho(p.m === 'tarro' ? 17 : (p.d || 42) / 2);
  return s;
}
/** Pieza lista para incrustar en otro dibujo, a la escala k. */
const enSitio = (p, x, y, k = 1, rot = 0, v = 'mesa', fuera = false) => g(`translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ''}${k !== 1 ? ` scale(${Math.round(k * 1000) / 1000})` : ''}`, dibuja(p, v, fuera));
const svgPieza = (p, v = 'mesa', fuera = false, extra = '') => { const [w, h] = medida(p, v); return `<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}" aria-hidden="true" ${extra}>${dibuja(p, v, fuera)}</svg>`; };

/* Relieve por familia para «Marcas de color». */
const MARCA = { rojo: 'M-3.6 0H3.6', amarillo: 'M0 -.1V.1', verde: 'M-3 -3L3 3M3 -3L-3 3', azul: 'M-4 1Q-2 -3 0 0T4 -1', morado: 'M0 -3.4L3.6 2.8H-3.6Z', blanco: 'M-3 0A3 3 0 1 1 3 0A3 3 0 1 1 -3 0Z' };
const marcaColor = f => `<svg viewBox="-7 -7 14 14" class="marca" aria-hidden="true"><rect x="-6.5" y="-6.5" width="13" height="13" rx="3" fill="#fbfaf5" stroke="${TINTA}"/>${L(MARCA[f], TINTA, f === 'amarillo' ? 4 : 1.7)}</svg>`;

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
