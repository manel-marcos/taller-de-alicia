'use strict';
/* Une las pantallas: portada, mesa, cierre, obras, taller y final. */
const App = {
  raiz: null, vista: null,
  monta() {
    this.raiz = $('#raiz'); $('#defs').innerHTML = defsGlobales() + defsObras(); Guardado.carga(); FX.monta(); this.aplicaAjustes();
    for (const k of ['gesturestart', 'dblclick']) document.addEventListener(k, e => e.preventDefault());
    document.addEventListener('pointerdown', () => Sonido.despierta(), true);
    this.portada(); if (Guardado.recuperado) Dialogo.aviso('He recuperado el taller como estaba hace un momento', 5000); if (!Guardado.puede) Dialogo.aviso('Este navegador no permite guardar la partida', 6000);
  },
  aplicaAjustes() { document.documentElement.classList.toggle('calma', !!Ajuste.calma); document.documentElement.classList.toggle('grande', !!Ajuste.letra); if (this.vista instanceof Mesa) { this.vista.clave = []; this.vista.pintaTodo(0); } },
  limpia() { if (this.vista && this.vista.destruye) this.vista.destruye(); this.vista = null; this.raiz.replaceChildren(); },

  /** La portada es la casa del taller: cambia con la partida, y se entra por la puerta. */
  portada() {
    this.limpia(); const esc = el('div', { class: 'escena portada' }); this.raiz.append(this.po = esc); const pinta = () => {
      const b = this.raiz.getBoundingClientRect(), vw = b.width, vh = b.height, u = lim(Math.min(vw, vh) / 560, .94, 1.75), pv = Avance.vistos(), ci = cielo(), no = ci === 'noche', F = Pinta.F, k = Math.min(vw / 636, (vh - 44 * u) / 586, 2.4), x0 = (vw - Pinta.NX * k) / 2, y0 = (vh - 34 * u - 592 * k) / 2, d = Math.min(k * Math.min(devicePixelRatio || 1, 2), 3), e = { p: pv, cielo: ci, est: estacion(pv), cajones: Object.keys(Guardado.d.cajones).length }, l = cae(pv), r = azar(4);
      esc.style.setProperty('--u', u + 'px'); esc.style.setProperty('--k', k + 'px'); esc.className = 'escena portada ' + { 'día': 'dia', tarde: 'tarde', noche: 'noche' }[ci]; const px = (x, y, w, h) => `left:${r1(x * k)}px;top:${r1(y * k)}px;width:${r1(w * k)}px;height:${r1(h * k)}px`;
      const p = el('button', { class: 'puerta', 'aria-label': 'Abrir el taller de Alicia', style: px(F.px, -F.ph, F.pw, F.ph), onclick: () => this.entra(p) }, Pinta.puerta(d, e)), n = Avance.nivel(pv), B = F.y + F.d;
      const casa = navigator.standalone === false && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && !Object.keys(Guardado.d.cajones).length && window.top === window, lona = Pinta.casa(d, e); lona.className = 'casaL';
      const lam = el('div', { class: 'lamina', style: `left:${r1(x0)}px;top:${r1(y0)}px;width:${r1(Pinta.NX * k)}px;height:${r1((Pinta.NY + 40) * k)}px` }, lona, el('div', { class: 'plano planoD', style: `left:${r1((Pinta.CX - B) * k)}px;top:${r1((Pinta.CY + 40 + B / 2) * k)}px` }, el('div', { class: 'letrero', style: px(F.x + 14, -F.h + 20, F.w - 28, 25) }, el('span', {}, 'El taller de'), el('strong', {}, 'Alicia')), p)); lam.addEventListener('click', ev => { if (ev.target === lona && opaco(lona, ev.clientX, ev.clientY)) this.entra(p); });
      const caen = l === 'motas' && !no ? [] : rep(24, () => el('i', { class: 'cop ' + l, 'aria-hidden': 'true', style: `left:${r1(r() * vw)}px;--h:${Math.round(vh + 40)}px;--t:${r1((l === 'lluvia' ? 1 : 9) + r() * 6)}s;--r:${r1(-r() * 14)}s;${l === 'hojas' ? `background:${r.de(HOJAS)}` : ''}` }));
      esc.replaceChildren(...[...rep(3, i => el('i', { class: 'nubeF', 'aria-hidden': 'true', style: `top:${[7, 19, 3][i]}%;width:${[150, 104, 84][i] * u}px;height:${[60, 42, 34][i] * u}px;--t:${[110, 150, 190][i]}s;--r:${[-30, -96, -140][i]}s`, svg: NUBE(no, ci === 'tarde') })), lam, ...caen, Object.keys(Guardado.d.cajones).length ? el('button', { class: 'bt retoB', 'aria-label': 'Reto de hoy', onclick: () => { Sonido.despierta(); Sonido.material('hoja'); this.reto(); } }, el('i', { svg: ICOR(Reto.dia()) }), el('span', {}, 'Reto de hoy')) : null, el('footer', {}, casa ? 'Para tenerlo a mano: Compartir y «Añadir a pantalla de inicio».' : n > 1 ? `Nivel ${n}, ${Avance.rango(n)}. Toca la puerta para entrar` : 'Toca la puerta para entrar')].filter(Boolean));
    }; pinta(); this.vista = { destruye: () => removeEventListener('resize', pinta) }; addEventListener('resize', pinta);
  },
  async entra(b) {
    if (this.entrando) return; this.entrando = true; Sonido.despierta(); await duerme(60); Sonido.material('madera', 1.1); Sonido.acorde(); const r = b.getBoundingClientRect(); b.classList.add('abre'); FX._an(this.po, [{ transform: 'none' }, { transform: 'scale(1.5)' }], { duration: 760, easing: 'cubic-bezier(.5,0,.8,.6)' }); this.po.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    [4, 6, 8].forEach((n, i) => Sonido.nota(n, .5, .1 + i * .09)); FX.fiesta({ left: r.left, top: r.top + r.height * .3, width: r.width, height: 8 }, [...VIVO, '#fff'], 1.2, 60, -Math.PI / 2); await duerme(640); this.entrando = false; this.sigue();
  },
  /** Retoma exactamente donde estaba. */
  sigue() {
    const d = Guardado.d, k = Guardado.ult === 'libre' ? 'libre' : 'mesa', m = Guardado[k]; if (m && m.fase !== 'cerrado' && this.defDe(m)) return this.mesa(this.defDe(m), m);
    this.retoma(); if (d.labor) return this.obra(d.labor.n, d.labor); if (d.paso && !d.fin) return this.final(); this.taller();
  },
  defDe: m => m.gen ? defGenerada(m.gen) : nivelDe(m.id),
  ev(retoque) { return { guarda: e => { if (!retoque) Guardado.guardaMesa(e); }, menu: () => this.menu(), visto: k => Guardado.visto(k), cerrado: (e, m) => this.cerrado(e, m) }; },
  mesa(def, est, retoque) { if (def.pz && !retoque && (!est || est.pz)) return this.puzle(def, est); this.limpia(); est = est || estadoNuevo(def, (Guardado.d.n = (Guardado.d.n || 1) + 1) * 7919 + def.id.length * 13 + capDe(def.id)); def = defPara(def, est); if (def.gen) est.gen = def.gen; Musica.lugar('mesa'); this.vista = new Mesa(this.raiz, def, est, this.ev(retoque), retoque); this.def = def; if (!retoque) Guardado.guardaMesa(est); },
  /** Un encargo que es un puzle. Al resolverlo, el vecino deja su material ya ordenado en el mueble. */
  puzle(def, est) {
    this.limpia(); est = est || this.conPuzle(def, (Guardado.d.n = (Guardado.d.n || 1) + 1) * 7919 + capDe(def.id)); this.def = def; Guardado.guardaMesa(est); Musica.lugar('mesa'); const cap = capDe(def.id);
    this.vista = new (Puzles.CLASE()[est.pz.t])(this.raiz, { pz: est.pz, j: est.pz.j, t: def.t, cap, tema: { '1.2': 1, '4.1': 0, '4.3': 2, '6.3': 3 }[def.id] || 0, guarda: j => { est.pz.j = j; Guardado.guardaMesa(est); }, visto: k => Guardado.visto(k), menu: () => this.menu(), fin: () => { this.coloca(est); if (OROS.includes(def.id) && !est.copia && !Guardado.d.oros.includes(def.id)) { Guardado.d.oros.push(def.id); est.oro = 1; } this.cerrado(est, { def }); } });
  },
  conPuzle(def, sem, copia) { const est = estadoNuevo(def, sem); est.pz = Puzles.nuevo(def.pz, sem, copia); if (copia) est.copia = 1; return est; },
  /** Deja cada pieza en su compartimento, como quedaría ordenada a mano. */
  coloca(est) { est.ps.forEach(p => { delete p.det; p.pend = 0; p.ap = 0; if (!p.ini) p.ini = [(p.i * 37 % 100) / 100, (p.i * 61 % 100) / 100]; if (p.en >= 0) return; const ci = est.cs.findIndex(c => cumple(p, c.pide)), c = est.cs[ci], k = c.tipo === 'carril' ? p.v : c.items.indexOf(null); c.items[k] = p.i; p.en = ci; }); est.vc = nivelDe(est.id).vuelcos || 1; if (est.pz) delete est.pz.j; },
  cerrado(est, m) {
    const def = m.def, ret = m.retoque; this.limpia(); this.vista = new Cierre(this.raiz, def, est, ret);
  },
  /** Tras un cajón siempre se vuelve al taller: allí espera lo que se acaba de ganar. */
  siguiente() { return { t: 'Llevarlo al taller', f: () => this.taller() }; },
  /** El calendario de retos y, desde él, cada reto. Nada caduca: los días pasados siguen ahí. */
  reto(q) { this.limpia(); Musica.lugar('taller'); this.vista = new Colcha(this.raiz, q); },
  juegaReto(d, n) {
    this.limpia(); Musica.lugar('mesa'); const pz = Reto.puzle(d, n), g_ = Reto.aMedias(d, n);
    this.vista = new (Puzles.CLASE()[pz.t])(this.raiz, { pz, j: g_, t: Reto.nombre(d), sub: `${mayus(Reto.fecha(d))}. ${Reto.NIVELES[n]}`, cap: d % 6 + 1, tema: d % 4, reto: [d, n], guarda: j => Reto.guarda(d, n, j), visto: k => Guardado.visto(k), menu: () => this.menu(), fin: () => this.reto({ d, hecho: n, era: Reto.logra(d, n) }) });
  },
  /** Una obra a medias nunca se pierde: si se abre otra, la primera espera en `aparte` y se retoma después. */
  claveObra: o => o.var ? 'v' + (o.key || '-' + o.n) : 'o' + o.n,
  aMedias(k) { const D = Guardado.d; return [D.labor, ...D.aparte].find(o => o && this.claveObra(o) === k); },
  retoma() { const D = Guardado.d; if (!D.labor && D.aparte.length) { D.labor = D.aparte.pop(); Guardado.guarda(); } },
  obra(n, est, variante) {
    const D = Guardado.d, k = est ? this.claveObra(est) : (variante ? 'v-' : 'o') + n; if (D.labor && this.claveObra(D.labor) !== k) { D.aparte.push(D.labor); D.labor = null; }
    est = this.aMedias(k) || est; D.aparte = D.aparte.filter(o => this.claveObra(o) !== k); if (est) D.labor = est; Guardado.guarda();
    this.limpia(); Musica.lugar('labor'); this.vista = new Labor(this.raiz, n, est, variante);
  },
  taller(panel) {
    this.retoma(); this.limpia(); this.vista = new Taller(this.raiz, panel);
    if (navigator.standalone === false && navigator.maxTouchPoints > 1 && window.top === window && !Guardado.visto('pestana')) Dialogo.aviso('Safari puede borrar el taller si pasas días sin entrar. Añádelo a la pantalla de inicio o guarda una copia en Ajustes.', 9000);
  },
  hojear(fin) { new Libro(fin); },
  final() { this.limpia(); Musica.lugar('final'); this.vista = new Final(this.raiz); },
  menu() {
    Dialogo.abre('Menú', [['Seguir', null, true], ...(this.vista instanceof Taller ? [['Salir a la calle', () => this.portada()]] : [...(this.vista instanceof Puzle && this.vista.q.reto ? [['Volver al calendario', () => this.reto({ d: this.vista.q.reto[0] })]] : []), ['Ir al taller', () => this.taller()]]), ['Ver cómo se hace', () => this.ayuda()], ['Ajustes', () => Dialogo.ajustes()]], this.vista instanceof Mesa ? this.vista.retoque ? 'El cajón sigue guardado como estaba.' : 'La mesa se queda como está.' : this.vista instanceof Puzle ? 'El puzle se queda como está.' : null);
  },
  ayuda() {
    if (this.vista instanceof Colcha) return Dialogo.abre('El reto de cada día', [['Entendido', null, true]], null, false, el('div', { class: 'ayudaP' }, ['Cada día hay un puzle nuevo, con tres dificultades. Con resolver una, coses el retal de ese día.', 'Puedes jugar los días que ya pasaron cuando quieras. Saltarte uno no quita nada.', 'Cada botón del retal es una dificultad resuelta.'].map(x => el('p', {}, x))));
    if (this.vista instanceof Puzle) return this.vista.ayuda();
    const l = [['Mover', this.vista && this.vista.retoque ? 'Toca una pieza y después su sitio. También puedes mantener el dedo encima y arrastrarla.' : 'Arrastra una pieza, o tócala y toca su sitio. ' + (Avance.util('pinzas') ? ' Con las pinzas puedes tocar varias y enviarlas juntas.' : '')], ['Mirar de cerca', 'Mantén el dedo sobre una pieza.'], ['Repasar', 'Con la mesa vacía, pasa el dedo por el cajón: lo torcido se endereza.'], ['Si una pieza asoma', 'Va en otro sitio. Muévela cuando quieras.'], ['Cerrar', 'Empuja el tirador hacia el mueble, o tócalo.'], ['Lámpara', 'Da una pista. Úsala cuando quieras.']];
    Dialogo.abre('Cómo se hace', [['Entendido', null, true]], null, false, el('div', { style: 'display:grid;gap:10px' }, l.map(([a, b]) => el('p', {}, el('b', {}, a + '. '), b))));
  },
};
App.monta();
/* Instalado en la pantalla de inicio: pide que la partida no se borre y guarda el juego para abrirlo sin conexión. */
if (window.top === window && location.protocol.startsWith('http')) {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* no disponible */ }
  if ('serviceWorker' in navigator) addEventListener('load', async () => {
    try { await navigator.serviceWorker.register('sin-conexion.js'); await navigator.serviceWorker.ready; const c = await caches.open('taller-alicia-3'); const l = ['./', './index.html', ...$$('script[src],link[rel=manifest],link[rel=icon],link[rel=apple-touch-icon],link[rel=stylesheet][href^="css"]').map(n => n.src || n.href)]; /* de uno en uno: si un archivo falla, se reintenta sin perder los demás */ await Promise.all(l.map(async u => { for (let i = 0; i < 4; i++) { try { return await c.add(u); } catch (e) { await new Promise(s => setTimeout(s, 700 * (i + 1))); } } })); } catch (e) { /* sin copia local */ }
  });
}
