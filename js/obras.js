'use strict';
/* Las seis obras. Un solo sistema de labor: boceto, composición, labor, remate y a la pared.
   Cada obra define sus sitios, su dibujo y un gesto (tocar puntos o recorrer un camino). */

/* ---------- materiales de sus cajones ---------- */
const soloDibujo = ({ i, en, ap, pend, fx, fy, ini, det, ang, vu, fija, sitio, v, b, mal, madeja, ...q }) => q;
/** Piezas distintas de un cajón suyo, en el orden en que las dejó. */
function piezasDe(id) {
  const e = Guardado.d.cajones[id] || estadoNuevo(nivelDe(id), 4242), vis = new Set(), ord = e.cs.flatMap(c => c.items).filter(i => i != null).map(i => e.ps[i]);
  return (Guardado.d.cajones[id] ? ord : [...e.ps].sort((a, b) => (a.v || 0) - (b.v || 0))).map(soloDibujo).filter(p => { const k = JSON.stringify(lchDe(p)) + p.forma + p.agujeros + p.estampado + p.motivo + p.silueta + p.sup + p.m; return !vis.has(k) && vis.add(k); });
}
const reparteEn = (l, n) => rep(n, i => l[Math.round(i * (l.length - 1) / Math.max(1, n - 1))]);
const colorDe = p => tinte(p.c || lchDe(p));

/* ---------- maderas, lino y papel ---------- */
const defsObras = () => `<pattern id="ob-lino" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#f1ebdd"/><path d="M0 1.2H5M0 3.7H5" stroke="#e2d9c5" stroke-width=".9"/><path d="M1.2 0V5M3.7 0V5" stroke="#e8e0ce" stroke-width=".8"/></pattern>`
  + `<pattern id="ob-tela" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1H4M1 0V4" stroke="#fff" stroke-width=".7" opacity=".28"/><path d="M0 3H4M3 0V4" stroke="#000" stroke-width=".6" opacity=".13"/></pattern>`
  + `<linearGradient id="ob-claro" x2="0" y2="1"><stop offset="0" stop-color="#f3e2c2"/><stop offset=".5" stop-color="#dcbf8f"/><stop offset="1" stop-color="#c4a26c"/></linearGradient><linearGradient id="ob-oscuro" x2="0" y2="1"><stop offset="0" stop-color="#9a6b45"/><stop offset=".5" stop-color="#77492b"/><stop offset="1" stop-color="#57331d"/></linearGradient><linearGradient id="lb-i"><stop offset="0" stop-color="#20262e" stop-opacity="0"/><stop offset="1" stop-color="#20262e" stop-opacity=".22"/></linearGradient><linearGradient id="lb-d"><stop offset="0" stop-color="#20262e" stop-opacity=".22"/><stop offset="1" stop-color="#20262e" stop-opacity="0"/></linearGradient>`;
const CREMA = '#f4ecd8';
const lazo = (x, y, k, f) => { const c = tinte(FAM[f].t[0]); return g(`translate(${x} ${y}) scale(${k})`, P('M-3 4L-12 30L-5 27L-1 32L2 6Z', c.s, `stroke="${c.o}" stroke-width="1.1"`) + P('M3 4L12 30L5 27L1 32L-2 6Z', c.b, `stroke="${c.o}" stroke-width="1.1"`) + P('M0 0C-8 -14 -26 -14 -25 -1C-24 10 -8 8 0 0Z', c.b, `stroke="${c.o}" stroke-width="1.2"`) + P('M0 0C8 -14 26 -14 25 -1C24 10 8 8 0 0Z', c.b, `stroke="${c.o}" stroke-width="1.2"`) + L('M-4 -2Q-14 -8 -19 -3M4 -2Q14 -8 19 -3', c.l, 1.8) + R(-5, -6, 10, 11, 3, c.l, `stroke="${c.o}" stroke-width="1.1"`)); };

