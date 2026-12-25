'use strict';
/* Geometría del cajón en unidades lógicas (328 de ancho; 240 o 352 de alto) y miniaturas.
   Es pura: la usan el motor, el taller, el libro y el «antes y después». */

const ANCHO = 328, ROT = 24, HUE = 8;
const altoDe = (def, est) => def.alto || est.crecido ? 352 : 240;

/** Celdas de un compartimento elástico: 44, 34 y 24 px; si ni así cabe, abanico. */
function celdasElast(w, h, n) {
  for (const s of [44, 34, 24]) {
    const cols = Math.floor((w + .01) / s), filas = Math.floor((h + .01) / s);
    if (n <= cols * filas) {
      const cw = w / cols, ch = Math.min(h / filas, s * 1.16);
      return { s, k: s / 46, pos: rep(n, i => [(i % cols + .5) * cw, (Math.floor(i / cols) + .5) * ch]) };
    }
  }
  const filas = Math.floor(h / 24), por = Math.ceil(n / filas), dx = (w - 24) / Math.max(1, por - 1);
  return { s: 24, k: 24 / 46, abanico: true, pos: rep(n, i => [12 + (i % por) * dx, (Math.floor(i / por) + .5) * h / filas]) };
}

/** Devuelve, por destino, su rectángulo y el centro de cada hueco (relativos al cajón).
    `fant` = {ci, idx} abre un sitio en un compartimento elástico mientras se arrastra. */
