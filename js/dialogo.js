'use strict';
/* Diálogos propios: menú, ajustes, copias y rótulos. */
const Dialogo = {
  n: null,
  cierra() { if (this.n) { this.n.remove(); this.n = null; } },
  /** botones: [texto, acción, principal?]. Sin `fijo`, tocar fuera cierra. */
  abre(titulo, botones, texto, fijo, extra) {
    this.cierra(); const antes = document.activeElement;
    const h = el('div', { class: 'hoja', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo }, el('h2', {}, titulo), texto ? el('p', {}, texto) : null, extra || null, botones.map(([t, f, p]) => el('button', { class: 'bt' + (p ? ' pral' : ''), onclick: () => { Sonido.despierta(); Sonido.material('tic'); this.cierra(); f && f(); } }, t)));
    this.n = el('div', { class: 'velo', onclick: e => { if (e.target === this.n && !fijo) { this.cierra(); antes && antes.focus && antes.focus(); } }, onkeydown: e => { if (e.key === 'Escape' && !fijo) this.cierra(); } }, h);
    $('#capas').append(this.n); FX.entra(h); (h.querySelector('input,textarea') || h.querySelector('button'))?.focus({ preventScroll: true }); return h;
  },
  aviso(t, ms = 3200) { const n = el('div', { class: 'aviso', role: 'status' }, t); $('#capas').append(n); FX.entra(n); setTimeout(() => n.remove(), ms); },
  /** Escribir un rótulo viendo la cinta tal como va a quedar. */
  escribe(titulo, valor, hecho, max = 20) {
    const cin = el('span', { class: 'cinta' }, valor || ' '), i = el('input', { type: 'text', id: 'campo-rotulo', maxlength: max, value: valor, autocomplete: 'off', 'aria-label': titulo, oninput: () => { cin.textContent = i.value || ' '; Sonido.material('imprime'); }, onkeydown: e => { if (e.key === 'Enter') { this.cierra(); hecho(i.value.trim()); } } });
    this.abre(titulo, [['Imprimir', () => hecho(i.value.trim()), true], ['Cancelar', null]], null, false, el('div', {}, el('div', { class: 'previa' }, cin), i));
  },
  ajustes(volver) {
    const sw = (k, t, on, off) => { const i = el('input', { type: 'checkbox', id: 'aj-' + k, onchange: () => { Ajuste[k] = i.checked ? on : off; Sonido.volumen(); App.aplicaAjustes(); Guardado.guarda(); Sonido.material('tic'); } }); i.checked = !!Ajuste[k]; return el('label', { class: 'sw' }, t, i); };
    this.abre('Ajustes', [['Guardar copia', () => this.copia()], ['Recuperar copia', () => this.recupera()], ['Empezar de nuevo', () => this.deNuevo()], ['Volver', volver, true]], null, false, el('div', {},
      sw('materiales', 'Sonido de los materiales', 1, 0), sw('notas', 'Notas', 1, 0), sw('fondo', 'Música de fondo', 1, 0), sw('calma', 'Movimiento reducido, sin efectos', true, false), sw('marcas', 'Marcas de color', true, false), sw('letra', 'Letra más grande', true, false), navigator.vibrate ? sw('vibra', 'Vibración', true, false) : null, el('p', {}, 'Si no oyes nada, sube el volumen y comprueba que el modo silencio está quitado.')));
  },
  copia() {
    const t = Guardado.exporta(), a = el('textarea', { readonly: true, id: 'copia', 'aria-label': 'Código de la copia' }); a.value = t;
    this.abre('Copia de tu taller', [['Copiar el código', async () => { try { await navigator.clipboard.writeText(t); this.aviso('Código copiado'); } catch (e) { this.copia(); this.aviso('Selecciona el texto y cópialo a mano'); } }, true], ['Volver', null]], 'Pégalo en una nota. Sirve para recuperar el taller en este iPad o en otro dispositivo.', false, a); a.select();
  },
  recupera() { const a = el('textarea', { id: 'copia-in', 'aria-label': 'Pega aquí el código' }); this.abre('Recuperar una copia', [['Recuperar', () => { if (Guardado.importa(a.value)) { if (Guardado.puede) return location.reload(); Object.assign(Ajuste, Guardado.d.ajustes); App.aplicaAjustes(); App.portada(); this.aviso('Taller recuperado. Aquí no se puede guardar: durará hasta que cierres.', 6000); } else this.aviso('Ese código no es una copia del taller. Pégalo entero.'); }, true], ['Cancelar', null]], 'Pega el código que guardaste. Sustituye al taller actual.', false, a); },
  deNuevo() { this.abre('Empezar de nuevo', [['Cancelar', null, true], ['Continuar', () => this.abre('¿Vaciar el taller?', [['Vaciar el taller', () => { Guardado.borra(); location.reload(); }], ['Guardar antes una copia', () => this.copia()], ['No, dejarlo como está', null, true]], 'Se pierden todos los cajones y las obras. No se puede deshacer.')]], 'Vas a vaciar el taller entero: los cajones, las obras y tus cajas.'); },
};
