'use strict';
/* Convierte el dibujo del juego en pixel art.
   Cada dibujo se escribe como SVG con formas planas; aquí se pinta en grande, se mira por casillas y en cada
   casilla gana el color que más ocupa. Así salen píxeles limpios, sin bordes borrosos y siempre sobre la rejilla. */
const Pixel = {
  Q: 2, S: 5, activo: true, memo: new Map(), lz: null, textos: null,

  /* ---------- lector de SVG: solo lo que usa el juego ---------- */
  _matriz(x, t) {
    for (const [, f, a] of t.matchAll(/(\w+)\(([^)]*)\)/g)) {
      const n = a.trim().split(/[\s,]+/).map(Number);
      if (f === 'translate') x.translate(n[0], n[1] || 0);
      else if (f === 'scale') x.scale(n[0], n.length > 1 ? n[1] : n[0]);
      else if (f === 'rotate') { if (n.length > 2) x.translate(n[1], n[2]); x.rotate(n[0] * Math.PI / 180); if (n.length > 2) x.translate(-n[1], -n[2]); }
      else if (f === 'matrix') x.transform(...n);
      else if (f === 'skewX') x.transform(1, 0, Math.tan(n[0] * Math.PI / 180), 1, 0, 0);
    }
  },
  _busca(id) { return this.raiz && this.raiz.querySelector(`[id="${id}"]`) || document.getElementById(id); },
  _color(x, v, k) {
    if (!v || v === 'none' || v === 'transparent') return null;
    const u = /^url\(["']?#([^"')]+)/.exec(v); if (!u) return v === 'currentColor' ? '#20262e' : v;
    const n = this._busca(u[1]); if (!n) return null;
    if (n.tagName.toLowerCase() === 'pattern') {
      const w = +n.getAttribute('width'), h = +n.getAttribute('height'), c = document.createElement('canvas'), z = Math.max(1, k); c.width = Math.max(1, Math.round(w * z)); c.height = Math.max(1, Math.round(h * z));
      const y = c.getContext('2d'); y.scale(c.width / w, c.height / h); for (const h_ of n.children) this._nodo(y, h_, { fill: '#000', sw: 1, op: 1, q: 0, k: z }); const p = x.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix([w / c.width, 0, 0, h / c.height, 0, 0])); return p;
    }
    const s = n.querySelector('stop'); return s ? s.getAttribute('stop-color') : null;
  },
  _camino(n, t) {
    const a = k => parseFloat(n.getAttribute(k)) || 0;
    if (t === 'path') return new Path2D(n.getAttribute('d') || '');
    const p = new Path2D();
    if (t === 'rect') { const w = a('width'), h = a('height'), r = Math.min(a('rx'), w / 2, h / 2); if (w <= 0 || h <= 0) return p; if (r > 0) { const x = a('x'), y = a('y'); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); } else p.rect(a('x'), a('y'), w, h); }
    else if (t === 'ellipse') p.ellipse(a('cx'), a('cy'), Math.abs(a('rx')), Math.abs(a('ry')), 0, 0, 7);
    else if (t === 'circle') p.arc(a('cx'), a('cy'), Math.abs(a('r')), 0, 7);
    else if (t === 'line') { p.moveTo(a('x1'), a('y1')); p.lineTo(a('x2'), a('y2')); }
    return p;
  },
  _nodo(x, n, e) {
    const t = n.tagName.toLowerCase(); if (['defs', 'clippath', 'pattern', 'mask', 'title', 'style', 'lineargradient', 'radialgradient', 'filter', 'animate'].includes(t)) return;
    const at = k => n.getAttribute(k); x.save();
    const tr = at('transform'); if (tr) this._matriz(x, tr);
    const cp = /#([^"')]+)/.exec(at('clip-path') || ''); if (cp) { const c = this._busca(cp[1]); if (c && c.firstElementChild) x.clip(this._camino(c.firstElementChild, c.firstElementChild.tagName.toLowerCase())); }
    const f = { ...e }; for (const [k, a] of [['fill', 'fill'], ['stroke', 'stroke'], ['cap', 'stroke-linecap'], ['join', 'stroke-linejoin'], ['da', 'stroke-dasharray'], ['pl', 'pathLength'], ['ancla', 'text-anchor']]) { const v = at(a); if (v != null) f[k] = v; }
    if (at('stroke-width') != null) f.sw = +at('stroke-width'); if (at('opacity') != null) f.op = e.op * at('opacity');
    if (t === 'g' || t === 'svg' || t === 'a') { if (t === 'svg' && at('viewBox') && at('width') && n !== this.raiz) { const v = at('viewBox').split(/[\s,]+/).map(Number); x.translate(+at('x') || 0, +at('y') || 0); x.scale(at('width') / v[2], at('height') / v[3]); x.translate(-v[0], -v[1]); } for (const h of n.children) this._nodo(x, h, f); }
    else if (t === 'use') { const o = this._busca((at('href') || at('xlink:href') || '').slice(1)); if (o) { x.translate(+at('x') || 0, +at('y') || 0); this._nodo(x, o, f); } }
    else if (t === 'text' && this.textos) { const m = x.getTransform(), [k, x0, y0] = this.base; n.setAttribute('class', 'txP'); this.textos.push(`<g transform="matrix(${[m.a / k, m.b / k, m.c / k, m.d / k, m.e / k + x0, m.f / k + y0].map(v => Math.round(v * 1000) / 1000).join(' ')})"${f.op < 1 ? ` opacity="${f.op}"` : ''}>${n.outerHTML}</g>`); }
    else if (t === 'text') { x.globalAlpha = f.op; x.font = `${at('font-weight') || 400} ${at('font-size') || 12}px "Jersey 15","Atkinson Hyperlegible Next",system-ui,sans-serif`; x.textAlign = f.ancla === 'middle' ? 'center' : f.ancla === 'end' ? 'right' : 'left'; x.fillStyle = this._color(x, f.fill, f.k) || '#000'; x.fillText(n.textContent, +at('x') || 0, +at('y') || 0); }
    else {
      const p = this._camino(n, t), m = x.getTransform(), z = Math.hypot(m.a, m.b) || 1; x.globalAlpha = f.op;
      const r = t === 'line' ? null : this._color(x, f.fill, z); if (r) { x.fillStyle = r; x.fill(p, at('fill-rule') === 'evenodd' ? 'evenodd' : 'nonzero'); }
      const c = f.stroke && this._color(x, f.stroke, z); if (c) {
        x.strokeStyle = c; x.lineCap = f.cap || 'butt'; x.lineJoin = f.join || 'miter'; x.miterLimit = 4;
        /* Un trazo más fino que una casilla se perdería a trozos: se engorda hasta llenarla. */
        x.lineWidth = f.q && f.sw * z < f.q * 1.02 ? (f.sw * z < f.q * .32 ? f.sw : f.q * 1.02 / z) : f.sw;
        if (f.da && f.da !== 'none') { let k = 1; if (f.pl) { const q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); q.setAttribute('d', at('d') || ''); k = q.getTotalLength() / f.pl; } x.setLineDash(f.da.split(/[\s,]+/).map(v => v * k)); }
        x.stroke(p);
      }
    }
    x.restore();
  },

  /** Pinta el marcado y devuelve la rejilla de colores: {W, H, c: Uint32Array}, 0 = vacío. */
  rejilla(s, x0, y0, w, h, q = this.Q) {
    const S = w * h / q / q > 9000 ? 3 : this.S, W = Math.ceil(w / q - .001), H = Math.ceil(h / q - .001), k = S / q, lz = this.lz || (this.lz = document.createElement('canvas'));
    const x = this.cx || (this.cx = lz.getContext('2d', { willReadFrequently: true })); if (lz.width < W * S || lz.height < H * S) { lz.width = Math.max(lz.width, W * S); lz.height = Math.max(lz.height, H * S); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W * S, H * S); x.save(); x.beginPath(); x.rect(0, 0, W * S, H * S); x.clip(); x.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    const t = document.createElement('template'); t.innerHTML = /^\s*<svg/.test(s) ? s : `<svg>${s}</svg>`; const ant = this.raiz; this.base = [k, x0, y0]; this.raiz = t.content.firstElementChild; this._nodo(x, this.raiz, { fill: '#000', sw: 1, op: 1, q: S, k }); this.raiz = ant; x.restore();
    const d = x.getImageData(0, 0, W * S, H * S).data, c = new Uint32Array(W * H), F = W * S * 4, vv = new Uint32Array(S * S), vn = new Uint8Array(S * S);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      let nv = 0;
      for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) {
        const o = (j * S + b) * F + (i * S + a) * 4, al = d[o + 3];
        const v = al < 20 ? 0 : ((d[o] >> 2 << 2) << 24 | (d[o + 1] >> 2 << 2) << 16 | (d[o + 2] >> 2 << 2) << 8 | (al > 215 ? 255 : al >> 4 << 4)) >>> 0;
        let z = 0; while (z < nv && vv[z] !== v) z++; if (z === nv) { vv[nv] = v; vn[nv++] = 1; } else vn[z]++;
      }
      let g_ = 0; for (let z = 1; z < nv; z++) if (vn[z] > vn[g_]) g_ = z;
      c[j * W + i] = vv[g_];
    }
    return { W, H, c };
  },
  /** Quita las puntitas: una casilla suelta que sobresale de un borde casi recto. */
  pule(r) {
    const { W, H, c } = r, op = (i, j) => i >= 0 && j >= 0 && i < W && j < H && (c[j * W + i] & 255) > 200;
    let a = W, b = -1, d = H, e = -1; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (op(i, j)) { a = Math.min(a, i); b = Math.max(b, i); d = Math.min(d, j); e = Math.max(e, j); }
    const lin = (n, f) => { let t = 0; for (let i = 0; i < n; i++) if (f(i)) t++; return t; }, sombra = (i, j) => { const v = c[j * W + i + 1], w = j + 1 < H ? c[(j + 1) * W + i] : 0; return v && (v & 255) < 200 ? v : w && (w & 255) < 200 ? w : 0; };
    for (const [x, x2] of [[a, a + 1], [b, b - 1]]) { const t = lin(H, j => op(x, j)); if (t <= 3 && lin(H, j => op(x2, j)) >= t + 3) for (let j = 0; j < H; j++) if (op(x, j)) c[j * W + x] = sombra(x, j); }
    for (const [y, y2] of [[d, d + 1], [e, e - 1]]) { const t = lin(W, i => op(i, y)); if (t <= 3 && lin(W, i => op(i, y2)) >= t + 3) for (let i = 0; i < W; i++) if (op(i, y)) c[y * W + i] = sombra(i, y); }
    return r;
  },
  _hex: v => '#' + (v >>> 8).toString(16).padStart(6, '0'),
  /** Rejilla a trazos: un camino por color, con las filas iguales fundidas. Se ve nítido a cualquier escala. */
  trazos({ W, H, c }, x0, y0, q) {
    const cam = new Map(), ab = new Map();
    for (let j = 0; j <= H; j++) {
      const fila = new Map(); if (j < H) for (let i = 0; i < W;) { const v = c[j * W + i]; let n = i + 1; while (n < W && c[j * W + n] === v) n++; if (v) fila.set(i + '|' + n + '|' + v, 1); i = n; }
      for (const [k, y] of ab) if (!fila.has(k)) { const [a, b, v] = k.split('|').map(Number); cam.set(v, (cam.get(v) || '') + `M${a} ${y}H${b}V${j}H${a}Z`); ab.delete(k); }
      for (const k of fila.keys()) if (!ab.has(k)) ab.set(k, j);
    }
    let s = ''; for (const [v, d] of cam) { const a = v & 255; s += `<path fill="${this._hex(v)}"${a < 255 ? ` opacity="${Math.round(a / 2.55) / 100}"` : ''} d="${d}"/>`; }
    return `<g transform="translate(${x0} ${y0}) scale(${q})" shape-rendering="crispEdges">${s}</g>`;
  },
  /** Marcado vectorial a marcado en píxeles, para incrustar dentro de otro SVG. */
  marca(s, x, y, w, h, q = this.Q, pule = false) {
    if (!this.activo || !s) return s; const k = `${x}|${y}|${w}|${h}|${q}|${s}`; let v = this.memo.get(k); if (v == null) { if (this.memo.size > 900) this.memo.clear(); const a = this.textos; this.textos = []; const re = this.rejilla(s, x, y, w, h, q); v = this.trazos(pule ? this.pule(re) : re, x, y, q) + this.textos.join(''); this.textos = a; this.memo.set(k, v); } return v;
  },
  /** Un <svg viewBox> entero a píxeles, conservando sus atributos. */
  svg(s, q = this.Q) {
    if (!this.activo) return s; const m = /^\s*<svg([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(s), v = m && /viewBox="([^"]+)"/.exec(m[1]); if (!v) return s; const [x, y, w, h] = v[1].split(/[\s,]+/).map(Number);
    return `<svg${m[1]}>${this.marca(m[2], x, y, w, h, q)}</svg>`;
  },
  /** Un grupo que ya está en pantalla: se mide y se sustituye por sus píxeles, sobre la misma rejilla que los demás. */
  grupo(n, q = this.Q) {
    if (!this.activo || !n || !n.firstChild) return; let b; try { b = n.getBBox(); } catch (e) { return; } if (!b.width && !b.height) return;
    const x = Math.floor((b.x - 8) / q) * q, y = Math.floor((b.y - 8) / q) * q; n.innerHTML = this.marca(n.innerHTML, x, y, Math.ceil((b.width + 16) / q + 1) * q, Math.ceil((b.height + 16) / q + 1) * q, q);
  },
  /** Dibuja sin convertir lo que haya dentro: para componer una escena y pasarla a píxeles de una vez. */
  crudo(f) { const a = this.activo; this.activo = false; try { return f(); } finally { this.activo = a; } },
  escena(f, x, y, w, h, q = this.Q) { return this.activo ? this.marca(this.crudo(f), x, y, w, h, q) : f(); },
  /** Escena grande como imagen: miles de píxeles en un solo elemento. Se amplía antes para que ningún navegador la emborrone. */
  imagen(s, x, y, w, h, q = this.Q) {
    const k = `i${x}|${y}|${w}|${h}|${q}|${s}`; let u = this.memo.get(k);
    if (!u) { const { W, H, c } = this.rejilla(s, x, y, w, h, q), Z = 4, a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = W; a.height = H; const d = new ImageData(W, H); for (let i = 0; i < c.length; i++) { const v = c[i]; d.data[i * 4] = v >>> 24; d.data[i * 4 + 1] = v >>> 16 & 255; d.data[i * 4 + 2] = v >>> 8 & 255; d.data[i * 4 + 3] = v & 255; } a.getContext('2d').putImageData(d, 0, 0); b.width = W * Z; b.height = H * Z; const y_ = b.getContext('2d'); y_.imageSmoothingEnabled = false; y_.drawImage(a, 0, 0, b.width, b.height); u = b.toDataURL('image/png'); this.memo.set(k, u); }
    return `<image href="${u}" x="${x}" y="${y}" width="${Math.ceil(w / q - .001) * q}" height="${Math.ceil(h / q - .001) * q}" style="image-rendering:pixelated"/>`;
  },
};