function geometria(def, est, b = est.b || 0, amp = null, fant = null, fuera = null) {
  const H = altoDe(def, est), G = [], idx = est.cs.map((_, i) => i).filter(i => (est.cs[i].b || 0) === b);
  const cs = idx.map(i => est.cs[i]); if (!cs.length) return G;
  const t = cs[0].tipo;
  const alta = est.ps.some(p => ['pincel', 'tubo', 'lápiz'].includes(p.m) && !p.corto);
  const malla = n => n <= 1 ? [1, 1] : n === 2 ? [2, 1] : n === 3 ? [3, 1] : n === 4 ? [2, 2] : [3, 2];

  if (t === 'elast') {
    const cuenta = i => est.cs[i].items.filter(p => !fuera || !fuera.has(p)).length + (fant && fant.ci === i ? fant.n || 1 : 0);
    if (amp) {                                       // vista ampliada: 24 piezas por página a 48 px y los demás grupos debajo
      const otros = idx.filter(i => i !== amp.ci), n = cuenta(amp.ci), pag = amp.pag || 0;
      const pos = rep(n, i => { const q = i - pag * 24; return q < 0 || q > 23 ? null : [20 + (q % 6 + .5) * 48, ((q / 6 | 0) + .5) * 46 + 3]; });
      G[amp.ci] = { x: 0, y: 0, w: ANCHO, h: 190, sl: pos, k: 1, s: 48, amp: true };
      const w = (ANCHO - (otros.length - 1) * 4) / Math.max(1, otros.length);
      otros.forEach((i, j) => { G[i] = { x: j * (w + 4), y: H - 46, w, h: 46, sl: [], k: .4, s: 20, ficha: true }; });
      return G;
    }
    const [nc, nf] = malla(cs.length), w = (ANCHO - (nc - 1) * HUE) / nc, h = (H - (nf - 1) * HUE) / nf;
    idx.forEach((i, j) => {
      const ult = cs.length === 5 && j > 2, x = ult ? (j - 3) * ((ANCHO + HUE) / 2) : (j % nc) * (w + HUE), y = (j / nc | 0) * (h + HUE), ww = ult ? (ANCHO - HUE) / 2 : w;
      const e = celdasElast(ww - 2, h - ROT - 2, cuenta(i));
      G[i] = { x, y, w: ww, h, k: e.k, s: e.s, abanico: e.abanico, sl: e.pos.map(([a, c]) => [x + 1 + a, y + ROT + 1 + c]) };
    });
    return G;
  }
  if (t === 'comp' && cs[0].nx) {                    // cuadrícula con cabeceras de 40
    const { nx, ny } = cs[0], cw = (ANCHO - 40) / nx, ch = (H - 40) / ny;
    idx.forEach(i => { const c = est.cs[i], x = 40 + c.x * cw, y = 40 + c.y * ch; G[i] = { x, y, w: cw, h: ch, k: 1, celda: true, sl: rep(c.huecos, j => [x + cw * (j + .5) / c.huecos, y + ch / 2]) }; });
    return G;
  }
  if (t === 'comp') {
    const [nc, nf] = malla(cs.length), h = (H - (nf - 1) * HUE) / nf;
    idx.forEach((i, j) => {
      const enFila = nf === 2 && cs.length === 5 && j > 2 ? 2 : nc, w = (ANCHO - (enFila - 1) * HUE) / enFila, col = cs.length === 5 && j > 2 ? j - 3 : j % nc;
      const x = col * (w + HUE), y = (j / nc | 0) * (h + HUE), n = est.cs[i].huecos, ha = h - ROT; let mejor = [1, 0];
      for (let q = 1; q <= n; q++) { const f = Math.ceil(n / q), v = Math.min(w / q / (alta ? 52 : 48), ha / f / (alta ? 72 : 46)); if (v > mejor[1] + .001) mejor = [q, v]; }
      const q = mejor[0], f = Math.ceil(n / q), pw = Math.min(w / q, alta ? 56 : 62);
      G[i] = { x, y, w, h, k: Math.min(1, mejor[1]), sl: rep(n, s => [x + w / 2 + (s % q - (q - 1) / 2) * pw, y + ROT + ha * ((s / q | 0) + .5) / f]) };
    });
    return G;
  }
  const eje = cs[0].eje;                              // carriles
  if (eje === 'x') { const h = H / cs.length; idx.forEach((i, j) => { const n = est.cs[i].n; G[i] = { x: 0, y: j * h, w: ANCHO, h, eje, k: 1, base: j * h + h - 9, sl: rep(n, s => [ANCHO * (s + .5) / n, j * h + h / 2]) }; }); return G; }
  if (eje === 'c') { const w = ANCHO / cs.length, an = Math.min(w, 80), x0 = (ANCHO - an * cs.length) / 2; idx.forEach((i, j) => { const n = est.cs[i].n, ch = (H - 40) / n; G[i] = { x: x0 + j * an, y: 40, w: an, h: H - 40, eje, k: 1, sl: rep(n, s => [x0 + (j + .5) * an, 40 + ch * (s + .5)]) }; }); return G; }
  const w = (ANCHO - (cs.length - 1) * HUE) / cs.length;
  idx.forEach((i, j) => { const n = est.cs[i].n, ch = Math.min(50, H / n), y0 = (H - ch * n) / 2; G[i] = { x: j * (w + HUE), y: y0, w, h: ch * n, eje: 'y', ch, k: 1, canto: 44, sl: rep(n, s => [j * (w + HUE) + w / 2, y0 + ch * (s + .5)]) }; });
  return G;
}
/** Ajuste fino: los lápices se apoyan en la línea del estante y los pinceles también. */
const ajusteY = (p, c, q) => q.base && p.m === 'lápiz' ? q.base - (p.largo || 60) / 2 - q.sl[0][1] : q.base ? q.base - 36 - q.sl[0][1] : 0;

