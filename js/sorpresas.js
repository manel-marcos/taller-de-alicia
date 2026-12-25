'use strict';
/* Lo que no se espera. Cada sorpresa vive en un cajón concreto y salta cuando ya hay parte del trabajo hecho.
   Ninguna quita nada, ninguna mete prisa: si no se tocan, pasan de largo. */
const OROS = ['1.2', '3.1', '2.2', '4.2', '5.2', '6.1'];      // cajas donde se ha colado un botón de oro
const iconoOro = () => `<svg viewBox="0 0 26 26" aria-hidden="true">${Pixel.marca(EB(13, 13, 11, 11, '#ffc93c', 1.6) + E(13, 13, 7.4, 7.4, '#f2a922') + E(10, 9, 3, 2, '#fff3c4') + [[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([a, b]) => R(13 + a - 1, 13 + b - 1, 2, 2, 0, '#7d5a1a')).join(''), 0, 0, 26, 26, 1)}</svg>`;
const px_ = (w, h, s, q = 1.5) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${Pixel.marca(s, 0, 0, w, h, q)}</svg>`;
const DIB = {
  mariposa: f => px_(40, 32, f ? PB('M20 16Q12 2 5 5Q3 14 14 17Q6 20 9 27Q16 28 20 18Z', '#f08a4b') + PB('M20 16Q28 2 35 5Q37 14 26 17Q34 20 31 27Q24 28 20 18Z', '#f08a4b') + E(11, 10, 3, 3, '#ffe58a') + E(29, 10, 3, 3, '#ffe58a') + E(20, 17, 1.8, 7, '#3b2a3f') : PB('M20 16Q16 2 13 5Q12 14 17 17Q13 20 15 27Q18 28 20 18Z', '#f08a4b') + PB('M20 16Q24 2 27 5Q28 14 23 17Q27 20 25 27Q22 28 20 18Z', '#f08a4b') + E(20, 17, 1.8, 7, '#3b2a3f')),
  pata: () => px_(120, 40, PB('M0 9H92Q116 9 116 21Q116 33 92 33H0Z', '#f0a552', 2) + L('M18 10V32M36 10V32M54 10V32', '#c9742e', 5) + PB('M92 8Q118 7 118 21Q118 35 92 34Q84 21 92 8Z', '#fff1d8', 2) + E(108, 13, 4, 3, '#f7a8b4') + E(112, 21, 4, 3, '#f7a8b4') + E(108, 29, 4, 3, '#f7a8b4') + E(98, 21, 5, 6, '#f7a8b4')),
  huella: () => px_(16, 16, E(8, 11, 4, 3.4, '#5e8475') + E(3, 6, 1.8, 2, '#5e8475') + E(6.4, 3.4, 1.8, 2, '#5e8475') + E(10, 3.4, 1.8, 2, '#5e8475') + E(13, 6, 1.8, 2, '#5e8475')),
  magdalena: k => px_(52, 52, PB('M10 28H42L37 49H15Z', '#e88fb0', 1.8) + L('M18 30L20 47M26 30V47M34 30L32 47', '#c25c82', 2) + (k > 2 ? '' : PB(`M6 28Q3 18 14 16Q16 6 26 6Q36 6 38 16Q49 18 46 28Z`, '#fff6e0', 1.8) + EB(26, 6, 5, 5, '#d8483e', 1.5) + rep(6, i => R(12 + i * 5.4, 18 + i % 2 * 5, 3, 2, 0, VIVO[i])).join('')) + (k > 0 && k < 3 ? E(44, 16, 9, 9, '#000') : '') + (k > 1 && k < 3 ? E(33, 10, 9, 9, '#000') : ''), 1.5),
  burbuja: () => px_(48, 48, E(24, 24, 21, 21, '#dff4fb', 'opacity=".5"') + E(24, 24, 21, 21, 'none', 'stroke="#ffffff" stroke-width="2.4"') + L('M12 18Q15 10 24 9', '#fff', 3) + E(33, 34, 3, 2, '#ffd1e3') + L('M36 28Q36 36 28 39', '#a8e6cf', 2)),
  estrella: () => px_(30, 30, PB('M15 2L19 11L28 12L21 18L23 28L15 23L7 28L9 18L2 12L11 11Z', '#ffe58a', 1.6) + R(11, 14, 2, 4, 0, '#3b2a3f') + R(17, 14, 2, 4, 0, '#3b2a3f')),
  ovillo: () => px_(26, 26, EB(13, 13, 11, 11, '#d8483e', 1.7) + L('M5 9Q13 3 20 8M4 15Q13 8 22 13M7 20Q14 14 21 18', '#ff9d8f', 1.8)),
};
/** Un elemento suelto sobre la mesa. En unidades de la mesa; si lleva acción, es un botón. */
function suelto(m, svg, x, y, w, h, f, t) { const u = m.g.u, n = el(f ? 'button' : 'div', { class: 'sorp', 'aria-label': f ? t : null, 'aria-hidden': f ? null : 'true', style: `left:${x * u}px;top:${y * u}px;width:${w * u}px;height:${h * u}px`, svg }); if (f) n.onclick = () => f(n); m.esc.append(n); return n; }
/** El sitio de la mesa más alejado de las piezas, para no tapar ninguna. */
function claro(m, w, h) {
  const g_ = m.g, l = m.enMesa().map(p => m.n[p.i]._L).filter(Boolean); let o = [g_.mx + g_.mw - w - 14, g_.my + 6], md = -1;
  rep(11, i => rep(9, j => { const x = g_.mx + 4 + i / 10 * Math.max(0, g_.mw - w - 8), y = g_.my + 4 + j / 8 * Math.max(0, g_.mh - h - 8), d = Math.min(999, ...l.map(q => Math.hypot(q.x - x - w / 2, q.y - y - h / 2))); if (d > md) { md = d; o = [x, y]; } })); return o;
}
const cadaTanto = (m, ms, f) => { const i = setInterval(() => { if (!m.vivo || f() === false) clearInterval(i); }, ms * Math.max(.15, TURBO.k)); return i; };
const chispas = (n, c, k = 16) => { const r = n.getBoundingClientRect(); FX.estalla(r.left + r.width / 2, r.top + r.height / 2, { f: ['chispa', 'papel'], c, n: k, v: 5, s: 9, sube: 2 }); };
const quita = (n, ms = 300) => { FX._an(n, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); setTimeout(() => n.remove(), ms); };

const SORPRESAS = {
  /** Una mariposa de papel se despega del montón. */
  '3.1': { tras: .5, f(m) {
    const g_ = m.g, n = suelto(m, DIB.mariposa(0), g_.mx + g_.mw * .2, g_.my + g_.mh * .5, 44, 35, b => { chispas(b, ['#f08a4b', '#ffe58a', '#fff']); [4, 6, 8, 9].forEach((x, i) => Sonido.nota(x, .5, i * .08)); FX.salta(b, 30, 700); }, 'Una mariposa de papel'); m.dice('¡Una se ha echado a volar!', 3000); [5, 7, 8].forEach((x, i) => Sonido.nota(x, .4, i * .1)); let f = 0; cadaTanto(m, 150, () => { if (!n.isConnected) return false; f ^= 1; n.innerHTML = DIB.mariposa(f); }); if (calma()) return setTimeout(() => n.remove(), 6000);
    const u = g_.u, P0 = [0, 0], r = azar(8), pts = rep(9, i => i ? [(-.1 + r() * .75) * g_.mw * u, (-.9 + r() * 1.1) * g_.mh * u] : P0); n.animate([...pts, [g_.W * u, -g_.H * u * .5]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)`, easing: 'ease-in-out' })), { duration: 15000, fill: 'forwards' }).onfinish = () => n.remove();
  } },
  /** El gato también quiere clasificar. */
  '1.3': { tras: .4, f(m) {
    const p = m.enMesa().sort((a, b) => Math.abs(a.fx - .6) - Math.abs(b.fx - .6))[0], g_ = m.g, u = g_.u; if (!p) return; const L_ = m.n[p.i]._L, w = 150, h = 50, n = suelto(m, DIB.pata(), g_.W, L_.y - h / 2, w, h, b => { m.dice('Se deja coger la pata', 2200); Sonido.maullido(1); chispas(b, ['#ff8fab', '#fff']); }, 'La pata del gato'); n.firstChild.style.transform = 'scaleX(-1)'; Sonido.maullido(.95); m.dice('Alguien más quiere ordenar', 3000); const d = Math.min(w, g_.W - L_.x - 18); if (calma()) return setTimeout(() => n.remove(), 5000);
    const q = k => ({ transform: `translateX(${-d * k * u}px)` }); n.animate([q(0), { ...q(.55), offset: .16 }, { ...q(.5), offset: .3 }, { ...q(1), offset: .4 }, { ...q(.78), offset: .47 }, { ...q(1), offset: .54 }, { ...q(.6), offset: .7 }, { ...q(.6), offset: .84 }, q(0)], { duration: 5200, easing: 'ease-in-out' }).onfinish = () => n.remove(); n.style.left = g_.W * u + 'px';
    for (const t of [2080, 2800]) setTimeout(() => { if (!m.vivo || p.en >= 0 || m.man && m.man.ids.includes(p.i)) return; p.fx = lim(p.fx - .13, 0, 1); m.mueve(p, 260); Sonido.material(MAT[p.m].son, .6); FX.posa(m.n[p.i]._r, .5); }, t * TURBO.k);
  } },
  /** Se va la luz: queda un farol que sigue al dedo, y salen luciérnagas. */
  '2.2': { tras: .45, f(m) {
    if (calma()) return; const o = el('div', { class: 'apagon' }), b = m.raiz.getBoundingClientRect(); m.esc.append(o); Sonido.material('tic', 1.6); Musica.baja(.35, .1); m.dice('Se ha ido la luz… tu farol te sigue', 4200); const mv = e => { o.style.setProperty('--x', e.clientX - b.left + 'px'); o.style.setProperty('--y', e.clientY - b.top + 'px'); }; m.esc.addEventListener('pointermove', mv); m.esc.addEventListener('pointerdown', mv);
    const r = azar(3), ls = rep(9, i => el('i', { class: 'luci', style: `left:${10 + r() * 80}%;top:${14 + r() * 76}%;--t:${3 + r() * 4}s;--r:${-r() * 5}s` })); m.esc.append(...ls); rep(5, i => Sonido.nota(6 + i % 4, .22, .6 + i * .9, 1.4));
    setTimeout(() => { if (!m.vivo) return; o.classList.add('fuera'); ls.forEach(n => quita(n, 700)); m.esc.removeEventListener('pointermove', mv); Musica.baja(1, .8); Sonido.material('tic', 1.6); Sonido.acorde(); m.dice('Ya ha vuelto', 1800); setTimeout(() => o.remove(), 700); }, 12000 * TURBO.k);
  } },
  /** Lleva lloviendo desde que empezó el cajón; al final sale el arcoíris. */
  '2.3': { alEmpezar(m) { Musica.lluvia(true); m.esc.append(el('div', { class: 'gotas', 'aria-hidden': 'true' }, rep(16, i => el('i', { style: `left:${(i * 61) % 97}%;--t:${2.6 + i % 5 * .5}s;--r:${-(i * .7) % 4}s` })))); }, tras: .7, f(m) {
    Musica.lluvia(false); $$('.gotas', m.esc).forEach(n => quita(n, 1600)); m.dice('Ha dejado de llover', 3200); const a = el('div', { class: 'arco', 'aria-hidden': 'true', svg: px_(180, 96, ['#d8483e', '#f08a4b', '#ffd24a', '#5fae7a', '#4a86c8', '#8f5fb0'].map((c, i) => `<path d="M${6 + i * 7} 96A${84 - i * 7} ${84 - i * 7} 0 0 1 ${174 - i * 7} 96" fill="none" stroke="${c}" stroke-width="7.4"/>`).join(''), 2) }); $('.tapete', m.esc).after(a); [0, 2, 3, 4, 5, 7, 8].forEach((x, i) => Sonido.nota(x + 2, .45, i * .11)); setTimeout(() => quita(a, 1800), 9000 * TURBO.k);
  } },
  /** Bruno pasa a dejar algo recién hecho. */
  '5.1': { tras: .5, f(m) {
    let k = 0; const n = suelto(m, DIB.magdalena(0), ...claro(m, 60, 60), 60, 60, b => { if (k > 2) return; k++; b.innerHTML = DIB.magdalena(k); FX.posa(b.firstChild, .7); Sonido.material('papel', 1); Sonido.nota(3 + k * 2, .6); const r = b.getBoundingClientRect(); FX.estalla(r.left + r.width * .6, r.top + r.height * .4, { f: ['papel', 'polvo'], c: ['#fff6e0', '#f0cf94', '#d8483e'], n: 14, v: 4, s: 7 }); if (k > 2) { m.dice('Estaba buenísima', 2200); setTimeout(() => quita(b), 900); } }, 'Una magdalena de Bruno'); FX.entra(n); setTimeout(() => n.isConnected && quita(n, 600), 18000 * TURBO.k); Sonido.voz('Bruno'); m.dice('Bruno: «Recién hecha, para ti»', 4000);
  } },
  /** Burbujas de jabón: cada una suena al explotar. */
  '4.2': { tras: .4, f(m) {
    if (calma()) return; m.dice('Inés está haciendo pompas', 3000); Sonido.voz('Inés'); const r = azar(11), g_ = m.g, u = g_.u; rep(12, i => setTimeout(() => { if (!m.vivo) return; const w = 30 + r() * 26, x = r() * (g_.W - w), n = suelto(m, DIB.burbuja(), x, g_.H, w, w, b => { const q = b.getBoundingClientRect(); b.remove(); Sonido.nota(4 + i % 7, .6); Sonido.material('cuenta', .4); FX.anillo(q.left + q.width / 2, q.top + q.height / 2, '#fff', q.width * .8, 4); FX.estalla(q.left + q.width / 2, q.top + q.height / 2, { f: ['gota', 'chispa'], c: ['#dff4fb', '#fff', '#ffd1e3', '#a8e6cf'], n: 12, v: 4, s: 7 }); }, 'Una pompa'); n.classList.add('pompa'); n.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${18 * u}px,${-g_.H * .35 * u}px)` }, { transform: `translate(${-14 * u}px,${-g_.H * .7 * u}px)` }, { transform: `translate(${8 * u}px,${-(g_.H + 60) * u}px)` }], { duration: 9000 + r() * 4000, easing: 'linear' }).onfinish = () => n.remove(); }, i * 420 * TURBO.k));
  } },
  /** El gato cruza la mesa como si nada y deja huellas. */
  '3.4': { tras: .35, f(m) {
    if (calma()) return; const g_ = m.g, u = g_.u, w = 92, y = g_.my + g_.mh * .55, n = suelto(m, gatoAnda(0), -w, y, w, w * .75, b => { Sonido.maullido(1.05); chispas(b, ['#ff8fab', '#fff']); FX.salta(b.firstChild, 10, 360); }, 'El gato'); n.style.zIndex = 74; Sonido.maullido(1); m.dice('Haz como si no estuviera', 3400); const t0 = performance.now(), ms = 9000 * Math.max(.1, TURBO.k), a = n.animate([{ transform: 'none' }, { transform: `translateX(${(g_.W + w * 2) * u}px)` }], { duration: ms, easing: 'linear' }); a.onfinish = () => n.remove(); let f = 0;
    cadaTanto(m, 210, () => { if (!n.isConnected) return false; f ^= 1; n.innerHTML = gatoAnda(f); const h = el('div', { class: 'huella', svg: DIB.huella(), style: `left:${((performance.now() - t0) / ms * (g_.W + w * 2) - w + 26) * u}px;top:${(y + w * .68 + (f ? 6 : -2)) * u}px;width:${11 * u}px;height:${11 * u}px` }); $('.tapete', m.esc).after(h); setTimeout(() => quita(h, 900), 5000 * TURBO.k); Sonido.material('fieltro', .3); });
  } },
  /** Una estrella fugaz se cuela por la mesa. */
  '4.4': { tras: .5, f(m) {
    if (calma()) return; const g_ = m.g, u = g_.u, n = suelto(m, DIB.estrella(), 0, 40, 40, 40, b => { chispas(b, ['#ffe58a', '#fff', '#ffc93c'], 40); Sonido.acorde(true); m.dice('Deseo pedido', 2200); b.remove(); }, 'Una estrella fugaz'); m.dice('¡Una estrella! Pide un deseo', 3400); [10, 8, 7, 5, 4].forEach((x, i) => Sonido.nota(x, .45, i * .09)); n.animate([{ transform: `translate(${-50 * u}px,0) rotate(0)` }, { transform: `translate(${g_.W * .5 * u}px,${g_.H * .32 * u}px) rotate(200deg)` }, { transform: `translate(${(g_.W + 50) * u}px,${g_.H * .8 * u}px) rotate(420deg)` }], { duration: 5200, easing: 'linear' }).onfinish = () => n.remove(); cadaTanto(m, 60, () => { if (!n.isConnected) return false; const r = n.getBoundingClientRect(); FX.estalla(r.left + r.width / 2, r.top + r.height / 2, { f: 'chispa', c: ['#ffe58a', '#fff'], n: 2, v: 1.4, s: 7, g: .02, vida: 800 }); });
  } },
  /** Los gatitos persiguen un ovillo. */
  '5.4': { tras: .5, f(m) {
    if (calma()) return; const g_ = m.g, u = g_.u, y = g_.my + g_.mh * .7, corre = (svg, w, h, e, z) => { const n = suelto(m, svg, g_.W + 10, y - h, w, h); n.style.zIndex = z; n.animate([{ transform: 'none' }, { transform: `translateX(${-(g_.W + w + 40) * u}px)` }], { duration: 4600, delay: e, easing: 'linear', fill: 'backwards' }).onfinish = () => n.remove(); return n; }; const o = corre(DIB.ovillo(), 30, 30, 0, 73); o.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-1440deg)' }], { duration: 4600 }); const g2 = corre(svgMueble('gatitos'), 70, 46, 620, 74); cadaTanto(m, 240, () => { if (!g2.isConnected) return false; FX.salta(g2.firstChild, 9 * u, 220); }); m.dice('¡Que se escapa el ovillo!', 3200); [1.5, 1.75, 1.6].forEach((k, i) => setTimeout(() => m.vivo && Sonido.maullido(k, .8), i * 520 * TURBO.k)); rep(10, i => Sonido.nota([7, 5, 6, 4, 5, 3, 4, 2, 3, 5][i], .35, .3 + i * .16));
  } },
  /** El barrio entero se asoma. */
  '6.1': { alEmpezar(m) {
    const g_ = m.g, l = Object.keys(VECINOS); l.forEach((v, i) => setTimeout(() => { if (!m.vivo) return; const n = suelto(m, retrato(v), g_.mx + 6 + i * (g_.mw - 12) / 6, g_.H - 50, 48, 48, b => { Sonido.voz(v); FX.salta(b.firstChild, 14, 380); }, v); n.classList.add('vecino'); FX.entra(n); Sonido.nota(i + 2, .5); setTimeout(() => n.isConnected && quita(n, 500), 6500 * TURBO.k); }, (500 + i * 170) * TURBO.k)); setTimeout(() => m.vivo && m.dice('¡Hemos venido todos!', 3600), 700 * TURBO.k);
  } },
  /** La última mesa: con cada vuelco se enciende otro tramo de luces. */
  '6.4': { alEmpezar(m) { const n = el('div', { class: 'guirnalda', 'aria-hidden': 'true', svg: `<svg viewBox="0 0 360 30" preserveAspectRatio="none">${Pixel.marca(bombillas(360, 26, 6), 0, 0, 360, 34, 1.5)}</svg>` }); m.esc.append(n); m._guir = n; n.style.setProperty('--k', lim(m.est.vc / 3, .1, 1)); }, vuelco(m) { if (!m._guir) return; m._guir.style.setProperty('--k', lim(m.est.vc / 3, .1, 1)); [2, 4, 5, 7].forEach((x, i) => Sonido.nota(x + m.est.vc, .45, i * .09)); } },
};
const Sorpresa = {
  parte(m) { const l = m.est.ps.filter(p => !p.fija); return l.filter(p => p.en >= 0 && !p.ap).length / Math.max(1, l.length); },
  sirve: m => !m.retoque && !m.def.gen && !m.est.copia,
  empieza(m) { if (!this.sirve(m)) return; const s = SORPRESAS[m.def.id]; if (s && s.alEmpezar && !(s.tras && m.est.sor)) s.alEmpezar(m); this.brilla(m); },
  mira(m) { if (!this.sirve(m) || m.est.sor) return; const s = SORPRESAS[m.def.id]; if (!s || !s.f || this.parte(m) < s.tras || m.vacia()) return; m.est.sor = 1; setTimeout(() => m.vivo && !m.pauta && s.f(m), 420 * TURBO.k); },
  vuelco(m) { const s = SORPRESAS[m.def.id]; if (s && s.vuelco && this.sirve(m)) s.vuelco(m); },
  /* ---- los botones de oro ---- */
  conOro(m) { return this.sirve(m) && OROS.includes(m.def.id) && !Guardado.d.oros.includes(m.def.id); },
  /** Una pieza de la caja destella de vez en cuando: debajo hay algo. */
  brilla(m) { if (!this.conOro(m)) return; const l = m.est.ps.filter(p => !p.fija), p = m._oro = l[(m.est.sem || 7) % l.length]; m._bri = setInterval(() => { if (!m.vivo) return clearInterval(m._bri); if (p.en >= 0 || m.man || m.fueraMesa(p) || !m.n[p.i]._L) return; const r = m.n[p.i].getBoundingClientRect(); FX.estalla(r.left + r.width * .7, r.top + r.height * .3, { f: 'chispa', c: ['#ffc93c', '#fff3c4'], n: 5, v: 1.6, s: 10, g: 0, vida: 800 }); }, 2200); },
  coloca(m, p) {
    if (p !== m._oro || p.ap || !this.conOro(m)) return; const D = Guardado.d; D.oros.push(m.def.id); clearInterval(m._bri); Guardado.guarda(); const r = m.n[p.i].getBoundingClientRect(), n = el('div', { class: 'vuela oro', svg: iconoOro() }); m.esc.append(n); const x = r.left + r.width / 2 - m.g.bx, y = r.top + r.height / 2 - m.g.by, T = (a, b, k, g_) => ({ transform: `translate(${a}px,${b}px) translate(-50%,-50%) scale(${k}) rotate(${g_}deg)` });
    n.animate([T(x, y, .3, 0), { ...T(m.g.W * m.g.u / 2, m.g.H * m.g.u * .45, 2.2, 360), offset: .35 }, { ...T(m.g.W * m.g.u / 2, m.g.H * m.g.u * .45, 2, 400), offset: .72 }, T(m.g.W * m.g.u / 2, 20 * m.g.u, .4, 760)], { duration: calma() ? 900 : 2300, easing: 'ease-in-out' }).onfinish = () => n.remove(); setTimeout(() => { if (!m.vivo) return; const q = n.getBoundingClientRect(); FX.fiesta({ left: q.left, top: q.top, width: q.width, height: q.height }, ['#ffc93c', '#fff3c4', '#fff', '#f2a922'], 1.2, 60, -Math.PI / 2); }, 800 * TURBO.k); [3, 5, 7, 8, 10].forEach((k, i) => Sonido.nota(k, .7, .2 + i * .09, 1)); Sonido.material('tarro', 1); vibra([10, 40, 10]);
    const t = D.oros.length; m.dice(t >= OROS.length ? '¡El último botón de oro! Mira el collar del gato' : `¡Un botón de oro! ${t} de ${OROS.length}`, 4200);
  },
};
