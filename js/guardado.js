'use strict';
/* La partida vive en este navegador, con versión y una copia anterior. */
const VACIO = () => ({ v: 1, cajones: {}, curso: null, obras: {}, variantes: [], aparte: [], sitios: {}, vistos: {}, propios: [], ajustes: {}, tarro: [], puestas: [], fin: 0, paso: 0, n: 1, vistoP: 0, oros: [], emisora: 0, retos: {}, retoM: {} });
const Guardado = {
  K: 'taller-alicia', d: VACIO(), mesa: null, libre: null, ult: null, puede: true, recuperado: false, mudo: false,
  _lee(k) { try { const t = localStorage.getItem(this.K + k); if (!t) return null; const o = JSON.parse(t); return o && o.v === 1 ? o : null; } catch (e) { return undefined; } },
  /** Una partida de antes de que el taller creciera entra con todo lo que ya le corresponde. */
  _una(e) { if (e && e.id === '2.2' && e.cs) { e.cs.forEach(c => { c.b = 0; }); e.b = 0; } return e; },
  _al(d) { if (d.cajones) this._una(d.cajones['2.2']); return Object.assign(VACIO(), d, d.vistoP == null ? { vistoP: 0 } : null); },
  carga() {
    try { localStorage.setItem(this.K + '-t', '1'); localStorage.removeItem(this.K + '-t'); } catch (e) { this.puede = false; }
    let d = this._lee(''); if (!d) { const a = this._lee('-ant'); if (a) { d = a; this.recuperado = true; } }
    if (d) this.d = this._al(d);
    for (const k of ['mesa', 'libre']) try { const m = JSON.parse(localStorage.getItem(`${this.K}-${k}`) || 'null'); if (m && m.ps && m.cs) this[k] = this._una(m); } catch (e) { this[k] = null; }
    try { this.ult = localStorage.getItem(this.K + '-ult'); } catch (e) { /* sin guardado */ }
    Object.assign(Ajuste, this.d.ajustes);
    addEventListener('storage', e => { if (e.key === this.K + '-dueno' && e.newValue !== this.yo) { this.mudo = true; Dialogo.abre('El taller está abierto en otra pestaña', [['Seguir aquí', () => location.reload(), true]], 'Así no se pisa lo que haces en ninguna de las dos.', true); } });
    this.yo = String(performance.now()) + Math.random(); try { localStorage.setItem(this.K + '-dueno', this.yo); } catch (e) { /* sin guardado */ }
  },
  guarda(copia) {
    if (this.mudo) return; this.d.ajustes = { ...Ajuste };
    try { if (copia) { const t = localStorage.getItem(this.K); if (t) localStorage.setItem(this.K + '-ant', t); } localStorage.setItem(this.K, JSON.stringify(this.d)); } catch (e) { this.puede = false; }
  },
  /** Dos mesas a la vez: la de la campaña y la libre (cajas nuevas y copias). Ninguna pisa a la otra. */
  guardaMesa(est, k = est && (est.gen || est.copia) ? 'libre' : 'mesa') { this[k] = est; this.ult = est ? k : null; if (this.mudo) return; try { est ? localStorage.setItem(`${this.K}-${k}`, JSON.stringify(est)) : localStorage.removeItem(`${this.K}-${k}`); localStorage.setItem(this.K + '-ult', this.ult || ''); } catch (e) { this.puede = false; } },
  exporta() { return btoa(unescape(encodeURIComponent(JSON.stringify({ d: this.d, m: this.mesa || null, l: this.libre || null })))); },
  importa(t) { try { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!o.d || o.d.v !== 1) return false; this.d = this._al(o.d); this.guarda(true); this.guardaMesa(this._una(o.l) || null, 'libre'); this.guardaMesa(this._una(o.m) || null, 'mesa'); return true; } catch (e) { return false; } },
  borra() { for (const k of ['', '-ant', '-mesa', '-libre', '-ult']) try { localStorage.removeItem(this.K + k); } catch (e) { /* nada que borrar */ } this.mudo = true; },
  visto(k) { if (this.d.vistos[k]) return true; this.d.vistos[k] = 1; this.guarda(); return false; },
  cerrado(id) { return !!this.d.cajones[id]; },
  capCompleto(n) { return NIVELES.filter(x => capDe(x.id) === n).every(x => this.cerrado(x.id)); },
};
