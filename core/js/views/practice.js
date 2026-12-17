// Übungen zu Grammatik und Zahlen – in vier Lernschritten (Pasos)
//   1 Entender  – erkennen und zuordnen
//   2 Practicar – Formen bilden, Sätze bauen
//   3 Aplicar   – im Zusammenhang: Lückentexte, Fehler verbessern, umformen
//   4 Producir  – eigene (Teil-)Sätze schreiben
// Alle Pasos sind frei wählbar; empfohlen wird der erste, der noch nicht sicher sitzt.
import { state, save, recordAnswer, topicLevel, LEVELS } from '../runtime.js';
import { EX, PERSONS, numberItems } from '../runtime.js';
import { EX2, needRe } from '../runtime.js';
import { checkSentence as findErrors, plausibility, hasNumberWord, COMPARE, COMPARE_ALL } from '../runtime.js';
import { checkSpanish, LT_MESSAGES, ltConsent, setLtConsent, explain } from '../runtime.js';
import { GRAMMAR, grammarById } from '../runtime.js';
import { fill, h, task, shuffle, ref, emptyHint, toast } from '../ui.js';
import { checkTyped, clean, profile } from '../runtime.js';
import { noteResult, isDue, buildRound, errorCounts } from '../runtime.js';
import { lineBadge } from '../lines.js';
import { evaluate, writeProblems, NO_RETRY } from '../tasks.js';
import * as P from '../progress.js';
import { footer as jetztFooter } from '../jetzt-ui.js';
import { enterFocus, exitFocus, quizHead, actionBar, liftActions, nextButton } from '../quiz.js';

export const PASOS = [
  null,
  { es: 'Entender', de: 'Erkennen und zuordnen', what: 'Formen erkennen, Regeln zuordnen' },
  { es: 'Practicar', de: 'Formen bilden', what: 'Formen und Sätze bilden, Satzbaukasten' },
  { es: 'Aplicar', de: 'Im Zusammenhang anwenden', what: 'Lückentexte, Fehler verbessern, umformen' },
  { es: 'Producir', de: 'Selbst formulieren', what: 'Eigene Sätze schreiben' },
];
const ROUND = { 1: 8, 2: 8, 3: 6, 4: 3 };

/** Alle Aufgaben einer Station für einen Paso */
export function pasoPool(topic, p) {
  if (topic === 'numeros' && p <= 2) return numberItems(16).filter((i) => (p === 1 ? i.t === 'mc' : i.t === 'gap'));
  const old = (EX[topic] || []).filter((i) => (p === 1 ? i.t === 'mc' : p === 2 ? i.t !== 'mc' : false));
  const neu = (EX2[topic] || []).filter((i) => i.p === p);
  return [...old, ...neu];
}

export function pasoBest(topic, p) { return P.pasoBest(state.pasos, topic, p); }

/** erster Paso, der noch nicht mit mindestens 80 % geschafft ist; null = Station gekonnt (alle vier ≥ 80 %) */
export function recommendedPaso(topic) { return P.recommendedPaso(state.pasos, topic); }

function roundItems(topic, p) {
  const pool = shuffle(pasoPool(topic, p));
  const pick = [];
  const limits = { tab: 1, cloze: 2, kasten: 1 };
  const used = {};
  for (const it of pool) {
    if (pick.length >= ROUND[p]) break;
    if (limits[it.t] != null && (used[it.t] || 0) >= limits[it.t]) continue;
    used[it.t] = (used[it.t] || 0) + 1;
    pick.push(it);
  }
  // große Formate (Text, Tabelle, Baukasten) ans Ende der Runde
  const big = (i) => ['cloze', 'tab', 'kasten'].includes(i.t);
  return [...pick.filter((i) => !big(i)), ...pick.filter(big)].map((it) => ({ ...it, topic }));
}

function mixItems() {
  // gemischte Wiederholung: angefangene, aber nicht sichere Stationen zuerst; kurze Formate aus Paso 1–3
  const started = GRAMMAR.filter((g) => topicLevel(g.id) > 0);
  const base = started.length >= 3 ? started : GRAMMAR;
  const weighted = shuffle(base).sort((a, b) => topicLevel(a.id) - topicLevel(b.id));
  const short = new Set(['mc', 'gap', 'order', 'fix', 'tr', 'forma', 'match']);
  const out = [];
  for (const g of weighted.slice(0, 10)) {
    const pool = [1, 2, 3].flatMap((p) => pasoPool(g.id, p)).filter((i) => short.has(i.t));
    const it = shuffle(pool)[0];
    if (it) out.push({ ...it, topic: g.id });
  }
  return shuffle(out);
}

const typedInput = (label, extra = {}) => h('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': label, ...extra });


