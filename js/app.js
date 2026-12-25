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

  portada() {
    this.limpia(); const r = azar(5), sueltas = [{ m: 'botón', color: 'rojo', agujeros: 4 }, { m: 'cuenta', color: 'azul', forma: 'lágrima' }, { m: 'ovillo', color: 'amarillo' }, { m: 'washi', color: 'morado', estampado: 'topos' }, { m: 'recorte', silueta: 'estrella', color: 'verde', tono: 1, estampado: 'rayas' }, { m: 'botón', color: 'blanco', forma: 'flor', agujeros: 2 }, { m: 'pincel', punta: 'plana', color: 'verde', corto: 1 }, { m: 'cuenta', color: 'rojo', forma: 'redonda', sup: 'facetada' }, { m: 'tubo', color: 'azul', corto: 1 }, { m: 'papel', motivo: 'dedal', color: 'amarillo', estampado: 'vichy' }];
    const b = el('button', { class: 'cajaP', 'aria-label': 'Abrir el taller de Alicia', onclick: () => this.entra(b) }, el('span', {}, 'El taller de', el('strong', {}, 'Alicia'))); b.insertAdjacentHTML('afterbegin', CAJA);
    const fl = sueltas.map((p, i) => { const a = i / sueltas.length * 6.283 + .3, n = el('div', { class: 'flota', svg: svgPieza(p), style: `left:calc(50% + ${Math.cos(a) * 43}% - var(--u)*30);top:calc(50% + ${Math.sin(a) * 41}% - var(--u)*30);rotate:${r.ent(50) - 25}deg` }); FX.entra(n, 120 + i * 60); return n; });
    const casa = navigator.standalone === false && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && !Object.keys(Guardado.d.cajones).length && window.top === window;
    this.raiz.append(this.po = el('div', { class: 'escena portada' }, el('div', { class: 'tapete' }), fl, b, casa ? el('footer', {}, 'Para tenerlo a mano: Compartir y «Añadir a pantalla de inicio».') : null)); FX.entra(b);
  },
  async entra(b) {
    if (this.entrando) return; this.entrando = true; Sonido.despierta(); await duerme(60); Sonido.material('suelta'); Sonido.acorde(); const r = b.getBoundingClientRect(); FX._an(b, [{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'scale(.9,1.16)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    FX.fiesta({ left: r.left + r.width * .2, top: r.top + r.height * .3, width: r.width * .6, height: 8 }, COLORES.flatMap(c => [tinte(FAM[c].t[0]).b, tinte(FAM[c].t[0]).l]), 1.4, 90, -Math.PI / 2); await duerme(620); this.entrando = false; this.sigue();
  },
  /** Retoma exactamente donde estaba. */
  sigue() {
    const d = Guardado.d, k = Guardado.ult === 'libre' ? 'libre' : 'mesa', m = Guardado[k]; if (m && m.fase !== 'cerrado' && this.defDe(m)) return this.mesa(this.defDe(m), m);
    this.retoma(); if (d.labor) return this.obra(d.labor.n, d.labor); if (!Object.keys(d.cajones).length) return this.mesa(NIVELES[0]); if (d.paso && !d.fin) return this.final(); this.taller();
  },
  defDe: m => m.gen ? defGenerada(m.gen) : nivelDe(m.id),
  ev(retoque) { return { guarda: e => { if (!retoque) Guardado.guardaMesa(e); }, menu: () => this.menu(), visto: k => Guardado.visto(k), cerrado: (e, m) => this.cerrado(e, m) }; },
  mesa(def, est, retoque) { this.limpia(); est = est || estadoNuevo(def, (Guardado.d.n = (Guardado.d.n || 1) + 1) * 7919 + def.id.length * 13 + capDe(def.id)); if (def.gen) est.gen = def.gen; this.vista = new Mesa(this.raiz, def, est, this.ev(retoque), retoque); this.def = def; if (!retoque) Guardado.guardaMesa(est); },
  cerrado(est, m) {
    const def = m.def, ret = m.retoque; this.limpia(); this.vista = new Cierre(this.raiz, def, est, ret);
  },
  /** Qué viene después de un cajón de la campaña. */
  siguiente(id) { const n = capDe(id), l = NIVELES.filter(x => capDe(x.id) === n), f = l.find(x => !Guardado.cerrado(x.id)); if (f) return { t: 'Siguiente cajón', f: () => this.mesa(f) }; if (n === 6) return { t: 'Ir al taller', f: () => { Guardado.d.paso = Guardado.d.paso || 1; Guardado.guarda(); this.final(); } }; if (!Guardado.d.obras[n]) return { t: 'Hacer la obra', f: () => this.obra(n) }; return { t: 'Ir al taller', f: () => this.taller() }; },
  /** Una obra a medias nunca se pierde: si se abre otra, la primera espera en `aparte` y se retoma después. */
  claveObra: o => o.var ? 'v' + (o.key || '-' + o.n) : 'o' + o.n,
  aMedias(k) { const D = Guardado.d; return [D.labor, ...D.aparte].find(o => o && this.claveObra(o) === k); },
  retoma() { const D = Guardado.d; if (!D.labor && D.aparte.length) { D.labor = D.aparte.pop(); Guardado.guarda(); } },
  obra(n, est, variante) {
    const D = Guardado.d, k = est ? this.claveObra(est) : (variante ? 'v-' : 'o') + n; if (D.labor && this.claveObra(D.labor) !== k) { D.aparte.push(D.labor); D.labor = null; }
    est = this.aMedias(k) || est; D.aparte = D.aparte.filter(o => this.claveObra(o) !== k); if (est) D.labor = est; Guardado.guarda();
    this.limpia(); this.vista = new Labor(this.raiz, n, est, variante);
  },
  taller(panel) {
    this.retoma(); this.limpia(); this.vista = new Taller(this.raiz, panel);
    if (navigator.standalone === false && navigator.maxTouchPoints > 1 && window.top === window && !Guardado.visto('pestana')) Dialogo.aviso('Safari puede borrar el taller si pasas días sin entrar. Añádelo a la pantalla de inicio o guarda una copia en Ajustes.', 9000);
  },
  hojear(fin) { new Libro(fin); },
  final() { this.limpia(); this.vista = new Final(this.raiz); },
  menu() {
    Dialogo.abre('Menú', [['Seguir', null, true], ...(this.vista instanceof Taller ? [] : [['Ir al taller', () => this.taller()]]), ['Ver cómo se hace', () => this.ayuda()], ['Ajustes', () => Dialogo.ajustes()]], this.vista instanceof Mesa ? this.vista.retoque ? 'El cajón sigue guardado como estaba.' : 'La mesa se queda como está.' : null);
  },
  ayuda() {
    const l = [['Mover', this.vista && this.vista.retoque ? 'Toca una pieza y después su sitio. También puedes mantener el dedo encima y arrastrarla.' : 'Arrastra una pieza, o tócala y toca su sitio. Puedes tocar varias y enviarlas juntas.'], ['Mirar de cerca', 'Mantén el dedo sobre una pieza.'], ['Repasar', 'Con la mesa vacía, pasa el dedo por el cajón: lo torcido se endereza.'], ['Si una pieza asoma', 'Va en otro sitio. Muévela cuando quieras.'], ['Cerrar', 'Empuja el tirador hacia el mueble, o tócalo.'], ['Lámpara', 'Da una pista. Úsala cuando quieras.']];
    Dialogo.abre('Cómo se hace', [['Entendido', null, true]], null, false, el('div', { style: 'display:grid;gap:10px' }, l.map(([a, b]) => el('p', {}, el('b', {}, a + '. '), b))));
  },
};
App.monta();
/* Instalado en la pantalla de inicio: pide que la partida no se borre y guarda el juego para abrirlo sin conexión. */
if (window.top === window && location.protocol.startsWith('http')) {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* no disponible */ }
  if ('serviceWorker' in navigator) addEventListener('load', async () => {
    try { await navigator.serviceWorker.register('sin-conexion.js'); await navigator.serviceWorker.ready; const c = await caches.open('taller-alicia-1'); await c.addAll(['./', './index.html', ...$$('script[src],link[rel=manifest],link[rel=icon],link[rel=apple-touch-icon],link[rel=stylesheet][href^="css"]').map(n => n.src || n.href)]); } catch (e) { /* sin copia local */ }
  });
}
