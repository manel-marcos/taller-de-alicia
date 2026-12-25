'use strict';
/* Utilidades comunes: DOM, azar con semilla, color OKLCH y tiempos. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** Crea un elemento. El texto entra siempre como texto, nunca como marcado. */
function el(tag, attrs, ...hijos) {
  const n = document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'svg') n.innerHTML = v;              // solo marcado generado por el propio juego
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'class') n.className = v;
    else if (k === 'style') n.style.cssText = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const h of hijos.flat()) if (h != null && h !== false) n.append(h);
  return n;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function azar(semilla) {                            // mulberry32
  let a = semilla >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.ent = n => Math.floor(f() * n);
  f.entre = (x, y) => x + f() * (y - x);
  f.de = l => l[f.ent(l.length)];
  f.baraja = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = f.ent(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  return f;
}
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const mezcla = (a, b, t) => a + (b - a) * t;
const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
const r1 = v => Math.round(v * 10) / 10;
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
const NUM = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];

/* ---------- color ---------- */
const _memo = new Map();
function _lin(L, C, H) {
  const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
/** OKLCH a hexadecimal, bajando el croma hasta que quepa en sRGB. */
function ok(L, C, H) {
  L = lim(L, 0, 1); C = Math.max(0, C);
  const k = (L * 1000 | 0) + '|' + (C * 1000 | 0) + '|' + (H * 10 | 0);
  let v = _memo.get(k);
  if (v) return v;
  let c = C, rgb = _lin(L, c, H);
  for (let i = 0; i < 30 && rgb.some(x => x < -.0005 || x > 1.0005); i++) { c *= .93; rgb = _lin(L, c, H); }
  v = '#' + rgb.map(x => { x = lim(x, 0, 1); x = x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055; return Math.round(x * 255).toString(16).padStart(2, '0'); }).join('');
  _memo.set(k, v);
  return v;
}
/** Familia de tonos de un mismo material: base, luz, sombra, contorno y fondo de agujero. */
function tinte([L, C, H]) {
  return { b: ok(L, C, H), l: ok(Math.min(.985, L + .11), C * .8, H), s: ok(L - .1, C, H), o: ok(Math.max(.16, L - .25), C * .85, H), p: ok(Math.max(.12, L - .34), C * .6, H), claro: L > .8 };
}

/* Seis familias que nadie discutiría, separadas en tono y en claridad. */
const FAM = {
  rojo: { n: 'Rojo', t: [[.51, .17, 26], [.45, .155, 22], [.55, .175, 29]] },
  amarillo: { n: 'Amarillo', t: [[.84, .15, 90], [.78, .148, 84], [.89, .13, 96]] },
  verde: { n: 'Verde', t: [[.40, .085, 156], [.66, .09, 148], [.34, .07, 160]] },
  azul: { n: 'Azul', t: [[.46, .13, 258], [.53, .13, 252], [.42, .12, 262]] },
  morado: { n: 'Morado', t: [[.35, .11, 318], [.65, .115, 312], [.31, .09, 322]] },
  blanco: { n: 'Blanco', t: [[.95, .008, 95], [.91, .008, 250], [.97, .006, 95]] },
};
const COLORES = Object.keys(FAM);
/* Colores de oficio: solo en degradados, obras y piezas donde el color no cuenta. */
const EXTRA = { teja: [.6, .135, 42], turquesa: [.63, .095, 200], naranja: [.72, .15, 58], rosa: [.74, .1, 8], tierra: [.47, .075, 60], salvia: [.68, .06, 142], arena: [.82, .05, 85] };
const lchDe = p => p.lch || (p.color ? FAM[p.color].t[p.tono || 0] : [.6, .02, 250]);

/* ---------- tiempo ---------- */
const Ajuste = { materiales: 1, notas: 1, fondo: 1, vibra: true, calma: false, marcas: false, letra: false };
const calma = () => Ajuste.calma || matchMedia('(prefers-reduced-motion: reduce)').matches;
const TURBO = { k: 1 };                             // el modo de pruebas acelera las esperas
const duerme = ms => new Promise(r => setTimeout(r, ms * TURBO.k));
/** Secuencia que se puede saltar: al hacerlo, todas las pausas pendientes terminan. */
class Pauta {
  constructor() { this.rapido = false; this._r = null; }
  pausa(ms) {
    if (this.rapido) return Promise.resolve();
    return new Promise(r => { const t = setTimeout(() => { this._r = null; r(); }, ms * TURBO.k); this._r = () => { clearTimeout(t); r(); }; });
  }
  salta() { this.rapido = true; const r = this._r; this._r = null; r && r(); }
}
