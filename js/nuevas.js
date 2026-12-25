'use strict';
/* «Caja nueva»: cajones sin fin con material suyo. Solo se ofrecen combinaciones que funcionan. */
const GAMAS = [['Rojo', 26, [.70, .60, .50, .40], .15], ['Amarillo', 90, [.94, .85, .76, .67], .13], ['Verde', 152, [.80, .68, .56, .44], .1], ['Azul', 252, [.80, .68, .56, .44], .115], ['Morado', 312, [.80, .68, .56, .44], .115], ['Gris', 250, [.92, .80, .68, .56], .004]];
const varia = (l, i, r) => l[(i + r.ent(l.length)) % l.length];
/* Cada material: capítulo que lo abre, piezas sueltas y sus reglas. */
const CAJAS = {
  'botón': { cap: 1, t: 'Botones', mat: 'botones', det: 'giro', pieza: (i, r) => ({ m: 'botón', color: C6[i % 6], tono: 0, forma: varia(FORMAS, i, r), agujeros: varia(AGS, i, r), d: 44 }),
    ejes: { color: ['Por color', C6, v => FAM[v].n], forma: ['Por forma', FORMAS, mayus], agujeros: ['Por agujeros', AGS, v => ({ 2: 'Dos', 3: 'Tres', 4: 'Cuatro', pie: 'De pie' }[v])] }, cruces: [['color', 'forma', 'Color y forma'], ['color', 'agujeros', 'Color y agujeros']], gama: 1 },
  ovillo: { cap: 2, t: 'Ovillos', mat: 'ovillos', det: 'suelto', pieza: i => ({ m: 'ovillo', color: C6[i % 6], tono: 0 }), ejes: { color: ['Por color', C6, v => FAM[v].n] }, cruces: [], gama: 1 },
  washi: { cap: 3, t: 'Washi', mat: 'rollos de washi', det: 'suelto', pieza: (i, r) => ({ m: 'washi', color: C6[i % 6], tono: 0, estampado: varia(['liso', 'rayas', 'topos', 'zigzag'], i, r) }),
    ejes: { color: ['Por color', C6, v => FAM[v].n], estampado: ['Por estampado', ['liso', 'rayas', 'topos', 'zigzag'], mayus] }, cruces: [['color', 'estampado', 'Color y estampado']], gama: 1 },
  papel: { cap: 3, t: 'Papeles', mat: 'papeles', det: 'suelto', pieza: (i, r) => { const t = varia(TEMAS, i, r); return { m: 'papel', tema: t, motivo: r.de(motivosDe(t)), color: ['rojo', 'amarillo', 'azul', 'verde'][i % 4], tono: 0, estampado: varia(['rayas', 'topos', 'vichy', 'liso'], i, r) }; }, tras: (p, r) => { p.motivo = r.de(motivosDe(p.tema)); },
    ejes: { tema: ['Por tema', TEMAS, mayus], color: ['Por color', ['rojo', 'amarillo', 'verde', 'azul'], v => FAM[v].n], estampado: ['Por estampado', ['rayas', 'topos', 'vichy', 'liso'], mayus] }, cruces: [], gama: 0 },
  recorte: { cap: 3, t: 'Recortes', mat: 'recortes', det: null, pieza: (i, r) => ({ m: 'recorte', color: C6[i % 6], tono: 0, silueta: varia(Object.keys(RECORTES), i, r), estampado: r.de(['liso', 'rayas', 'topos']) }),
    ejes: { color: ['Por color', C6, v => FAM[v].n], silueta: ['Por silueta', Object.keys(RECORTES), v => ({ etiqueta: 'Etiquetas', sobre: 'Sobres', 'círculo': 'Círculos', estrella: 'Estrellas' }[v])] }, cruces: [['color', 'silueta', 'Color y silueta']], gama: 0 },
  cuenta: { cap: 4, t: 'Cuentas', mat: 'cuentas', det: 'vaho', pieza: (i, r) => { const s = r() < .5; return { m: 'cuenta', color: C6[i % 6], tono: 0, forma: s ? varia(['redonda', 'cubo', 'lágrima', 'canutillo'], i, r) : 'redonda', sup: s ? 'lisa' : r.de(['facetada', 'estriada', 'topos']) }; },
    ejes: { color: ['Por color', C6, v => FAM[v].n], forma: ['Por forma', ['redonda', 'cubo', 'lágrima', 'canutillo'], mayus, { sup: 'lisa' }], sup: ['Por superficie', ['lisa', 'facetada', 'estriada', 'topos'], mayus, { forma: 'redonda' }] }, cruces: [['color', 'forma', 'Color y forma', { sup: 'lisa' }], ['color', 'sup', 'Color y superficie', { forma: 'redonda' }]], gama: 1 },
  pincel: { cap: 5, t: 'Pinceles', mat: 'pinceles', det: 'giro', max: 24, pieza: (i, r) => ({ m: 'pincel', color: C5[i % 5], tono: 0, virola: r.ent(3), punta: varia(['redonda', 'plana', 'abanico'], i, r) }), ejes: { punta: ['Por punta', ['redonda', 'plana', 'abanico'], mayus] }, cruces: [], gama: 0 },
  tubo: { cap: 5, t: 'Tubos', mat: 'tubos', det: 'giro', pieza: i => ({ m: 'tubo', color: C6[i % 6], tono: 0, lleno: 'lleno', corto: 1 }), ejes: { color: ['Por color', C6, v => FAM[v].n] }, cruces: [], gama: 1 },
  todo: { cap: 9, t: 'De todo', mat: 'piezas de todo tipo', det: 'giro', pieza: (i, r) => surtido(['botón', 'ovillo', 'cuenta', 'washi', 'pincel', 'tubo'][Math.floor(i / 6) % 6], C6[i % 6], 0, r), tras: (p, r) => { const q = surtido(p.m, p.color, 0, r); for (const k in p) if (!(k in q)) delete p[k]; Object.assign(p, q); },
    ejes: { m: ['Por material', ['botón', 'ovillo', 'cuenta', 'washi', 'pincel', 'tubo'], v => ({ 'botón': 'Botones', ovillo: 'Ovillos', cuenta: 'Cuentas', washi: 'Washi', pincel: 'Pinceles', tubo: 'Tubos' }[v])], color: ['Por color', C6, v => FAM[v].n] }, cruces: [['color', 'm', 'Material y color']], gama: 0 },
};
/** Reglas posibles de un material con n piezas: [clave, rótulo]. */
function reglasDe(m, n) {
  const c = CAJAS[m], l = []; if (n > (c.max || 72)) return l;
  for (const k in c.ejes) if (n % c.ejes[k][1].length === 0) l.push([k, c.ejes[k][0]]);
  if (n <= 48) c.cruces.forEach(([a, b, t]) => l.push([a + '+' + b, t]));
  if (c.gama && n <= 24) l.push(['gama', 'De claro a oscuro']); l.push(['libre', 'A mi manera']); return l;
}
const cantidadesDe = m => [12, 24, 48, 72].filter(n => n <= (CAJAS[m].max || 72));
/** Definición de un cajón a partir de {m, n, r}. Misma forma que los de la campaña. */
function defGenerada(gen) {
  const c = CAJAS[gen.m], n = gen.n, vu = Math.ceil(n / 24), D = { id: 'n' + gen.m, gen, t: c.t, mat: c.mat, cap: Math.min(6, c.cap), vuelcos: vu };
  const cierra = (r, d) => { const o = r.baraja(d.ps.map((_, i) => i)); if (d.ps[0].vu == null) { let j = 0; o.forEach(i => { d.ps[i].vu = d.ps[i].fija ? 0 : Math.floor(j++ / 24); }); } for (let v = 0; v < vu && c.det; v++) detalles(r, d.ps.filter(p => p.vu === v), 3, c.det, p => c.det === 'giro' ? ['botón', 'pincel', 'tubo'].includes(p.m) && p.agujeros !== 'pie' : p.forma !== 'canutillo'); return d; };
  const pon = (p, r) => { if (c.tras) c.tras(p, r); return p; };
  if (gen.r === 'libre') return { ...D, regla: 'Cualquier orden vale', libre: 2, crece: n > 24 ? 1 : 0, haz: r => cierra(r, { ps: rep(n, i => pon(c.pieza(i, r), r)) }) };
  if (gen.r === 'gama') return { ...D, inv: 1, regla: 'Por color, de claro a oscuro', imp: 'De claro a oscuro', haz(r) {
    const F = n === 24 ? r.baraja(GAMAS) : r.baraja(GAMAS).slice(0, 3); return cierra(r, { cs: F.map(([t]) => ({ tipo: 'carril', eje: 'c', rot: t, pide: { gama: t }, n: 4, w: 54 })), ps: F.flatMap(([t, H, ls, C], b) => ls.map((l, i) => { const p = { ...c.pieza(0, r), gama: t, nc: t === 'Gris' && !i ? 'blanco' : t.toLowerCase(), lch: [l, !i && t === 'Amarillo' ? .07 : C, H], banda: b, v: i, fija: i === 1 ? 1 : 0, sitio: i }; delete p.color; delete p.tono; if (p.m === 'botón') { p.forma = 'redondo'; p.agujeros = 4; } if (p.m === 'washi') p.estampado = 'liso'; if (p.m === 'cuenta') { p.forma = 'redonda'; p.sup = 'lisa'; } return p; })) }); } };
  if (gen.r.includes('+')) {
    const [a, b] = gen.r.split('+'), q = c.cruces.find(x => x[0] === a && x[1] === b), ban = n === 48 ? 2 : 1, cols = n === 12 ? 4 : 6;
    return { ...D, regla: q[2], imp: 'Por ' + q[2].toLowerCase(), bandejas: ban > 1 ? 1 : 0, haz(r) {
      const va = r.baraja(c.ejes[a][1]).slice(0, cols), vb0 = c.ejes[b][1], cs = [], cab = [], ps = [];
      for (let k = 0; k < ban; k++) {
        const vb = b === 'm' ? (n === 48 ? [['botón', 'ovillo', 'cuenta', 'washi'], ['pincel', 'tubo', 'tarro', 'lápiz']][k] : r.baraja(vb0).slice(0, n / cols)) : r.baraja(vb0).slice(0, n / cols), g_ = rejilla(a, va, b, vb, 1, k); g_.cs.forEach(z => { z.pide = { [a]: z.pide[a], [b]: z.pide[b], ...(ban > 1 ? { b: k } : {}) }; }); cs.push(...g_.cs); cab.push(...g_.cab);
        vb.forEach(y => va.forEach((x, i) => { const p = pon({ ...c.pieza(i, r), ...(q[3] || {}), [a]: x, [b]: y }, r); p.vu = k; if (ban > 1) p.b = k; ps.push(p); }));
      }
      return cierra(r, { cs, cab, ps });
    } };
  }
  const [t, vals, rot, fijo] = c.ejes[gen.r];
  return { ...D, regla: t, imp: t, alto: n > 24 ? 1 : 0, haz(r) { const cada = n / vals.length, cs = comps(vals.map(v => [rot(v), { [gen.r]: v }]), cada), ps = vals.flatMap((v, j) => rep(cada, i => pon({ ...c.pieza(i + j, r), ...(fijo || {}), [gen.r]: v }, r))); vals.slice(0, 3).forEach(v => { ps.find(p => p[gen.r] === v).fija = 1; }); return cierra(r, { cs, ps }); } };
}
/** Elegir la caja: material, cantidad y regla. */
const CajaNueva = {
  materiales() { if (CAPITULOS.filter(c => Guardado.capCompleto(c.n)).length < 2) return []; return Object.keys(CAJAS).filter(k => CAJAS[k].cap === 9 ? Guardado.d.fin : Guardado.capCompleto(CAJAS[k].cap)); },
  abre() {
    if (Guardado.libre) return Dialogo.abre('Caja nueva', [['Seguir con la que está abierta', () => App.mesa(App.defDe(Guardado.libre), Guardado.libre), true], ['Preparar otra', () => { Guardado.guardaMesa(null, 'libre'); this.elige(); }], ['Volver', null]], 'Hay una caja a medio ordenar. Si preparas otra, esa se recoge.'); this.elige();
  },
  elige() {
    const ms = this.materiales(), u = Guardado.d.ultima, e = u && ms.includes(u.m) ? { ...u } : { m: ms[ms.length - 1], n: 24, r: 'color' }, cx = el('div', { class: 'elegir' }), fila = (t, l, k) => el('fieldset', {}, el('legend', {}, t), el('div', { class: 'opciones' }, l.map(([v, r, s]) => el('button', { class: 'bt' + (e[k] === v ? ' on' : '') + (s ? ' conm' : ''), 'aria-pressed': e[k] === v ? 'true' : 'false', onclick: () => { e[k] = v; Sonido.material(k === 'm' && v !== 'todo' ? MAT[v].son : 'tic'); pinta(); } }, s ? el('i', { svg: s }) : null, String(r)))));
    const pinta = () => { const cs = cantidadesDe(e.m); if (!cs.includes(e.n)) e.n = 24; const rs = reglasDe(e.m, e.n); if (!rs.some(x => x[0] === e.r)) e.r = rs[0][0]; cx.replaceChildren(fila('Material', ms.map(m => [m, CAJAS[m].t, svgPieza({ ...CAJAS[m].pieza(ms.indexOf(m) + 1, azar(8)), corto: 1 })]), 'm'), fila('Piezas', cs.map(n => [n, n]), 'n'), fila('Orden', rs, 'r')); }; pinta();
    Dialogo.abre('Caja nueva', [['Abrir la caja', () => this.va(e), true], ['La que sea', () => { const r = azar(Math.random() * 1e9), m = r.de(ms), n = r.de(cantidadesDe(m).filter(x => x < 72)); this.va({ m, n, r: r.de(reglasDe(m, n))[0] }); }], ['Volver', null]], Guardado.d.propios.length >= 24 ? 'Ya tienes 24 cajones propios. Para guardar otro, vacía antes uno en el taller.' : null, false, cx).classList.add('ancha');
  },
  va(gen) { Guardado.d.ultima = { ...gen }; Guardado.guarda(); App.mesa(defGenerada(gen), estadoNuevo(defGenerada(gen), Math.floor(Math.random() * 1e9))); },
};