/* ---------- dibujo del cajón ---------- */
const MADERA = { c: '#ecd8b4', m: '#dcc194', o: '#b99a68', b: '#8a6d42', f: '#bcc7c9', h: '#a9b6b9', hl: '#cdd6d7' };
function fondoCajon(def, est, G, H) {
  let s = R(-8, -8, ANCHO + 16, H + 16, 7, MADERA.m, `stroke="${MADERA.b}" stroke-width="1.4"`) + R(-8, -8, ANCHO + 16, 4, 2, MADERA.c) + R(-3, -3, ANCHO + 6, H + 6, 4, MADERA.o) + R(-1, -1, ANCHO + 2, H + 2, 3, MADERA.f);
  const celda = G.some(q => q && q.celda), eje = (G.find(Boolean) || {}).eje;
  if (celda) {
    const q = G.find(Boolean), c = est.cs[G.indexOf(q)], cw = q.w, ch = q.h;
    s += R(-1, -1, ANCHO + 2, 40, 2, MADERA.c) + R(-1, -1, 40, H + 2, 2, MADERA.c);
    for (let i = 0; i <= c.nx; i++) s += L(`M${r1(40 + i * cw)} 0V${H}`, MADERA.o, 2.4);
    for (let i = 0; i <= c.ny; i++) s += L(`M0 ${r1(40 + i * ch)}H${ANCHO}`, MADERA.o, 2.4);
  }
  G.forEach((q, i) => {
    if (!q) return; const c = est.cs[i];
    if (q.celda) { q.sl.forEach(([x, y]) => { s += E(r1(x), r1(y), 15, 15, MADERA.h, 'opacity=".55"'); }); return; }
    if (q.eje === 'x') { s += (q.y > 0 ? R(-3, q.y - 4, ANCHO + 6, 8, 0, MADERA.m, `stroke="${MADERA.o}"`) : '') + L(`M4 ${q.base}H${ANCHO - 4}`, MADERA.o, 2.6); q.sl.forEach(([x]) => { s += R(x - 16, q.base - 4, 32, 3, 1.5, MADERA.h); }); return; }
    if (q.eje === 'c') { if (q.x > 1) s += R(q.x - 1.5, 0, 3, H, 0, MADERA.o); s += R(q.x + 1.5, -1, q.w - 3, 40, 0, MADERA.c); q.sl.forEach(([x, y]) => { s += E(r1(x), r1(y), 16, 16, MADERA.h, 'opacity=".7"'); }); return; }
    if (q.eje === 'y') { if (q.x > 1) s += R(q.x - HUE + 1, -3, HUE - 2, H + 6, 0, MADERA.m, `stroke="${MADERA.o}"`); q.sl.forEach(([x, y]) => { s += R(q.x + 4, y - q.ch / 2 + 3, q.w - 48, q.ch - 6, 12, MADERA.h, 'opacity=".6"') + E(q.x + q.w - 20, y, 4, 4, MADERA.h); }); s += L(`M${q.x + q.w - 42} ${q.y + 4}V${q.y + q.h - 4}`, MADERA.hl, 2, 'stroke-dasharray="1 6"'); return; }
    if (q.x > 1) s += R(q.x - HUE + 1, q.y - 4, HUE - 2, q.h + 8, 0, MADERA.m, `stroke="${MADERA.o}"`);
    if (q.y > 1 && !q.ficha) s += R(q.x - 4, q.y - HUE + 1, q.w + 8, HUE - 2, 0, MADERA.m, `stroke="${MADERA.o}"`);
    if (q.ficha) s += R(q.x + 1, q.y, q.w - 2, q.h, 5, MADERA.c, `stroke="${MADERA.b}"`);
    if (c.tipo === 'comp') q.sl.forEach(([x, y]) => { s += E(r1(x), r1(y), 17 * q.k, 17 * q.k, MADERA.h, 'opacity=".7"'); });
  });
  return s;
}
/** Dónde va cada pieza dentro del cajón. */
function sitioEnCajon(est, G, p) {
  const c = est.cs[p.en], q = G[p.en]; if (!q || q.ficha) return null;
  const i = c.items.indexOf(p.i), s = q.sl[i]; if (!s) return null;
  return { x: s[0], y: s[1] + ajusteY(p, c, q), k: c.tipo === 'elast' ? q.k : q.k };
}
const cinta = (t, x = '') => `<span class="cinta" ${x}>${esc(String(t).toUpperCase())}</span>`;
const cintaSvg = (t, x, y, k = 1, ancla = 'middle') => { t = String(t).toUpperCase(); const w = t.length * 8.1 * k + 10 * k; return g(`translate(${r1(ancla === 'middle' ? x - w / 2 : x)} ${r1(y)})`, R(0, -8 * k, w, 16 * k, 1.5, TINTA) + `<text x="${r1(w / 2)}" y="${4.4 * k}" text-anchor="middle" font-size="${12 * k}" font-weight="700" letter-spacing=".6" fill="#f4f1e6" textLength="${r1(w - 9 * k)}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text>`); };

