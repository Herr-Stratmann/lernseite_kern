// Startseite (Variante A, siehe DESIGN.md): Anzeigetafel, fällige Vokabeln, vier Linien-Karten.
// Das vollständige Liniennetz mit allen Stationen und „kann ich“-Häkchen liegt unter #/red.
import { textArea, feature, state, topicLevel, dueCount, sectionStats, needsSave, weekSummary, text } from '../runtime.js';
import { GRAMMAR } from '../runtime.js';
import { SECTIONS } from '../runtime.js';
import { TEXTS } from '../runtime.js';
import { TASKS } from '../runtime.js';
import { h } from '../ui.js';
import { recommendations } from '../runtime.js';
import { errorCounts } from '../runtime.js';
import { buildPlan } from '../jetzt-ui.js';
import { metroLine, lineBadge, legend, LINES } from '../lines.js';

/** Kennzahlen je Linie für die Karten auf der Startseite */
function lineSummaries() {
  const pct = (levels) => (levels.length ? Math.round((levels.reduce((a, b) => a + b, 0) / (levels.length * 3)) * 100) : 0);
  const firstOpen = (items) => items.find((x) => x.level < 3) || null;

  const hItems = TEXTS.map((t) => ({ label: t.title, level: topicLevel(textArea.key + ':' + t.id) }));
  const vItems = SECTIONS.map((s) => ({ label: s.title, level: topicLevel('vocab:' + s.id), st: sectionStats(s.id) }));
  const gItems = GRAMMAR.map((g) => ({ label: g.es, level: topicLevel(g.id) }));
  const tItems = TASKS.map((t) => ({ label: t.title, level: topicLevel('schreiben:' + t.id) }));
  const words = vItems.reduce((a, v) => [a[0] + v.st.solid, a[1] + v.st.total], [0, 0]);
  const sure = (items) => items.filter((x) => x.level >= 2).length;

  return [
    { id: textArea.line, href: '#/' + textArea.route, pct: pct(hItems.map((x) => x.level)), done: `${sure(hItems)} von ${hItems.length} ${textArea.noun} sicher`, next: firstOpen(hItems) },
    { id: 'V', href: '#/vocabulario', pct: words[1] ? Math.round((words[0] / words[1]) * 100) : 0, done: `${words[0]} von ${words[1]} Wörtern sicher`, next: firstOpen(vItems) },
    { id: 'G', href: '#/gramatica', pct: pct(gItems.map((x) => x.level)), done: `${gItems.filter((x) => x.level === 3).length} von ${gItems.length} Stationen dominado`, next: firstOpen(gItems) },
    { id: 'T', href: '#/schreiben', pct: pct(tItems.map((x) => x.level)), done: `${sure(tItems)} von ${tItems.length} Aufgaben geschafft`, next: firstOpen(tItems) },
  ];
}

const ICON_TO_LINE = () => ({ '🔁': 'V', '📚': 'V', '🧩': 'G', '🩹': 'G', [textArea.icon]: textArea.line, '✍️': 'T' });

