'use strict';
/* La lógica de los tres puzles, sin dibujo: preparar, comprobar que tienen solución y dar pistas.
   Los de deducir se resuelven siempre razonando, nunca hay que adivinar. */

/* ================= cuentas mezcladas ================= */
const Tarros = {
  CABE: 4,
  /** Cuántas cuentas iguales hay arriba. */
  grupo(t) { let n = 0; while (n < t.length && t[t.length - 1 - n] === t[t.length - 1]) n++; return n; },
  lleno(t) { return t.length === this.CABE && this.grupo(t) === this.CABE; },
  puede(T, a, b) { const x = T[a], y = T[b]; return a !== b && x.length > 0 && !this.lleno(x) && y.length < this.CABE && (!y.length || y[y.length - 1] === x[x.length - 1]); },
  /** Pasa de `a` a `b` todas las iguales que quepan. Devuelve cuántas. */
  pasa(T, a, b) { const n = Math.min(this.grupo(T[a]), this.CABE - T[b].length); for (let i = 0; i < n; i++) T[b].push(T[a].pop()); return n; },
  hecho(T) { return T.every(t => !t.length || this.lleno(t)); },
  movs(T) {
    const l = []; let vacio = -1;
    T.forEach((x, a) => { if (!x.length || this.lleno(x)) return; const g_ = this.grupo(x), solo = g_ === x.length; vacio = -1;
      T.forEach((y, b) => { if (!this.puede(T, a, b)) return; if (!y.length) { if (solo || vacio >= 0) return; vacio = b; l.push([a, b, 0]); } else l.push([a, b, (this.CABE - y.length >= g_ ? 4 : 1) + (solo ? 3 : 0) + (y.length === this.grupo(y) ? 2 : 0)]); }); });
    return l.sort((p, q) => q[2] - p[2]);
  },
  /** Una solución como lista de pares [de, a], o null si desde aquí no la hay. */
  resuelve(T0, tope = 30000) {
    const vis = new Set(), sol = []; let n = 0; const f = T => {
      if (this.hecho(T)) return true; if (++n > tope) return false; const k = T.map(t => t.join('')).sort().join('|'); if (vis.has(k)) return false; vis.add(k);
      for (const [a, b] of this.movs(T)) { const S = T.map(t => [...t]); this.pasa(S, a, b); sol.push([a, b]); if (f(S)) return true; sol.pop(); } return false;
    }; return f(T0.map(t => [...t])) ? sol : null;
  },
  clave(T) { return T.map(t => t.join('')).join('|'); },
  /** Una solución casi tan corta como se puede: es la que enseña la lámpara. Si se alarga la búsqueda, vale cualquiera. */
  corta(T0, tope = 5000) {
    const falta = T => { let n = 0; for (const t of T) for (let i = 1; i < t.length; i++) if (t[i] !== t[i - 1]) n++; const pie = new Set(); for (const t of T) if (t.length) { if (pie.has(t[0])) n++; pie.add(t[0]); } return n; };
    let ya = 0; const cola = [], mete = (T, g, de, m) => { const f = Math.max(ya, g + Math.ceil(falta(T) * 1.3)); (cola[f] = cola[f] || []).push({ T, g, de, m }); }, vis = new Set(); mete(T0.map(t => [...t]), 0, null, null); let n = 0;
    for (; ya < cola.length; ya++) while (cola[ya] && cola[ya].length) {
      const q = cola[ya].pop(); if (this.hecho(q.T)) { const s = []; for (let x = q; x.m; x = x.de) s.unshift(x.m); return s; } const k = q.T.map(t => t.join('')).sort().join('|'); if (vis.has(k)) continue; vis.add(k); if (++n > tope) return this.resuelve(T0);
      for (const [a, b] of this.movs(q.T)) { const S = q.T.map(t => [...t]); this.pasa(S, a, b); mete(S, q.g + 1, q, [a, b]); }
    } return null;
  },
  genera(r, { colores, vacios = 2, min = 0 }) {
    for (let k = 0; k < 400; k++) {
      const l = r.baraja(rep(colores * this.CABE, i => i % colores)), T = rep(colores, i => l.slice(i * this.CABE, (i + 1) * this.CABE)); if (T.some(t => this.grupo(t) > 2)) continue;
      T.push(...rep(vacios, () => [])); const s = this.resuelve(T); if (s && s.length >= min) return { T, colores, vacios, pasos: s.length };
    } return null;
  },
};