/** Stationsweiche: #/ejercicios/<thema> → empfohlener Paso */
export function renderPractice(app, topic, pasoStr) {
  const err = topic === 'errores';          // „Mis errores“: Fehler wiederholen
  const mix = topic === 'mezcla' || err;    // beide mischen Aufgaben aus mehreren Stationen
  const g = mix ? null : grammarById(topic);
  if (!mix && !g) { location.hash = '#/gramatica'; return; }
  if (!mix && !pasoStr) { location.replace(`#/ejercicios/${topic}/${recommendedPaso(topic) ?? 4}`); return; }
  const paso = mix ? null : Math.min(4, Math.max(1, Number(pasoStr) || 1));

  const items = (err ? buildRound({ force: pasoStr === 'alle' }) : mix ? mixItems() : roundItems(topic, paso)).map((it) => (it.t === 'mc' ? { ...it, shown: shuffle(it.o) } : it));
  if (!items.length) {
    app.append(h('section', { class: 'panel' }, h('p', {}, err ? 'Im Moment ist kein Fehler zum Wiederholen fällig. Gut so!' : 'Für diesen Schritt gibt es hier noch keine Aufgaben.'), h('a', { class: 'btn', href: err ? '#/errores' : `#/gramatica/${topic}` }, err ? 'Zu Mis errores' : 'Zur Station')));
    return;
  }
  const queue = items.map((it) => ({ it, retry: false }));
  const total = items.length;
  let n = 0, right = 0, xpSum = 0, peeked = 0;
  const wrongTopics = new Set();
  const evs = { solved: 0, again: 0, fresh: 0, advanced: 0 }; // Fehler-Ereignisse dieser Runde
  const results = items.map(() => null); // Ergebnis je Aufgabe beim ersten Versuch
  let lastInput = null;
  enterFocus();

  const next = () => {
    app.replaceChildren();
    if (!queue.length) return summary();
    const { it, retry } = queue.shift();
    const tg = grammarById(it.topic);
    const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const body = h('div', { class: 'qbody' });
    let answered = false;
    const bar = actionBar();
    lastInput = null;

    /** ok: richtig; hint: richtig mit Akzent-Hinweis; sol: Lösung (Text oder Knoten); opts.label / opts.note */
    const finish = (ok, hint, sol, opts = {}) => {
      if (answered) return;
      answered = true;
      body.querySelectorAll('button:not(.keep), input, select, textarea').forEach((b) => { b.disabled = true; });
      if (opts.peek) {
        // Beispiel angeschaut, ohne zu antworten: zählt weder als richtig noch als Versuch
        if (!retry) results[n + peeked] = 'peek';
        peeked++; wrongTopics.add(it.topic);
      } else if (!retry) {
        results[n + peeked] = ok ? (hint ? 'hint' : 'ok') : 'bad';
        n++;
        const wasDue = isDue(it.topic, it);
        const ev = noteResult(it.topic, it, ok);
        if (ev === 'solved') { evs.solved++; toast('¡Error superado! Dreimal richtig an verschiedenen Tagen.', 'ok'); }
        else if (ev === 'advanced') evs.advanced++;
        else if (ev === 'again') evs.again++;
        else if (ev === 'new') evs.fresh++;
        xpSum += recordAnswer({ topic: it.topic, correct: ok, hint, bonus: ok && wasDue ? 5 : 0 });
        if (ok) right++;
        else { wrongTopics.add(it.topic); if (!NO_RETRY.has(it.t)) queue.push({ it, retry: true }); }
      }
      fb.className = 'feedback ' + (ok ? (hint ? 'hint' : 'ok') : 'bad');
      const head = opts.label ?? (ok ? (hint ? 'Fast! Achte auf die Akzente. ' : '¡Correcto! ') : 'Richtig ist: ');
      fill(fb,
        h('p', {}, head, sol ? (sol instanceof Node ? sol : h('b', {}, sol)) : null),
        opts.note ? h('p', { class: 'small' }, opts.note) : null,
        it.e ? h('p', { class: 'small' }, it.e) : null,
        !ok ? h('p', { class: 'small' }, retry || NO_RETRY.has(it.t) ? 'Schau dir die Regel noch einmal an: ' : 'Die Aufgabe kommt am Ende der Runde noch einmal. Regel: ', ref(tg.ref)) : null,
      );
      const go = nextButton(queue.length ? 'Weiter' : 'Zum Ergebnis', next);
      bar.set(go);
      go.focus();
      qhead.replaceWith(qhead = makeHead());
    };

    const R = RENDER[it.t] || RENDER.mc;
    const { instr, question } = R({ it, body, finish, setActions: bar.set, isAnswered: () => answered, track: (inp) => { inp.addEventListener('focus', () => { lastInput = inp; }); lastInput ||= inp; return inp; } });
    if (body.querySelector('input.answer, input.gap-in, textarea')) {
      const accents = accentBarFor(() => lastInput);
      const firstRow = [...body.children].find((c) => c.classList.contains('row'));
      if (firstRow) body.insertBefore(accents, firstRow); else body.append(accents);
    }
    const lifted = liftActions(body);
    if (lifted.length) bar.set(...lifted); // Aufgaben mit setActions (Paso 4) füllen die Leiste selbst

    const makeHead = () => quizHead({
      back: err ? '#/errores' : mix ? '#/gramatica' : `#/gramatica/${topic}`,
      line: 'G',
      title: err ? `Mis errores: ${tg.es}` : mix ? `Mezcla: ${tg.es}` : `${g.es} · Paso ${paso} ${PASOS[paso].es}`,
      counter: retry ? 'Noch einmal' : `Aufgabe ${Math.min(n + peeked + (answered ? 0 : 1), total)} von ${total}`,
      results, current: retry || answered ? -1 : n + peeked, xp: xpSum,
    });
    let qhead = makeHead();
    app.append(
      qhead,
      h('section', { class: `panel quiz t-${it.t}` },
        err ? h('p', { class: 'err-tag' + (it.transfer ? ' fresh' : '') }, it.transfer ? 'Neuer Satz, gleiche Regel' : 'Aus deinen Fehlern') : null,
        instr, question || null, body, fb),
      bar.el);
    const first = body.querySelector('input.answer:not([readonly]), textarea, select, .tile');
    if (first && it.t !== 'mc') setTimeout(() => first.focus(), 30);
  };

  const summary = () => {
    exitFocus();
    const pct = n ? Math.round((right / n) * 100) : 0;
    const lvl = mix ? null : topicLevel(topic);
    if (!mix && n > 0) {
      state.pasos ||= {};
      P.recordPaso(state.pasos, topic, paso, right, n);
      save();
    }
    const nextPaso = !mix && paso < 4 ? paso + 1 : null;
    app.append(
      ...(mix ? [] : [pasoRail(topic, paso)]),
      h('section', { class: 'panel' },
        h('h1', {}, !n ? 'Noch nichts geschrieben' : pct >= 80 ? '¡Muy bien!' : pct >= 60 ? 'Fast geschafft' : '¡Sigue así!'),
        n ? h('p', { class: 'big-num' }, `${right} / ${n}`, h('small', {}, ' beim ersten Versuch richtig')) : h('p', {}, 'Du hast nur Beispiele angeschaut. Das zählt nicht, es gibt keine Punkte und das Ergebnis dieses Schritts bleibt unverändert.'),
        n ? h('p', {}, `+${xpSum} XP`) : null,
        err && n ? h('div', { class: 'err-sum' },
          evs.solved ? h('p', {}, h('b', {}, `${evs.solved} Fehler überwunden.`), ' Die Aufgabe kommt nicht mehr.') : null,
          evs.advanced ? h('p', {}, `${evs.advanced} richtig: Sie kommen später noch einmal, mit größerem Abstand.`) : null,
          evs.again || evs.fresh ? h('p', {}, `${evs.again + evs.fresh} falsch: Sie kommen morgen wieder. Genau dafür ist Mis errores da.`) : null) : null,
        !mix && n ? h('p', { class: 'small' }, pct >= 80
          ? (nextPaso ? `Paso ${paso} sitzt. Weiter geht es mit „${PASOS[nextPaso].es}“: ${PASOS[nextPaso].what}.` : 'Du kannst schon eigene Sätze schreiben. Wiederhole die Station in ein paar Tagen.')
          : (nextPaso ? `Für den nächsten Schritt solltest du hier etwa 80 % schaffen. Mach den Paso noch einmal, die Aufgaben werden neu gemischt.` : `Ab 80 % zählt der Paso als geschafft. Versuch es noch einmal, die Aufgaben werden neu gemischt.`)) : null,
        lvl != null ? h('p', { class: 'level-line' }, h('span', { class: `dot d${lvl}`, style: '--lc:#C46200' }), `${LEVELS[lvl].es}: ${LEVELS[lvl].de}`) : null,
        wrongTopics.size ? h('p', { class: 'small' }, 'Schau dir diese Regeln noch einmal an: ',
          ...[...wrongTopics].map((t) => h('a', { href: `#/gramatica/${t}`, class: 'tag' }, grammarById(t).es))) : null,
        h('div', { class: 'row' },
          nextPaso && pct >= 80 ? h('a', { class: 'btn primary', href: `#/ejercicios/${topic}/${nextPaso}` }, `Paso ${nextPaso}: ${PASOS[nextPaso].es}`) : null,
          !err || errorCounts().due > 0 ? h('button', { class: 'btn' + (nextPaso && pct >= 80 ? '' : ' primary'), onclick: () => { app.replaceChildren(); renderPractice(app, topic, mix ? null : String(paso)); } }, mix ? 'Noch eine Runde' : `Paso ${paso} noch einmal`) : null,
          h('a', { class: 'btn' + (err && !errorCounts().due ? ' primary' : ''), href: err ? '#/errores' : mix ? '#/gramatica' : `#/gramatica/${topic}` }, err ? 'Zu Mis errores' : mix ? 'Zur Übersicht' : 'Zur Station')),
      ),
      jetztFooter());
  };

  next();
}

