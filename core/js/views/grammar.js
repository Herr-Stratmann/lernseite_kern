import { topicLevel, LEVELS } from '../runtime.js';
import { GRAMMAR, grammarById } from '../runtime.js';
import { h, ref } from '../ui.js';
import { metroLine, lineBadge, legend } from '../lines.js';
import { PASOS, pasoPool, pasoBest, recommendedPaso } from './practice.js';
import { errorCounts } from '../runtime.js';

function errorStrip() {
  const { open, due } = errorCounts();
  return h('a', { class: 'mix-strip err-strip', href: '#/errores' }, h('b', {}, 'Mis errores'),
    h('span', {}, due ? `${due} ${due === 1 ? 'Fehler ist' : 'Fehler sind'} heute fällig` : open ? `${open} gemerkt, heute nichts fällig` : 'Was falsch war, übst du hier gezielt wieder'),
    h('span', { class: 'due-go' }, due ? 'Wiederholen' : 'Ansehen'));
}

const NUM_WORDS = ['0', '1', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf', 'Dreizehn', 'Vierzehn', 'Fünfzehn', 'Sechzehn'];

export function renderList(app) {
  app.append(
    h('header', { class: 'page-head' },
      h('h1', {}, lineBadge('G', 'big'), 'Gramática'),
      h('p', {}, `${NUM_WORDS[GRAMMAR.length] || GRAMMAR.length} Stationen. Jede hat eine kurze Erklärung und Übungen.`),
      legend()),
    errorStrip(),
    h('a', { class: 'mix-strip', href: '#/ejercicios/mezcla' }, h('b', {}, 'Mezcla'), h('span', {}, 'Gemischte Wiederholung: zehn Aufgaben aus verschiedenen Stationen'), h('span', { class: 'due-go' }, 'Starten')),
    metroLine('G', GRAMMAR.map((g) => ({ label: g.es, sub: g.de, level: topicLevel(g.id), href: `#/gramatica/${g.id}` })), { title: false }),
  );
}

export function renderTopic(app, id) {
  const g = grammarById(id);
  if (!g) { location.hash = '#/gramatica'; return; }
  const idx = GRAMMAR.indexOf(g);
  const lvl = topicLevel(id);
  const prev = GRAMMAR[idx - 1], next = GRAMMAR[idx + 1];
  app.append(
    h('nav', { class: 'crumbs' }, h('a', { href: '#/gramatica' }, lineBadge('G', 'small'), 'Gramática'), h('span', { class: 'muted' }, ` Station ${idx + 1} von ${GRAMMAR.length}`)),
    h('header', { class: 'page-head' },
      h('h1', {}, g.es),
      h('p', {}, g.de, ' ', ref(g.ref)),
      h('p', { class: 'level-line' }, h('span', { class: `dot d${lvl}`, style: '--lc:#C46200' }), `${LEVELS[lvl].es}: ${LEVELS[lvl].de}`)),
    h('section', { class: 'panel' },
      h('h2', {}, 'Kurz erklärt'),
      h('ul', { class: 'explain' }, g.explain.map((e) => h('li', { html: e }))),
      g.ojo ? h('p', { class: 'ojo', html: `<b>¡Ojo!</b> ${g.ojo}` }) : null,
      h('p', { class: 'can-line' }, '→ Du kannst ', g.can.charAt(0).toLowerCase() + g.can.slice(1)),
    ),
    h('section', { class: 'panel pasos' },
      h('h2', {}, 'Ejercicios ', h('span', { class: 'de-sub' }, 'Übungen in vier Schritten')),
      h('p', { class: 'small muted' }, 'Von „erkennen“ bis „selbst schreiben“. Du kannst jeden Schritt frei wählen; markiert ist der, mit dem du am besten weitermachst.'),
      recommendedPaso(id) == null ? h('p', { class: 'small' }, '✔ Station gekonnt: Alle vier Schritte hast du mit mindestens 80 % geschafft. Zum Auffrischen hilft die Mezcla.') : null,
      h('ol', { class: 'paso-list' }, [1, 2, 3, 4].map((p) => {
        const best = pasoBest(id, p);
        const rec = recommendedPaso(id) === p;
        const count = id === 'numeros' && p <= 2 ? 'immer neue Zahlen' : `${pasoPool(id, p).length} ${pasoPool(id, p).length === 1 ? 'Aufgabe' : 'Aufgaben'}`;
        return h('li', { class: 'paso-card' + (rec ? ' rec' : '') + (best != null && best >= 80 ? ' done' : '') },
          h('a', { href: `#/ejercicios/${id}/${p}` },
            h('span', { class: 'paso-n' }, `Paso ${p}`),
            h('span', { class: 'paso-name' }, PASOS[p].es, h('span', { class: 'de-sub' }, ` ${PASOS[p].de}`)),
            h('span', { class: 'paso-what' }, PASOS[p].what, `, ${count}`),
            h('span', { class: 'paso-best' }, best == null ? (rec ? 'Hier weitermachen' : 'Noch nicht geübt') : `Bestes Ergebnis: ${best} %` + (rec ? ', hier weitermachen' : ''))));
      }))),
    h('nav', { class: 'pager' },
      prev ? h('a', { href: `#/gramatica/${prev.id}` }, '‹ ', prev.es) : h('span'),
      next ? h('a', { href: `#/gramatica/${next.id}` }, next.es, ' ›') : h('span')),
  );
}