/* ================= punto de cruz con números ================= */
const Punto = {
  linea(l) { const o = []; let n = 0; for (const v of [...l, 0]) if (v) n++; else if (n) { o.push(n); n = 0; } return o.length ? o : [0]; },
  pistas(M) { return { f: M.map(l => this.linea(l)), c: M[0].map((_, x) => this.linea(M.map(l => l[x]))) }; },
  /** Lo que se puede asegurar de una línea: 1 puntada, 0 hueco, null sin saber. Devuelve null si es imposible. */
  deduce(l, p) {
    const N = l.length, q = p[0] === 0 ? [] : p, K = q.length, pre = rep(N + 1, () => Array(K + 1).fill(false)), suf = rep(N + 2, () => Array(K + 1).fill(false));
    const cabe = (i, n) => { for (let k = i; k < i + n; k++) if (k >= N || l[k] === 0) return false; return true; };
    pre[0][0] = true; for (let i = 0; i < N; i++) for (let k = 0; k <= K; k++) { if (!pre[i][k]) continue; if (l[i] !== 1) pre[i + 1][k] = true; if (k < K && cabe(i, q[k])) { const e = i + q[k]; if (e === N) pre[N][k + 1] = true; else if (l[e] !== 1) pre[e + 1][k + 1] = true; } }
    suf[N][K] = suf[N + 1][K] = true; for (let i = N - 1; i >= 0; i--) for (let k = 0; k <= K; k++) { if (l[i] !== 1 && suf[i + 1][k]) suf[i][k] = true; if (k < K && cabe(i, q[k])) { const e = i + q[k]; if (e === N ? k + 1 === K : l[e] !== 1 && suf[e + 1][k + 1]) suf[i][k] = true; } }
    if (!suf[0][0]) return null; const si = Array(N).fill(false), no = Array(N).fill(false);
    for (let i = 0; i < N; i++) for (let k = 0; k <= K; k++) { if (!pre[i][k]) continue; if (l[i] !== 1 && suf[i + 1][k]) no[i] = true; if (k < K && cabe(i, q[k])) { const e = i + q[k]; if (e === N ? k + 1 === K : l[e] !== 1 && suf[e + 1][k + 1]) { for (let z = i; z < e; z++) si[z] = true; if (e < N) no[e] = true; } } }
    return l.map((_, i) => si[i] && no[i] ? null : si[i] ? 1 : 0);
  },
  /** Resuelve línea a línea, como lo haría ella. Las pasadas miden la dificultad. */
  resuelve(p, G) {
    const h = p.f.length, w = p.c.length, M = G ? G.map(l => [...l]) : rep(h, () => Array(w).fill(null)); let pas = 0, cam = true;
    while (cam) { cam = false; pas++; for (let y = 0; y < h; y++) { const d = this.deduce(M[y], p.f[y]); if (!d) return { ok: false }; d.forEach((v, x) => { if (v != null && M[y][x] == null) { M[y][x] = v; cam = true; } }); }
      for (let x = 0; x < w; x++) { const d = this.deduce(M.map(l => l[x]), p.c[x]); if (!d) return { ok: false }; d.forEach((v, y) => { if (v != null && M[y][x] == null) { M[y][x] = v; cam = true; } }); } }
    return { ok: M.every(l => l.every(v => v != null)), pas, M };
  },
  /** Un rosetón simétrico, como los de los paños de muestras. */
  roseton(r, n, { min = 2, max = 9 } = {}) {
    for (let k = 0; k < 900; k++) {
      const m = Math.ceil(n / 2), q = rep(m, () => Array(m).fill(0)), dens = r.entre(.46, .64), diag = r() < .75;
      for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { if (diag && x < y) continue; const v = r() < dens - (x + y === 0 ? .4 : 0) ? 1 : 0; q[y][x] = v; if (diag) q[x][y] = v; }
      const M = rep(n, y => rep(n, x => q[Math.min(y, n - 1 - y)][Math.min(x, n - 1 - x)])); if (M.some(l => !l.includes(1)) || !this.unido(M)) continue;
      const s = this.resuelve(this.pistas(M)); if (s.ok && s.pas >= min && s.pas <= max) return { M, pas: s.pas };
    } return null;
  },
  unido(M) { const n = M.length, w = M[0].length, vis = new Set(), l = []; let tot = 0; M.forEach((f, y) => f.forEach((v, x) => { if (v) { tot++; if (!l.length) l.push([x, y]); } })); while (l.length) { const [x, y] = l.pop(), k = y * w + x; if (vis.has(k)) continue; vis.add(k); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (M[y + a] && M[y + a][x + b] && x + b >= 0 && y + a < n) l.push([x + b, y + a]); } return vis.size === tot; },
  /** Pista: primero un fallo, si lo hay; si no, una línea de la que ya se puede sacar algo. */
  pista(p, G, M) {
    for (let y = 0; y < G.length; y++) for (let x = 0; x < G[0].length; x++) if (G[y][x] != null && G[y][x] !== M[y][x]) return { fallo: 1, x, y };
    let mejor = null; const mira = (l, q, i, eje) => { const d = this.deduce(l, q), n = d ? d.filter((v, k) => v != null && l[k] == null).length : 0; if (n && (!mejor || n > mejor.n)) mejor = { n, eje, i, k: d.findIndex((v, z) => v != null && l[z] == null), v: d.find((v, z) => v != null && l[z] == null) }; };
    G.forEach((l, y) => mira(l, p.f[y], y, 'f')); G[0].forEach((_, x) => mira(G.map(l => l[x]), p.c[x], x, 'c')); return mejor;
  },
};

