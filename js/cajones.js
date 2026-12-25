'use strict';
/* Los 24 cajones son datos. Cada uno devuelve piezas y destinos; el motor (mesa.js) es siempre el mismo.

   Destinos (conts):
     tipo 'comp'   compartimento o casilla con huecos fijos; acepta lo que cumple `pide`
     tipo 'carril' se ordena de menor a mayor por `v`; `pide` separa gamas
     tipo 'elast'  sin regla: manda ella
   `pide` es una ficha de atributos: {color:'rojo', forma:'cubo'} */

const CAPITULOS = [
  { n: 1, id: 'Botones', caja: 'Costura', hallazgo: 'Escarpia' },
  { n: 2, id: 'Hilos y lanas', caja: 'Hilos y lanas', hallazgo: 'Manecilla' },
  { n: 3, id: 'Papeles y washi', caja: 'Papeles y washi', hallazgo: 'Tirador' },
  { n: 4, id: 'Cuentas y abalorios', caja: 'Cuentas', hallazgo: 'Cierre de ventana' },
  { n: 5, id: 'Pinturas y pinceles', caja: 'Pinturas', hallazgo: 'Bombilla' },
  { n: 6, id: 'La gran mesa', caja: 'De todo', hallazgo: 'Llave' },
];
const C4 = ['rojo', 'amarillo', 'verde', 'azul'], C5 = [...C4, 'morado'], C6 = [...C5, 'blanco'], C3 = ['rojo', 'amarillo', 'azul'];
const FORMAS = ['redondo', 'cuadrado', 'hexagonal', 'flor'], AGS = [2, 3, 4, 'pie'];
const cumple = (p, q) => Object.keys(q).every(k => p[k] === q[k]);
const comps = (l, huecos, b = 0) => l.map(([rot, pide]) => ({ tipo: 'comp', rot, pide, huecos, b }));
/** Llega con un detalle sin rematar: n piezas elegidas entre las que admite `si`. */
function detalles(r, ps, n, det, si = () => true) {
  r.baraja(ps.filter(p => !p.fija && si(p))).slice(0, n).forEach(p => {
    p.det = det;
    if (det === 'giro') p.ang = Math.round((p.forma === 'hexagonal' || p.forma === 'flor' ? r.entre(20, 30) : r.entre(22, 38)) * (r() < .5 ? -1 : 1));
  });
  return ps;
}
const fijas = (ps, c, n) => { ps.filter(p => cumple(p, c.pide)).slice(0, n).forEach(p => { p.fija = 1; }); };
const conFijas = (ps, cs, n) => { cs.forEach(c => fijas(ps, c, n)); return ps; };
const cortas = p => { if (['pincel', 'tubo', 'lápiz', 'tarro'].includes(p.m)) p.corto = 1; if (p.m === 'pincel') p.punta = 'redonda'; return p; };

/* Piezas de mezcla para la gran mesa y las cajas nuevas. */
function surtido(m, color, i, r) {
  const p = { m, color, tono: i % 2 };
  if (m === 'botón') Object.assign(p, { agujeros: [2, 4, 3][i % 3], d: 44 });
  if (m === 'washi') p.estampado = 'liso';
  if (m === 'cuenta') Object.assign(p, { forma: 'redonda', sup: 'lisa' });
  if (m === 'pincel') p.virola = i % 3;
  if (m === 'tubo') p.lleno = 'lleno';
  return cortas(p);
}

