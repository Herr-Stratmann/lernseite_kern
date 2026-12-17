// „Mis errores“: Übersicht über die gemerkten Fehler aus den Grammatikübungen.
// Die Runde selbst läuft in practice.js (#/ejercicios/errores).
import { dayNum } from '../runtime.js';
import { errorList, errorCounts, labelOf, answerOf } from '../runtime.js';
import { grammarById } from '../runtime.js';
import { h } from '../ui.js';
import { lineBadge } from '../lines.js';

const dueText = (due) => {
  const d = due - dayNum();
  return d <= 0 ? 'heute fällig' : d === 1 ? 'morgen' : `in ${d} Tagen`;
};

export function render(app) {
  const { open, due, fixed } = errorCounts();
  const list = errorList();
  const byTopic = new Map();
  list.forEach((e) => { if (!byTopic.has(e.topic)) byTopic.set(e.topic, []); byTopic.get(e.topic).push(e); });

  app.append(
    h('nav', { class: 'crumbs' }, h('a', { href: '#/gramatica' }, lineBadge('G', 'small'), 'Gramática')),
    h('header', { class: 'page-head' },
      h('h1', {}, 'Mis errores ', h('span', { class: 'de-sub' }, 'Aus Fehlern lernen')),
      h('p', {}, 'Ein Fehler ist Übungsstoff, kein Problem. Was in den Grammatikübungen falsch war, landet hier und wird nach 1, 3 und 7 Tagen wieder abgefragt. ',
        'Dazu kommt jedes Mal ein neuer Satz zur selben Regel, damit du die Regel kannst und nicht nur den einen Satz. Wenn du es dreimal an verschiedenen Tagen richtig hast, ist der Fehler überwunden.')),
    h('section', { class: 'panel err-stats' },
      h('div', { class: 'score' }, h('span', { class: 'score-num' }, due), h('div', {}, h('b', {}, 'heute fällig'), h('small', {}, 'zum Wiederholen'))),
      h('div', { class: 'score' }, h('span', { class: 'score-num' }, open), h('div', {}, h('b', {}, 'gemerkt'), h('small', {}, 'noch nicht überwunden'))),
      h('div', { class: 'score' }, h('span', { class: 'score-num' }, fixed), h('div', {}, h('b', {}, 'überwunden'), h('small', {}, 'insgesamt')))),
    due
      ? h('a', { class: 'btn primary block', href: '#/ejercicios/errores' }, `${due} Fehler wiederholen (+5 XP Bonus je fällige Aufgabe)`)
      : open
        ? h('div', { class: 'panel' }, h('p', {}, 'Heute ist nichts fällig. Du kannst trotzdem üben, das ändert die Abstände nicht.'), h('a', { class: 'btn', href: '#/ejercicios/errores/alle' }, 'Trotzdem üben'))
        : h('div', { class: 'panel' }, h('p', {}, h('b', {}, 'Noch keine Fehler gemerkt.'), ' Sobald du in einer Grammatikübung etwas falsch hast, steht es hier. Bis dahin hilft die gemischte Wiederholung.'),
            h('a', { class: 'btn', href: '#/ejercicios/mezcla' }, 'Mezcla starten')),
    ...[...byTopic].map(([topic, items]) => {
      const g = grammarById(topic);
      return h('section', { class: 'panel err-group' },
        h('h2', {}, g ? g.es : topic, ' ', g ? h('a', { class: 'tag', href: `#/gramatica/${topic}` }, 'Regel ansehen') : null),
        h('ul', { class: 'err-list' }, items.map((e) => h('li', { class: 'err-item' },
          h('span', { class: 'err-q' }, labelOf(e.it)),
          h('span', { class: 'err-a' }, answerOf(e.it)),
          h('span', { class: 'err-meta' },
            h('span', { class: 'err-dots', role: 'img', 'aria-label': `${e.b} von 3 Wiederholungen geschafft` },
              [0, 1, 2].map((k) => h('i', { class: k < e.b ? 'on' : '' }))),
            h('span', {}, dueText(e.due)))))));
    }),
  );
}