/* ================= estantería con pistas ================= */
const Estante = {
  /** Cada pista: qué compara y cuándo se cumple. `f` y `c` son balda y columna. */
  TIPOS: {
    encima: { n: 2, ok: (a, b) => a.c === b.c && a.f === b.f - 1 },
    izq: { n: 2, ok: (a, b) => a.f === b.f && a.c === b.c - 1 },
    lado: { n: 2, ok: (a, b) => a.f === b.f && Math.abs(a.c - b.c) === 1 },
    balda: { n: 2, ok: (a, b) => a.f === b.f },
    columna: { n: 2, ok: (a, b) => a.c === b.c },
    antes: { n: 2, ok: (a, b) => a.f === b.f && a.c < b.c },
    masArriba: { n: 2, ok: (a, b) => a.f < b.f },
    lejos: { n: 2, ok: (a, b) => Math.abs(a.f - b.f) + Math.abs(a.c - b.c) > 1 },
    enBalda: { n: 1, ok: (a, _, q) => a.f === q.k },
    punta: { n: 1, ok: (a, _, q) => a.c === 0 || a.c === q.nc - 1 },
    esquina: { n: 1, ok: (a, _, q) => (a.c === 0 || a.c === q.nc - 1) && (a.f === 0 || a.f === q.nf - 1) },
  },
  cumple(q, P_) { const T = this.TIPOS[q.t], a = P_[q.a], b = P_[q.b]; return a == null || T.n > 1 && b == null ? null : T.ok(a, b, q); },
  /** Razona con las pistas hasta donde llegue. `orden` guarda qué pieza se averigua, cuándo y gracias a qué pista. */
  razona(qs, nf, nc, fijas = {}) {
    const N = nf * nc, S = rep(N, i => ({ f: i / nc | 0, c: i % nc })), D = rep(N, i => fijas[i] != null ? [fijas[i]] : rep(N, k => k)), sab = new Set(Object.keys(fijas).map(Number)), orden = []; let cam = true, v = 0;
    const apunta = q => D.forEach((d, i) => { if (d.length === 1 && !sab.has(i)) { sab.add(i); orden.push({ i, p: d[0], q, v }); } });
    const quita = (i, f, q) => { const l = D[i].filter(f); if (l.length < D[i].length) { D[i] = l; cam = true; apunta(q); } return l.length > 0; };
    while (cam && v < 60) { cam = false; v++;
      for (const q of qs) { const T = this.TIPOS[q.t]; if (T.n === 1) { if (!quita(q.a, k => T.ok(S[k], null, q), q)) return null; } else { if (!quita(q.a, k => D[q.b].some(z => z !== k && T.ok(S[k], S[z], q)), q) || !quita(q.b, z => D[q.a].some(k => z !== k && T.ok(S[k], S[z], q)), q)) return null; } }
      for (let i = 0; i < N; i++) if (D[i].length === 1) for (let j = 0; j < N; j++) if (j !== i && !quita(j, k => k !== D[i][0], null)) return null;
      for (let k = 0; k < N; k++) { const l = D.map((d, i) => d.includes(k) ? i : -1).filter(i => i >= 0); if (!l.length) return null; if (l.length === 1 && D[l[0]].length > 1) quita(l[0], z => z === k, null); } }
    return { ok: D.every(d => d.length === 1), D, orden, v };
  },
  genera(r, { nf, nc, fijas = 1, directas = 2, min = 0, max = 99 }) {
    const N = nf * nc; let mejor = null; for (let k = 0; k < 60; k++) {
      const ps = r.baraja(rep(N, i => i)), S = ps.map(p => ({ f: p / nc | 0, c: p % nc })), F = {}; r.baraja(rep(N, i => i)).slice(0, fijas).forEach(i => { F[i] = ps[i]; });
      const todas = [], uno = []; for (let a = 0; a < N; a++) { if (F[a] == null) { uno.push({ t: 'enBalda', a, k: S[a].f, nf, nc }); for (const t of ['esquina', 'punta']) if (nc > 2 && this.TIPOS[t].ok(S[a], null, { nf, nc })) uno.push({ t, a, nf, nc }); }
        for (let b = 0; b < N; b++) { if (a === b || F[a] != null && F[b] != null) continue; for (const t of ['encima', 'izq', 'lado', 'antes', 'columna', 'balda', 'masArriba', 'lejos']) { if (['lado', 'columna', 'balda', 'lejos'].includes(t) && a > b) continue; if (this.TIPOS[t].ok(S[a], S[b])) todas.push({ t, a, b, nf, nc, w: { encima: 3, izq: 2, lado: 3, antes: 1.6, columna: 1.4, balda: 1, masArriba: .5, lejos: .35 }[t] }); } } }
      const l = [...r.baraja(uno).slice(0, directas), ...todas.map(q => [r() ** (1 / q.w), q]).sort((x, y) => y[0] - x[0]).map(x => x[1])], qs = []; let s = null;
      for (const q of l) { if (qs.some(z => z.a === q.a && z.b === q.b || z.a === q.b && z.b === q.a)) continue; qs.push(q); s = this.razona(qs, nf, nc, F); if (s && s.ok) break; } if (!s || !s.ok) continue;
      for (const q of r.baraja([...qs])) { const m = qs.filter(z => z !== q), t = this.razona(m, nf, nc, F); if (t && t.ok) { qs.splice(qs.indexOf(q), 1); s = t; } }
      const x = { nf, nc, ps, fijas: F, qs, v: s.v }; if (s.v >= min && qs.length <= max) return x; if (!mejor || (qs.length <= max) > (mejor.qs.length <= max) || (qs.length <= max) === (mejor.qs.length <= max) && (qs.length <= max ? s.v > mejor.v : qs.length < mejor.qs.length)) mejor = x;
    } return mejor;
  },
  /** Pista: lo primero que está mal puesto o lo siguiente que ya se puede saber. `pos` es {pieza: hueco}. */
  pista(z, pos) {
    for (const i in pos) if (pos[i] !== z.ps[i]) return { fallo: 1, i: +i }; const s = this.razona(z.qs, z.nf, z.nc, { ...z.fijas, ...pos }), o = s.orden[0]; return o ? { i: o.i, p: o.p, q: o.q } : null;
  },
};
/** Las pistas escritas. Cada pieza lleva artículo, nombre y número: {art:'las', n:'tijeras', pl:1}. */
function textoPista(q, I) {
  const A = I[q.a], B = I[q.b], n = z => `${z.art} ${z.n}`, de = z => z.art === 'el' ? `del ${z.n}` : `de ${n(z)}`, es = A.pl ? 'están' : 'está', va = A.pl ? 'van' : 'va', y = b => `${b.art} ${b.n}`, dos = (t => `${n(A)} y ${y(B)} ${t}`), baldas = q.nf === 2 ? ['de arriba', 'de abajo'] : q.nf === 3 ? ['de arriba', 'del medio', 'de abajo'] : ['de arriba', 'segunda', 'tercera', 'de abajo'];
  return mayus({
    encima: () => `${n(A)} ${va} justo encima ${de(B)}.`, izq: () => `${n(A)} ${va} justo a la izquierda ${de(B)}.`, lado: () => dos('van juntos, uno al lado del otro.').replace('juntos, uno al lado del otro', A.f && B.f ? 'pegadas en la misma balda' : 'pegados en la misma balda'),
    balda: () => dos('comparten balda.'), columna: () => dos('están en la misma columna.'), antes: () => `${n(A)} ${es} en la misma balda que ${n(B)}, más a la izquierda.`, masArriba: () => `${n(A)} ${es} en una balda más alta que ${n(B)}.`, lejos: () => dos('no se tocan.'),
    enBalda: () => { const b = baldas[q.k]; return `${n(A)} ${va} en la ${/^de/.test(b) ? 'balda ' + b : b + ' balda'}.`; }, punta: () => `${n(A)} ${va} en una punta de su balda.`, esquina: () => `${n(A)} ${va} en una esquina.`,
  }[q.t]());
}