/** Miniatura de un cajón ordenado (una bandeja). */
function miniCajonV(def, est, b = 0, marco = true) {
  const H = altoDe(def, est), G = geometria(def, est, b); let s = marco ? fondoCajon(def, est, G, H) : '';
  est.cab && est.cab.filter(c => (c.b || 0) === b).forEach(c => { s += cabecera(c, est, H); });
  est.ps.forEach(p => { if (p.en < 0) return; const q = sitioEnCajon(est, G, p); if (q) s += enSitio(p, q.x, q.y, q.k, 0, 'hueco'); });
  G.forEach((q, i) => { const c = est.cs[i]; if (q && c.rot && !q.celda) s += q.eje === 'c' ? cabCarril(est, i, q) : cintaSvg(c.rot, q.x + q.w / 2, q.y + 12, Math.min(1, (q.w - 6) / (c.rot.length * 8.1 + 10))); });
  return `<svg viewBox="-10 -10 ${ANCHO + 20} ${H + 20}" aria-hidden="true">${s}</svg>`;
}
const miniCajon = (...a) => Pixel.svg(Pixel.crudo(() => miniCajonV(...a)));
/** La mesa tal como cayó el material: el «antes». */
const miniAntes = (...a) => Pixel.svg(Pixel.crudo(() => miniAntesV(...a)));
function miniAntesV(def, est) {
  const n = def.vuelcos || 1, W = 360, h = 230; let s = '';
  est.ps.forEach(p => { if (p.fija || !p.ini) return; s += enSitio(p, 24 + p.ini[0] * (W - 48), (p.vu || 0) * h + 26 + p.ini[1] * (h - 52), .95, p.det === 'giro' ? p.ang : 0, 'mesa', !!p.det); });
  return `<svg viewBox="0 0 ${W} ${h * n}" aria-hidden="true">${s}</svg>`;
}
/** Cabecera de una cuadrícula: muestra o silueta, nunca solo color. */
function cabecera(c, est, H) {
  const xs = est.cs.filter(q => (q.b || 0) === (c.b || 0)), nx = xs[0].nx, ny = xs[0].ny, cw = (ANCHO - 40) / nx, ch = (H - 40) / ny;
  const x = c.eje === 'c' ? 40 + (c.i + .5) * cw : 20, y = c.eje === 'c' ? 20 : 40 + (c.i + .5) * ch; let s = '';
  if (c.muda && !c.vista) return R(x - 13, y - 7, 26, 14, 2, '#fbfaf5', `stroke="${MADERA.b}" stroke-dasharray="3 3"`);
  if (c.k === 'color') { const t = tinte(FAM[c.v].t[0]); s = nx > 4 ? E(x, y, 12, 12, t.b, `stroke="${t.o}" stroke-width="1.4"`) : c.eje === 'c' ? E(x, y - 8, 8, 8, t.b, `stroke="${t.o}" stroke-width="1.2"`) + cintaSvg(FAM[c.v].n, x, y + 9, .85) : E(x, y, 11, 11, t.b, `stroke="${t.o}" stroke-width="1.4"`); }
  else if (c.k === 'tam') { const d = { 'pequeña': 20, mediana: 28, grande: 38 }[c.v]; s = E(x, y, d / 2, d / 2, '#fbfaf5', `stroke="${TINTA}" stroke-width="1.6"`); }
  else {
    const p = c.k === 'forma' ? { m: 'cuenta', forma: c.v, lch: [.88, .008, 95], d: 30 } : c.k === 'sup' ? { m: 'cuenta', forma: 'redonda', sup: c.v, lch: [.88, .008, 95], d: 32 } : { m: c.v, lch: [.86, .01, 95], corto: 1, punta: 'redonda', agujeros: 4, estampado: 'liso', forma: c.v === 'cuenta' ? 'redonda' : 'redondo', d: 40, lleno: 'lleno' };
    s = enSitio(p, x, y, c.k === 'm' ? .74 : 1);
  }
  return s;
}
const nomCab = c => c.k === 'color' ? FAM[c.v].n : c.k === 'sup' ? { lisa: 'Lisa', facetada: 'Facetada', estriada: 'Estriada', topos: 'Con topos' }[c.v] : c.k === 'm' ? mayus(c.v) : mayus(c.v);
/** Cabecera de una columna graduada: su familia y la forma de su banda de papel. */
const cabCarril = (est, i, q) => { const l = est.ps.filter(p => cumple(p, est.cs[i].pide)).sort((a, b) => a.v - b.v), p = l[0]; return p ? enSitio({ ...p, d: 36, det: null }, q.x + q.w / 2, 19) : ''; };