/** Die Wochenmeldung als ein Satz, z. B. „Letzte 7 Tage: an 4 Tagen geübt, 12 Wörter neu sicher und 4 Fehler überwunden.“ */
function weekLine() {
  const w = weekSummary();
  const parts = [];
  if (w.days) parts.push(w.days === 1 ? 'an 1 Tag geübt' : `an ${w.days} Tagen geübt`);
  if (w.words) parts.push(w.words === 1 ? '1 Wort neu sicher' : `${w.words} Wörter neu sicher`);
  if (w.fixed) parts.push(w.fixed === 1 ? '1 Fehler überwunden' : `${w.fixed} Fehler überwunden`);
  if (!parts.length) return null;
  const txt = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} und ${parts[parts.length - 1]}` : parts[0];
  return h('p', { class: 'week-line' }, h('b', {}, 'Letzte 7 Tage: '), `${txt}.`);
}

export function render(app) {
  const due = dueCount();
  const recos = recommendations(4);
  const first = state.checkin ? recos[0] : null;
  const plan = buildPlan();

  // Anzeigetafel „Próxima parada“ – das eine laute Element
  const go = h('span', { class: 'board-go', 'aria-hidden': 'true' }, 'Los geht’s');
  const board = h('section', { class: 'board', 'aria-label': 'Nächste Station' },
    h('p', { class: 'board-top' }, h('span', {}, 'Próxima parada'), h('span', { class: 'board-de' }, 'Nächste Station')),
    first
      ? h('a', { class: 'board-main', href: first.href }, lineBadge(ICON_TO_LINE()[first.icon] || 'G', 'big'),
          h('span', { class: 'board-name' }, h('b', {}, first.label), h('small', {}, first.why)), go)
      : h('a', { class: 'board-main', href: '#/checkin' }, h('span', { class: 'lb big check', 'aria-hidden': 'true' }, '✓'),
          h('span', { class: 'board-name' }, h('b', {}, 'Check-in'), h('small', {}, 'Rund 10 Minuten. Danach weißt du, was schon sitzt, und bekommst passende Übungen vorgeschlagen.')), go),
    first && recos.length > 1 ? h('div', { class: 'board-next' }, h('span', { class: 'board-label' }, 'Después'),
      h('ul', {}, recos.slice(1).map((r) => h('li', {}, h('a', { href: r.href }, lineBadge(ICON_TO_LINE()[r.icon] || 'G', 'small'), r.label))))) : null,
    plan.length ? h('a', { class: 'board-alt', href: '#/jetzt' }, h('b', {}, 'Oder: Jetzt üben'), h('small', {}, `Rund 10 Minuten: ${plan.map((x) => x.label).join(', ')}.`), h('span', { 'aria-hidden': 'true' }, '›')) : null,
  );
  app.append(board);
  app.append(...[weekLine()].filter(Boolean));

  if (due) {
    app.append(h('a', { class: 'due-strip', href: '#/vocabulario/repaso/todo' },
      h('span', { class: 'due-num' }, due),
      h('span', {}, h('b', {}, due === 1 ? 'Vokabel ist heute fällig' : 'Vokabeln sind heute fällig'), h('small', {}, 'Jetzt wiederholen: +5 XP Bonus pro Wort')),
      h('span', { class: 'due-go' }, 'Wiederholen ›')));
  }

  const errs = errorCounts();
  if (errs.due) {
    app.append(h('a', { class: 'due-strip err', href: '#/errores' },
      h('span', { class: 'due-num' }, errs.due),
      h('span', {}, h('b', {}, errs.due === 1 ? 'Fehler zum Wiederholen' : 'Fehler zum Wiederholen'), h('small', {}, 'Mis errores: kurz üben, dann sitzt es. +5 XP Bonus je Aufgabe')),
      h('span', { class: 'due-go' }, 'Üben ›')));
  }

  if (needsSave()) {
    app.append(h('a', { class: 'save-strip', href: '#/guardar' },
      h('span', {}, h('b', {}, state.saved ? 'Zeit, deinen Stand wieder zu sichern' : 'Sichere deinen Lernstand'),
        h('small', {}, 'Er liegt nur in diesem Browser. Safari kann ihn löschen, wenn du die Seite länger nicht öffnest, und auf geteilten iPads ist er weg.')),
      h('span', { class: 'due-go' }, 'Guardar ›')));
  }

  app.append(
    h('div', { class: 'section-head' },
      h('h1', {}, 'Tus líneas ', h('span', { class: 'de-sub' }, 'Deine Klausurbereiche')),
      h('a', { href: '#/red' }, 'Ganzes Netz ›')),
    h('div', { class: 'line-cards' }, lineSummaries().map((l) => {
      const L = LINES[l.id];
      return h('a', { class: 'line-card', href: l.href, style: `--lc:${L.color}` },
        h('span', { class: 'line-card-head' }, lineBadge(l.id), h('span', {}, h('b', {}, L.es), h('small', {}, L.de))),
        h('span', { class: 'line-bar', role: 'img', 'aria-label': `${l.pct} Prozent geschafft` }, h('span', { style: `width:${l.pct}%` })),
        h('span', { class: 'line-card-foot' }, h('span', {}, l.done), l.next ? h('b', {}, `${l.next.label} ›`) : h('b', {}, '¡Todo dominado!')));
    })),
    h('p', { class: 'home-links' },
      feature('probe') ? h('a', { href: '#/probeklausur' }, 'Probeklausur') : null,
      h('a', { href: '#/checkin' }, state.checkin ? `Check-in wiederholen (zuletzt ${state.checkin.date.split('-').reverse().join('.')})` : 'Check-in machen'),
      h('a', { href: '#/guardar' }, 'Fortschritt sichern')),
    h('aside', { class: 'about', 'aria-labelledby': 'about-h' },
      h('h2', { id: 'about-h' }, 'Über diese Seite'),
      h('p', {}, text('aboutText', 'Diese Lernseite begleitet den Spanischkurs (EF, neu einsetzend) und orientiert sich am Lehrwerk ¡A tope! (Unidad 1 und 2). Alle Übungen, Texte und Hörtexte sind eigens für diese Seite geschrieben; Aufgaben oder Texte aus dem Lehrwerk werden nicht übernommen. Die Hörtexte sind mit einer KI-Stimme vertont (ElevenLabs). Die Seite wurde mit Unterstützung von Claude (KI-Assistent von Anthropic) erstellt und fachlich geprüft.')),
      h('p', {}, h('b', {}, 'Verantwortlich: '), text('responsible', 'Florian Stratmann, CJD Christophorusschule Gymnasium Versmold')),
      h('p', {}, h('b', {}, 'Datenschutz: '), text('privacyText', 'Es gibt kein Login. Dein Lernstand wird nur in deinem Browser gespeichert. Wenn du beim Schreiben die Rechtschreibprüfung einschaltest, wird dein Text zur Prüfung an LanguageTool gesendet.')),
      versionLine()),
  );
}

/** Stand der Seite (aus index.html, siehe tools/stamp.py) */
function versionLine() {
  const date = document.querySelector('meta[name="app-date"]')?.content;
  const v = document.querySelector('meta[name="app-version"]')?.content;
  const no = document.querySelector('meta[name="app-no"]')?.content;
  if (!date || !no || !v || v === 'dev') return '';
  return h('p', { class: 'ver' }, h('b', {}, 'Version: '), `${no} (Stand ${date} Uhr)`);
}

/** Vollständiges Liniennetz: alle Stationen mit Stand und „kann ich“-Häkchen */
export function renderNetwork(app) {
  app.append(
    h('nav', { class: 'crumbs' }, h('a', { href: '#/' }, '‹ Inicio')),
    h('header', { class: 'page-head' },
      h('h1', {}, 'Red de metro ', h('span', { class: 'de-sub' }, 'Das ganze Netz')),
      h('p', {}, text('networkIntro', 'Unidad 2, Mi mundo y yo. Jede Linie ist ein Bereich der Klausur, jede Station ein Thema. Hake ab, was du schon sicher kannst.')),
      legend()),
    h('div', { class: 'network' },
      metroLine(textArea.line, TEXTS.map((t) => ({ label: t.title, sub: `Thema: ${t.theme}`, level: topicLevel(textArea.key + ':' + t.id), href: `#/${textArea.route}/${t.id}`, can: textArea.line.toLowerCase() + '-' + t.id }))),
      metroLine('V', SECTIONS.map((s) => {
        const st = sectionStats(s.id);
        return { label: s.title, sub: `${s.sub}. ${st.solid} von ${st.total} Wörtern sicher.`, level: topicLevel('vocab:' + s.id), href: `#/vocabulario/erkennen/${s.id}`, can: 'vocab-' + s.id };
      })),
      metroLine('G', GRAMMAR.map((g) => ({ label: g.es, sub: g.de, level: topicLevel(g.id), href: `#/gramatica/${g.id}`, can: g.id }))),
      metroLine('T', TASKS.map((t) => ({ label: t.title, sub: t.de, level: topicLevel('schreiben:' + t.id), href: `#/schreiben/${t.id}`, can: 's-' + t.id }))),
    ),
  );
}