/** Un cajón guardado antes de que su encargo se acortara conserva sus bandejas y sus vuelcos. */
function defPara(def, est) {
  if (def.gen || def.libre || !est) return def; const b = Math.max(0, ...est.cs.map(c => c.b || 0)), v = 1 + Math.max(0, ...est.ps.map(p => p.vu || 0)); return !!b === !!def.bandejas && v === (def.vuelcos || 1) ? def : { ...def, bandejas: b ? 1 : 0, vuelcos: v };
}
const NIVELES = [
  /* ---------------- 1. Botones: agrupar ---------------- */
  { id: '1.1', t: 'Tres colores', regla: 'Por color', imp: 'Por color', mat: 'cosas de costura', demo: 'arrastra', haz() {
    const cs = comps(C3.map(c => [FAM[c].n, { color: c }]), 4), ps = C3.flatMap(c => [{ m: 'botón', color: c, tono: 0, agujeros: 4, d: 44 }, { m: 'ovillo', color: c, tono: 0 }, { m: 'washi', color: c, tono: 0, estampado: 'liso' }, { m: 'cuenta', color: c, tono: 0, forma: 'redonda', sup: 'lisa' }]);
    return { cs, ps: conFijas(ps, cs, 1) };
  } },
  { id: '1.2', t: 'Tarros mezclados', regla: 'Por color', imp: 'Por color', mat: 'botones', pz: { t: 'tarros', piel: 'botón', colores: 4, vacios: 2, min: 6 }, haz(r) {
    const cs = comps(C5.map(c => [FAM[c].n, { color: c }]), 4), ps = C5.flatMap((c, j) => rep(4, i => ({ m: 'botón', color: c, tono: i % 2, agujeros: [4, 2, 3, 4][i], forma: FORMAS[(i + j) % 4], d: i % 2 ? 36 : 44 })));
    return { cs, ps };
  } },
  { id: '1.3', t: 'Botones con sorpresa', regla: 'Por agujeros', imp: 'Por agujeros', mat: 'botones', pz: { t: 'punto', piel: 'botón', fig: 'gato', n: 8 }, haz(r) {
    const cs = comps([['Dos', { agujeros: 2 }], ['Cuatro', { agujeros: 4 }], ['De pie', { agujeros: 'pie' }]], 8);
    const ps = [2, 4, 'pie'].flatMap(a => rep(8, i => ({ m: 'botón', agujeros: a, color: C5[(i + (a === 4 ? 2 : 0)) % 5], tono: i > 4 ? 1 : 0, d: 44 })));
    return { cs, ps: detalles(r, ps, 5, 'giro', p => p.agujeros !== 'pie') };
  } },
  { id: '1.4', t: 'A tu manera', regla: 'Cualquier orden vale', mat: 'botones', libre: 4, haz(r) {
    const ps = rep(24, i => { const c = i % 4, k = i >> 2; return { m: 'botón', color: C4[c], tono: 0, forma: FORMAS[(c + k) % 4], agujeros: AGS[(c + 2 * k + (k >> 1)) % 4], d: 44 }; });
    return { ps: detalles(r, ps, 5, 'giro', p => p.agujeros !== 'pie') };
  } },
  /* ---------------- 2. Hilos: graduar ---------------- */
  { id: '2.1', t: 'Siete azules', regla: 'Del más oscuro al más claro', imp: 'De oscuro a claro', mat: 'ovillos', dir: ['Más oscuro', 'Más claro'], demo: 'canto', haz() {
    const ps = rep(7, i => ({ m: 'ovillo', nc: 'azul', lch: [.3 + i * .09, .05 + .085 * Math.sin((i + 1) / 8 * Math.PI), 250], v: i, fija: i === 0 || i === 6 ? 1 : 0, sitio: i }));
    return { cs: [{ tipo: 'carril', pide: {}, n: 7, w: 328 }], ps };
  } },
  { id: '2.2', inv: 1, t: 'De fina a gruesa', regla: 'De la más fina a la más gruesa', imp: 'De fina a gruesa', mat: 'lanas y cordones', mats: ['lanas', 'cordones'], dir: ['Más fina', 'Más gruesa'], vuelcos: 2, haz(r) {
    const G = [3, 4, 5.5, 7.5, 10, 13.5, 18, 24.5], col = [['teja', 'azul', 'amarillo', 'verde', 'rosa', 'turquesa', 'morado', 'naranja'], ['azul', 'rojo', 'tierra', 'turquesa', 'amarillo', 'morado', 'verde', 'teja']];
    const lch = c => EXTRA[c] || FAM[c].t[0];
    const ps = [0, 1].flatMap(b => detalles(r, G.map((q, i) => ({ m: 'hebra', grosor: q, trenza: b, nc: col[b][i], lch: lch(col[b][i]), v: i, b, vu: b, fija: i ? 0 : 1, sitio: i })), 3, 'suelto', p => p.grosor > 5));
    return { cs: [0, 1].map(b => ({ tipo: 'carril', pide: { b }, n: 8, w: 328 })), ps };
  } },
  { id: '2.3', t: 'Dos gamas mezcladas', regla: 'Dos gamas, de oscuro a claro', imp: 'Tejas y azules', mat: 'ovillos', alto: 1, dir: ['Más oscuro', 'Más claro'], haz(r) {
    const gama = (k, n, H, C, bd) => rep(7, i => ({ m: 'ovillo', gama: k, nc: n, lch: [.34 + i * .085, C * (.55 + .45 * Math.sin((i + 1) / 8 * Math.PI)), H], banda: bd, v: i, fija: i ? 0 : 1, sitio: i }));
    return { cs: ['teja', 'azul'].map(k => ({ tipo: 'carril', pide: { gama: k }, n: 7, w: 160 })), ps: detalles(r, [...gama('teja', 'teja', 42, .13, 0), ...gama('azul', 'azul', 246, .12, 1)], 5, 'suelto') };
  } },
  { id: '2.4', inv: 1, t: 'Dos caminos desde el amarillo', regla: 'Dos caminos, de claro a oscuro', imp: 'Desde el amarillo', mat: 'ovillos', alto: 1, dir: ['Más claro', 'Más oscuro'], haz(r) {
    const A = [96, 122, 146, 170, 192, 216, 240, 262], B = [92, 76, 60, 45, 30, 12, 345, 320];
    const cam = (k, hs, bd, ns) => hs.map((H, i) => ({ m: 'ovillo', gama: k, nc: ns[i], lch: [.88 - i * .07, i ? .135 : .15, H], banda: bd, v: i, fija: i ? 0 : 1, sitio: i }));
    return { cs: ['fresco', 'cálido'].map(k => ({ tipo: 'carril', pide: { gama: k }, n: 8, w: 160 })),
      ps: detalles(r, [...cam('fresco', A, 0, ['amarillo', 'lima', 'verde claro', 'verde', 'turquesa', 'azul claro', 'azul', 'añil']), ...cam('cálido', B, 1, ['amarillo', 'ámbar', 'naranja', 'teja', 'rojo', 'carmín', 'púrpura', 'morado'])], 6, 'suelto') };
  } },
  /* ---------------- 3. Papeles: decidir ---------------- */
  { id: '3.1', t: 'Cuatro temas', regla: 'Por tema', imp: 'Por tema', mat: 'papeles', haz(r) {
    const cs = comps(TEMAS.map(t => [mayus(t), { tema: t }]), 4), cols = ['salvia', 'turquesa', 'naranja', 'rosa', 'arena', 'teja'];
    const ps = TEMAS.flatMap((t, j) => motivosDe(t).map((k, i) => ({ m: 'papel', tema: t, motivo: k, estampado: 'liso', nc: '', lch: EXTRA[cols[(i * 2 + j) % 6]] })));
    return { cs, ps: detalles(r, conFijas(ps, cs, 1), 5, 'suelto') };
  } },
  { id: '3.2', t: 'Mosaico de papel', regla: 'Por estampado', imp: 'Por estampado', mat: 'rollos de washi', pz: { t: 'punto', piel: 'papel', fig: 'casa', n: 10 }, haz(r) {
    const e = ['liso', 'rayas', 'topos', 'vichy', 'zigzag'];
    return { cs: comps(e.map(x => [mayus(x), { estampado: x }]), 4), ps: detalles(r, e.flatMap((x, j) => rep(4, i => ({ m: 'washi', estampado: x, color: C6[(i + j) % 6], tono: i % 2 }))), 6, 'suelto') };
  } },
  { id: '3.3', t: 'Sin etiquetas', regla: 'Cualquier orden vale', mat: 'papeles', libre: 4, haz(r) {
    const T = ['jardín', 'mar', 'costura'], F = ['rayas', 'topos', 'vichy'];
    return { ps: detalles(r, rep(18, i => { const t = i % 3, k = Math.floor(i / 3); return { m: 'papel', tema: T[t], motivo: motivosDe(T[t])[k % 4], estampado: F[(t + k) % 3], color: C3[(t + 2 * k + Math.floor(k / 3)) % 3], tono: 0 }; }), 5, 'suelto') };
  } },
  { id: '3.4', t: 'Tú pones los separadores', regla: 'Cualquier orden vale', mat: 'recortes', libre: 1, haz() {
    const S = Object.keys(RECORTES), F = ['liso', 'rayas', 'topos'];
    return { ps: S.flatMap((s, i) => C6.map((c, j) => ({ m: 'recorte', silueta: s, color: c, tono: 0, estampado: F[(i + j) % 3] }))) };
  } },
  /* ---------------- 4. Cuentas: cruzar ---------------- */
  { id: '4.1', t: 'La estantería de Inés', regla: 'Color y forma', imp: 'Por color y forma', mat: 'cuentas', pz: { t: 'estante', nf: 2, nc: 3, fijas: 1, directas: 2 }, haz() {
    const F = ['redonda', 'cubo', 'lágrima'], ps = F.flatMap(f => C3.flatMap(c => rep(2, () => ({ m: 'cuenta', forma: f, color: c, tono: 0 }))));
    ps.filter(p => p.forma === 'redonda' && p.color === 'rojo').forEach(p => { p.fija = 1; });
    return { ...rejilla('color', C3, 'forma', F, 2), ps };
  } },
  { id: '4.2', t: 'Un hueco para cada una', regla: 'Color y forma', imp: 'Por color y forma', mat: 'cuentas', demo: 'cruza', haz(r) {
    const F = ['redonda', 'cubo', 'lágrima', 'canutillo'];
    return { ...rejilla('color', C4, 'forma', F, 1), ps: detalles(r, F.flatMap(f => C4.map(c => ({ m: 'cuenta', forma: f, color: c, tono: 0 }))), 5, 'vaho', p => p.forma !== 'canutillo') };
  } },
  { id: '4.3', t: 'Siete colores, nueve tarros', regla: 'Tamaño y color', imp: 'Por tamaño y color', mat: 'cuentas', pz: { t: 'tarros', piel: 'cuenta', colores: 7, vacios: 2, min: 17 }, haz(r) {
    const T = ['pequeña', 'mediana', 'grande'], D = [20, 28, 40], c4 = ['rojo', 'amarillo', 'azul', 'blanco'];
    return { ...rejilla('tam', T, 'color', c4, 2), ps: detalles(r, c4.flatMap(c => T.flatMap((t, j) => rep(2, i => ({ m: 'cuenta', forma: 'redonda', color: c, tono: i, tam: t, d: D[j] })))), 6, 'vaho') };
  } },
  { id: '4.4', t: 'Filas sin nombre', regla: 'Mira las que ya están', despues: 'Color y superficie', imp: 'Por color y superficie', mat: 'cuentas', deducir: 1, haz(r) {
    const S = ['lisa', 'facetada', 'estriada', 'topos'], ps = S.flatMap((s, j) => C6.map((c, i) => ({ m: 'cuenta', forma: 'redonda', sup: s, color: c, tono: 0, fija: i === (j * 2) % 6 || i === (j * 2 + 3) % 6 ? 1 : 0 })));
    return { ...rejilla('color', C6, 'sup', S, 1, 0, true), ps: detalles(r, ps, 5, 'vaho') };
  } },
  /* ---------------- 5. Pinturas: deducir ---------------- */
  { id: '5.1', t: 'Tres familias', regla: 'Mira las que ya están', despues: 'Por punta', imp: 'Por punta', mat: 'pinceles', deducir: 1, haz(r) {
    const T = ['redonda', 'plana', 'abanico'], cs = comps(T.map(t => [mayus(t), { punta: t }]), 6), ps = T.flatMap((t, j) => rep(6, i => ({ m: 'pincel', punta: t, color: C5[(i + j * 2) % 5], virola: (i + j) % 3 })));
    return { cs, ps: detalles(r, conFijas(ps, cs, 2), 5, 'giro') };
  } },
  { id: '5.2', t: 'El color no cuenta', regla: 'Mira las que ya están', despues: 'Por lo que queda', imp: 'Por lo que queda', mat: 'tubos', deducir: 1, haz(r) {
    const E3 = [['Lleno', 'lleno'], ['A la mitad', 'mitad'], ['Gastado', 'enrollado']], cs = comps(E3.map(([n, e]) => [n, { lleno: e }]), 6);
    const col = ['azul', 'amarillo', 'rojo', 'verde', 'morado', 'tierra'], ps = E3.flatMap(([, e], j) => rep(6, i => { const c = col[(i + j * 2) % 6]; return { m: 'tubo', lleno: e, nc: c, lch: EXTRA[c] || FAM[c].t[c === 'verde' ? j % 2 : 0] }; }));
    return { cs, ps: detalles(r, conFijas(ps, cs, 2), 6, 'giro') };
  } },
  { id: '5.3', inv: 1, t: '¿Qué crece?', regla: 'Mira las que ya están', despues: 'De menos a más', imp: 'De menos a más', mat: 'pinceles y lápices', deducir: 1, haz() {
    const A = [5, 7, 9.8, 13.7, 19.2, 27, 37.8], cp = ['azul', 'rojo', 'verde', 'amarillo', 'morado', 'azul', 'rojo'], cl = ['amarillo', 'verde', 'morado', 'rojo', 'azul', 'amarillo', 'verde'], f = i => i % 3 === 0 ? 1 : 0;
    return { cs: [{ tipo: 'carril', eje: 'x', pide: { m: 'pincel' }, n: 7, w: 328 }, { tipo: 'carril', eje: 'x', pide: { m: 'lápiz' }, n: 7, w: 328, pie: 1 }],
      ps: [...A.map((a, i) => ({ m: 'pincel', ancho: a, color: cp[i], v: i, fija: f(i), sitio: i })), ...rep(7, i => ({ m: 'lápiz', largo: 36 + i * 10, color: cl[i], v: i, fija: f(i), sitio: i }))] };
  } },
  { id: '5.4', t: 'Dos preguntas', regla: 'Mira las que ya están', despues: 'Qué es y cómo está', imp: 'Nuevo o usado', mat: 'pinceles y tubos', alto: 1, deducir: 1, haz(r) {
    const cs = comps([['Pincel nuevo', { m: 'pincel', uso: 'nuevo' }], ['Pincel usado', { m: 'pincel', uso: 'usado' }], ['Tubo lleno', { m: 'tubo', lleno: 'lleno' }], ['Tubo gastado', { m: 'tubo', lleno: 'enrollado' }]], 6);
    const T = ['redonda', 'plana', 'abanico'], ps = ['nuevo', 'usado'].flatMap((u, j) => rep(6, i => ({ m: 'pincel', uso: u, punta: T[i % 3], color: C5[(i + j) % 5], virola: i % 2 }))).concat(['lleno', 'enrollado'].flatMap((u, j) => rep(6, i => ({ m: 'tubo', lleno: u, color: C5[(i + j * 2) % 5], tono: i > 4 ? 1 : 0 }))));
    return { cs, ps: detalles(r, conFijas(ps, cs, 2), 5, 'giro', p => p.m === 'tubo') };
  } },
  /* ---------------- 6. La gran mesa: reunir ---------------- */
  { id: '6.1', t: 'Cada cosa con los suyos', regla: 'Por material', imp: 'Por material', mat: 'piezas de todo tipo', demo: 'toques2', haz(r) {
    const M = ['botón', 'ovillo', 'cuenta', 'washi', 'pincel', 'tubo'], N = ['Botones', 'Ovillos', 'Cuentas', 'Washi', 'Pinceles', 'Tubos'];
    return { cs: comps(M.map((m, i) => [N[i], { m }]), 4), ps: detalles(r, M.flatMap((m, j) => rep(4, i => { const p = surtido(m, C6[(i * 2 + j) % 6], i, r); if (m === 'botón') p.d = [34, 44][i % 2]; if (m === 'washi') p.estampado = ['liso', 'rayas', 'topos', 'zigzag'][i]; return p; })), 5, 'giro', p => p.m === 'botón' || p.m === 'tubo' || p.m === 'pincel') };
  } },
  { id: '6.2', inv: 1, t: 'El muestrario de hilos', regla: 'Por color, de claro a oscuro', imp: 'Muestrario de hilos', mat: 'ovillos', haz() {
    const F = [['Rojo', 26, [.70, .60, .50, .40], .15], ['Amarillo', 90, [.94, .85, .76, .67], .13], ['Verde', 152, [.80, .68, .56, .44], .1], ['Azul', 252, [.80, .68, .56, .44], .115], ['Morado', 312, [.80, .68, .56, .44], .115], ['Gris', 250, [.92, .80, .68, .56], .004]];
    return { cs: F.map(([n]) => ({ tipo: 'carril', eje: 'c', rot: n, pide: { gama: n }, n: 4, w: 54 })), ps: F.flatMap(([n, H, ls, C], b) => ls.map((l, i) => ({ m: 'ovillo', gama: n, nc: n === 'Gris' && !i ? 'blanco' : n.toLowerCase(), lch: [l, i === 0 && n === 'Amarillo' ? .07 : C, H], banda: b, v: i, fija: i === 1 ? 1 : 0, sitio: i }))) };
  } },
  { id: '6.3', t: 'El escaparate', regla: 'Material y color', imp: 'Por material y color', mat: 'piezas de todo tipo', vuelcos: 2, bandejas: 1, pz: { t: 'estante', nf: 3, nc: 4, fijas: 1, directas: 1, min: 4, max: 10 }, haz(r) {
    const M = [['botón', 'ovillo', 'cuenta', 'washi'], ['pincel', 'tubo', 'tarro', 'lápiz']];
    const a = rejilla('color', C6, 'm', M[0], 1, 0), b = rejilla('color', C6, 'm', M[1], 1, 1);
    return { cs: [...a.cs, ...b.cs], cab: [...a.cab, ...b.cab], ps: M.flatMap((l, k) => { const ps = l.flatMap(m => C6.map(c => Object.assign(surtido(m, c, 0, r), { tono: 0, b: k, vu: k }))); return k ? detalles(r, ps, 4, 'vaho', p => p.m === 'tarro') : detalles(r, ps, 5, 'giro', p => p.m === 'botón'); }) };
  } },
  { id: '6.4', t: 'La última mesa', regla: 'Cualquier orden vale', mat: 'piezas de todo tipo', libre: 1, vuelcos: 3, crece: 1, haz(r) {
    const M = ['botón', 'ovillo', 'cuenta', 'washi', 'pincel', 'tubo'];
    const ps = r.baraja(M.flatMap((m, j) => rep(12, i => surtido(m, C6[i % 6], Math.floor(i / 6), r))));
    ps.forEach((p, i) => { p.vu = Math.floor(i / 24); });
    return { ps: [0, 1, 2].flatMap(v => detalles(r, ps.filter(p => p.vu === v), 3, 'giro', p => p.m === 'botón' || p.m === 'tubo')) };
  } },
];