/* =================================================================== */
const OBRAS = {
  /* ---------------- 1. Bastidor de botones ---------------- */
  1: {
    t: 'Bastidor de botones', vb: [328, 344], ids: ['1.1', '1.2', '1.3', '1.4'], bocetos: ['Corona', 'Letra A'], empezar: 'Empezar a coser', hacer: 'Toca para coser', desh: 'Descoser', rem: ['Aro claro', 'Aro oscuro', 'Con lazo'], espejo: 1, gesto: 'toca', son: 'boton',
    opc: ['punt', 'En cruz', 'Paralela'], opcT: ['Los botones se coserán en cruz', 'Los botones se coserán en paralelo'], mat: n => `${n} botones cosidos sobre lino`,
    sitios(o) {
      if (o._s && o._b === o.b) return o._s; const cx = 164, cy = 180, l = [];
      if (!o.b) { for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + i * Math.PI / 7; l.push({ x: cx + 107 * Math.cos(a), y: cy + 107 * Math.sin(a), d: 41 }); } for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; l.push({ x: cx + 65 * Math.cos(a), y: cy + 65 * Math.sin(a), d: 34 }); } }
      else { const y0 = 80, y1 = 262, w = 70, T = i => i / 8; for (let i = 8; i >= 0; i--) l.push({ x: cx - w * T(i), y: mezcla(y0, y1, T(i)), d: 25.5 }); for (let i = 1; i <= 8; i++) l.push({ x: cx + w * T(i), y: mezcla(y0, y1, T(i)), d: 25.5 }); for (const k of [-1, 0, 1]) l.push({ x: cx + k * 24.6, y: 208, d: 25.5 }); for (const k of [-1, 1]) for (const q of [-1, 1]) l.push({ x: cx + k * w + q * 25.6, y: y1, d: 25.5 }); }
      Object.defineProperty(o, '_s', { value: l, writable: true, configurable: true }); Object.defineProperty(o, '_b', { value: o.b, writable: true, configurable: true }); return l;
    },
    mira(o, i) { const S = this.sitios(o), x = 328 - S[i].x; return S.findIndex(s => Math.abs(s.x - x) < 2 && Math.abs(s.y - S[i].y) < 2); },
    solo: 'botón', comb(o, r) { const l = this.ids.flatMap(k => piezasDe(k)).filter(p => p.m === 'botón'), por = {}; l.forEach(p => (por[p.color] = por[p.color] || []).push(p)); const cs = r.baraja(Object.keys(por)), S = this.sitios(o); return S.map((s, i) => { const m = Math.min(i, this.mira(o, i)), k = !o.b ? (i < 14 ? m % 2 : 2) : m < 17 ? Math.floor(Math.min(m, 16 - m) / 3) : 3; const L_ = por[cs[k % cs.length]]; return { ...L_[(m * 3 + 1) % L_.length] }; }); },
    base(o) {
      let s = E(168, 188, 150, 149, TINTA, 'opacity=".16"') + E(164, 180, 148, 148, 'url(#ob-lino)'); const v = tinte(FAM.verde.t[1]), h = (x, y, a, k = 1) => g(`translate(${r1(x)} ${r1(y)}) rotate(${r1(a)}) scale(${k})`, P('M0 0Q8 -9 20 0Q8 9 0 0Z', v.b, `stroke="${v.s}" stroke-width="1"`) + L('M2 0H17M6 -3L9 0L6 3M11 -2.6L13.6 0L11 2.6', v.l, .9));
      if (!o.b) { s += `<circle cx="164" cy="180" r="86" fill="none" stroke="${v.s}" stroke-width="2.4" stroke-dasharray="7 3"/>`; for (let i = 0; i < 14; i++) { const a = -90 + (i + .5) * 360 / 14, q = a * Math.PI / 180; s += h(164 + 114 * Math.cos(q), 180 + 114 * Math.sin(q), a, .95); } for (let i = 0; i < 10; i++) { const a = -90 + (i + .5) * 36, q = a * Math.PI / 180; s += h(164 + 58 * Math.cos(q), 180 + 58 * Math.sin(q), a + 180, .7); } s += g('translate(164 180) scale(1.15)', P('M0 13C-17 1 -13 -13 -5 -12Q-1 -11 0 -6Q1 -11 5 -12C13 -13 17 1 0 13Z', tinte(FAM.rojo.t[0]).b) + L('M-8 -6L8 -6M-9 -2H9M-7 2H7M-4 6H4', tinte(FAM.rojo.t[0]).l, 1, 'opacity=".7"')); }
      else for (const k of [-1, 1]) s += `<path d="M${164 + k * 52} 92Q${164 + k * 104} 120 ${164 + k * 112} 200" fill="none" stroke="${v.s}" stroke-width="2.2" stroke-dasharray="6 3"/>` + [[70, 101, 20], [90, 122, 45], [103, 148, 62], [111, 176, 80]].map(([x, y, a], i) => h(164 + k * x, y, k > 0 ? a - 60 : 180 - a + 60, .9) + h(164 + k * x, y, k > 0 ? a + 70 : 110 - a, .8)).join('') + E(164 + k * 52, 92, 4.5, 4.5, tinte(FAM.rojo.t[0]).b) + E(164 + k * 112, 200, 4.5, 4.5, tinte(FAM.amarillo.t[0]).b);
      return s;
    },
    pasos: (o, i) => ({ 2: 2, 3: 3, 4: 4 }[(o.s[i] || {}).agujeros] || 2),
    item(o, i, k, modo) {
      const s = this.sitios(o)[i], p = o.s[i]; if (!p) return `<circle cx="${r1(s.x)}" cy="${r1(s.y)}" r="${r1(s.d / 2 - 1)}" fill="#fff" fill-opacity=".45" stroke="#7b8794" stroke-width="1.4" stroke-dasharray="4 3"/>`;
      const n = this.pasos(o, i), t = modo === 'labor' ? k / n : 1, d = s.d * lim((p.d || 44) / 44, .84, 1), r = d / 2, q = r * .25 * 1.1, c = tinte(lchDe(p)), hc = c.claro ? '#9c2f22' : '#fffdf6', A = AGUJ[p.agujeros] || [];
      let b = dibuja({ ...p, d, det: null }), h = ''; const li = (a, z, w) => { const D = `M${r1(A[a][0] * q)} ${r1(A[a][1] * q)}L${r1(A[z][0] * q)} ${r1(A[z][1] * q)}`; h += L(D, c.p, w + 1.1) + L(D, hc, w); };
      const kk = modo === 'compone' && !o.ret ? 0 : modo === 'labor' ? k : n;
      if (p.agujeros === 2) { if (kk) li(0, 1, kk > 1 ? r * .26 : r * .13); } else if (p.agujeros === 3) for (let j = 0; j < kk; j++) li(j, (j + 1) % 3, r * .15); else if (p.agujeros === 4) { const V = o.op.punt ? [[0, 1], [3, 2]] : [[0, 2], [1, 3]]; if (kk) li(...V[0], kk > 1 ? r * .2 : r * .11); if (kk > 2) li(...V[1], kk > 3 ? r * .2 : r * .11); }
      return (t < 1 ? E(s.x + 2.5, s.y + 5, r, r, TINTA, 'opacity=".16"') : '') + g(`translate(${r1(s.x)} ${r1(s.y - (1 - t) * 3)}) rotate(${r1((1 - t) * ((i * 47) % 50 - 25))})`, b + h);
    },
    cima(o) { const os = o.r === 1, c = os ? ['url(#ob-oscuro)', '#3d2414', '#b98a63'] : ['url(#ob-claro)', '#8a6d42', '#fff3d9']; return `<circle cx="164" cy="180" r="149" fill="none" stroke="${c[1]}" stroke-width="17"/><circle cx="164" cy="180" r="149" fill="none" stroke="${c[0]}" stroke-width="14.4"/><circle cx="164" cy="180" r="149" fill="none" stroke="${c[1]}" stroke-width="1" opacity=".6"/><path d="M24 150A143 143 0 0 1 120 44" fill="none" stroke="${c[2]}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` + R(150, 15, 28, 18, 3, '#d3a84a', 'stroke="#7d5a1a" stroke-width="1.3"') + R(156, 8, 16, 9, 2, '#eccb7a', 'stroke="#7d5a1a" stroke-width="1.2"') + L('M159 8V17M164 8V17M169 8V17', '#7d5a1a', 1) + (o.r === 2 ? lazo(164, 27, 1.15, 'rojo') : ''); },
    toca(o, x, y) { let m = -1, md = 26; this.sitios(o).forEach((s, i) => { const d = dist(x, y, s.x, s.y); if (d < md) { md = d; m = i; } }); return m; },
    centro(o, i) { const s = this.sitios(o)[i]; return [s.x, s.y]; },
    viva(o, i) { const [x, y] = this.centro(o, i); return g(`translate(${r1(x)} ${r1(y)})`, L('M4 -4Q30 -30 22 -52T44 -72', '#fffdf6', 2.6) + L('M4 -4Q30 -30 22 -52T44 -72', '#c9bfa6', .8) + g('rotate(38)', P('M-1.6 -46Q0 -52 1.6 -46L1 0L0 7L-1 0Z', '#dfe4e8', 'stroke="#4b5560" stroke-width="1"') + E(0, -44, .8, 2.6, '#4b5560'))); },
  },

  /* ---------------- 2. Tapiz ---------------- */
  2: {
    t: 'Tapiz de pared', vb: [328, 372], ids: ['2.1', '2.2', '2.3', '2.4'], bocetos: ['Borde recto', 'Borde en pico'], empezar: 'Empezar a tejer', hacer: 'Lleva la lanzadera al otro lado', desh: 'Destejer', rem: ['Flecos cortos', 'Flecos largos', 'Con borlas'], son: 'telar', nota: 'hilo', mat: () => '12 franjas de tus hilos, tejidas a mano',
    n: 12, extra: 10,
    ancho: (o, i) => o.b && i > 5 ? 200 - (i - 5) * 28 : 200, y: i => 56 + i * 19,
    sitios: () => rep(12, i => ({ x: 164, y: 65 + i * 19 })), mira: () => -1,
    comb(o, r) { const f = piezasDe('2.4'), a = f.filter(p => p.gama === 'fresco' || lchDe(p)[2] > 95), b = f.filter(p => !a.includes(p)), l = [...a.reverse(), ...b], q = r.ent(3); return (q === 1 ? reparteEn(piezasDe('2.3'), 12) : q === 2 ? reparteEn(l, 12).reverse() : reparteEn(l, 12)).map(p => ({ ...p })); },
    base(o) { let s = L('M66 44L164 12L262 44', '#8a6d42', 2.4) + E(164, 12, 3, 3, '#8a6d42'); s += R(42, 45, 248, 11, 5.5, TINTA, 'opacity=".18"'); let u = ''; for (let i = 0; i < 20; i++) { const x = 69 + i * 10, y = this.pie(o, x); u += `M${x} 44V${y}`; } return s + `<path d="${u}" stroke="#d9cdb0" stroke-width="3.2"/><path d="${u}" stroke="${CREMA}" stroke-width="2"/>`; },
    pie(o, x) { let y = 56 + 19; for (let i = 0; i < 12; i++) if (Math.abs(x - 164) < this.ancho(o, i) / 2) y = 56 + (i + 1) * 19; return y; },
    pasos: () => 1, camino(o, i) { const w = this.ancho(o, i) / 2, y = this.y(i) + 9.5, d = i % 2 ? -1 : 1; return [164 - w * d, y, 164 + w * d, y]; }, gestoDe: (o, i) => i < 12 ? 'arrastra' : 'toca',
    item(o, i, k, modo) {
      if (i >= 12) return modo === 'compone' && !o.ret ? '' : this.fleco(o, i - 12, modo === 'labor' ? k : 1);
      const p = o.s[i], w = this.ancho(o, i), y = this.y(i); if (!p) return R(164 - w / 2, y + 1, w, 17, 3, '#fff', 'fill-opacity=".45" stroke="#7b8794" stroke-width="1.3" stroke-dasharray="4 3"'); if (modo === 'labor' && k <= 0) return '';
      const c = tinte(lchDe(p)), q = modo === 'labor' ? Math.min(1, k) : 1, a = i % 2 ? 164 + w / 2 - w * q : 164 - w / 2, z = a + w * q, f = (yy, wd, cc, of, op = 1) => `<path d="M${r1(a)} ${yy}H${r1(z)}" stroke="${cc}" stroke-width="${wd}" stroke-dasharray="7.4 2.6" stroke-dashoffset="${of}" opacity="${op}" fill="none"/>`; let s = R(a, y, w * q, 19, 3, c.s, `stroke="${c.o}" stroke-width="1"`);
      for (let j = 0; j < 3; j++) { const yy = y + 3.6 + j * 5.9, of = ((i + j) % 2) * 5 + (i % 2 ? 0 : 0); s += f(yy, 5.2, c.b, of) + f(yy - 1.2, 1.4, c.l, of - .8, .75); } return s;
    },
    fleco(o, j, k) {
      const x = 74 + j * 20, y = this.pie(o, x), l = o.r === 0 ? 28 : 48, c = tinte(lchDe(o.s[(j * 5 + 2) % 12] || { color: 'rojo' })); if (!k) return L(`M${x - 5} ${y}Q${x - 9} ${y + l * .5} ${x - 4} ${y + l}M${x + 5} ${y}Q${x + 8} ${y + l * .4} ${x + 6} ${y + l * .9}`, CREMA, 2) ;
      let s = L(`M${x - 5} ${y}L${x} ${y + 8}L${x + 5} ${y}`, CREMA, 2.4); if (o.r === 2) return s + E(x + 1.4, y + 24, 9, 9, TINTA, 'opacity=".18"') + E(x, y + 21, 9, 9, c.b, `stroke="${c.o}" stroke-width="1"`) + L(rep(7, a => `M${x} ${y + 21}l${r1(7.4 * Math.cos(a * .9))} ${r1(7.4 * Math.sin(a * .9))}`).join(''), c.l, 1.3) + L(`M${x} ${y + 30}V${y + 38}`, c.s, 1.4) + E(x, y + 9, 3.2, 3.2, CREMA, 'stroke="#a8946a"');
      for (const q of [-4, -2, 0, 2, 4]) s += L(`M${x} ${y + 10}Q${x + q * 1.1} ${y + l * .5} ${x + q * 1.2} ${y + l}`, q % 4 ? c.b : c.l, 2.2); return s + E(x, y + 9.5, 4.4, 4, c.s, `stroke="${c.o}" stroke-width="1"`);
    },
    cima: () => R(40, 38, 248, 12, 6, 'url(#ob-claro)', 'stroke="#8a6d42" stroke-width="1.3"') + E(40, 44, 7, 9, 'url(#ob-claro)', 'stroke="#8a6d42" stroke-width="1.3"') + E(288, 44, 7, 9, 'url(#ob-claro)', 'stroke="#8a6d42" stroke-width="1.3"') + L('M50 41.6H278', '#fff3d9', 1.6, 'opacity=".8"'),
    toca: (o, x, y) => { const i = Math.floor((y - 56) / 19); return x > 40 && x < 288 && i >= 0 && i < 12 ? i : -1; }, centro(o, i) { return i < 12 ? [164, this.y(i) + 9.5] : [74 + (i - 12) * 20, this.pie(o, 74 + (i - 12) * 20) + 12]; },
    viva(o, i, k) { if (i >= 12) return `<circle cx="${74 + (i - 12) * 20}" cy="${this.pie(o, 74 + (i - 12) * 20) + 10}" r="11" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="4 3"/>`; const [x0, y, x1] = this.camino(o, i), d = x1 > x0 ? 1 : -1, x = mezcla(x0, x1, lim(k, 0, 1)) + d * 6, c = tinte(lchDe(o.s[i])); return g(`translate(${r1(x)} ${y}) scale(${d} 1)`, P('M-24 2Q-10 -11 14 -9Q30 -6 38 2Q30 10 14 13Q-10 15 -24 2Z', TINTA, 'opacity=".22" transform="translate(1 4)"') + P('M-24 0Q-10 -13 14 -11Q30 -8 38 0Q30 8 14 11Q-10 13 -24 0Z', 'url(#ob-claro)', 'stroke="#8a6d42" stroke-width="1.3"') + R(-9, -6, 26, 12, 5, c.b, `stroke="${c.o}" stroke-width="1"`) + L('M-5 -5V5M1 -5.4V5.4M7 -5.4V5.4M12 -5V5', c.l, 1.5) + L('M25 -3L31 0L25 3', '#8a6d42', 1.6)); },
  },

  /* ---------------- 3. Guirnalda ---------------- */
  3: {
    t: 'Guirnalda', vb: [328, 306], ids: ['3.1', '3.2', '3.3', '3.4'], bocetos: ['Triángulos', 'Cola de golondrina'], empezar: 'Empezar a montar', hacer: 'Estira la cinta sobre el cordel', desh: 'Despegar', rem: ['Lazos', 'Borlas', 'Pompones'], son: 'washi', nota: 'papel', mat: () => '8 banderines de tus papeles, unidos con washi',
    pt(i) { const f = i < 4 ? 0 : 1, t = ((i % 4) + .5) / 4; return { x: 14 + 300 * t, y: 30 + f * 142 + 128 * t * (1 - t), a: 13 * (1 - 2 * t) }; },
    sitios() { return rep(8, i => this.pt(i)); }, mira: (o, i) => (i < 4 ? 3 - i : 11 - i),
    comb(o, r) { const pa = r.baraja([...piezasDe('3.3'), ...piezasDe('3.1')]), w = r.baraja(piezasDe('3.2')); return rep(8, i => ({ p: { ...pa[i % pa.length] }, w: { ...w[(i * 2) % w.length] } })); },
    lleno: s => s && s.p && s.w,
    base() { let s = ''; for (const f of [0, 1]) { const y = 30 + f * 142, d = `M10 ${y - 3}Q164 ${y + 67} 318 ${y - 3}`; s += L(d, '#8a6d42', 3.4) + `<path d="${d}" fill="none" stroke="#e9d6ab" stroke-width="2" stroke-dasharray="5 2.4"/>`; } return s; },
    pasos: () => 1, gesto: 'arrastra', camino(o, i) { const q = this.pt(i); return [q.x - 32, q.y, q.x + 32, q.y]; },
    item(o, i, k, modo) {
      const q = this.pt(i), s = o.s[i] || {}, d = o.b ? 'M-28 0H28V82L0 60L-28 82Z' : 'M-33 0H33L0 86Z', fl = modo === 'labor' && k < 1; let z = '';
      if (!s.p) z = P(d, '#fff', 'fill-opacity=".5" stroke="#7b8794" stroke-width="1.4" stroke-dasharray="5 4"'); else { const c = tinte(lchDe(s.p)), t = trama(s.p.estampado, c); z = P(d, TINTA, SOM) + P(d, c.b) + (t ? P(d, t) : '') + P(d, 'none', `stroke="${c.o}" stroke-width="1.3" stroke-linejoin="round"`) + (s.p.motivo ? E(0, 27, 15, 15, '#fffdf8', `stroke="${c.o}" stroke-width="1"`) + g('translate(0 27)', motivo(s.p.motivo, 21, TINTA)) : ''); }
      let w = ''; const u = modo === 'labor' ? lim(k, 0, 1) : 1; if (!s.w) w = R(-32, -8, 64, 15, 1, '#fff', 'fill-opacity=".6" stroke="#7b8794" stroke-width="1.2" stroke-dasharray="4 3"'); else if (u > .01) { const c = tinte(lchDe(s.w)), t = trama(s.w.estampado, c), x1 = -34 + 68 * u, D = `M-34 -8L${r1(x1)} -8L${r1(x1 - 2)} -5L${r1(x1)} -2L${r1(x1 - 2)} 1L${r1(x1)} 4L${r1(x1 - 2)} 7H-34L-32 4L-34 1L-32 -2L-34 -5Z`; w = P(D, c.b, 'opacity=".86"') + (t ? P(D, t, 'opacity=".9"') : '') + P(D, 'none', `stroke="${c.o}" stroke-width=".8" opacity=".6"`) + L(`M-33 -5.6H${r1(x1 - 2)}`, '#fff', 1.6, 'opacity=".4"'); }
      return g(`translate(${r1(q.x)} ${r1(q.y + (fl ? 7 - 7 * u : 0))}) rotate(${r1(q.a * .55 + (fl ? 7 * (1 - u) * (i % 2 ? 1 : -1) : 0))})`, z + w);
    },
    cima: o => [[10, 27], [318, 27], [10, 169], [318, 169]].map(([x, y], i) => { const f = ['rojo', 'azul', 'amarillo', 'verde'][i], c = tinte(FAM[f].t[0]); return o.r === 0 ? lazo(x, y, .62, f) : o.r === 1 ? L(rep(5, j => `M${x} ${y + 6}L${x - 6 + j * 3} ${y + 32}`).join(''), c.b, 2.4) + E(x, y + 5, 5, 5, c.l, `stroke="${c.o}"`) + R(x - 4.4, y + 9, 8.8, 4, 1.5, CREMA, `stroke="${c.o}" stroke-width=".9"`) : E(x + 1.5, y + 4, 12, 12, TINTA, 'opacity=".18"') + P(poli(18, 13, 0, 10.6), c.b, `transform="translate(${x} ${y})" stroke="${c.o}" stroke-width="1"`) + L(rep(8, j => `M${x} ${y}l${r1(9 * Math.cos(j * .785))} ${r1(9 * Math.sin(j * .785))}`).join(''), c.l, 1.5); }).join(''),
    toca(o, x, y) { let m = -1, md = 46; rep(8, i => { const q = this.pt(i), d = dist(x, y, q.x, q.y + 32); if (d < md) { md = d; m = i; } }); return m; }, centro(o, i) { const q = this.pt(i); return [q.x, q.y + 20]; },
    viva(o, i, k) { const q = this.pt(i), w = (o.s[i] || {}).w; return w ? g(`rotate(${r1(q.a * .55)} ${r1(q.x)} ${r1(q.y)})`, enSitio({ ...w, det: null }, q.x - 32 + 68 * lim(k, 0, 1) + 10, q.y - 14, .72)) : ''; },
  },

  /* ---------------- 4. Atrapasol ---------------- */
  4: {
    t: 'Atrapasol', vb: [328, 400], ids: ['4.1', '4.2', '4.3', '4.4'], bocetos: ['Caída recta', 'En abanico'], empezar: 'Empezar a enhebrar', hacer: 'Sube la cuenta por el hilo', desh: 'Desenhebrar', rem: ['Gotas', 'Lunas', 'Estrellas'], espejo: 1, son: 'cuenta', gesto: 'arrastra', mat: () => '25 cuentas en cinco hilos',
    sitios(o) { const l = [], N = o.b ? [3, 5, 9, 5, 3] : [5, 5, 5, 5, 5], q = o.b ? 32.5 : 47, d = o.b ? 30 : 38; N.forEach((n, t) => { for (let j = 0; j < n; j++) l.push({ x: 60 + t * 52, y: 66 + j * q, d, t, j, n }); }); return l; },
    mira(o, i) { const S = this.sitios(o), s = S[i]; return S.findIndex(z => z.t === 4 - s.t && z.j === s.j); },
    comb(o, r) { const l = this.ids.flatMap(piezasDe), por = {}; l.forEach(p => (por[p.color] = por[p.color] || []).push(p)); const cs = r.baraja(Object.keys(por)); return this.sitios(o).map(s => { const t = Math.min(s.t, 4 - s.t), L_ = por[cs[(s.j + t) % Math.min(4, cs.length)]]; return { ...L_[(s.j * 2 + t) % L_.length] }; }); },
    fin(o, t) { const S = this.sitios(o).filter(s => s.t === t), u = S[S.length - 1]; return u.y + u.d / 2; },
    base(o) { let s = L('M60 38L164 10L268 38', '#8a6d42', 2.4); for (let t = 0; t < 5; t++) s += L(`M${60 + t * 52} 42V${r1(this.fin(o, t) + 24)}`, '#8d8b80', 1.7); return s; },
    pasos: () => 1, camino(o, i) { const s = this.sitios(o)[i]; return [s.x, 390, s.x, s.y]; },
    item(o, i, k, modo) { const s = this.sitios(o)[i], p = o.s[i]; if (!p) return `<circle cx="${s.x}" cy="${s.y}" r="${s.d / 2 - 2}" fill="#fff" fill-opacity=".55" stroke="#7b8794" stroke-width="1.3" stroke-dasharray="4 3"/>`; if (modo === 'labor' && k <= 0) return ''; const u = modo === 'labor' ? lim(k, 0, 1) : 1; return enSitio({ ...p, d: s.d * lim((p.d || 42) / 42, .74, 1), det: null }, s.x, mezcla(384, s.y, u)); },
    cima(o, modo) {
      let s = R(34, 38, 260, 11, 5.5, TINTA, 'opacity=".16" transform="translate(1 3)"') + R(34, 34, 260, 12, 6, 'url(#ob-claro)', 'stroke="#8a6d42" stroke-width="1.3"') + L('M42 37.4H286', '#fff3d9', 1.6, 'opacity=".8"'); if (modo === 'labor') return s; const S = this.sitios(o);
      for (let t = 0; t < 5; t++) { const u = S.filter(q => q.t === t).pop(), p = o.s[S.indexOf(u)], c = p ? tinte(lchDe(p)) : tinte(FAM.blanco.t[1]), x = u.x, y = this.fin(o, t) + 20; s += E(x, y - 14, 2.4, 2.4, '#d3a84a', 'stroke="#7d5a1a"') + (o.r === 0 ? enSitio({ m: 'cuenta', forma: 'lágrima', lch: p ? lchDe(p) : FAM.azul.t[0], d: 30 }, x, y + 3) : o.r === 1 ? P(`M${x + 6} ${y - 12}A13 13 0 1 0 ${x + 6} ${y + 12}A10 10 0 1 1 ${x + 6} ${y - 12}Z`, '#e8bd55', 'stroke="#7d5a1a" stroke-width="1.2" stroke-linejoin="round"') : P(ESTRELLA, '#e8bd55', `transform="translate(${x} ${y + 2}) scale(.58)" stroke="#7d5a1a" stroke-width="2" stroke-linejoin="round"`)); void c; } return s;
    },
    toca(o, x, y) { let m = -1, md = 26; this.sitios(o).forEach((s, i) => { const d = dist(x, y, s.x, s.y); if (d < md) { md = d; m = i; } }); return m; }, centro(o, i) { const s = this.sitios(o)[i]; return [s.x, s.y]; },
    viva(o, i, k) { const s = this.sitios(o)[i]; return k > 0 ? '' : enSitio({ ...o.s[i], d: s.d, det: null }, s.x, 384) + L(`M${s.x - 7} 352L${s.x} 344L${s.x + 7} 352`, TINTA, 2.4, 'opacity=".55"'); },
  },

  /* ---------------- 5. Lámina a la acuarela ---------------- */
  5: {
    t: 'Lámina botánica', vb: [300, 396], ids: ['5.2', '5.4', '5.1', '5.3'], bocetos: ['Rama', 'Flores'], pinta: 1, hacer: 'Elige un color y toca una zona', desh: 'Aclarar', rem: ['Marco claro', 'Marco oscuro', 'Con washi'], son: 'agua', mat: () => '14 aguadas de acuarela',
    zonas(o) {
      const H = 'M0 0C.28 -.42 .72 -.4 1 0C.72 .4 .28 .42 0 0Z', hoja = (x, y, l, a) => ({ d: H.replace(/-?\.?\d+/g, '$&'), tr: `translate(${x} ${y}) rotate(${a}) scale(${l} ${l * .72})`, x: x + l * .5 * Math.cos(a * Math.PI / 180), y: y + l * .5 * Math.sin(a * Math.PI / 180), k: l, nervio: 1, x0: x, y0: y, an: a * Math.PI / 180 }), bola = (x, y, r) => ({ d: 'M-1 0A1 1 0 1 1 1 0A1 1 0 1 1 -1 0Z', tr: `translate(${x} ${y}) scale(${r})`, x, y, k: r }), flor = (x, y, r, n, a0 = 0) => ({ d: rep(n, i => { const a = a0 + i * 2 * Math.PI / n, c = .58; return `M${r1(100 * (c * Math.cos(a) - .4)) / 100} ${r1(100 * c * Math.sin(a)) / 100}a.4 .4 0 1 1 .8 0a.4 .4 0 1 1 -.8 0Z`; }).join(''), tr: `translate(${x} ${y}) scale(${r})`, x, y: y - r * .6, k: r, flor: n, a0 }), tallo = d => ({ d, linea: 1, x: 150, y: 300, k: 1 });
      if (!o.b) return [tallo('M146 350C136 268 172 196 150 72'), hoja(147, 318, 74, -32), hoja(144, 290, 78, 206), hoja(147, 256, 76, -36), hoja(151, 226, 76, 210), hoja(156, 196, 70, -40), hoja(158, 168, 70, 214), hoja(158, 142, 60, -46), hoja(155, 118, 58, 220), hoja(152, 96, 46, -56), hoja(151, 78, 46, -104), bola(214, 92, 10), bola(232, 112, 9), bola(214, 124, 10)];
      return [tallo('M150 352C150 280 152 220 150 128M150 300C120 270 92 240 84 206M151 312C190 290 214 260 220 228M150 256C168 236 186 180 206 156'), hoja(150, 330, 66, -24), hoja(149, 326, 64, 200), hoja(118, 266, 48, 170), hoja(196, 280, 46, 14), flor(150, 98, 46, 6, .26), bola(150, 98, 12), flor(80, 186, 34, 5, .3), bola(80, 186, 9), flor(224, 212, 34, 5, -.2), bola(224, 212, 9), bola(210, 148, 10), bola(228, 134, 8), bola(192, 140, 8)];
    },
    sitios(o) { return this.zonas(o); }, mira: () => -1,
    paleta() { const l = [], met = q => { if (!l.some(z => Math.hypot((z[0] - q[0]) * 100, z[1] * 100 * Math.cos(z[2] / 57.3) - q[1] * 100 * Math.cos(q[2] / 57.3), z[1] * 100 * Math.sin(z[2] / 57.3) - q[1] * 100 * Math.sin(q[2] / 57.3)) < 5)) l.push(q); }; piezasDe('5.2').concat(piezasDe('5.4')).filter(p => p.m === 'tubo').forEach(p => met(lchDe(p))); [FAM.verde.t[0], FAM.verde.t[1], EXTRA.salvia, EXTRA.tierra, EXTRA.teja, EXTRA.rosa, EXTRA.turquesa, EXTRA.naranja, FAM.rojo.t[0], FAM.azul.t[0], FAM.amarillo.t[0], FAM.morado.t[0], FAM.morado.t[1]].forEach(met); return l.filter(q => q[0] < .93).slice(0, 18); },
    suger: (o, i) => o.b ? [FAM.verde.t[0], FAM.verde.t[1], FAM.verde.t[0], EXTRA.salvia, FAM.verde.t[1], EXTRA.rosa, FAM.amarillo.t[1], FAM.morado.t[1], FAM.amarillo.t[1], EXTRA.teja, FAM.amarillo.t[1], EXTRA.rosa, EXTRA.teja, FAM.morado.t[1]][i] : [EXTRA.tierra, FAM.verde.t[0], FAM.verde.t[1], EXTRA.salvia, FAM.verde.t[0], FAM.verde.t[1], EXTRA.turquesa, FAM.verde.t[1], EXTRA.salvia, EXTRA.turquesa, FAM.verde.t[1], EXTRA.teja, FAM.rojo.t[0], EXTRA.teja][i],
    base() { return R(12, 12, 280, 376, 2, TINTA, 'opacity=".16" transform="translate(2 4)"') + R(10, 10, 280, 376, 2, '#fbf9f2', 'stroke="#d8d2c2" stroke-width="1"') + `<path d="${rep(60, i => `M${20 + (i * 73) % 260} ${20 + (i * 131) % 356}h2.4`).join('')}" stroke="#efeade" stroke-width="2" stroke-linecap="round"/>`; },
    pasos: () => 1,
    item(o, i) {
      const z = this.zonas(o)[i], s = o.s[i]; if (z.linea) { if (!s) return `<path d="${z.d}" fill="none" stroke="#8b8f94" stroke-width="7" stroke-linecap="round" opacity=".18"/><path d="${z.d}" fill="none" stroke="#6b7177" stroke-width="1.2" stroke-dasharray="4 3"/>`; const c = tinte(s.c), a = s.a ? .5 : .85; return `<path d="${z.d}" fill="none" stroke="${c.b}" stroke-width="7" stroke-linecap="round" opacity="${a}"/><path d="${z.d}" fill="none" stroke="${c.s}" stroke-width="2" stroke-linecap="round" opacity="${a * .7}"/>`; }
      const w = v => r1(v / z.k * 1000) / 1000, wy = `vector-effect="non-scaling-stroke"`; void wy; if (!s) return g(z.tr, `<path d="${z.d}" fill="#fff" fill-opacity=".01" stroke="#6b7177" stroke-width="${w(1.2)}" stroke-dasharray="${w(4)} ${w(3)}"/>`);
      const c = tinte(s.c), a = s.a ? .46 : .84, m = z.d.indexOf('Z') < z.d.length - 1; let q = P(z.d, c.b, `opacity="${a}"`);
      if (m) for (let j = 0; j < z.flor; j++) { const an = z.a0 + j * 2 * Math.PI / z.flor, x = .58 * Math.cos(an), y = .58 * Math.sin(an); q += `<circle cx="${r1(x * 1000) / 1000}" cy="${r1(y * 1000) / 1000}" r=".385" fill="none" stroke="${c.s}" stroke-width=".035" opacity="${a * .75}"/><circle cx="${r1(x * 1160) / 1000}" cy="${r1(y * 1160) / 1000}" r=".18" fill="${c.l}" opacity="${a * .5}"/>`; }
      else q += `<path d="${z.d}" fill="none" stroke="${c.s}" stroke-width="${w(2.4)}" opacity="${a * .75}"/>` + (z.nervio ? `<path d="M.03 0H.94M.28 0L.42 -.17M.5 0L.64 -.17M.28 0L.42 .17M.5 0L.64 .17" fill="none" stroke="${c.s}" stroke-width="${w(1.5)}" opacity="${a * .6}"/><ellipse cx=".55" cy="-.13" rx=".2" ry=".07" fill="${c.l}" opacity="${a * .55}"/>` : `<circle cx="-.25" cy="-.3" r=".32" fill="${c.l}" opacity="${a * .6}"/>`);
      return g(z.tr, q);
    },
    cima(o, modo) { if (modo !== 'fin') return ''; if (o.r === 2) return [[24, 14, -38, 'topos', 'rojo'], [276, 14, 38, 'rayas', 'azul'], [24, 382, 38, 'zigzag', 'verde'], [276, 382, -38, 'vichy', 'amarillo']].map(([x, y, a, e, f]) => { const c = tinte(FAM[f].t[0]); return g(`translate(${x} ${y}) rotate(${a})`, R(-26, -8, 52, 16, 1, c.b, 'opacity=".88"') + R(-26, -8, 52, 16, 1, trama(e, c))); }).join(''); const c = o.r === 1 ? ['url(#ob-oscuro)', '#3d2414'] : ['url(#ob-claro)', '#8a6d42']; return `<rect x="6" y="6" width="288" height="384" fill="none" stroke="${c[1]}" stroke-width="13"/><rect x="6" y="6" width="288" height="384" fill="none" stroke="${c[0]}" stroke-width="10.6"/>` + L('M1 1L11 11M299 1L289 11M1 395L11 385M299 395L289 385', c[1], 1); },
    toca(o, x, y) {
      let m = -1, md = 1; this.zonas(o).forEach((z, i) => {
        let d; if (z.linea) { const v = z.d.match(/-?\d+/g).map(Number); let q = 1e9; for (let a = 0; a + 7 < v.length; a += 8) for (let t = 0; t <= 1; t += .04) { const u = 1 - t, X = u * u * u * v[a] + 3 * u * u * t * v[a + 2] + 3 * u * t * t * v[a + 4] + t * t * t * v[a + 6], Y = u * u * u * v[a + 1] + 3 * u * u * t * v[a + 3] + 3 * u * t * t * v[a + 5] + t * t * t * v[a + 7]; q = Math.min(q, dist(x, y, X, Y)); } d = q / 16 + .3; }
        else if (z.nervio) { const a = x - z.x0, b = y - z.y0, lx = (a * Math.cos(z.an) + b * Math.sin(z.an)) / z.k, ly = (b * Math.cos(z.an) - a * Math.sin(z.an)) / (z.k * .72); d = Math.max(Math.abs(lx - .5) / .56, Math.abs(ly) / .46); }
        else d = z.flor ? dist(x, y, z.x, z.y + z.k * .6) / z.k + .22 : dist(x, y, z.x, z.y) / Math.max(z.k, 13) * .55;
        if (d < md) { md = d; m = i; }
      }); return m;
    }, centro(o, i) { const z = this.zonas(o)[i]; return [z.x, z.y]; }, viva: () => '',
  },

  /* ---------------- 6. Libro de muestras ---------------- */
  6: {
    t: 'Libro de muestras', vb: [328, 336], bocetos: null, empezar: 'Empezar a coser', hacer: 'Toca para coser el lomo', desh: 'Descoser', rem: ['Sin cinta', 'Cinta roja', 'Cinta azul'], son: 'puntada', gesto: 'toca', n: 15, mat: () => 'Cinco páginas dobles con tus muestras, tus colores y tus obras',
    telas: [['rojo', 'liso'], ['verde', 'topos'], ['azul', 'rayas'], ['morado', 'liso'], ['amarillo', 'vichy'], ['azul', 'zigzag']], hilos: ['amarillo', 'blanco', 'rojo', 'azul', 'verde', 'morado'],
    sitios: () => [], mira: () => -1, comb: () => [1, 2, 3, 4, 5], pasos: () => 1,
    base(o) { const [f, e] = this.telas[o.op.tela || 0], c = tinte(FAM[f].t[0]), t = trama(e, c); return R(52, 24, 236, 290, 5, TINTA, 'opacity=".2" transform="translate(3 6)"') + R(58, 26, 232, 288, 3, '#fbf9f2', 'stroke="#b9b09a" stroke-width="1"') + L('M289 32V308M286 30V310', '#d9d2c0', 1) + R(48, 22, 236, 290, 5, c.b, `stroke="${c.o}" stroke-width="1.6"`) + (t ? R(48, 22, 236, 290, 5, t, 'opacity=".8"') : '') + R(48, 22, 236, 290, 5, 'url(#ob-tela)') + R(100, 104, 164, 74, 4, 'url(#ob-lino)', `stroke="${c.o}" stroke-width="1.4"`) + R(105, 109, 154, 64, 2, 'none', 'stroke="#b9a77f" stroke-width="1.2" stroke-dasharray="4 3"') + [62, 128, 206, 272].map(y => E(76, y, 2.6, 2.6, c.p)).join(''); },
    P9: [[76, 62, 48, 62], [76, 62, 76, 22], [76, 62, 76, 128], [76, 128, 48, 128], [76, 128, 76, 206], [76, 206, 48, 206], [76, 206, 76, 272], [76, 272, 48, 272], [76, 272, 76, 312]],
    LET: { A: 'M0 28L9 0L18 28M3.6 18H14.4', L: 'M1 0V28H15', I: 'M4 0V28', C: 'M17 5Q12 0 8 1.6Q0 5 0 14Q0 25 8 27.6Q14 29 18 23' },
    item(o, i, k, modo) {
      if (modo === 'compone' && !o.ret) return ''; if (modo === 'labor' && !k) return i > 8 ? this.letra(o, i - 9, 1) : ''; const c = tinte(FAM[this.hilos[o.op.hilo || 0]].t[0]);
      if (i < 9) { const [a, b, x, y] = this.P9[i], d = `M${a} ${b}L${x} ${y}`; return L(d, c.o, 5) + L(d, c.b, 3.2) + `<path d="${d}" stroke="${c.l}" stroke-width="1.6" stroke-dasharray="3 4" fill="none"/>`; } return this.letra(o, i - 9, 0);
    },
    letra(o, j, guia) { const xs = [112, 138, 161, 175, 201, 214], d = this.LET['ALICIA'[j]], c = tinte(FAM[this.hilos[o.op.hilo || 0]].t[0]), q = c.claro ? tinte(FAM.rojo.t[0]) : c; return g(`translate(${xs[j] + 3} 127)`, guia ? L(d, '#9b927c', 1.2, 'stroke-dasharray="2.4 3"') : L(d, q.o, 6.4) + L(d, q.b, 4.8) + `<path d="${d}" fill="none" stroke="${q.l}" stroke-width="3.6" stroke-dasharray="1.1 1.9"/>`); },
    cima: (o, modo) => o.r && modo === 'fin' ? (c => P('M232 312V332L238 326L244 332V312Z', c.b, `stroke="${c.o}" stroke-width="1.2"`))(tinte(FAM[o.r === 1 ? 'rojo' : 'azul'].t[0])) : '', toca: () => -1, centro(o, i) { if (i < 9) { const [a, b, x, y] = this.P9[i]; return [(a + x) / 2, (b + y) / 2]; } return [[124, 148, 168, 186, 208, 226][i - 9], 141]; },
    viva(o, i) { const [x, y] = this.centro(o, i); return OBRAS[1].viva.call({ centro: () => [x, y] }, o, i); },
  },
};
const numItems = o => { const d = OBRAS[o.n]; return d.n ? d.n + (d.extra || 0) : d.sitios(o).length; };
const nuevaObra = (n, variante) => ({ n, f: OBRAS[n].bocetos ? 'boceto' : 'compone', b: 0, s: [], i: 0, k: 0, r: 0, op: {}, var: variante ? 1 : 0 });
/** Dibujo completo de una obra, terminado o a medias. */
function capasObra(o, modo = 'fin') { const d = OBRAS[o.n], n = numItems(o); let s = `<g class="base">${d.base(o)}</g><g class="its">`; for (let i = 0; i < n; i++) s += `<g data-i="${i}">${modo === 'labor' ? d.item(o, i, i < o.i ? d.pasos(o, i) : i === o.i ? o.k : 0, i < o.i ? 'fin' : 'labor') : d.item(o, i, d.pasos(o, i), modo)}</g>`; return s + `</g><g class="cima">${d.cima(o, modo)}</g><g class="viva"></g>`; }
const svgObra = (o, modo = 'fin', x = '', q = 2.5) => Pixel.svg(Pixel.crudo(() => svgObraV(o, modo, x)), q);
const svgObraV = (o, modo = 'fin', x = '') => { const [w, h] = OBRAS[o.n].vb; return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" ${x}>${capasObra(o, modo)}</svg>`; };
/** La melodía de una obra: la luz de cada color decide la altura. */
const fraseObra = o => { const l = o.n === 6 ? [2, 3, 5, 7, 5, 8] : (o.s || []).map(s => s && (s.p || s)).filter(Boolean).map(p => { const [L_, , H] = p.c || lchDe(p); return lim(Math.round((L_ - .3) * 9 + (H % 90) / 45), 0, 10); }); return l.length > 10 ? reparteEn(l, 10) : l; };
/** Imagen para guardar: el SVG lleva dentro sus propios estampados. */
function imagenObra(o) {
  return new Promise((si, no) => {
    const d = OBRAS[o.n], [w, h] = d.vb, W = 1200, H = Math.round(W * (h + 90) / (w + 60)), im = new Image(); im.onload = () => { const c = el('canvas', { width: W, height: H }); c.getContext('2d').drawImage(im, 0, 0, W, H); try { si(c.toDataURL('image/png')); } catch (e) { no(e); } }; im.onerror = no;
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="-30 -24 ${w + 60} ${h + 90}"><defs>${defsGlobales() + defsObras()}</defs><rect x="-30" y="-24" width="${w + 60}" height="${h + 90}" fill="#e9ece9"/>${Pixel.marca(Pixel.crudo(() => capasObra(o)), -30, -24, w + 60, h + 40)}<text x="${w / 2}" y="${h + 26}" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="15" fill="${TINTA}">${esc(d.t)}</text><text x="${w / 2}" y="${h + 45}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="${TINTA}">${esc(d.mat(numItems(o)))}</text></svg>`);
  });
}

/* =================================================================== */
class Labor {
  constructor(raiz, n, est, variante) {
    this.raiz = raiz; this.n = n; this.d = OBRAS[n]; this.o = est || nuevaObra(n, variante); this.vivo = true; this.hist = []; this.tab = 0; this.pincel = null; this.ptr = null; Sonido.cap = n; this.auto = 0;
    const o = this.o; for (const k of ['_s', '_b']) delete o[k]; if (!o.s.length && o.f !== 'boceto') o.s = this.d.comb(o, azar(9));
    this.esc = el('div', { class: 'escena obra' }, el('div', { class: 'tapete' }), this.lz = el('div', { class: 'lienzo' }), this.ab = el('div', { class: 'abajo' }), el('header', { class: 'mueble' }, this.regla = el('div', { class: 'regla' }), this.bd = el('button', { class: 'ico', 'aria-label': 'Deshacer', svg: ICO.deshacer, onclick: () => this.deshaz() }), el('button', { class: 'ico', 'aria-label': 'Menú', svg: ICO.menu, onclick: () => App.menu() })));
    raiz.append(this.esc); this.esc.addEventListener('pointerdown', e => this.abajo_(e)); this.esc.addEventListener('pointermove', e => this.mueve_(e)); for (const k of ['pointerup', 'pointercancel']) this.esc.addEventListener(k, e => this.arriba_(e)); this.fase(o.f);
  }
  destruye() { this.vivo = false; clearInterval(this.rep); clearTimeout(this.esp); }
  guarda() { if (this.o.f !== 'boceto') { Guardado.d.labor = this.o; Guardado.guarda(); } }
  dice(t) { if (this.regla.textContent !== t) { this.regla.textContent = t; FX._an(this.regla, [{ transform: 'translateY(-6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200 }); } }
  /* ---- dibujo ---- */
  dibuja(modo = this.o.f === 'compone' ? 'compone' : this.o.f === 'labor' ? 'labor' : 'fin') { this.modo = modo; this.lz.innerHTML = Pixel.crudo(() => svgObraV(this.o, modo, 'class="obraSvg"')); this.svg = this.lz.firstChild; this.gi = $$('.its > g', this.svg); this.gv = $('.viva', this.svg); [$('.base', this.svg), ...this.gi, $('.cima', this.svg)].forEach(n => Pixel.grupo(n)); this.pintaViva(); }
  pintaItem(i, k) { const { o, d } = this; this.gi[i].innerHTML = Pixel.crudo(() => d.item(o, i, k == null ? d.pasos(o, i) : k, this.modo === 'labor' && i >= o.i ? 'labor' : this.modo === 'labor' ? 'fin' : this.modo)); Pixel.grupo(this.gi[i]); }
  pintaViva(k = 0) { const { o, d } = this; if (this.gv) this.gv.innerHTML = this.modo === 'labor' && o.i < numItems(o) ? Pixel.crudo(() => d.viva(o, o.i, k)) : ''; if (this.gv) Pixel.grupo(this.gv); }
  pant(x, y) { const m = this.svg.getScreenCTM(); return [m.a * x + m.e, m.d * y + m.f, m.a]; }
  aObra(e) { const m = this.svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; }
  colorItem(i) { const s = this.o.s[i % Math.max(1, this.o.s.length)]; if (this.n === 6) return FAM[this.d.hilos[this.o.op.hilo || 0]].t[0]; const p = s && (s.w && this.modo === 'labor' ? s.w : s.p || s); return p ? p.c || lchDe(p) : FAM.blanco.t[0]; }
  brinca(i, f = 1) { FX.posa(this.gi[i], f); }

  /* ---- fases ---- */
  fase(f) {
    const { o, d } = this; o.f = f; this.hist = []; this.esc.dataset.f = f; this.bd.disabled = f === 'compone' || f === 'boceto' || f === 'remate'; this.ab.replaceChildren();
    if (f === 'boceto') {
      this.dice(d.t); this.lz.replaceChildren(); const cs = d.bocetos.map((t, b) => { const q = { ...nuevaObra(this.n), b }; q.s = d.pinta ? rep(14, i => ({ c: d.suger(q, i), a: i % 3 === 0 ? 1 : 0 })) : d.comb(q, azar(3 + b)); const n = el('button', { class: 'boceto', onclick: () => { Sonido.material(d.son); Sonido.acorde(); o.b = b; o.s = d.pinta ? [] : d.comb(o, azar(Math.random() * 1e9)); this.fase('compone'); this.guarda(); } }, el('span', { svg: svgObra(q) }), el('b', {}, t)); FX.entra(n, b * 90); return n; });
      this.lz.append(el('div', { class: 'bocetos' }, cs)); this.ab.append(el('p', { class: 'nota' }, 'Elige un boceto. Los colores los pones tú.')); return;
    }
    this.dibuja(); if (f === 'compone') return this.compone(); if (f === 'labor') return this.labora(); this.remata();
  }
  compone() {
    const { o, d } = this; if (this.n === 6) return this.componeLibro(); if (d.pinta) return this.pintura(); this.bd.disabled = true;
    this.dice('Elige una pieza y toca donde quieras'); const rt = d.ids.map(id => { const e = Guardado.d.cajones[id]; return (e && e.fr && e.fr.t) || nivelDe(id).imp || nivelDe(id).t; }), tabs = el('div', { class: 'pest' }, d.ids.map((id, i) => el('button', { class: 'bt' + (i === this.tab ? ' on' : ''), onclick: () => { this.tab = i; Sonido.material('madera', .4); this.bandeja(); } }, ...(e => [e && e.fr ? el('i', { svg: svgPieza({ ...(e.ps[e.fr.m] || e.ps[0]), det: null }) }) : null, rt.indexOf(rt[i]) === rt.lastIndexOf(rt[i]) ? rt[i] : nivelDe(id).t])(Guardado.d.cajones[id])))); this.tabs = tabs; this.ban = el('div', { class: 'bandeja' });
    const op = el('div', { class: 'opciones' }, d.espejo ? el('button', { class: 'bt' + (o.op.esp ? ' on' : ''), id: 'b-esp', onclick: e => { o.op.esp = o.op.esp ? 0 : 1; e.currentTarget.classList.toggle('on', !!o.op.esp); Sonido.material('tic'); this.guarda(); } }, 'Espejo') : null, d.opc ? el('button', { class: 'bt', onclick: e => { o.op[d.opc[0]] = o.op[d.opc[0]] ? 0 : 1; e.currentTarget.textContent = d.opc[1 + (o.op[d.opc[0]] || 0)]; if (d.opcT) this.dice(d.opcT[o.op[d.opc[0]] || 0]); Sonido.material('puntada'); this.dibuja(); this.guarda(); } }, d.opc[1 + (o.op[d.opc[0]] || 0)]) : null, el('button', { class: 'bt', id: 'b-comb', onclick: () => { this.foto(); o.s = d.comb(o, azar(Math.random() * 1e9)); this.dibuja(); this.gi.forEach((n, i) => FX.salta(n, 8, 300, i * 14)); Sonido.material(d.nota || d.son); Sonido.nota(5, .6); this.listo(); this.guarda(); } }, 'Otra combinación'), el('button', { class: 'bt', id: 'b-vacia', onclick: () => { this.foto(); o.s = rep(d.n || d.sitios(o).length, () => null); this.dibuja(); Sonido.material('suelta'); this.listo(); this.guarda(); } }, 'Desde cero'));
    this.bp = el('button', { class: 'bt pral ancho', id: 'b-labor', onclick: () => { if (!this.completo()) { this.dice('Hay huecos libres en el boceto'); this.gi.forEach((n, i) => { if (!this.lleno(i)) FX.late(n, 1.2, 500); }); Sonido.material('tope'); return; } Sonido.material('madera'); if (o.ret) return this.fase('remate'); o.i = 0; o.k = 0; this.fase('labor'); this.guarda(); } }, o.ret ? 'Volver al remate' : d.empezar);
    this.ab.append(tabs, this.ban, op, this.bp); this.bandeja(); this.gi.forEach((n, i) => FX.entra(n, i * 14));
  }
  lleno(i) { const s = this.o.s[i]; return this.d.lleno ? this.d.lleno(s) : !!s; }
  completo() { return rep(this.d.n || this.d.sitios(this.o).length, i => this.lleno(i)).every(Boolean); }
  listo() { this.bd.disabled = !this.hist.length; this.bp && this.bp.classList.toggle('apagado', !this.completo()); }
  foto() { this.hist.push(JSON.stringify(this.o.s)); }
  bandeja() {
    const { d } = this; $$('.bt', this.tabs).forEach((n, i) => n.classList.toggle('on', i === this.tab)); const l = piezasDe(d.ids[this.tab]).filter(p => !d.solo || p.m === d.solo); if (!this.pincel || !l.includes(this.pincel)) this.pincel = l[0];
    const bs = l.map((p, i) => { const b = el('button', { class: 'ficha' + (p === this.pincel ? ' on' : ''), 'aria-label': nombre(p), svg: svgPieza(p), onclick: () => { this.pincel = p; bs.forEach(n => n.classList.toggle('on', n === b)); Sonido.material(MAT[p.m].son, .7); FX.posa(b.firstChild, .7); this.dice(nombre(p)); } }); b._p = p; FX.entra(b, i * 12); return b; }); this.ban.replaceChildren(...bs); this.ban.scrollLeft = 0;
  }
  pon(i) {
    const { o, d } = this, p = this.pincel; if (i < 0 || !p) return; const uno = j => { if (this.n === 3) { const s = o.s[j] = { ...(o.s[j] || {}) }; s[p.m === 'washi' ? 'w' : 'p'] = { ...p }; } else o.s[j] = { ...p }; this.pintaItem(j); if (this.n === 1 && o.ret) this.dibuja(); this.brinca(j); const [x, y] = this.pant(...d.centro(o, j)); FX.material(p.m, x, y, lchDe(p), 1.2, .8); };
    uno(i); if (o.op.esp && d.espejo) { const m = d.mira(o, i); if (m >= 0 && m !== i) uno(m); } Sonido.material(MAT[p.m].son); Sonido.nota(i % 11, .5); vibra(8); this.listo();
  }
  /* ---- acuarela: componer y pintar es lo mismo ---- */
  pintura() {
    const { o, d } = this, l = d.paleta(); if (!o.s.length) o.s = rep(14, () => null); this.dice(d.hacer); this.color = this.color || { sug: 1 }; this.dibuja('compone');
    const bs = [el('button', { class: 'ficha sug on', 'aria-label': 'Color del boceto', onclick: () => { this.color = { sug: 1 }; marca(0); } }, 'Del boceto'), ...l.map((c, i) => el('button', { class: 'ficha', 'aria-label': 'Color ' + (i + 1), svg: svgPieza({ m: 'tubo', lch: c, lleno: 'lleno', corto: 1 }), onclick: () => { this.color = { c }; marca(i + 1); } }))]; const marca = i => { bs.forEach((b, j) => b.classList.toggle('on', i === j)); Sonido.material('tubo', .8); FX.posa(bs[i], .6); if (i) { const r = bs[i].getBoundingClientRect(); FX.material('tubo', r.left + r.width / 2, r.top + 8, l[i - 1], 1.1, .8); } };
    const ag = el('button', { class: 'bt' + (this.agua ? ' on' : ''), id: 'b-agua', 'aria-pressed': this.agua ? 'true' : 'false', onclick: () => { this.agua = this.agua ? 0 : 1; ag.classList.toggle('on', !!this.agua); ag.setAttribute('aria-pressed', this.agua ? 'true' : 'false'); Sonido.material('agua', .6); } }, 'Con más agua');
    this.bp = el('button', { class: 'bt pral ancho', id: 'b-labor', onclick: () => { if (!this.completo()) { this.dice('Hay zonas en blanco'); this.gi.forEach((n, i) => { if (!o.s[i]) FX.late(n, 1.1, 500); }); return; } this.fiestaLabor(); } }, 'Dejar secar'); this.ab.append(el('div', { class: 'bandeja' }, bs), el('div', { class: 'opciones' }, ag, el('button', { class: 'bt', id: 'b-vacia', onclick: () => { this.foto(); o.s = rep(14, () => null); this.dibuja('compone'); this.listo(); this.guarda(); } }, 'Papel en blanco')), this.bp); this.listo();
  }
  async aguada(i, x, y) {
    const { o, d } = this; if (i < 0) return; this.foto(); const c = this.color.sug ? d.suger(o, i) : this.color.c, ant = this.gi[i].innerHTML; o.s[i] = { c, a: this.agua ? 1 : 0 }; this.guarda(); this.listo(); Sonido.material('agua'); Sonido.nota(Math.round((c[0] - .3) * 14), .7); const [X, Y, m] = this.pant(x, y); FX.estalla(X, Y, { f: 'gota', c: [tinte(c).b, tinte(c).l], n: 12, v: 3.4, s: 7, g: .2, e: m }); FX.anillo(X, Y, tinte(c).l, 34 * m, 5 * m);
    const G = this.gi[i], nuevo = d.item(o, i); if (calma()) { G.innerHTML = nuevo; return; } const id = 'ob-m' + i, R_ = 130; G.innerHTML = `${ant}<clipPath id="${id}"><path d=""/></clipPath><g clip-path="url(#${id})">${nuevo}</g>`; const cp = $('clipPath path', G), g2 = G.lastChild, t0 = performance.now(), sello = G._t = {};
    const paso = t => { if (G._t !== sello || !this.vivo) return; const k = lim((t - t0) / 900, 0, 1), r = R_ * (1 - (1 - k) ** 2.2); let q = ''; for (let j = 0; j < 14; j++) { const a = j * Math.PI / 7, rr = r * (1 + .16 * Math.sin(j * 2.7 + i)); q += `${j ? 'L' : 'M'}${r1(x + rr * Math.cos(a))} ${r1(y + rr * Math.sin(a))}`; } cp.setAttribute('d', q + 'Z'); g2.setAttribute('opacity', String(1.25 - k * .25)); if (k < 1) requestAnimationFrame(paso); else G.innerHTML = nuevo; }; requestAnimationFrame(paso); if (this.completo()) { this.dice('Repinta lo que quieras o deja secar'); FX.late(this.bp, 1.06, 500); }
  }
  /* ---- libro ---- */
  componeLibro() {
    const { o, d } = this; if (o.s.length !== 5) o.s = [1, 2, 3, 4, 5]; this.dice('Elige la tela, el hilo y el orden'); const mk = (k, l, f) => l.map((v, i) => { const b = el('button', { class: 'ficha' + ((o.op[k] || 0) === i ? ' on' : ''), 'aria-label': k + ' ' + (i + 1), svg: f(v), onclick: () => { o.op[k] = i; b.parentNode.querySelectorAll('.ficha').forEach(n => n.classList.toggle('on', n === b)); Sonido.material(k === 'tela' ? 'papel' : 'hilo'); this.dibuja(); FX.posa(this.lz.firstChild, .15); this.guarda(); } }); return b; });
    const tela = ([f, e]) => { const c = tinte(FAM[f].t[0]), t = trama(e, c); return `<svg viewBox="-25 -25 50 50">${R(-20, -20, 40, 40, 4, c.b, `stroke="${c.o}" stroke-width="1.3"`)}${t ? R(-20, -20, 40, 40, 4, t) : ''}${R(-20, -20, 40, 40, 4, 'url(#ob-tela)')}</svg>`; };
    let sel = -1; const pag = el('div', { class: 'bandeja paginas' }), pinta = () => pag.replaceChildren(...o.s.map((n, i) => { const w = Guardado.d.obras[n] || { ...nuevaObra(n), s: OBRAS[n].pinta ? rep(14, j => ({ c: OBRAS[n].suger({ b: 0 }, j), a: 0 })) : OBRAS[n].comb(nuevaObra(n), azar(3)) }; return el('button', { class: 'ficha pag' + (sel === i ? ' on' : ''), 'aria-label': `Página ${i + 1}: ${OBRAS[n].t}`, svg: svgObra(w), onclick: () => { if (sel < 0) { sel = i; Sonido.material('coge'); } else { [o.s[sel], o.s[i]] = [o.s[i], o.s[sel]]; sel = -1; Sonido.material('hoja'); this.guarda(); } pinta(); } }); })); pinta();
    this.ab.append(el('div', { class: 'bandeja telas' }, mk('tela', d.telas, tela)), el('div', { class: 'bandeja telas' }, mk('hilo', d.hilos, f => svgPieza({ m: 'ovillo', color: f }))), pag, this.bp = el('button', { class: 'bt pral ancho', id: 'b-labor', onclick: () => { Sonido.material('madera'); if (o.ret) return this.fase('remate'); o.i = 0; o.k = 0; this.fase('labor'); this.guarda(); } }, o.ret ? 'Volver al remate' : d.empezar));
  }

  /* ---- la labor ---- */
  gesto() { const { o, d } = this; return d.gestoDe ? d.gestoDe(o, o.i) : d.gesto; }
  textoLabor() { const { o, d } = this, g_ = this.gesto(); if (this.n === 6 && o.i > 8) return 'Toca para bordar cada letra'; if (this.n === 2 && g_ === 'toca') return 'Toca para anudar los flecos'; return d.hacer; }
  labora() { this.dice(this.textoLabor()); this.bd.disabled = !this.o.i; this.bd.setAttribute('aria-label', this.d.desh); this.ab.append(this.notaL = el('p', { class: 'nota' }, this.o.i >= 8 ? 'Mantén el dedo y la labor sigue sola' : 'Ve a tu ritmo')); if (!this.o.i && !this.o.k) this.gi.forEach((n, i) => FX.salta(n, 6, 300, i * 16)); if (this.o.i >= numItems(this.o)) this.fiestaLabor(); }
  /** Una puntada, un nudo o una pasada entera hecha sola. */
  avanza() {
    const { o, d } = this; if (this.ocupa || o.f !== 'labor' || o.i >= numItems(o)) return;
    if (this.gesto() === 'toca') { o.k++; this.pintaItem(o.i, o.k); this.brinca(o.i, .3); const [x, y, m] = this.pant(...d.centro(o, o.i)); Sonido.material(this.n === 2 ? 'hilo' : 'puntada'); vibra(8); FX.estalla(x, y, { n: 3, c: ['#fff', '#ffe9a6'], v: 2.6, s: 5, e: m }); FX._an(this.gv, [{ transform: 'translateY(0)' }, { transform: 'translateY(9px)' }, { transform: 'translateY(0)' }], { duration: 130 }); if (o.k >= d.pasos(o, o.i)) this.completa(); return; }
    this.termina(0);
  }
  /** Completa el recorrido desde k hasta el final. */
  termina(k) {
    const i = this.o.i, t0 = performance.now(), ms = (calma() ? 60 : (1 - k) * (this.auto ? 300 : 380)) * Math.max(.3, TURBO.k); this.ocupa = true;
    const paso = t => { if (!this.vivo) return; const q = lim((t - t0) / ms, 0, 1), v = mezcla(k, 1, q * (2 - q)); this.pintaItem(i, v); this.pintaViva(v); Sonido.roce(.9 * (1 - q), this.n === 3 ? 'papel' : 'hilo'); if (q < 1) requestAnimationFrame(paso); else { this.ocupa = false; this.completa(); } }; requestAnimationFrame(paso);
  }
  completa() {
    const { o, d } = this, i = o.i, n = numItems(o), c = this.colorItem(i); o.i++; o.k = 0; this.pintaItem(i); this.brinca(i, this.n === 2 ? .5 : 1); const [x, y, m] = this.pant(...d.centro(o, i)), mt = { 1: 'botón', 2: 'hebra', 3: 'washi', 4: 'cuenta', 6: 'hebra' }[this.n]; FX.material(mt, x, y, c, lim(m, .8, 1.8), 1.3); FX.luz(x, y, tinte(c).l, 60 * m); Sonido.material(d.son, 1.1); vibra(14);
    const f = [0, 2, 3, 5, 7, 5, 3, 4, 6, 8, 7, 5]; Sonido.nota(f[i % 12] + (i > 11 ? 1 : 0), .85); if (this.n === 3) Sonido.material('rasga', .7); if (this.n === 2 && i < 12) for (let j = 0; j <= i; j++) FX._an(this.gi[j], [{ transform: 'none' }, { transform: 'translateY(-2.4px) scaleY(.94)' }, { transform: 'none' }], { duration: 160, delay: (i - j) * 10 }); if (this.n === 4 && d.sitios(o)[i].j) { Sonido.material('cuenta', .5, .05); this.brinca(i - 1, .5); }
    this.bd.disabled = false; this.guarda(); if (o.i >= n) { this.gv.innerHTML = ''; clearInterval(this.rep); setTimeout(() => this.vivo && this.fiestaLabor(), 420 * TURBO.k); return; }
    this.pintaViva(); this.pintaItem(o.i, 0); this.dice(this.textoLabor()); if (o.i === 8 && this.notaL) { this.notaL.textContent = 'Mantén el dedo y la labor sigue sola'; FX.late(this.notaL, 1.08, 500); }
  }
  async fiestaLabor() {
    const { o } = this; if (this.fiesta_) return; this.fiesta_ = true; this.gv.innerHTML = ''; this.modo = 'fin'; if (o.f !== 'compone') this.dibuja('fin'); const n = this.gi.length, fr = fraseObra(o), cols = rep(Math.min(n, 12), i => tinte(this.colorItem(i))).flatMap(t => [t.b, t.l]); Sonido.silencioFondo(true); await duerme(260); if (!this.vivo) return;
    for (let i = 0; i < n; i++) { FX.salta(this.gi[i], 12, 380); if (i % Math.max(1, Math.round(n / fr.length)) === 0) Sonido.nota(fr[Math.floor(i / n * fr.length)], .6); const [x, y, m] = this.pant(...this.d.centro(o, i)); FX.estalla(x, y, { n: 4, c: ['#fff', cols[i % cols.length]], v: 4, s: 7, sube: 1, e: m }); await duerme(Math.max(34, 800 / n)); if (!this.vivo) return; }
    const r = this.svg.getBoundingClientRect(); Sonido.acorde(true); vibra([18, 60, 30]); FX.fiesta({ left: r.left, top: r.top, width: r.width, height: 6 }, [...cols, '#fff'], 1.7, 200); FX.marco(r, '#ffe9a6', 30, 8); FX.posa(this.svg, .2); await duerme(1300); this.fiesta_ = false; if (!this.vivo) return; this.fase('remate'); this.guarda();
  }
  /* ---- remate y cartela ---- */
  remata() {
    const { o, d } = this; this.dice('Elige el remate'); this.dibuja('fin'); const bs = d.rem.map((t, i) => el('button', { class: 'bt' + (o.r === i ? ' on' : ''), onclick: () => { o.r = i; bs.forEach((b, j) => b.classList.toggle('on', i === j)); this.dibuja('fin'); FX.posa($('.cima', this.svg), .25); Sonido.material(d.nota || d.son); Sonido.nota(4 + i, .6); const q = this.svg.getBoundingClientRect(); FX.marco(q, '#fff', 14, 4); this.guarda(); } }, t));
    this.ab.append(el('div', { class: 'opciones' }, bs), el('p', { class: 'cartela' }, el('b', {}, d.t), el('br'), d.mat(numItems(o))), el('div', { class: 'botones' }, el('button', { class: 'bt', onclick: () => { o.ret = 1; this.fase('compone'); } }, 'Cambiar algo'), el('button', { class: 'bt pral', id: 'b-colgar', onclick: () => this.cuelga() }, this.n === 6 ? 'Hojear el libro' : 'Colgar en el taller')));
  }
  cuelga() {
    const { o, n } = this, D = Guardado.d; o.f = 'lista'; delete o.ret; D.labor = null; let k; if (o.var) { if (o.key) k = o.key; else { k = o.key = 'v' + (D.nv = (D.nv || 0) + 1); D.variantes.push(o); } D.variantes = D.variantes.map(v => v.key === k ? o : v); } else { D.obras[n] = o; k = String(n); } const nueva = !Object.values(D.sitios).includes(k); Guardado.guarda(true); Sonido.acorde(); if (n === 6) return App.hojear(() => { if (D.paso === 3) { D.paso = 4; Guardado.guarda(); App.final(); } else App.taller(); }); App.taller(nueva ? { mano: k } : { ve: k });
  }
  deshaz() {
    const { o } = this; if (o.f === 'compone') { if (!this.hist.length) return; o.s = JSON.parse(this.hist.pop()); this.dibuja('compone'); this.listo(); Sonido.material('suelta'); this.guarda(); return; } if (o.f !== 'labor' || this.ocupa) return; if (o.k) o.k = 0; else if (o.i) { o.i--; this.brinca(o.i, -.4); } this.pintaItem(o.i, 0); if (o.i + 1 < this.gi.length) this.pintaItem(o.i + 1, 0); this.pintaViva(); Sonido.material('puntada', .7); this.bd.disabled = !o.i; this.dice(this.textoLabor()); this.guarda();
  }
  /* ---- dedo ---- */
  abajo_(e) {
    Sonido.despierta(); if (this.ptr != null && this.ptr !== e.pointerId && e.isPrimary) this.arriba_({ pointerId: this.ptr, type: 'pointercancel', clientX: -1, clientY: -1 }); if (this.ptr != null || e.button > 0) return; const f = e.target.closest('.ficha'), o = this.o; if (o.f === 'compone' && f && f._p && !f.closest('.paginas')) { this.lleva = { f, x: e.clientX, y: e.clientY }; this.ptr = e.pointerId; return; }
    if (e.target.closest('button,input,.bandeja,header')) return; const [x, y] = this.svg ? this.aObra(e) : [0, 0]; this.ptr = e.pointerId; this.q = { x, y, x0: x, y0: y, mov: 0, k: 0 }; try { this.esc.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ }
    if (o.f === 'compone') { if (this.n === 6) return; const i = this.d.toca(o, x, y); if (this.d.pinta) { this.aguada(i, x, y); this.q.ult = i; return; } if (i >= 0) { this.foto(); this.q.pinta = 1; this.q.ult = i; this.pon(i); } return; }
    if (o.f !== 'labor' || o.i >= numItems(o)) return; if (this.gesto() === 'toca') { this.avanza(); this.q.hecho = 1; } this.esp = setTimeout(() => { if (o.i >= 8 && this.q && !this.q.mov) { this.auto = 1; this.q.hecho = 1; this.avanza(); this.rep = setInterval(() => this.avanza(), 135); } }, 350);
  }
  mueve_(e) {
    if (e.pointerId !== this.ptr) return; const o = this.o;
    if (this.lleva) { const l = this.lleva; if (!l.g && dist(e.clientX, e.clientY, l.x, l.y) > 9 && !this.ban.contains(document.elementFromPoint(e.clientX, e.clientY))) { l.f.click(); l.g = el('div', { class: 'vuela', svg: svgPieza(l.f._p) }); this.esc.append(l.g); try { this.esc.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ } } if (l.g) { l.g.style.transform = `translate(${e.clientX}px,${e.clientY - (e.pointerType === 'touch' ? 34 : 0)}px) translate(-50%,-50%)`; FX.estela(e.clientX, e.clientY, lchDe(l.f._p), 1.2); } return; }
    if (!this.q) return; const q = this.q; const [x, y] = this.aObra(e); q.x = x; q.y = y; if (dist(x, y, q.x0, q.y0) > 7) q.mov = 1;
    if (o.f === 'compone') { if (this.n === 6) return; const i = this.d.toca(o, x, y); if (i >= 0 && i !== q.ult) { q.ult = i; if (this.d.pinta) return; if (!q.pinta) this.foto(); q.pinta = 1; this.pon(i); } return; }
    if (o.f !== 'labor' || o.i >= numItems(o) || this.gesto() !== 'arrastra' || this.auto || this.ocupa || q.hecho) return; const [a, b, c, d] = this.d.camino(o, o.i), L2 = (c - a) ** 2 + (d - b) ** 2, k = lim(((x - q.x0) * (c - a) + (y - q.y0) * (d - b)) / L2, 0, 1); if (k <= q.k) return; Sonido.roce((k - q.k) * 22, this.n === 3 ? 'papel' : 'hilo'); q.k = k; this.pintaItem(o.i, k); this.pintaViva(k); if (k >= .6) { q.hecho = 1; this.termina(k); }
  }
  arriba_(e) {
    if (e.pointerId !== this.ptr) return; this.ptr = null; clearTimeout(this.esp); clearInterval(this.rep); this.auto = 0; const l = this.lleva; this.lleva = null;
    if (l) { if (l.g) { l.g.remove(); if (e.type === 'pointerup') { const m = this.svg.getScreenCTM(), i = this.d.toca(this.o, (e.clientX - m.e) / m.a, (e.clientY - (e.pointerType === 'touch' ? 34 : 0) - m.f) / m.d); if (i >= 0) { this.foto(); this.pon(i); this.guarda(); } } } return; }
    const q = this.q; this.q = null; if (!q) return; if (this.o.f === 'compone') { if (q.pinta) this.guarda(); return; } if (this.o.f !== 'labor' || this.o.i >= numItems(this.o) || this.gesto() !== 'arrastra' || q.hecho || this.ocupa) return; if (!q.mov) return this.termina(0); const i = this.o.i, k0 = q.k, t0 = performance.now(), paso = t => { if (!this.vivo || this.o.i !== i || this.q) return; const v = k0 * (1 - lim((t - t0) / 180, 0, 1)); this.pintaItem(i, v); this.pintaViva(v); if (v > 0) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
  }
}
