import { topicLevel, sectionStats } from '../runtime.js';
import { GRAMMAR, HOEREN_CAN, SCHREIBEN_CAN } from '../runtime.js';
import { SECTIONS } from '../runtime.js';
import { h } from '../ui.js';
import { metroLine, lineBadge, legend, LINES } from '../lines.js';

export function renderWG(app) {
  app.append(
    h('header', { class: 'page-head' },
      h('h1', {}, 'Vocabulario y gramática'),
      h('p', {}, 'Wortschatz und Grammatik: zwei Linien, die sich ergänzen.'), legend()),
    h('div', { class: 'network' },
      metroLine('V', SECTIONS.map((s) => {
        const st = sectionStats(s.id);
        return { label: s.title, sub: `${s.sub}. ${st.solid} von ${st.total} Wörtern sicher.`, level: topicLevel('vocab:' + s.id), href: `#/vocabulario/erkennen/${s.id}` };
      })),
      metroLine('G', GRAMMAR.map((g) => ({ label: g.es, sub: g.de, level: topicLevel(g.id), href: `#/gramatica/${g.id}` })))),
    h('p', { class: 'center' }, h('a', { class: 'btn', href: '#/vocabulario' }, 'Alle Übungsformen für Vokabeln')),
  );
}

function soon(app, id, cans, text) {
  const L = LINES[id];
  app.append(
    h('header', { class: 'page-head' }, h('h1', {}, lineBadge(id, 'big'), L.es), h('p', {}, L.de)),
    h('section', { class: 'panel' },
      h('h2', {}, 'Du kannst …'),
      h('ul', {}, cans.map((c) => h('li', {}, c.text)))),
    h('section', { class: 'panel soon' },
      h('h2', {}, 'Próximamente ', h('span', { class: 'de-sub' }, 'Kommt bald')),
      h('p', {}, text)),
  );
}

export const renderHoeren = (app) => soon(app, 'H', HOEREN_CAN,
  'Hier kommen kurze Hörtexte (Sprachnachrichten, Ansagen, Gespräche) mit Aufgaben in drei Stufen: erst das Thema erfassen, dann gezielt Informationen und Details heraushören. Jeder Text lässt sich langsam und in normalem Tempo abspielen.');

export const renderSchreiben = (app) => soon(app, 'T', SCHREIBEN_CAN,
  'Hier kommen kleine Schreibaufgaben zu je einem Thema, mit Redemittel-Kasten und Checkliste zum Selbst-Überprüfen.');