/** Cuadrícula: columnas y filas con sus cabeceras. */
function rejilla(kc, cols, kf, filas, cap, b = 0, mudas = false) {
  const m0 = b === 0 && kf !== 'm' ? {} : { b };
  return { cs: filas.flatMap((f, y) => cols.map((c, x) => ({ tipo: 'comp', huecos: cap, pide: { [kc]: c, [kf]: f, ...m0 }, x, y, nx: cols.length, ny: filas.length, b }))),
    cab: [...cols.map((c, x) => ({ eje: 'c', i: x, k: kc, v: c, b })), ...filas.map((f, y) => ({ eje: 'f', i: y, k: kf, v: f, b, muda: mudas }))] };
}
const nivelDe = id => NIVELES.find(n => n.id === id);
const capDe = id => +String(id)[0] || 6;

/* ---------- lectura del criterio en los cajones libres ---------- */
const ATRIB = [
  ['color', 'Por color', v => FAM[v].n], ['forma', 'Por forma', mayus], ['agujeros', 'Por agujeros', v => ({ 2: 'Dos', 3: 'Tres', 4: 'Cuatro', pie: 'De pie' }[v])], ['m', 'Por material', v => mayus(MAT[v].pl === 'rollos de washi' ? 'washi' : MAT[v].pl)],
  ['tema', 'Por tema', mayus], ['silueta', 'Por silueta', v => ({ etiqueta: 'Etiquetas', sobre: 'Sobres', 'círculo': 'Círculos', estrella: 'Estrellas' }[v])], ['estampado', 'Por estampado', mayus], ['motivo', 'Por motivo', mayus], ['sup', 'Por superficie', mayus], ['punta', 'Por punta', mayus], ['lleno', 'Por lo que queda', v => ({ lleno: 'Llenos', mitad: 'A la mitad', enrollado: 'Gastados' }[v])], ['tam', 'Por tamaño', mayus],
];
/** ¿Qué atributo explica el reparto? Admite una o dos excepciones. Devuelve {k, t, rots, exc} o null. */
function leeCriterio(grupos) {
  const todas = grupos.flat(); let mejor = null;
  for (const [k, t, n] of ATRIB) {
    const vals = [...new Set(todas.map(p => p[k]))];
    if (vals.length < 2 || vals.includes(undefined)) continue;
    const casa = {}, exc = [];                      // cada valor pertenece al grupo donde más hay
    for (const v of vals) { const c = grupos.map(gr => gr.filter(p => p[k] === v).length), mx = Math.max(...c); casa[v] = c.indexOf(mx); }
    grupos.forEach((gr, i) => gr.forEach(p => { if (casa[p[k]] !== i) exc.push(p); }));
    if (exc.length > 2 || grupos.some((_, i) => !vals.some(v => casa[v] === i))) continue;
    const rots = grupos.map((_, i) => { const l = vals.filter(v => casa[v] === i).map(n); return l.length === 1 ? l[0] : l.length === 2 ? l[0] + ' y ' + l[1].toLowerCase() : k === 'color' ? 'Varios colores' : 'Varios'; });
    if (!mejor || exc.length < mejor.exc.length) mejor = { k, t, rots, exc };
  }
  return mejor;
}