/** kleine Linie mit den vier Pasos (wie Haltestellen) */
export function pasoRail(topic, current) {
  return h('nav', { class: 'paso-rail', 'aria-label': 'Lernschritte' },
    [1, 2, 3, 4].map((p) => {
      const b = pasoBest(topic, p);
      const st = b == null ? 'd0' : b >= 80 ? 'd3' : 'd1';
      return h('a', { href: `#/ejercicios/${topic}/${p}`, class: 'paso-stop' + (p === current ? ' here' : ''), 'aria-current': p === current ? 'step' : null },
        h('span', { class: `dot ${st}`, style: '--lc:#C46200' }),
        h('span', { class: 'paso-n' }, `Paso ${p}`),
        h('span', { class: 'paso-name' }, PASOS[p].es));
    }));
}

// ---------------------------------------------------------------------------
// Aufgabentypen
const RENDER = {
  mc({ it, body, finish, isAnswered }) {
    body.append(h('div', { class: 'options' }, it.shown.map((o) => h('button', {
      class: 'opt', onclick: (e) => {
        if (isAnswered()) return;
        const ok = evaluate(it, { choice: o }, { profile }).ok;
        e.currentTarget.classList.add(ok ? 'right' : 'wrong');
        if (!ok) [...body.querySelectorAll('.opt')].find((b) => b.textContent === it.o[0])?.classList.add('right');
        finish(ok, false, ok ? null : h('b', { html: it.o[0] }));
      },
    }, h('span', { html: o })))));
    return { instr: task('Elige la respuesta correcta.', 'Wähle die richtige Antwort.'), question: questionLine(it) };
  },

  gap({ it, body, finish, isAnswered, track }) {
    const input = track(typedInput('Antwort'));
    const submit = () => {
      if (isAnswered()) return;
      const r = evaluate(it, { text: input.value }, { profile });
      if (r.empty) { emptyHint(input); return; }
      input.classList.add(r.ok ? 'right' : 'wrong');
      finish(r.ok, r.hint, r.ok && !r.hint ? null : it.a[0]);
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    body.append(h('div', { class: 'typed' }, input, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen'), idk(() => { input.classList.add('wrong'); finish(false, false, it.a[0]); })));
    return { instr: task('Completa.', 'Ergänze.'), question: questionLine(it) };
  },

  tab({ it, body, finish, track }) {
    const inputs = PERSONS.map((p) => track(typedInput(p)));
    inputs.forEach((inp, k) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { if (k < 5) inputs[k + 1].focus(); else submit(); } }));
    const submit = () => {
      const res = evaluate(it, { texts: inputs.map((i) => i.value) }, { profile });
      inputs.forEach((inp, k) => {
        const r = res.rows[k];
        inp.classList.add(r.ok ? 'right' : 'wrong');
        if (!r.ok) inp.insertAdjacentElement('afterend', h('span', { class: 'tab-fix' }, it.a[k]));
      });
      finish(res.ok, res.hint, res.ok && !res.hint ? null : it.a.join(', '));
    };
    body.append(
      h('table', { class: 'conj' }, h('caption', {}, it.verb),
        h('tbody', {}, PERSONS.map((p, k) => h('tr', {}, h('th', { scope: 'row' }, p), h('td', {}, inputs[k]))))),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen')));
    return { instr: task('Conjuga el verbo.', 'Konjugiere das Verb.') };
  },

  match({ it, body, finish }) {
    const pairs = it.pairs.map(([l, r]) => [l, r.trim()]); // gleiche rechte Seiten sind eine Option (kein Leerzeichen-Trick)
    const rights = [...new Set(pairs.map((p) => p[1]))];
    const opts = shuffle(rights);
    const rows = pairs.map(([l, r]) => {
      const sel = h('select', { 'aria-label': l }, h('option', { value: '' }, '–'), opts.map((o) => h('option', { value: o }, o)));
      return { l, r, sel, row: h('div', { class: 'match-row' }, h('span', { class: 'match-l', html: l.replace('___', '<span class="blank">___</span>') }), sel) };
    });
    const submit = () => {
      if (rows.some((x) => !x.sel.value)) { rows.find((x) => !x.sel.value).sel.focus(); return; }
      const res = evaluate(it, { values: rows.map((x) => x.sel.value) }, { profile });
      rows.forEach((x, k) => {
        const ok = res.rows[k].ok;
        x.row.classList.add(ok ? 'right' : 'wrong');
        if (!ok) x.row.append(h('span', { class: 'tab-fix' }, x.r));
      });
      finish(res.ok, false, null, { label: res.ok ? '¡Correcto! ' : `${res.good} von ${res.total} richtig. Die Lösungen stehen grün daneben.` });
    };
    body.append(h('div', { class: 'match' }, rows.map((x) => x.row)), h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen')));
    return { instr: task('Relaciona.', 'Ordne zu.'), question: h('p', { class: 'question' }, it.q) };
  },

  order({ it, body, finish, isAnswered }) {
    const words = it.w.split('|');
    let bank = shuffle(words.map((w, i) => ({ w, i })));
    for (let k = 0; k < 5 && bank.map((x) => x.w).join(' ') === words.join(' '); k++) bank = shuffle(bank);
    const line = h('div', { class: 'order-line', 'aria-label': 'Dein Satz' });
    const pool = h('div', { class: 'tiles' });
    const mk = (x) => h('button', { type: 'button', class: 'tile', onclick: (e) => {
      if (isAnswered()) return;
      const b = e.currentTarget;
      (b.parentElement === pool ? line : pool).append(b);
      checkBtn.disabled = pool.children.length > 0;
    } }, x.w);
    bank.forEach((x) => pool.append(mk(x)));
    const submit = () => {
      const sent = [...line.children].map((b) => b.textContent).join(' ');
      const ok = evaluate(it, { text: sent }, { profile }).ok;
      line.classList.add(ok ? 'right' : 'wrong');
      finish(ok, false, ok ? null : it.a[0], { note: it.de ? `Bedeutung: ${it.de}` : null });
    };
    const checkBtn = h('button', { class: 'btn primary', onclick: submit, disabled: true }, 'Prüfen');
    body.append(line, pool, h('div', { class: 'row' }, checkBtn,
      h('button', { class: 'btn', type: 'button', onclick: () => { [...line.children].forEach((b) => pool.append(b)); checkBtn.disabled = true; } }, 'Neu anfangen')));
    return { instr: task('Ordena las palabras.', 'Bring die Wörter in die richtige Reihenfolge.'), question: it.de ? h('p', { class: 'question de-q' }, it.de) : null };
  },

  forma({ it, body, finish, isAnswered, track }) {
    const chunks = it.w.split('/').map((c) => c.trim());
    const show = h('p', { class: 'chunks' }, chunks.map((c) => h('span', { class: 'chunk', html: c.replace(/\*(.+?)\*/g, '<i>$1</i>') })));
    const input = track(typedInput('Dein Satz', { class: 'answer wide' }));
    const submit = () => {
      if (isAnswered()) return;
      const r = evaluate(it, { text: input.value }, { profile });
      if (r.empty) { emptyHint(input); return; }
      input.classList.add(r.ok ? 'right' : 'wrong');
      finish(r.ok, r.hint, r.ok && !r.hint ? null : (r.expected || it.a[0]), { note: it.de ? `Hinweis: ${it.de}` : null });
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    body.append(show, h('div', { class: 'typed' }, input), h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen'), idk(() => finish(false, false, it.a[0]))));
    return { instr: task('Formula frases.', 'Bilde einen Satz. Kursive Wörter musst du anpassen, [ ] nennt die Person.') };
  },

  fix({ it, body, finish, isAnswered, track }) {
    const input = track(typedInput('Verbesserter Satz', { class: 'answer wide', value: it.q }));
    input.value = it.q;
    const submit = () => {
      if (isAnswered()) return;
      const r = evaluate(it, { text: input.value }, { profile });
      if (r.unchanged) { input.classList.add('nudge'); setTimeout(() => input.classList.remove('nudge'), 400); return; }
      input.classList.add(r.ok ? 'right' : 'wrong');
      finish(r.ok, r.hint, r.ok && !r.hint ? null : it.a[0]);
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    body.append(h('p', { class: 'question wrong-sent' }, it.q), h('div', { class: 'typed' }, input), h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen'), idk(() => finish(false, false, it.a[0]))));
    return { instr: task('Corrige el error.', 'In jedem Satz steckt ein Fehler. Verbessere den Satz direkt im Feld.') };
  },

  tr({ it, body, finish, isAnswered, track }) {
    const input = track(typedInput('Dein Satz', { class: 'answer wide' }));
    const submit = () => {
      if (isAnswered()) return;
      const r = evaluate(it, { text: input.value }, { profile });
      if (r.empty) { emptyHint(input); return; }
      input.classList.add(r.ok ? 'right' : 'wrong');
      finish(r.ok, r.hint, r.ok && !r.hint ? null : it.a[0]);
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    body.append(h('p', { class: 'question' }, it.q), h('p', { class: 'how' }, it.how), h('div', { class: 'typed' }, input), h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen'), idk(() => finish(false, false, it.a[0]))));
    return { instr: task('Transforma la frase.', 'Forme den Satz um.') };
  },

  cloze({ it, body, finish, track }) {
    const gaps = [];
    const p = h('p', { class: 'cloze-text' });
    it.text.split(/(\{[^}]+\})/).forEach((seg) => {
      const m = seg.match(/^\{([^|}]+)\|?([^}]*)\}$/);
      if (!m) { p.append(seg); return; }
      const ans = m[1].split('/').map((s) => s.trim());
      const hint = (m[2] || '').trim();
      const inp = track(typedInput(hint ? `Lücke (${hint})` : 'Lücke', { class: 'gap-in', size: Math.max(4, ans[0].length + 1) }));
      gaps.push({ inp, ans });
      p.append(h('span', { class: 'gap-wrap' }, inp, hint && !it.bank && hint !== ans[0] && hint !== '?' ? h('span', { class: 'gap-hint' }, `(${hint})`) : null));
    });
    gaps.forEach((g, k) => g.inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); (gaps[k + 1]?.inp || null)?.focus(); if (!gaps[k + 1]) submit(); } }));
    let bankEl = null;
    if (it.bank) {
      bankEl = h('div', { class: 'bank', 'aria-label': 'Wortkasten' }, shuffle(gaps.map((g) => g.ans[0])).map((w) => h('button', { type: 'button', class: 'chip', onmousedown: (e) => e.preventDefault(), onclick: (e) => {
        const target = gaps.find((g) => g.inp === document.activeElement && !g.inp.value) || gaps.find((g) => !g.inp.value);
        if (!target) return;
        target.inp.value = w; e.currentTarget.classList.add('used'); e.currentTarget.disabled = true;
        const nxt = gaps.find((g) => !g.inp.value); (nxt || target).inp.focus();
      } }, w)));
    }
    const submit = () => {
      const empty = gaps.find((g) => !g.inp.value.trim());
      if (empty && !confirmEmpty.armed) { confirmEmpty.armed = true; empty.inp.focus(); fill(note, 'Es sind noch Lücken frei. Noch einmal „Prüfen“ wertet trotzdem aus.'); return; }
      const res = evaluate(it, { texts: gaps.map((g) => g.inp.value) }, { profile });
      const { good, hint, ok } = res;
      gaps.forEach((g, k) => {
        const r = res.rows[k];
        g.inp.classList.add(r.ok ? (r.hint ? 'hinted' : 'right') : 'wrong');
        if (!r.ok || r.hint) g.inp.insertAdjacentElement('afterend', h('span', { class: 'tab-fix' }, g.ans[0]));
      });
      finish(ok, hint, null, { label: `${good} von ${gaps.length} Lücken richtig. ` + (hint ? 'Achte auf die Akzente. ' : '') + (ok ? '' : 'Ab 80 % zählt der Text als geschafft. ') + (good < gaps.length ? 'Die Lösungen stehen grün im Text.' : '') });
    };
    const confirmEmpty = { armed: false };
    const note = h('p', { class: 'small muted' });
    body.append(it.title ? h('h3', { class: 'cloze-title' }, it.title) : null, bankEl, p, note, h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen')));
    return { instr: it.bank ? task('Completa el texto con las palabras del cuadro.', 'Ergänze den Text mit den Wörtern aus dem Kasten.') : task('Completa el texto.', 'Ergänze den Text. In Klammern steht, was du brauchst.') };
  },

  kasten({ it, body, finish, track }) {
    // Satzbaukasten wie im Cuaderno: Person wählen, Verbform schreiben, Ziel wählen
    const subjOpts = shuffle(it.subj);
    const destOpts = it.dest;
    const rows = Array.from({ length: it.n || 4 }, (_, k) => {
      const s = h('select', { 'aria-label': `Satz ${k + 1}: Person` }, h('option', { value: '' }, '–'), subjOpts.map(([l], i) => h('option', { value: String(it.subj.findIndex((x) => x[0] === l)) }, l)));
      const inp = track(typedInput(`Satz ${k + 1}: Verb`, { class: 'answer kasten-in' }));
      const d = h('select', { 'aria-label': `Satz ${k + 1}: Ergänzung` }, h('option', { value: '' }, '–'), destOpts.map(([l], i) => h('option', { value: String(i) }, l)));
      const row = h('div', { class: 'kasten-row' }, h('span', { class: 'k-no' }, `${k + 1}`), s, inp, d);
      return { s, inp, d, row };
    });
    const submit = () => {
      const missing = rows.find((r) => !r.s.value || !r.d.value || !r.inp.value.trim());
      if (missing) { (missing.s.value ? (missing.inp.value.trim() ? missing.d : missing.inp) : missing.s).focus(); fill(note, 'Bilde alle Sätze: Person wählen, Verbform schreiben, Ergänzung wählen.'); return; }
      const res = evaluate(it, { rows: rows.map((r) => ({ subj: Number(r.s.value), dest: Number(r.d.value), text: r.inp.value })) }, { profile });
      const { good, hint } = res;
      rows.forEach((r, k) => {
        const x = res.rows[k];
        r.row.classList.add(x.ok ? 'right' : 'wrong');
        if (!x.ok || x.hint) r.row.append(h('span', { class: 'tab-fix' }, x.expected));
      });
      finish(res.ok, hint, null, { label: `${good} von ${rows.length} Sätzen richtig. ` });
    };
    const note = h('p', { class: 'small muted' });
    const what = it.mid ? `die passende Form von <i>${it.verb.split(' ')[0]}</i> + <i>${it.mid}</i>` : `die passende Form von <i>${it.verb}</i>`;
    const joinNote = it.dest.some((d) => d[1]) ? ' und das, was vor der Ergänzung fehlt (z. B. <i>al</i> oder <i>a la</i>)' : '';
    body.append(
      h('div', { class: 'kasten-cols' },
        h('div', {}, h('b', {}, 'Personen'), h('ul', {}, it.subj.map(([l]) => h('li', {}, l)))),
        h('div', { class: 'k-mid' }, h('b', {}, it.verb)),
        h('div', {}, h('b', {}, 'Ergänzungen'), h('ul', {}, it.dest.map(([l]) => h('li', {}, l))))),
      h('p', { class: 'small', html: `Schreib in das Feld ${what}${joinNote}. Ein <i>no</i> davor ist erlaubt.` }),
      h('div', { class: 'kasten' }, rows.map((r) => r.row)), note,
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen')));
    return { instr: task(`Forma ${it.n || 4} frases.`, `Bilde ${it.n || 4} Sätze mit dem Satzbaukasten.`) };
  },

  // Eigene Sätze (Paso 4): 1. geübte Form vorhanden (need), 2. typische Fehler (js/satzcheck.js),
  // 3. Vergleich mit dem Beispiel + Prüffragen der Station, optional LanguageTool. XP erst nach „Fertig“.
  write({ it, body, finish, isAnswered, setActions }) {
    const ta = h('textarea', { class: 'write short', rows: 3, 'aria-label': 'Dein Text', spellcheck: 'false', autocapitalize: 'sentences' });
    const wc = h('span', { class: 'wc' }, '0 Wörter');
    const words = () => (ta.value.trim().match(/\S+/g) || []).length;
    ta.addEventListener('input', () => { wc.textContent = `${words()} ${words() === 1 ? 'Wort' : 'Wörter'}${it.min ? ` (mindestens ${it.min} Wörter nötig)` : ''}`; });
    ta.dispatchEvent(new Event('input'));
    const tips = h('div', { class: 'satz-fb', 'aria-live': 'polite' });
    const stage = h('div', { class: 'satz-compare' });
    let tries = 0, overridden = false, compared = null;

    const problems = () => writeProblems(ta.value, it, { checkSentence: findErrors, plausibility, hasNumberWord, needRe });
    const showProblems = ({ list, errs }) => {
      fill(tips,
        h('p', { class: 'satz-head' }, errs.length ? 'Die Seite hat etwas gefunden. Prüf die Stelle, meist stimmt der Hinweis, aber nicht immer:' : 'Noch nicht ganz:'),
        h('ul', { class: 'satz-list' },
          list.map((p) => h('li', {}, p.msg)),
          errs.map((e) => h('li', {}, h('b', { lang: 'es' }, `„${e.at}“`), ' ', e.msg))),
        errs.length && !list.length ? h('button', { class: 'btn small', type: 'button', onclick: () => { overridden = true; tries++; compare(); } }, 'Ich glaube, mein Satz stimmt so') : null);
      ta.focus();
    };
    const submit = () => {
      if (isAnswered()) return;
      const r = problems();
      if (r.list.length || r.errs.length) { tries++; showProblems(r); return; }
      compare();
    };

    // Vergleichsschritt: Beispiel + Prüffragen + optional LanguageTool
    function compare() {
      compared = ta.value.trim();
      fill(tips);
      const qs = [...(COMPARE[it.topic] || []), COMPARE_ALL];
      const note = h('p', { class: 'small satz-note' });
      const boxes = qs.map((q) => h('label', { class: 'self' }, h('input', { type: 'checkbox', onchange: () => { note.textContent = ''; } }), h('span', {}, q)));
      const ltOut = h('div', { class: 'satz-lt', 'aria-live': 'polite' });
      const consent = h('input', { type: 'checkbox', checked: ltConsent() || null });
      const runLT = async (e) => {
        if (!consent.checked) { fill(ltOut, h('p', { class: 'small' }, 'Bitte erst zustimmen.')); return; }
        setLtConsent(true);
        const text = ta.value.trim();
        e.target.disabled = true;
        fill(ltOut, h('p', { class: 'small muted' }, 'LanguageTool prüft …'));
        try {
          const ms = await checkSpanish(text);
          fill(ltOut, ms.length
            ? h('ul', { class: 'satz-list' }, ms.map((m) => {
              const ex = explain(m, text);
              return h('li', {}, h('b', { lang: 'es' }, `„${text.substr(m.offset, m.length)}“`), ` ${ex.label}: ${ex.tip}`,
                h('br'), h('span', { class: 'small muted', lang: 'es' }, 'LanguageTool: ', m.message));
            }))
            : h('p', { class: 'small' }, 'LanguageTool hat nichts gefunden. Das heißt nicht, dass alles richtig ist.'));
        } catch (err) {
          fill(ltOut, h('p', { class: 'small' }, LT_MESSAGES[err.kind] || LT_MESSAGES.server));
        }
        e.target.disabled = false;
      };
      const done = () => {
        if (isAnswered()) return;
        if (ta.value.trim() !== compared) {
          const r = problems();
          if (r.list.length || (r.errs.length && !overridden)) { tries++; setActions(...startActions()); fill(stage); showProblems(r); return; }
          compared = ta.value.trim();
        }
        if (!boxes.every((b) => b.querySelector('input').checked)) {
          note.textContent = 'Hake alles ab, was bei dir stimmt. Wenn etwas nicht stimmt, verbessere zuerst deinen Satz.';
          return;
        }
        finish(true, tries > 0, null, { label: tries ? 'Gut verbessert. ' : 'Abgegeben. ' });
      };
      fill(stage,
        h('p', { class: 'howcheck small', role: 'note' }, overridden
          ? 'In Ordnung. Die Seite kann sich irren. Vergleiche besonders genau mit dem Beispiel.'
          : [h('b', {}, 'Die Seite hat nichts gefunden. '), 'Das heißt nicht, dass alles richtig ist: Sie kennt nur typische Fehler. Vergleiche genau mit dem Beispiel.']),
        h('div', { class: 'satz-model' }, h('span', { class: 'small muted' }, 'Beispiel: '), h('b', { lang: 'es' }, it.model)),
        h('p', { class: 'small' }, 'Vergleiche mit deinem Satz und hake ab, was bei dir stimmt. Du kannst oben noch verbessern.'),
        boxes, note,
        h('details', { class: 'satz-more' },
          h('summary', {}, 'Zusätzlich mit LanguageTool prüfen'),
          h('label', { class: 'self small' }, consent, h('span', {}, 'Mein Satz wird an LanguageTool (languagetool.org) geschickt. Ich schreibe keine echten Namen oder Adressen.')),
          h('button', { class: 'btn small', type: 'button', onclick: runLT }, 'Prüfen'),
          ltOut));
      // In der Aktionsleiste (js/quiz.js): jetzt „Fertig“ statt „Prüfen“
      setActions(h('button', { class: 'btn primary', onclick: done }, 'Fertig'));
    }

    body.append(h('p', { class: 'question' }, it.q), ta, h('div', { class: 'row space' }, wc), tips, stage);
    const startActions = () => [h('button', { class: 'btn primary', onclick: submit }, 'Prüfen'),
      h('button', { class: 'btn', onclick: () => finish(false, false, h('b', {}, it.model), { label: 'Beispiel: ', peek: true, note: 'Diese Aufgabe zählt nicht. Schreib beim nächsten Mal einen eigenen Satz, dann bekommst du Punkte.' }) }, 'Beispiel zeigen')];
    setActions(...startActions());
    return { instr: task('Escribe una frase completa en español.', 'Schreib einen ganzen Satz auf Spanisch, keine einzelnen Wörter. Die Seite sucht typische Fehler, danach vergleichst du mit einem Beispiel.') };
  },
};

function questionLine(it) {
  return h('p', { class: 'question' }, h('span', { html: it.q.replace('___', '<span class="blank">___</span>') }), it.h ? h('span', { class: 'hint' }, ` (${it.h})`) : null);
}

const idk = (fn) => h('button', { class: 'btn', type: 'button', onclick: fn }, 'Weiß ich nicht');

function accentBarFor(getInput) {
  return h('div', { class: 'accents', 'aria-label': 'Sonderzeichen einfügen' },
    ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'].map((c) => h('button', {
      type: 'button', class: 'acc keep', tabindex: '-1',
      onmousedown: (e) => e.preventDefault(),
      onclick: () => {
        const input = getInput();
        if (!input || input.disabled) return;
        const s = input.selectionStart ?? input.value.length, e = input.selectionEnd ?? s;
        input.value = input.value.slice(0, s) + c + input.value.slice(e);
        input.focus(); input.setSelectionRange(s + 1, s + 1);
        input.dispatchEvent(new Event('input'));
      },
    }, c)));
}
