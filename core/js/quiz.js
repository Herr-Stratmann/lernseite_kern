// Gemeinsamer Rahmen für Übungsrunden („Fokus-Modus“, siehe DESIGN.md):
//  - Leiste unten ausgeblendet, oben ein Kopf mit ✕, Titel, Zähler und Schritt-Fortschritt
//  - eine feste Aktionsleiste unten rechts (Prüfen / Weiß ich nicht / Weiter) an immer derselben Stelle
// Genutzt von Grammatik-Übungen, Vokabeln, Hören und Check-in (Ansichten, Schritt 6).
import { h, fill } from './ui.js';
import { lineBadge } from './lines.js';

export const enterFocus = () => document.body.classList.add('focus');
export const exitFocus = () => document.body.classList.remove('focus');

/**
 * Kopf einer Übungsrunde.
 * @param {object} o
 * @param {string} o.back      Ziel des ✕
 * @param {string} o.backLabel Bildschirmleser-Text für das ✕, z. B. „Übung beenden“
 * @param {string} o.line      Linien-Kürzel H/V/G/T (Badge vor dem Titel)
 * @param {string} o.title     z. B. „Los adjetivos · Paso 2 Practicar“
 * @param {string} o.counter   z. B. „Aufgabe 4 von 8“ oder „Noch einmal“
 * @param {Array<'ok'|'hint'|'bad'|'peek'|null>} o.results  Ergebnis je Schritt (erster Versuch), null = offen
 * @param {number} o.current   Index des aktuellen Schritts (-1 = keiner hervorgehoben)
 * @param {number} [o.xp]      in dieser Runde gesammelte XP (Anzeige rechts), weglassen = keine Anzeige
 */
export function quizHead({ back, backLabel = 'Übung beenden', line, title, counter, results, current = -1, xp = null }) {
  const LABEL = { ok: 'richtig', hint: 'fast richtig', bad: 'falsch', peek: 'Beispiel angesehen' };
  return h('header', { class: 'quiz-head' },
    h('a', { class: 'quiz-close', href: back, 'aria-label': backLabel, title: backLabel },
      h('span', { 'aria-hidden': 'true', html: '<svg viewBox="0 0 18 18" width="18" height="18"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>' })),
    h('div', { class: 'quiz-meta' },
      h('p', { class: 'quiz-title' }, line ? lineBadge(line, 'small') : null, h('b', {}, title), h('span', { class: 'quiz-count' }, counter)),
      h('ol', { class: 'quiz-steps', style: `--n:${results.length}`, 'aria-label': `Fortschritt: ${results.filter(Boolean).length} von ${results.length} erledigt` },
        results.map((r, i) => h('li', { class: (r || '') + (i === current ? ' now' : ''), title: r ? LABEL[r] : '' },
          h('span', { class: 'visually-hidden' }, `Schritt ${i + 1}: ${r ? LABEL[r] : i === current ? 'aktuell' : 'offen'}`))))),
    xp != null ? h('span', { class: 'quiz-xp', 'aria-label': `${xp} XP in dieser Runde` }, `+${xp} XP`) : null,
  );
}

/**
 * Feste Aktionsleiste unten. set(...knoten) ersetzt die Knöpfe rechts; lead(...knoten) setzt einen
 * dauerhaften Bereich links (z. B. „Nochmal hören“), der bei set() erhalten bleibt. Leere Leiste ist unsichtbar.
 */
export function actionBar() {
  const el = h('div', { class: 'actionbar', role: 'group', 'aria-label': 'Aktionen' });
  const leadBox = h('div', { class: 'actionbar-lead' });
  const inner = h('div', { class: 'actionbar-in' });
  el.append(h('div', { class: 'actionbar-wrap' }, leadBox, inner));
  const update = () => el.classList.toggle('empty', !inner.children.length && !leadBox.children.length);
  update();
  return {
    el,
    set: (...nodes) => { fill(inner, ...nodes); update(); },
    lead: (...nodes) => { fill(leadBox, ...nodes); update(); },
  };
}

/**
 * Holt die Aktionsknöpfe einer Aufgabe aus dem Aufgabenkörper:
 * alle direkten .row-Zeilen (werden entfernt) und .btn-Knöpfe in .typed-Zeilen.
 * Gibt die Knöpfe in Dokumentreihenfolge zurück (Prüfen zuerst).
 */
export function liftActions(body) {
  const out = [];
  for (const row of [...body.querySelectorAll(':scope > .row:not(.space)')]) {
    if (![...row.children].every((c) => c.matches('button, a.btn, label.btn'))) continue;
    out.push(...row.children);
    row.remove();
  }
  for (const b of [...body.querySelectorAll(':scope > .typed > .btn')]) { out.push(b); }
  return out;
}

/**
 * Knopf „Weiter“ für die Aktionsleiste.
 * Er bekommt nach dem Prüfen den Fokus. Wurde mit Enter geprüft, würde derselbe Tastendruck ihn sofort
 * auslösen und die Rückmeldung überspringen. Deshalb zählen Tastatur-Klicks (e.detail === 0) erst nach 400 ms.
 */
export function nextButton(label, onclick) {
  const born = Date.now();
  return h('button', { class: 'btn primary', type: 'button', onclick: (e) => { if (e.detail === 0 && Date.now() - born < 400) return; onclick(e); } }, label);
}