/** Comprobación de un cajón: cada pieza tiene un único destino y las muestras no admiten otra lectura. */
function revisa(def) {
  const d = def.haz(azar(1)), f = [];
  if (def.libre) return f;
  for (const p of d.ps) { const n = d.cs.filter(c => cumple(p, c.pide)).length; if (n !== 1) f.push(`${def.id}: «${nombre(p)}» tiene ${n} destinos`); }
  d.cs.forEach((c, i) => {
    const mias = d.ps.filter(p => cumple(p, c.pide)), cabe = c.tipo === 'comp' ? c.huecos : c.n;
    if (mias.length !== cabe) f.push(`${def.id}: el destino ${i} recibe ${mias.length} de ${cabe}`);
    if (c.tipo === 'carril' && new Set(mias.map(p => p.v)).size !== mias.length) f.push(`${def.id}: hay empates en el carril ${i}`);
  });
  if (def.deducir && d.cs[0].tipo === 'comp') {      // ¿algún otro atributo separa las muestras y reparte distinto?
    const kf = d.cab ? 'sup' : null, ejes = d.cab ? [...new Set(d.cs.map(c => c.y))].map(y => d.cs.filter(c => c.y === y)) : d.cs.map(c => [c]);
    const mu = ejes.map(cs => d.ps.filter(p => p.fija && cs.some(c => cumple(p, c.pide)))), real = p => ejes.findIndex(cs => cs.some(c => cumple(p, c.pide)));
    for (const k of ['color', 'nc', 'virola', 'punta', 'lleno', 'uso', 'forma', 'sup', 'tono', 'm', 'estampado']) {
      if (k === kf || k === 'color' && d.cab) continue;
      const vs = mu.map(l => new Set(l.map(p => p[k])));
      if (vs.some(s => s.size !== 1 || s.has(undefined))) continue;
      if (new Set(vs.map(s => [...s][0])).size !== vs.length) continue;
      if (d.ps.some(p => vs.findIndex(s => s.has(p[k])) !== real(p))) f.push(`${def.id}: las muestras también se explican por «${k}»`);
    }
  }
  return f;
}
