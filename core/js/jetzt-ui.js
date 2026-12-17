// „Jetzt üben“, Anzeige: Block am Ende einer Übung („Weiter: …“) und Start der Runde. Logik in jetzt.js.
import { h } from './ui.js';
import { lineBadge } from './lines.js';
import { planTracker, buildPlan } from './runtime.js';

/** Route #/jetzt: Plan bauen und den ersten Schritt öffnen */
export function start() { location.replace(planTracker.start(buildPlan())); }
export const sync = (hash) => planTracker.sync(hash);
export { buildPlan };

/** Block für die Ergebnisseite eines Schritts (leeres Fragment, wenn keine Runde läuft, damit append() nichts ausgibt). */
export function footer() {
  const p = planTracker.progress(location.hash);
  if (!p) return document.createDocumentFragment();
  if (p.done) return h('section', { class: 'panel jetzt-next done' }, h('p', {}, h('b', {}, '¡Ronda terminada!'), ' Deine Übungsrunde für heute ist geschafft.'), h('a', { class: 'btn primary', href: '#/' }, 'Zur Startseite'));
  return h('section', { class: 'panel jetzt-next' },
    h('p', { class: 'jetzt-step' }, `Jetzt üben: Schritt ${p.index + 1} von ${p.total} geschafft`),
    h('a', { class: 'btn primary block', href: p.next.href }, lineBadge(p.next.line, 'small'), `Weiter: ${p.next.label} ›`),
    h('a', { class: 'jetzt-stop', href: '#/' }, 'Für heute reicht es'));
}
