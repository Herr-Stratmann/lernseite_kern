// Leseverstehen: Liste der Lesetexte und Übungsseite mit drei Verstehensstufen
import { recordAnswer, topicLevel, LEVELS } from '../runtime.js';
import { TEXTS, textById } from '../runtime.js';
import { LESEN_CAN } from '../runtime.js';
import { fill, h, task, shuffle } from '../ui.js';
import { checkTyped } from '../runtime.js';
import { metroLine, lineBadge, legend } from '../lines.js';
import { enterFocus, quizHead, actionBar, nextButton } from '../quiz.js';

export function renderList(app) {
  app.append(
    h('header', { class: 'page-head' },
      h('h1', {}, lineBadge('L', 'big'), 'Comprensión lectora'),
      h('p', {}, 'Leseverstehen. Jede Station ist ein kurzer Text (eigene Texte zum Thema Unidad 1) mit Aufgaben in drei Stufen: erst worum es geht, dann einzelne Informationen mit Zeilenangabe, dann Details und Zeitformen.'),
      legend()),
    metroLine('L', TEXTS.map((t) => ({ label: t.title, sub: `Thema: ${t.theme}`, level: topicLevel('lesen:' + t.id), href: `#/lesen/${t.id}`, can: 'l-' + t.id })), { title: false }),
    h('section', { class: 'panel' },
      h('h2', {}, 'So gehst du vor'),
      h('ol', {},
        h('li', {}, 'Lies zuerst die Aufgaben der Stufe und dann den Text, damit du weißt, wonach du suchst.'),
        h('li', {}, 'Lies den Text einmal ganz durch. Du musst nicht jedes Wort verstehen. Die Wörterhilfe steht daneben.'),
        h('li', {}, 'Markiere Signalwörter (antes, de repente, entonces) und achte auf die Zeitform: Imperfecto heißt Hintergrund, Indefinido heißt Ereignis.'),
        h('li', {}, 'Suche zu jeder Aufgabe die passende Stelle und belege sie mit der Zeilennummer.'),
        h('li', {}, 'Zum Schluss: Gib den Inhalt in wenigen Sätzen im Präsens wieder (Resumen). Dafür gibt es Schreibaufgaben.')),
      h('p', { class: 'muted small' }, '→ Du kannst ', LESEN_CAN.map((c) => c.text.charAt(0).toLowerCase() + c.text.slice(1).replace(/\.$/, '')).join(' und '), '.')),
  );
}

const STAGES = [
  { key: 'global', es: 'Comprensión global', de: 'Worum geht es?', tip: 'Lies den Text einmal ganz. Achte nur darauf, worum es geht.' },
  { key: 'selektiv', es: 'Comprensión selectiva', de: 'Einzelne Informationen', tip: 'Suche die gefragten Informationen im Text. Die Zeilennummern helfen dir.' },
  { key: 'detail', es: 'Comprensión detallada', de: 'Details und Zeitformen', tip: 'Lies genau. Achte auf Zeitformen, Signalwörter und darauf, was der Text wirklich sagt.' },
];

/** Der Text mit Zeilennummern; Dialoge mit Sprechernamen */
export function textBox(text) {
  return h('div', { class: 'readtext', lang: 'es' },
    text.lines.map((l, i) => h('p', { class: 'rl' },
      h('span', { class: 'rl-no', 'aria-label': `Zeile ${i + 1}` }, i + 1),
      h('span', { class: 'rl-t' }, l.s ? h('b', {}, l.s + ': ') : null, l.t))));
}

