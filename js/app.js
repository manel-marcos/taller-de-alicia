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

  /** La portada es la fachada del taller: cambia con la partida, y se entra por la puerta. */
  portada() {
    this.limpia(); const esc = el('div', { class: 'escena portada' }); this.raiz.append(this.po = esc); const pinta = () => {
      const b = this.raiz.getBoundingClientRect(), u = Math.min(b.width / 360, b.height / 560), W = b.width / u, H = b.height / u, F = fachada(W, H, Avance.vistos()); esc.style.setProperty('--u', u + 'px');
      const p = el('button', { class: 'puerta', 'aria-label': 'Abrir el taller de Alicia', style: `left:${F.px * u}px;top:${F.py * u}px;width:${F.pw * u}px;height:${F.ph * u}px`, svg: F.puerta, onclick: () => this.entra(p) }), n = Avance.nivel(Avance.vistos());
      const casa = navigator.standalone === false && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && !Object.keys(Guardado.d.cajones).length && window.top === window;
      esc.replaceChildren(el('div', { class: 'fachada', svg: `<svg viewBox="0 0 ${r1(W)} ${r1(H)}" preserveAspectRatio="none" aria-hidden="true">${F.fondo}</svg>` }), ...F.vivos.map(([x, y, w, h, cl, svg, est]) => el('i', { class: cl, 'aria-hidden': 'true', style: `left:${x * u}px;top:${y * u}px;width:${w * u}px;height:${h * u}px;${est || ''}`, svg })), el('div', { class: 'letrero', style: `left:${F.lx * u}px;top:${F.ly * u}px;width:${F.lw * u}px;height:${F.lh * u}px` }, el('span', {}, 'El taller de'), el('strong', {}, 'Alicia')), p, el('footer', {}, casa ? 'Para tenerlo a mano: Compartir y «Añadir a pantalla de inicio».' : n > 1 ? `Nivel ${n}, ${Avance.rango(n)}. Toca la puerta para entrar` : 'Toca la puerta para entrar'));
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
  mesa(def, est, retoque) { this.limpia(); est = est || estadoNuevo(def, (Guardado.d.n = (Guardado.d.n || 1) + 1) * 7919 + def.id.length * 13 + capDe(def.id)); if (def.gen) est.gen = def.gen; Musica.lugar('mesa'); this.vista = new Mesa(this.raiz, def, est, this.ev(retoque), retoque); this.def = def; if (!retoque) Guardado.guardaMesa(est); },
  cerrado(est, m) {
    const def = m.def, ret = m.retoque; this.limpia(); this.vista = new Cierre(this.raiz, def, est, ret);
  },
  /** Tras un cajón siempre se vuelve al taller: allí espera lo que se acaba de ganar. */
  siguiente() { return { t: 'Llevarlo al taller', f: () => this.taller() }; },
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
    Dialogo.abre('Menú', [['Seguir', null, true], ...(this.vista instanceof Taller ? [['Salir a la calle', () => this.portada()]] : [['Ir al taller', () => this.taller()]]), ['Ver cómo se hace', () => this.ayuda()], ['Ajustes', () => Dialogo.ajustes()]], this.vista instanceof Mesa ? this.vista.retoque ? 'El cajón sigue guardado como estaba.' : 'La mesa se queda como está.' : null);
  },
  ayuda() {
    const l = [['Mover', this.vista && this.vista.retoque ? 'Toca una pieza y después su sitio. También puedes mantener el dedo encima y arrastrarla.' : 'Arrastra una pieza, o tócala y toca su sitio. ' + (Avance.util('pinzas') ? ' Con las pinzas puedes tocar varias y enviarlas juntas.' : '')], ['Mirar de cerca', 'Mantén el dedo sobre una pieza.'], ['Repasar', 'Con la mesa vacía, pasa el dedo por el cajón: lo torcido se endereza.'], ['Si una pieza asoma', 'Va en otro sitio. Muévela cuando quieras.'], ['Cerrar', 'Empuja el tirador hacia el mueble, o tócalo.'], ['Lámpara', 'Da una pista. Úsala cuando quieras.']];
    Dialogo.abre('Cómo se hace', [['Entendido', null, true]], null, false, el('div', { style: 'display:grid;gap:10px' }, l.map(([a, b]) => el('p', {}, el('b', {}, a + '. '), b))));
  },
};
App.monta();
/* Instalado en la pantalla de inicio: pide que la partida no se borre y guarda el juego para abrirlo sin conexión. */
if (window.top === window && location.protocol.startsWith('http')) {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* no disponible */ }
  if ('serviceWorker' in navigator) addEventListener('load', async () => {
    try { await navigator.serviceWorker.register('sin-conexion.js'); await navigator.serviceWorker.ready; const c = await caches.open('taller-alicia-2'); await c.addAll(['./', './index.html', ...$$('script[src],link[rel=manifest],link[rel=icon],link[rel=apple-touch-icon],link[rel=stylesheet][href^="css"]').map(n => n.src || n.href)]); } catch (e) { /* sin copia local */ }
  });
}
