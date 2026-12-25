'use strict';
/* Después del empujón: el hilo dorado, la muestra del frontal, el antes y el después. */
const plural = (n, a) => `${n} ${a}`;
/** ¿Ha ordenado también por dentro? Mira si cada grupo va de menor a mayor. */
function ordenDentro(def, est) {
  const at = def.dentro || (est.ps.some(p => p.d) && new Set(est.ps.map(p => p.d)).size > 1 ? 'd' : null); if (!at) return null; let n = 0;
  for (const c of est.cs) { const v = c.items.filter(i => i != null).map(i => est.ps[i][at] || 0); if (new Set(v).size < 2) continue; const a = v.every((x, i) => !i || x >= v[i - 1]), b = v.every((x, i) => !i || x <= v[i - 1]); if (!a && !b) return null; n++; }
  return n > 1 ? 'y dentro, por tamaño' : null;
}
const OBJETOS = {
  Escarpia: PB('M-3 -16H3V2Q3 10 11 10Q18 10 18 3H12Q12 5 10 5Q8 5 8 1V-16Z', '#f4c25c', 1.5) + RB(-8, -20, 22, 5.4, '#fbd98a', 1.4) + L('M-.6 -12V1', '#fff3cf', 1.4),
  Manecilla: PB('M0 -25L5.4 -6L2.8 12H-2.8L-5.4 -6Z', '#8a6ab0', 1.4) + EB(0, 14, 6, 6, '#8a6ab0', 1.4) + E(0, 14, 2.2, 2.2, '#fbd98a') + L('M-1.4 -16L-2.4 -6', '#cdb6e6', 1.5),
  Tirador: EB(0, 2, 15, 15, '#f4b94a', 1.6) + E(-2, 0, 10.4, 10.4, '#fbd98a') + E(-6, -4, 3.6, 2.6, '#fffaf0', 'opacity=".95"'),
  'Cierre de ventana': RB(-6.4, -18, 12.8, 36, '#c3cbe0', 1.4) + PB('M0 -4.6H20Q25 -4.6 25 0Q25 4.6 20 4.6H0Z', '#e3e8f4', 1.4) + EB(0, 0, 5.6, 5.6, '#f4c25c', 1.2) + E(0, -13, 1.6, 1.6, '#8d94b0') + E(0, 13, 1.6, 1.6, '#8d94b0'),
  Bombilla: PB('M0 -22A14 14 0 0 1 8 3Q6 6 6 9H-6Q-6 6 -8 3A14 14 0 0 1 0 -22Z', '#fff0b8', 1.5) + L('M-4 7L-3 -6L0 -2L3 -6L4 7', '#e0a03a', 1.6) + L('M-7.6 -14Q-5 -18 -1 -18.6', '#fff', 2) + RB(-6, 9, 12, 10, '#b9c0d6', 1.3) + L('M-5.4 12.6H5.4M-5.4 15.8H5.4', '#8d94b0', 1.2),
  Llave: E(-13, 0, 8.6, 8.6, 'none', 'stroke="#a5673f" stroke-width="8"') + E(-13, 0, 8.6, 8.6, 'none', 'stroke="#f4c25c" stroke-width="5.2"') + PB('M-5 -2.8H22.6V10H17V4.4H13.4V8.4H9V2.8H-5Z', '#f4c25c', 1.3) + L('M-3 -1H20', '#fff0c0', 1.4),
};
const objeto = (k, x = '') => `<svg viewBox="-28 -28 56 56" aria-hidden="true" ${x}>${g('translate(1.6 2.6)', E(0, 18, 14, 4, CIRUELA, 'opacity=".14"'))}${OBJETOS[k]}</svg>`;
const tarroCosas = (l, x = '') => `<svg viewBox="-34 -40 68 80" aria-hidden="true" ${x}>${E(2, 36, 26, 4, CIRUELA, 'opacity=".16"')}${P('M-24 -22Q-24 -26 -19 -26H19Q24 -26 24 -22V28Q24 35 17 35H-17Q-24 35 -24 28Z', '#e6f5f8', 'stroke="#8bb3c6" stroke-width="1.6"')}${l.map((k, i) => g(`translate(${[-11, 11, -2, -12, 12, 1][i]} ${[23, 22, 14, 3, 2, -8][i]}) rotate(${[20, -30, 70, -15, 40, 10][i]}) scale(.44)`, OBJETOS[k])).join('')}${RB(-20, 4, 40, 16, '#fffaf0', 1.2)}<text x="0" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="${TINTA}">Cosas</text>${PB('M-27 -35Q-27 -38 -23 -38H23Q27 -38 27 -35L28 -25Q24 -21.6 18.6 -25Q14 -21.6 9.4 -25Q4.6 -21.6 0 -25Q-4.6 -21.6 -9.4 -25Q-14 -21.6 -18.6 -25Q-24 -21.6 -28 -25Z', '#ef7f86', 1.4)}${L('M-21 -34H20', '#ffc4c6', 1.8)}${L('M-18 -17V0', '#fff', 3, 'opacity=".85"')}</svg>`;