export function renderText(app, id) {
  const text = textById(id);
  if (!text) { location.hash = '#/lesen'; return; }
  const idx = TEXTS.indexOf(text);
  const topic = 'lesen:' + id;
  const lvl = topicLevel(topic);
  const stagesBox = h('div');
  const bar = actionBar();
  const stageResults = [null, null, null];
  const tried = new Set(); // nur der erste Versuch je Stufe zählt für Fortschritt und Themen-Level
  let stage = 0;
  const makeHead = () => quizHead({
    back: '#/lesen', line: 'L', title: `${text.title} · Station ${idx + 1} von ${TEXTS.length}`,
    counter: `Stufe ${Math.min(stage + 1, 3)} von 3`, results: stageResults, current: stageResults[stage] ? -1 : stage,
  });
  let qhead = makeHead();
  enterFocus();

  app.append(
    qhead,
    h('header', { class: 'page-head' },
      h('h1', {}, text.title),
      h('p', {}, `Thema: ${text.theme}. Lies den Text und löse die Aufgaben.`),
      h('p', { class: 'level-line' }, h('span', { class: `dot d${lvl}`, style: '--lc:#C8236A' }), `${LEVELS[lvl].es}: ${LEVELS[lvl].de}`)),
    h('section', { class: 'panel listen' },
      task('Lee el texto.', 'Lies den Text.'),
      text.intro ? h('p', { class: 'muted' }, text.intro) : null,
      textBox(text),
      text.notes.length ? h('details', { class: 'how', open: true }, h('summary', {}, 'Wörterhilfe'),
        h('dl', { class: 'notes' }, text.notes.map(([es, de]) => [h('dt', {}, es), h('dd', {}, de)]).flat())) : null),
    stagesBox,
    bar.el,
  );

  const showStage = () => {
    const st = STAGES[stage];
    const items = text.q[st.key].map((it) => (it.t === 'mc' ? { ...it, shown: shuffle(it.o) } : it));
    const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const answers = new Map();
    const clearPending = () => { if (fb.dataset.pending && answers.size === items.length) { delete fb.dataset.pending; fill(fb); fb.className = 'feedback'; } };
    const qs = items.map((it, k) => {
      const box = h('div', { class: 'hq' }, h('p', { class: 'hq-q', html: it.q.replace('___', '<span class="blank">___</span>') }));
      if (it.t === 'mc') {
        box.append(h('div', { class: 'options' }, it.shown.map((o) => h('button', {
          class: 'opt', onclick: (e) => {
            if (box.dataset.done) return;
            box.querySelectorAll('.opt').forEach((b) => b.classList.remove('sel'));
            e.currentTarget.classList.add('sel');
            answers.set(k, o); clearPending();
          },
        }, o))));
      } else {
        box.append(h('input', { type: 'text', class: 'answer', autocomplete: 'off', 'aria-label': 'Antwort', oninput: (e) => { answers.set(k, e.target.value); clearPending(); } }));
      }
      return box;
    });
    const check = h('button', {
      class: 'btn primary', onclick: () => {
        if (answers.size < items.length) { fill(fb, h('p', {}, 'Beantworte erst alle Fragen dieser Stufe.')); fb.className = 'feedback hint'; fb.dataset.pending = '1'; return; }
        let right = 0;
        items.forEach((it, k) => {
          const box = qs[k];
          box.dataset.done = '1';
          let ok;
          if (it.t === 'mc') {
            ok = answers.get(k) === it.o[0];
            box.querySelectorAll('.opt').forEach((b) => {
              b.disabled = true;
              if (b.textContent === it.o[0]) b.classList.add('right');
              else if (b.classList.contains('sel')) { b.classList.remove('sel'); b.classList.add('wrong'); }
            });
          } else {
            ok = checkTyped(answers.get(k), it.a).ok;
            const inp = box.querySelector('input');
            inp.disabled = true;
            inp.classList.add(ok ? 'right' : 'wrong');
            if (!ok) box.append(h('p', { class: 'tab-fix' }, `Richtig: ${it.a[0]}`));
          }
          if (it.e) box.append(h('p', { class: 'small muted' }, it.e));
          if (ok) right++;
          recordAnswer({ topic, correct: ok, retry: tried.has(stage), key: `${id}:${st.key}:${k}` });
        });
        tried.add(stage);
        stageResults[stage] = right === items.length ? 'ok' : right ? 'hint' : 'bad';
        qhead.replaceWith(qhead = makeHead());
        fb.className = 'feedback ' + (right === items.length ? 'ok' : right ? 'hint' : 'bad');
        fill(fb,
          h('p', {}, `${right} von ${items.length} richtig.`),
          h('p', { class: 'small' }, right === items.length ? '¡Muy bien!' : right ? 'Fast. Lies die Stellen noch einmal im Text nach, bevor du weitermachst.' : 'Lies den Text noch einmal in Ruhe und versuch die Stufe erneut.'),
          right < items.length ? h('p', { class: 'small' }, 'Nur der erste Versuch zählt für Punkte und Fortschritt.') : null);
        const again = right < items.length ? h('button', { class: 'btn', type: 'button', onclick: () => { stageResults[stage] = null; stagesBox.lastElementChild?.remove(); qhead.replaceWith(qhead = makeHead()); showStage(); } }, 'Stufe noch einmal versuchen') : null;
        if (stage < 2) {
          const go = nextButton(`Weiter zu Stufe ${stage + 2}`, () => { stage++; qhead.replaceWith(qhead = makeHead()); showStage(); });
          bar.set(...[again, go].filter(Boolean));
          go.focus();
        } else finish(again);
      },
    }, 'Prüfen');

    stagesBox.append(h('section', { class: 'panel stage' },
      h('p', { class: 'stage-no' }, `Stufe ${stage + 1} von 3`),
      h('h2', {}, st.es, ' ', h('span', { class: 'de-sub' }, st.de)),
      h('p', { class: 'stage-tip' }, st.tip),
      qs, fb));
    bar.set(check);
  };

  const finish = (again) => {
    bar.set(
      again || null,
      h('button', { class: 'btn', onclick: () => { app.replaceChildren(); renderText(app, id); } }, 'Noch einmal üben'),
      text.resumenId ? h('a', { class: 'btn', href: `#/schreiben/${text.resumenId}` }, 'Resumen schreiben') : null,
      TEXTS[idx + 1] ? h('a', { class: 'btn primary', href: `#/lesen/${TEXTS[idx + 1].id}` }, `Nächster Text: ${TEXTS[idx + 1].title}`) : h('a', { class: 'btn primary', href: '#/lesen' }, 'Zur Übersicht'));
  };

  showStage();
}
