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
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));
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
/* La luz de este taller es crema y la sombra, ciruela: ningún dibujo se aclara con blanco ni se oscurece con negro. */
const CIRUELA = '#4b2c63', CREMITA = '#fff4d8';
const _hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), _mz = new Map();
/** Mezcla de dos colores hexadecimales. */
function mz(a, b, t) { const k = a + b + t; let v = _mz.get(k); if (v) return v; const p = _hex3(a), q = _hex3(b); v = '#' + p.map((x, i) => Math.round(x + (q[i] - x) * t).toString(16).padStart(2, '0')).join(''); if (_mz.size > 4000) _mz.clear(); _mz.set(k, v); return v; }
const luz = (c, t = .3) => mz(c, CREMITA, t), som = (c, t = .3) => mz(c, CIRUELA, t), lin = c => som(c, .42);
/** Familia de tonos de un mismo material: base, luz, sombra, contorno y fondo de agujero. */
function tinte([L, C, H]) { const b = ok(L, C, H); return { b, l: luz(b, .42), s: som(b, .2), o: som(b, .46), p: som(b, .7), claro: L > .8 }; }

/* Seis familias que nadie discutiría, separadas en tono y en claridad. */
const FAM = {
  rojo: { n: 'Rojo', t: [[.59, .19, 16], [.52, .175, 20], [.66, .17, 22]] },
  amarillo: { n: 'Amarillo', t: [[.83, .152, 84], [.78, .15, 72], [.89, .13, 94]] },
  verde: { n: 'Verde', t: [[.60, .12, 152], [.73, .125, 142], [.50, .095, 160]] },
  azul: { n: 'Azul', t: [[.65, .125, 244], [.72, .1, 232], [.54, .135, 256]] },
  morado: { n: 'Morado', t: [[.52, .155, 303], [.67, .125, 308], [.45, .14, 298]] },
  blanco: { n: 'Blanco', t: [[.955, .02, 85], [.92, .018, 60], [.975, .012, 95]] },
};
const COLORES = Object.keys(FAM);
/* Colores de oficio: solo en degradados, obras y piezas donde el color no cuenta. */
const EXTRA = { teja: [.66, .145, 42], turquesa: [.66, .095, 194], naranja: [.75, .145, 58], rosa: [.79, .105, 5], tierra: [.55, .08, 58], salvia: [.72, .07, 142], arena: [.86, .055, 85] };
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