class Cierre {
  constructor(raiz, def, est, retoque) {
    Object.assign(this, { raiz, def, est, retoque }); this.vivo = true; this.camp = !def.gen && !est.copia; this.n = def.cap || capDe(def.id); this.primera = this.camp && def.id.endsWith('.1') && !est.fr;
    const p1 = def.libre ? est.criterio || 'A mi manera' : def.imp, den = ordenDentro(def, est), nom = est.titulo || p1;
    est.fr = { ...(est.fr || {}), t: nom, l2: den || plural(est.ps.length, def.mat) }; this.panel = el('div', { class: 'panel' }); this.esc = el('div', { class: 'escena fin' }, el('div', { class: 'tapete' }), el('header', { class: 'mueble' }, el('div', { class: 'regla', style: 'display:grid;align-items:center' }, def.t)), this.panel); raiz.append(this.esc); this.frente_(); this.arranca();
  }
  destruye() { this.vivo = false; }
  frente_() {
    const { est } = this; this.marco = el('div', { class: 'marco' }); if (est.fr.m != null) this.marco.innerHTML = svgPieza(est.ps[est.fr.m]);
    const w = 344, h = 68, d = `M7 6H${w - 7}V${h - 12}Q${w - 7} ${h - 6} ${w - 14} ${h - 6}H14Q7 ${h - 6} 7 ${h - 12}Z`; this.fr = el('div', { class: 'frente' }, this.marco, this.txt = el('button', { class: 'txt', 'aria-label': 'Reescribir el rótulo', onclick: () => Dialogo.escribe('Rótulo del cajón', est.fr.t, t => { if (t) { est.titulo = est.fr.t = t; this.txt.firstChild.textContent = t; this.guarda(); } }) }, el('span', { class: 'cinta' }, est.fr.t), el('b', {}, est.fr.l2), el('i', { class: 'lapiz', svg: `<svg viewBox="0 0 24 24" aria-hidden="true">${L('M4 20L5 15L16 4L20 8L9 19ZM13.4 6.6L17.4 10.6', 'currentColor', 2)}</svg>` })), el('i', { class: 'pomo' }));
    this.fr.insertAdjacentHTML('beforeend', `<svg class="costura" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><mask id="mk-c"><path d="${d}" fill="none" stroke="#fff" stroke-width="8" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></mask><path d="${d}" fill="none" stroke="#a5673f" stroke-width="2.6" stroke-dasharray="7 4.5" stroke-linecap="round" transform="translate(.5 1.1)" opacity=".5" mask="url(#mk-c)"/><path d="${d}" fill="none" stroke="#f4c25c" stroke-width="2.4" stroke-dasharray="7 4.5" stroke-linecap="round" mask="url(#mk-c)"/></svg>`); this.panel.append(this.fr);
  }
  async arranca() {
    const m = $('mask path', this.fr), r = this.fr.getBoundingClientRect(), ms = calma() ? 1 : 950; FX.posa(this.fr, .25); m.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    for (let i = 0; i < 12 && !calma(); i++) { const t = i / 11 * 2 * (r.width + r.height), x = t < r.width ? t : t < r.width + r.height ? r.width : t < 2 * r.width + r.height ? 2 * r.width + r.height - t : 0, y = t < r.width ? 0 : t < r.width + r.height ? t - r.width : t < 2 * r.width + r.height ? r.height : 2 * (r.width + r.height) - t; FX.estalla(r.left + x, r.top + y, { c: ['#ffd968', '#fff'], n: 4, v: 3, s: 7, espera: i / 11 * ms, e: 1.2 }); if (i % 2) Sonido.material('puntada', .5, i / 11 * ms / 1000); }
    await Promise.race([duerme(ms * .8), new Promise(r => this.esc.addEventListener('pointerdown', r, { once: true }))]); if (!this.vivo) return; if (this.est.fr.m == null) this.elige(); else this.resumen();
  }
  /** Elegir una pieza del cajón para el frontal. */
  elige() {
    const { est } = this, l = [], vis = new Set(); for (const c of [...est.cs, ...est.cs, ...est.cs]) { if (l.length >= 8) break; const p = c.items.filter(i => i != null).map(i => est.ps[i]).find(q => !l.includes(q) && !vis.has(svgPieza(q))); if (p) { l.push(p); vis.add(svgPieza(p)); } } this.esc.classList.add('elige');
    const h = el('h2', {}, 'Elige una muestra para el frontal'), g_ = el('div', { class: 'muestras' }, l.map((p, i) => { const b = el('button', { 'aria-label': nombre(p), svg: svgPieza(p), onclick: () => this.fija(p, b) }); FX.entra(b, i * 45); return b; })), s = el('button', { class: 'bt fino', onclick: () => this.fija(l[0], g_.firstChild, true) }, 'La que sea'); this.quitar = [h, g_, s]; this.panel.append(h, g_, s);
  }
  async fija(p, b, solo) {
    if (this.est.fr.m != null) return; this.est.fr.m = p.i; this.guarda(); const a = b.getBoundingClientRect(); this.quitar.forEach(n => n.remove()); if (this.primera && !solo) await this.gesto(p); if (!this.vivo) return;
    this.marco.innerHTML = svgPieza(p); const m = this.marco.getBoundingClientRect(), s = this.marco.firstChild; if (!calma()) s.animate([{ transform: `translate(${a.left + a.width / 2 - m.left - m.width / 2}px,${a.top + a.height / 2 - m.top - m.height / 2}px) scale(1.4) rotate(-14deg)` }, { transform: 'translate(0,-12px) scale(1.24)', offset: .78 }, { transform: 'none' }], { duration: 430, easing: 'cubic-bezier(.3,.7,.4,1)' });
    await duerme(calma() ? 0 : 400); if (!this.vivo) return; Sonido.material(MAT[p.m].son, 1.1); Sonido.nota(5, .9); FX.posa(this.marco, .8); FX.material(p.m, m.left + m.width / 2, m.top + m.height / 2, lchDe(p), 1.5, 1.6); await duerme(260); this.vivo && this.resumen();
  }
  /** En el primer cajón de cada capítulo la muestra se fija a mano, con el gesto de su oficio. */
  gesto(p) {
    return new Promise(ok_ => {
      const T = { 'botón': ['Cóselo: toca cuatro veces', 'puntada'], ovillo: ['Dale vueltas al hilo: toca tres veces', 'hilo'], papel: ['Alisa el papel: toca tres veces', 'papel'], cuenta: ['Ensarta tres cuentas: toca tres veces', 'cuenta'], pincel: ['Da la pincelada: toca tres veces', 'agua'] }[p.m] || ['Coloca la muestra: toca tres veces', MAT[p.m].son], n = p.m === 'botón' ? 4 : 3; let k = 0; const c = tinte(lchDe(p)), h = el('h2', {}, T[0]), b = el('button', { class: 'gesto', 'aria-label': T[0] });
      const pinta = () => { let s = ''; if (p.m === 'botón') { s = enSitio({ ...p, d: 44 }, 0, 0, 2.1); const q = 44 / 2 * .25 * 1.1 * 2.1, pts = (p.agujeros === 2 ? [[-1, 0], [1, 0], [-1, 0], [1, 0], [-1, 0]] : [[-.82, -.82], [.82, .82], [.82, -.82], [-.82, .82], [-.82, -.82]]); for (let i = 0; i < k; i++) if (p.agujeros === 2 || i !== 1) s += L(`M${pts[i][0] * q} ${pts[i][1] * q}L${pts[i + 1][0] * q} ${pts[i + 1][1] * q}`, '#fffdf6', 4.4); }
        else if (p.m === 'ovillo') { s = R(-30, -40, 60, 80, 8, '#f0c78f', 'stroke="#b9774a" stroke-width="2"'); for (let i = 0; i < k * 3; i++) s += L(`M-34 ${-27 + i * 7}Q0 ${-22 + i * 7} 34 ${-27 + i * 7}`, c.o, 7) + L(`M-34 ${-27 + i * 7}Q0 ${-22 + i * 7} 34 ${-27 + i * 7}`, i % 2 ? c.l : c.b, 5); }
        else if (p.m === 'papel') s = g(`rotate(${(3 - k) * -5}) scale(1.9)`, dibuja({ ...p, det: 'suelto' }, 'mesa', k < 3));
        else if (p.m === 'cuenta') { s = L('M-56 6Q0 26 56 6', '#b9774a', 2.4); for (let i = 0; i < k; i++) s += enSitio(p, -32 + i * 32, 13 + (i === 1 ? 4 : 0), .74); if (k < 3) s += enSitio(p, 0, -28, 1.1); }
        else { s = `<path d="M-46 10Q-20 -16 2 6T46 -2" fill="none" stroke="${c.b}" stroke-width="22" stroke-linecap="round" opacity=".8" pathLength="3" stroke-dasharray="${k} 3"/>` + enSitio(p, -46 + k * 30, -28, 1.1, 24); }
        return s; }, pone = () => { b.innerHTML = `<svg viewBox="-64 -64 128 128" aria-hidden="true">${pinta()}</svg>`; };
      b.onclick = () => { if (k >= n) return; k++; pone(); FX.posa(b.firstChild, .5); Sonido.material(T[1], 1); Sonido.nota(k, .7); const r = b.getBoundingClientRect(); FX.material(p.m, r.left + r.width / 2, r.top + r.height / 2, lchDe(p), 1.4, 1); if (k >= n) setTimeout(() => { h.remove(); b.remove(); ok_(); }, 420); }; pone(); this.panel.append(h, b); FX.entra(b); b.focus({ preventScroll: true });
    });
  }
  guarda() {
    const { est, def } = this, d = Guardado.d; est.fase = 'cerrado';
    if (def.gen || est.copia) { if (est.slot != null) d.propios[est.slot] = est; else if (this.guardar !== false && d.propios.length < 24) { est.slot = d.propios.length; d.propios.push(est); } }
    else { d.cajones[def.id] = est; if (def.id.endsWith('.4')) { const h = CAPITULOS[this.n - 1].hallazgo; if (!d.tarro.includes(h)) { d.tarro.push(h); this.nuevo = h; } } }
    Guardado.guarda(true); if (!this.retoque) Guardado.guardaMesa(this.camp || est.slot != null ? null : est, this.camp ? 'mesa' : 'libre');
  }
  resumen() {
    const { est, def, panel } = this, pz_ = est.pz; this.guarda(); this.esc.classList.remove('elige'); const h = el('h2', {}, pz_ ? `${mayus(plural(est.ps.length, def.mat))} para tu mueble.${est.oro ? ' Y al fondo, un botón de oro.' : ''}` : `${mayus(plural(est.ps.length, def.mat))}. ${def.libre ? `${est.criterio || 'A mi manera'}.` : ordenDentro(def, est) ? 'También en orden por dentro.' : 'Cada cosa en su sitio.'}`);
    const pz = est.pz && Puzles.foto(est.pz), des = el('div', { svg: rep(Math.max(...est.cs.map(c => c.b || 0)) + 1, b => miniCajon(def, est, b)).join('') }), ant = el('div', { class: 'oculta', svg: pz || miniAntes(def, est) }), v = el('div', { class: 'vista' }, ant, des); let ve = false;
    const ba = el('button', { class: 'bt', onclick: () => { ve = !ve; ant.classList.toggle('oculta', !ve); des.classList.toggle('oculta', ve); ba.textContent = pz ? ve ? 'Ver el cajón' : 'Ver el puzle' : ve ? 'Ver después' : 'Ver antes'; Sonido.material(ve ? 'vuelco' : 'madera', .6); if (!ve) { const r = v.getBoundingClientRect(); FX.marco(r, '#ffe9a6', 18, 6); } } }, pz ? 'Ver el puzle' : 'Ver antes');
    const cm = this.retoque ? el('button', { class: 'bt fino', onclick: () => { est.fr.m = null; this.panel.replaceChildren(this.fr); this.primera = false; this.marco.replaceChildren(); this.elige(); } }, 'Cambiar la muestra') : null; v.append(ba); panel.append(h, v); if (cm) panel.append(cm);
    if (this.nuevo) { const t = el('div', {}), o = el('button', { 'aria-label': `${this.nuevo}: guardar en el tarro`, svg: objeto(this.nuevo) }), l = Guardado.d.tarro.filter(x => x !== this.nuevo); t.innerHTML = tarroCosas(l); const ca = el('div', { class: 'tarro-h' }, o, el('p', {}, 'Había algo en el fondo de la caja.'), t); panel.append(ca); FX.entra(ca, 300); const k = this.nuevo; let ya = false; o.onclick = async () => { if (ya) return; ya = true; const a = o.getBoundingClientRect(), b = t.getBoundingClientRect(); o.firstChild.animate([{ transform: 'none' }, { transform: `translate(${(b.left - a.left) * .5}px,-60px) rotate(140deg)`, offset: .5 }, { transform: `translate(${b.left - a.left + b.width * .2}px,${b.top - a.top}px) scale(.5) rotate(300deg)` }], { duration: calma() ? 1 : 520, easing: 'ease-in', fill: 'forwards' }); await duerme(calma() ? 0 : 510); o.style.visibility = 'hidden'; t.innerHTML = tarroCosas([...l, k]); Sonido.material('tarro', 1.3); Sonido.bajo(.6); FX.posa(t.firstChild, .8); FX.estalla(b.left + b.width / 2, b.top + b.height / 2, { f: ['vidrio', 'chispa'], c: ['#fff', '#cfe3e6', '#ffe9a6'], n: 16, v: 5, s: 8 }); }; }
    /* quién lo encargó, cuánto ha subido y qué está a punto de llegar */
    const enc = this.camp && !this.retoque && ENCARGOS[def.id]; if (enc) {
      const pv = Avance.porVer(), n = Avance.nivel(), a = RANGOS.filter(([x]) => n >= x).pop()[0], sg = RANGOS.find(([x]) => x > n), z = sg ? sg[0] : RUTA.length + 1; panel.insertBefore(el('button', { class: 'gracias', 'aria-label': `${enc[0]}: ${enc[2]}`, onclick: e => { Sonido.voz(enc[0]); FX.salta(e.currentTarget.firstChild, 12, 340); } }, el('i', { svg: retrato(enc[0]) }), el('span', {}, el('b', {}, enc[0]), enc[2])), h); setTimeout(() => this.vivo && Sonido.voz(enc[0]), 500 * TURBO.k);
      if (pv.length) { const x = pv[pv.length - 1], b = barraNivel(Math.max(0, n - a - 1), z - a), f = el('div', { class: 'llegara' }, el('i', { class: 'falta', svg: iconoMueble(x.d) }), el('div', {}, el('b', {}, `Nivel ${n}`), b, el('small', {}, x.util ? 'Te espera una herramienta nueva' : x.musica ? 'En el taller va a sonar algo nuevo' : 'Hay algo nuevo esperando en el taller'))); panel.append(f); setTimeout(() => { if (!this.vivo) return; const q = b.children[n - a - 1]; if (q) { q.classList.add('on'); FX.late(q, 1.6, 420); const r = q.getBoundingClientRect(); FX.estalla(r.left + r.width / 2, r.top + r.height / 2, { f: 'chispa', c: ['#ffc93c', '#fff'], n: 16, v: 4, s: 8 }); } [4, 6, 8].forEach((k, i) => Sonido.nota(k, .6, i * .08)); FX.sacude(f.firstChild, 3, 'X'); }, 1100 * TURBO.k); }
    }
    let s; if (this.retoque || !this.camp) s = this.retoque || est.copia ? { t: 'Ir al taller', f: () => App.taller(this.camp ? { ve: 'c' } : { ve: 'p' }) } : { t: 'Otra caja', f: () => CajaNueva.abre() }; else s = App.siguiente(def.id);
    if (!this.camp && est.slot == null) panel.append(el('p', {}, 'Ya tienes 24 cajones propios. Vacía uno en el taller y abre «Caja nueva»: este te espera ahí.'));
    panel.append(el('div', { class: 'botones' }, enc ? null : el('button', { class: 'bt', onclick: () => App.taller() }, 'Dejarlo aquí'), el('button', { class: 'bt pral', id: 'b-sig', onclick: s.f }, s.t))); [...panel.children].slice(1).forEach((n, i) => FX.entra(n, i * 55));
  }
}