/* ================= el reto de cada día ================= */
const Reto = {
  TIPOS: ['punto', 'tarros', 'estante'],
  /** Días desde el 1 de enero de 2026, en hora local. */
  dia(f = new Date()) { return Math.round((Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) - Date.UTC(2026, 0, 1)) / 864e5); },
  tipo(d) { return this.TIPOS[((d % 3) + 3) % 3]; },
  NIVEL: {
    tarros: [{ colores: 5, vacios: 2, min: 8 }, { colores: 7, vacios: 2, min: 16 }, { colores: 9, vacios: 2, min: 24 }],
    punto: [{ n: 8, min: 2, max: 4 }, { n: 10, min: 3, max: 7 }, { n: 13, min: 4, max: 12 }],
    estante: [{ nf: 2, nc: 4, fijas: 1, directas: 2 }, { nf: 3, nc: 4, fijas: 1, directas: 2, min: 4, max: 9 }, { nf: 4, nc: 4, fijas: 2, directas: 1, min: 5, max: 12 }],
  },
  /** El mismo día y nivel dan siempre el mismo puzle, también sin conexión. */
  prepara(d, nivel) { const t = this.tipo(d), r = azar(d * 7919 + nivel * 104729 + 17), o = this.NIVEL[t][nivel]; return { t, d, nivel, z: t === 'tarros' ? Tarros.genera(r, o) : t === 'punto' ? Punto.roseton(r, o.n, o) : Estante.genera(r, o) }; },
};
