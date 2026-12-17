import { textArea, state, save, recordAnswer, checkBadges, dayStr } from '../runtime.js';
import { noteResult } from '../runtime.js';
import { CHECKIN_ITEMS, CHECKIN_SELF } from '../runtime.js';
import { GRAMMAR, grammarById } from '../runtime.js';
import { SECTIONS } from '../runtime.js';
import { fill, h, task, shuffle, ref, emptyHint } from '../ui.js';
import { checkTyped } from '../runtime.js';
import { recommendations } from '../runtime.js';
import { enterFocus, exitFocus, quizHead, actionBar, liftActions, nextButton } from '../quiz.js';

export function render(app) {
  app.append(h('section', { class: 'panel' },
    h('h1', {}, 'Check-in ', h('span', { class: 'de-sub' }, 'Wo stehst du?')),
    h('p', {}, `${CHECKIN_ITEMS.length} kurze Aufgaben quer durch Wortschatz und Grammatik, danach zwei Fragen zur Selbsteinschätzung. Das dauert etwa 10 Minuten.`),
    h('p', { class: 'muted' }, 'Es ist kein Test: Wenn du etwas nicht weißt, rate nicht lange, sondern wähle „Weiß ich nicht“. Dann sind die Empfehlungen genauer.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', onclick: () => run(app) }, '¡Empezamos! Los geht\'s'),
      h('a', { class: 'btn', href: '#/' }, 'Zurück')),
  ));
}

function run(app) {
  const items = CHECKIN_ITEMS.map((it) => ({ ...it, options: it.options ? shuffle(it.options) : null }));
  const scores = {};
  const results = items.map(() => null);
  let i = 0;
  enterFocus();

  const next = () => {
    if (i >= items.length) { exitFocus(); return selfAssess(app, scores); }
    const it = items[i];
    const bar = actionBar();
    const done = (correct, hint, given) => {
      results[i] = correct ? (hint ? 'hint' : 'ok') : 'bad';
      const sc = (scores[it.topic] ||= [0, 0]);
      sc[1] += 1;
      if (correct) sc[0] += 1;
      // falsche Grammatikaufgaben kommen in „Mis errores“
      noteResult(it.topic, it.type === 'mc' ? { t: 'mc', q: it.q, o: [it.a, ...it.options.filter((o) => o !== it.a)] } : { t: 'gap', q: it.q.replace(/<span class="hint">\(([^)]*)\)<\/span>/, '').trim(), h: (it.q.match(/class="hint">\(([^)]*)\)/) || [])[1], a: it.a }, correct);
      recordAnswer({ topic: it.topic, correct, hint });
      showFeedback(correct, hint, given);
    };

    const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const body = h('div', { class: 'qbody' });
    const makeHead = () => quizHead({
      back: '#/', backLabel: 'Check-in abbrechen', title: `Check-in: ${topicName(it.topic)}`,
      counter: `Aufgabe ${i + 1} von ${items.length}`, results, current: answered ? -1 : i,
    });
    let qhead = null;
    const card = h('section', { class: 'panel quiz' },
      it.type === 'mc' ? task('Elige la respuesta correcta.', 'Wähle die richtige Antwort.') : task('Completa.', 'Ergänze.'),
      h('p', { class: 'question', html: it.q }),
      body, fb,
    );

    let answered = false;
    function showFeedback(correct, hint, given) {
      answered = true;
      body.querySelectorAll('button, input').forEach((b) => { b.disabled = true; });
      const g = grammarById(it.topic);
      fb.className = 'feedback ' + (correct ? (hint ? 'hint' : 'ok') : 'bad');
      fill(fb, 
        h('p', {}, correct ? (hint ? `Fast! Achte auf Akzent bzw. Tilde: ${solution(it)}` : '¡Correcto! Richtig.') : `Richtig wäre: ${solution(it)}`),
        !correct && g ? h('p', { class: 'small' }, 'Nachschlagen: ', ref(g.ref)) : null,
      );
      const go = nextButton(i + 1 < items.length ? 'Weiter' : 'Zur Selbsteinschätzung', () => { i++; app.replaceChildren(); next(); });
      bar.set(go);
      go.focus();
      qhead.replaceWith(qhead = makeHead());
    }

    if (it.type === 'mc') {
      body.append(h('div', { class: 'options' },
        it.options.map((o) => h('button', {
          class: 'opt', onclick: (e) => {
            if (answered) return;
            const ok = o === it.a;
            e.currentTarget.classList.add(ok ? 'right' : 'wrong');
            if (!ok) [...body.querySelectorAll('.opt')].find((b) => b.textContent === it.a)?.classList.add('right');
            done(ok, false, o);
          },
        }, o)),
        h('button', { class: 'opt idk', onclick: () => { if (!answered) done(false, false, null); } }, 'Weiß ich nicht'),
      ));
    } else {
      const input = h('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Antwort' });
      const submit = () => {
        if (answered) return;
        const r = checkTyped(input.value, it.a);
        if (r.empty) { emptyHint(input); return; }
        input.classList.add(r.ok ? 'right' : 'wrong');
        done(r.ok, r.hint, input.value);
      };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      body.append(h('div', { class: 'typed' }, input,
        h('button', { class: 'btn primary', onclick: submit }, 'Prüfen'),
        h('button', { class: 'btn', onclick: () => { if (!answered) done(false, false, null); } }, 'Weiß ich nicht')),
        accentBar(input));
      setTimeout(() => input.focus(), 30);
    }
    bar.set(...liftActions(body));
    qhead = makeHead();
    app.append(qhead, card, bar.el);
  };
  app.replaceChildren();
  next();
}

const solution = (it) => (it.type === 'mc' ? it.a : it.a[0]);

function topicName(t) {
  if (t.startsWith('vocab:')) return 'Vokabeln ' + SECTIONS.find((s) => s.id === t.slice(6)).title;
  return grammarById(t).es;
}

export function accentBar(input) {
  return h('div', { class: 'accents', 'aria-label': 'Sonderzeichen einfügen' },
    ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'].map((c) => h('button', {
      type: 'button', class: 'acc', tabindex: '-1',
      onclick: () => {
        const s = input.selectionStart ?? input.value.length, e = input.selectionEnd ?? s;
        input.value = input.value.slice(0, s) + c + input.value.slice(e);
        input.focus();
        input.setSelectionRange(s + 1, s + 1);
      },
    }, c)));
}

function selfAssess(app, scores) {
  const self = {};
  const note = h('p', { class: 'small', role: 'alert' });
  app.replaceChildren(h('section', { class: 'panel' },
    h('h2', {}, '¿Qué tal? ', h('span', { class: 'de-sub' }, 'Wie sicher fühlst du dich?')),
    h('p', { class: 'muted' }, textArea.sub + ' und Schreiben lassen sich in einem kurzen Check-in schlecht testen. Schätze dich deshalb selbst ein.'),
    CHECKIN_SELF.map((q) => {
      const group = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': q.text },
        [['1', '😟 noch unsicher'], ['2', '😐 geht so'], ['3', '😃 sicher']].map(([v, l]) => h('button', {
          class: 'opt', role: 'radio', 'aria-checked': 'false',
          onclick: (e) => {
            self[q.id] = Number(v);
            group.querySelectorAll('button').forEach((b) => { b.classList.remove('sel'); b.setAttribute('aria-checked', 'false'); });
            e.currentTarget.classList.add('sel');
            e.currentTarget.setAttribute('aria-checked', 'true');
          },
        }, l)));
      return h('div', { class: 'self-q' }, h('p', {}, q.text), group);
    }),
    note,
    h('button', {
      class: 'btn primary', onclick: () => {
        if (!self[textArea.key] || !self.schreiben) { note.textContent = 'Wähle bei beiden Fragen eine Antwort.'; return; }
        state.checkin = { date: dayStr(), scores, self: { [textArea.key]: self[textArea.key], schreiben: self.schreiben } };
        checkBadges();
        save();
        results(app, scores);
      },
    }, 'Ergebnis anzeigen'),
  ));
}

function results(app, scores) {
  const row = (label, sc, href) => {
    const p = sc ? sc[0] / sc[1] : 0;
    return h('li', { class: 'res' },
      h('a', { href }, label),
      h('span', { class: 'meter' }, h('span', { class: p === 1 ? 'full' : p >= 0.5 ? 'mid' : 'low', style: `width:${Math.max(6, p * 100)}%` })),
      h('span', { class: 'small' }, sc ? `${sc[0]}/${sc[1]}` : '–'));
  };
  const recos = recommendations(7);
  app.replaceChildren(h('section', { class: 'panel' },
    h('h1', {}, 'Tu resultado ', h('span', { class: 'de-sub' }, 'Dein Ergebnis')),
    h('h3', {}, 'Empfehlungen für dich'),
    h('ul', { class: 'reco' }, recos.map((r) => h('li', {},
      h('a', { href: r.href }, h('span', { class: 'reco-icon' }, r.icon),
        h('span', { class: 'reco-text' }, h('b', {}, r.label), r.sub ? h('small', {}, r.sub) : null, h('em', {}, r.why)),
        h('span', { class: 'chev' }, '›'))))),
    h('h3', {}, 'Grammatik'),
    h('ul', { class: 'results' }, GRAMMAR.map((g) => row(g.es, scores[g.id], `#/gramatica/${g.id}`))),
    h('h3', {}, 'Vokabeln'),
    h('ul', { class: 'results' }, SECTIONS.map((s) => row(s.title, scores['vocab:' + s.id], `#/vocabulario/erkennen/${s.id}`))),
    h('p', { class: 'muted small' }, 'Die Empfehlungen findest du auch auf der Startseite. Du kannst aber jederzeit selbst ein Thema wählen.'),
    h('a', { class: 'btn primary', href: '#/' }, 'Zur Startseite'),
  ));
}
