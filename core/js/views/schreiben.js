// Textproduktion: geführter Ablauf in vier Schritten
//   1 Planear   Stichwörter zu jedem Leitpunkt
//   2 Escribir  Text schreiben; Hilfe (Wörter, dann Redemittel einzeln) nur auf Wunsch
//   3 Mejorar   Textlupe: Verbesserungsideen passend zur Aufgabe (Konnektoren, Adjektive …)
//   4 Revisar   Inhalt (Leitpunkte), Sprache (LanguageTool + typische Fehler), Selbstcheck, abschließen
// Daten: js/data/schreiben.js. LanguageTool: js/languagetool.js.
import { state, save, topicLevel, LEVELS, saveDraft, finishWriting } from '../runtime.js';
import { TASKS, taskById, sameStarts } from '../runtime.js';
import { checkSentence } from '../runtime.js';
import { SCHREIBEN_CAN, textById, feature } from '../runtime.js';
import { textBox } from './lesen.js';
import { fill, h, task, ref, toast } from '../ui.js';
import { metroLine, lineBadge, legend } from '../lines.js';
import { accentBar } from './checkin.js';
import { checkSpanish, LTError, LT_MESSAGES, ltConsent, setLtConsent, explain } from '../runtime.js';

const STEPS = [
  { es: 'Planear', de: 'Ideen sammeln' },
  { es: 'Escribir', de: 'Text schreiben' },
  { es: 'Mejorar', de: 'Text verbessern' },
  { es: 'Revisar', de: 'Text überprüfen' },
];

export function renderList(app) {
  app.append(
    h('header', { class: 'page-head' },
      h('h1', {}, lineBadge('T', 'big'), 'Producción de textos'),
      h('p', {}, 'Textproduktion. Kleine Schreibaufgaben zu je einem Thema. Du gehst in vier Schritten vor: Ideen sammeln, schreiben, verbessern, überprüfen. Hilfe bekommst du nur, wenn du sie brauchst.'),
      legend()),
    metroLine('T', TASKS.map((t) => ({ label: t.title, sub: t.de, level: topicLevel('schreiben:' + t.id), href: `#/schreiben/${t.id}` })), { title: false }),
    h('section', { class: 'panel' },
      h('h2', {}, 'Du kannst …'),
      h('ul', {}, SCHREIBEN_CAN.map((c) => h('li', {}, c.text)))),
  );
}

const words = (t) => (t.trim().match(/[\p{L}\d]+/gu) || []).length;

export function renderTask(app, id) {
  const tk = taskById(id);
  if (!tk) { location.hash = '#/schreiben'; return; }
  const idx = TASKS.indexOf(tk);
  const lvl = topicLevel('schreiben:' + id);
  const w = (state.writing[id] ||= { text: '', days: [] });
  w.notes ||= [];  // Stichwörter je Leitpunkt
  w.help ||= {};   // aufgedeckte Hilfe-Stufen je Leitpunkt (Schlüssel: Index oder 'frame')
  const unlockAt = [0, 0, Math.ceil(tk.min * 0.6), tk.min]; // Wörter, ab denen ein Schritt offen ist
  let step = Math.min(w.step ?? (w.text ? 1 : 0), 3);

  // ---------- gemeinsames Textfeld (wandert zwischen Schritt 2 bis 4) ----------
  const area = h('textarea', { class: 'write', rows: 10, spellcheck: 'false', lang: 'es', 'aria-label': 'Dein Text', placeholder: 'Escribe aquí … | Schreib hier …' });
  area.value = w.text || '';
  const counter = h('span', { class: 'wc' });
  const editor = h('div', { class: 'editor' },
    area,
    h('div', { class: 'write-bar' }, counter, h('span', { class: 'muted small' }, 'Dein Text wird automatisch gespeichert.')),
    accentBar(area));

  const listeners = new Set(); // Schritt-Ansichten, die bei Eingabe neu rechnen
  let saveTimer, liveTimer;
  const n = () => words(area.value);
  const updateCounter = () => {
    const c = n();
    counter.textContent = `${c} Wörter${c < tk.min ? ` (Ziel: mindestens ${tk.min})` : ' ✓'}`;
    counter.classList.toggle('ok', c >= tk.min);
  };
  area.addEventListener('input', () => {
    updateCounter();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveDraft(id, area.value), 400);
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => { renderStepper(); listeners.forEach((f) => f()); }, 350);
  });
  updateCounter();

  // ---------- Schrittleiste ----------
  const stepper = h('ol', { class: 'steps', 'aria-label': 'Schritte' });
  const stage = h('div', { class: 'stage' });
  const open = (i) => n() >= unlockAt[i];
  function renderStepper() {
    fill(stepper, STEPS.map((s, i) => h('li', { class: `step${i === step ? ' now' : ''}${i < step ? ' done' : ''}` },
      h('button', {
        type: 'button', disabled: !open(i), 'aria-current': i === step ? 'step' : null,
        title: open(i) ? null : `Ab ${unlockAt[i]} Wörtern`,
        onclick: () => go(i),
      }, h('span', { class: 'step-n' }, i + 1), h('span', { class: 'step-t' }, h('b', {}, s.es), h('small', {}, open(i) ? s.de : `ab ${unlockAt[i]} Wörtern`))))));
  }
  function go(i, scroll = true) {
    if (!open(i)) return;
    step = i; w.step = i; save();
    listeners.clear();
    renderStepper();
    fill(stage, [planStep, writeStep, improveStep, reviewStep][i]());
    if (scroll) stepper.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }
  const nextBtn = (i, label) => {
    const btn = h('button', { class: 'btn primary', onclick: () => go(i) }, label);
    const note = h('span', { class: 'muted small next-note' });
    const upd = () => {
      btn.disabled = !open(i);
      note.textContent = open(i) ? '' : `Noch ${unlockAt[i] - n()} Wörter, dann geht es weiter.`;
    };
    listeners.add(upd); upd();
    return h('div', { class: 'row next-row' }, btn, note);
  };
  const stepHead = (i, es, de, text) => [
    h('h2', {}, h('span', { class: 'step-pill' }, `Paso ${i + 1}`), ' ', STEPS[i].es),
    task(es, de),
    text ? h('p', { class: 'step-tip' }, text) : null,
  ];

  // ---------- Schritt 1: Planear ----------
  function planStep() {
    let t;
    return h('section', { class: 'panel' },
      stepHead(0, 'Apunta ideas.', 'Notiere Stichwörter.', 'Was willst du zu jedem Punkt sagen? Stichwörter reichen, auf Spanisch oder Deutsch. Noch keine ganzen Sätze.'),
      h('div', { class: 'plan' }, tk.points.map((p, i) => {
        const inp = h('input', { class: 'answer plan-in', 'aria-label': p.de, placeholder: 'Stichwörter …', maxlength: 200 });
        inp.value = w.notes[i] || '';
        inp.addEventListener('input', () => { w.notes[i] = inp.value; clearTimeout(t); t = setTimeout(save, 400); });
        return h('label', { class: 'plan-item' }, h('span', { class: 'plan-q' }, `${i + 1}. ${p.de}`), inp);
      })),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => go(1) }, 'Weiter: Text schreiben')));
  }

  // ---------- Schritt 2: Escribir ----------
  function helpBox(key, title, p) {
    const stages = [];
    if (p.words) stages.push(h('p', { class: 'help-words' }, h('b', {}, 'Wörter: '), p.words));
    (p.phrases || []).forEach(([es, de]) => stages.push(h('p', { class: 'help-phrase' }, h('b', {}, es), h('br'), h('span', { class: 'muted small' }, de))));
    const box = h('div', { class: 'help' });
    const draw = () => {
      const r = w.help[key] || 0;
      fill(box,
        h('p', { class: 'help-q' }, title),
        stages.slice(0, r),
        r < stages.length ? h('button', {
          class: 'btn small', type: 'button',
          onclick: () => { w.help[key] = r + 1; save(); draw(); },
        }, r === 0 ? (p.words ? 'Wörter zeigen' : 'Satzanfang zeigen') : 'Noch ein Satzanfang') : null);
    };
    draw();
    return box;
  }
  function writeStep() {
    const notes = tk.points.map((p, i) => [p, w.notes[i]]).filter(([, x]) => x && x.trim());
    return h('div', { class: 'write-grid' },
      h('section', { class: 'panel' },
        stepHead(1, 'Escribe tu texto.', 'Schreib deinen Text.', `Schreib zu jedem Punkt ein paar Sätze, mindestens ${tk.min} Wörter. Fehler sind jetzt egal, du verbesserst später.`),
        notes.length ? h('div', { class: 'notes' }, h('b', {}, 'Deine Stichwörter'),
          h('ul', {}, notes.map(([p, x]) => h('li', {}, h('span', { class: 'muted' }, p.de + ': '), x)))) : null,
        editor,
        nextBtn(2, 'Weiter: Text verbessern')),
      h('aside', { class: 'panel help-panel' },
        h('h3', {}, 'Ayuda ', h('span', { class: 'de-sub' }, 'Hilfe')),
        h('p', { class: 'small muted' }, 'Versuch es zuerst selbst. Wenn du nicht weiterkommst, hol dir Hilfe zu einem Punkt, Schritt für Schritt.'),
        tk.frame ? helpBox('frame', 'Anfang und Schluss', { phrases: tk.frame }) : null,
        tk.points.map((p, i) => helpBox(i, `${i + 1}. ${p.de}`, p))));
  }

  // ---------- Geteilte Ansicht für Schritt 3 und 4 ----------
  // Beim Verbessern und Überprüfen muss der eigene Text sichtbar bleiben: Auf dem iPad steht er links und
  // bleibt beim Scrollen stehen, rechts laufen Anleitung, Textlupe und Checklisten. Schmal: angeheftet oben.
  const split = (headPanel, sideNodes) => h('div', { class: 'write-split' },
    h('div', { class: 'split-head' }, headPanel),
    h('section', { class: 'panel split-text', 'aria-label': 'Dein Text' }, h('p', { class: 'split-label' }, 'Dein Text'), editor),
    h('div', { class: 'split-side' }, sideNodes));

  // ---------- Schritt 3: Mejorar (Textlupe) ----------
  function improveStep() {
    const lupe = h('div', { class: 'lupe', 'aria-live': 'polite' });
    const draw = () => {
      const t = area.value;
      const items = tk.lupe.map((it) => {
        const found = it.find(t);
        return { ...it, found, ok: found.length >= it.need };
      });
      const starts = sameStarts(t);
      items.push(starts.length
        ? { label: 'Satzanfänge abwechseln', ok: false, found: [], tip: `Mehrere Sätze beginnen mit „${starts.join('“, „')}“. Fang einige Sätze anders an.`, ex: ['Además, …', 'Normalmente …', 'Por eso …', 'Mi hermana …'] }
        : { label: 'Satzanfänge abwechseln', ok: true, found: [] });
      const done = items.filter((x) => x.ok).length;
      fill(lupe,
        h('h3', {}, 'Textlupe ', h('span', { class: 'de-sub' }, `${done} von ${items.length} schon drin`)),
        h('ul', { class: 'tl-list' }, items.map((x) => h('li', { class: x.ok ? 'ok' : 'todo' },
          h('span', { class: 'lupe-icon', 'aria-hidden': 'true' }, x.ok ? '✓' : '+'),
          h('div', {},
            h('b', {}, x.label), x.ok ? h('span', { class: 'sr' }, ' (erledigt)') : null,
            x.found.length ? h('span', { class: 'lupe-found' }, ` ${x.found.join(', ')}`) : null,
            !x.ok ? h('p', { class: 'small' }, x.tip, x.ex ? [' z. B. ', h('i', {}, x.ex.join(' / '))] : null) : null)))),
        done === items.length ? h('p', { class: 'ok-note' }, '¡Genial! Dein Text ist schon richtig ausgebaut.') : null,
        h('p', { class: 'muted small' }, 'Die Textlupe zeigt Ideen, keine Fehler. Ob alles richtig ist, prüfst du im nächsten Schritt.'));
    };
    listeners.add(draw); draw();
    return split(
      h('section', { class: 'panel' },
        stepHead(2, 'Mejora tu texto.', 'Verbessere deinen Text.', 'Die Textlupe zeigt, womit dein Text besser wird, passend zu dieser Aufgabe. Sie aktualisiert sich, während du schreibst.')),
      [h('section', { class: 'panel' }, lupe), nextBtn(3, 'Weiter: Text überprüfen')]);
  }

  // ---------- Schritt 4: Revisar ----------
  const contentOk = tk.points.map(() => false);
  const selfOk = tk.check.map(() => false);
  let lt = { text: null, matches: null, error: null, busy: false };
  let localShown = false, ack = null; // ack: Text, bei dem die SuS die Hinweise der Seite bestätigt haben
  const local = (t) => checkSentence(t, { persons: tk.persons || {} });

  function reviewStep() {
    // A Inhalt
    const contentList = h('div', {});
    const drawContent = () => fill(contentList, tk.points.map((p, i) => {
      const seen = p.ok ? p.ok(area.value) : true;
      const box = h('input', { type: 'checkbox', checked: contentOk[i] || null, onchange: (e) => { contentOk[i] = e.target.checked; } });
      return h('label', { class: 'self' }, box, h('span', {}, p.de,
        h('span', { class: `auto ${seen ? 'yes' : 'no'}` }, seen ? ' Scheint drin zu sein.' : ' Nicht sicher gefunden. Prüf selbst.')));
    }));
    listeners.add(drawContent); drawContent();

    // B Sprache
    const ltBox = h('div', { class: 'lt', 'aria-live': 'polite' });
    const localBox = h('div', {});
    const consent = h('input', { type: 'checkbox', checked: ltConsent() || null });
    const ltBtn = h('button', { class: 'btn primary', type: 'button', onclick: runCheck }, 'Sprache prüfen');
    // Prüfung der Seite (offline, js/satzcheck.js): Person und Bezug, Angleichung, typische Fehler
    const drawLocal = () => {
      if (!localShown) return fill(localBox);
      const hits = local(area.value);
      fill(localBox, hits.length
        ? h('div', { class: 'local' }, h('h4', {}, 'Hinweise der Seite'),
          h('p', { class: 'small' }, 'Prüf jede Stelle. Meist stimmt der Hinweis, aber nicht immer.'),
          h('ul', {}, hits.map((x) => h('li', {}, h('b', { lang: 'es' }, `„${x.at}“`), ' ', x.msg))),
          ack === area.value
            ? h('p', { class: 'small' }, 'Du hast angegeben, dass diese Stellen so stimmen.')
            : h('button', { class: 'btn small', type: 'button', onclick: () => { ack = area.value; drawLocal(); } }, 'Ich habe alles geprüft, es stimmt so'))
        : h('p', { class: 'small' }, 'Die Seite hat nichts gefunden. Das heißt nicht, dass alles richtig ist.'));
    };
    const drawLT = () => {
      const stale = lt.text !== null && lt.text !== area.value;
      if (lt.busy) return fill(ltBox, h('p', { class: 'muted' }, 'LanguageTool prüft deinen Text …'));
      if (lt.error) return fill(ltBox, h('div', { class: 'feedback hint' }, h('p', {}, LT_MESSAGES[lt.error.kind] + (lt.error.kind === 'wait' ? ` (${lt.error.wait} s)` : ''))));
      if (lt.matches === null) return fill(ltBox);
      fill(ltBox,
        stale ? h('p', { class: 'feedback hint' }, 'Du hast den Text geändert. Prüf ihn noch einmal.') : null,
        lt.matches.length
          ? [h('p', {}, h('b', {}, `LanguageTool hat ${lt.matches.length} ${lt.matches.length === 1 ? 'Stelle' : 'Stellen'} gefunden.`), ' Verbessere sie oben im Textfeld und prüf dann noch einmal.'),
            marked(lt.text, lt.matches),
            h('ol', { class: 'lt-list' }, lt.matches.map((m, k) => ltItem(m, k, stale)))]
          : h('p', { class: 'small' }, 'LanguageTool hat nichts gefunden. Das heißt nicht, dass alles richtig ist.'));
    };
    async function runCheck() {
      if (!area.value.trim()) return;
      localShown = true;
      drawLocal();
      if (!consent.checked) { toast('Bitte erst unten zustimmen.'); consent.focus(); return; }
      setLtConsent(true);
      lt = { ...lt, busy: true, error: null }; ltBtn.disabled = true; drawLT();
      const text = area.value;
      try {
        lt = { text, matches: await checkSpanish(text), error: null, busy: false };
      } catch (e) {
        lt = { text: e.kind === 'wait' ? lt.text : null, matches: e.kind === 'wait' ? lt.matches : null, error: e instanceof LTError ? e : new LTError('server'), busy: false, failedOn: text };
      }
      ltBtn.disabled = false;
      drawLT(); drawLocal();
    }
    listeners.add(drawLT); listeners.add(drawLocal);
    drawLT(); drawLocal();

    // C Selbstcheck
    const selfList = tk.check.map((c, i) => h('label', { class: 'self' },
      h('input', { type: 'checkbox', checked: selfOk[i] || null, onchange: (e) => { selfOk[i] = e.target.checked; } }), h('span', {}, c)));

    // Abschließen
    const done = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const hint = (msg) => { done.className = 'feedback hint'; fill(done, h('p', {}, msg)); };
    const finish = () => {
      const t = area.value, c = n();
      const ltDone = lt.text === t || (lt.error && lt.error.kind !== 'wait' && lt.failedOn === t);
      if (c < tk.min) return hint(`Dein Text ist noch etwas kurz: ${c} von mindestens ${tk.min} Wörtern.`);
      if (!contentOk.every(Boolean)) return hint('A Inhalt: Hake erst alle Leitpunkte ab. Fehlt einer, ergänze ihn.');
      if (!ltDone) return hint('B Sprache: Prüf deinen Text mit „Sprache prüfen“, auch nach deinen letzten Änderungen.');
      if (local(t).length && ack !== t) { localShown = true; drawLocal(); return hint('B Sprache: Die Seite hat noch Hinweise (Person, Angleichung oder typische Fehler). Verbessere sie oder bestätige, dass sie so stimmen.'); }
      if (!selfOk.every(Boolean)) return hint('C Selbstcheck: Geh die ganze Liste durch und verbessere, was noch nicht stimmt.');
      saveDraft(id, t);
      const xp = finishWriting(id);
      done.className = 'feedback ok';
      fill(done, h('p', {}, xp ? `¡Muy bien! Aufgabe abgeschlossen: +${xp} XP.` : 'Heute schon abgeschlossen. Schreib an einem anderen Tag eine neue Version, dann wird die Station dominado.'),
        h('p', { class: 'small' }, 'Tipp: Zeig deinen Text deiner Lehrkraft oder einer Mitschülerin oder einem Mitschüler.'),
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => navigator.clipboard?.writeText(t).then(() => toast('📋 Text kopiert')) }, 'Text kopieren'),
          TASKS[idx + 1] ? h('a', { class: 'btn primary', href: `#/schreiben/${TASKS[idx + 1].id}` }, `Nächste Aufgabe: ${TASKS[idx + 1].title}`) : null));
    };

    return split(
      h('section', { class: 'panel' },
        stepHead(3, 'Revisa tu texto.', 'Überprüfe deinen Text.', 'Prüf zuerst den Inhalt, dann die Sprache. Verbessere direkt im Textfeld.')), [
      h('section', { class: 'panel review' },
        h('h3', {}, 'A Contenido ', h('span', { class: 'de-sub' }, 'Hast du alle Punkte bearbeitet?')),
        contentList),
      h('section', { class: 'panel review' },
        h('h3', {}, 'B Lengua ', h('span', { class: 'de-sub' }, 'Ist dein Spanisch richtig?')),
        checkInfo(),
        h('label', { class: 'self consent' }, consent,
          h('span', { class: 'small' }, 'Ich bin einverstanden, dass mein Text zur Prüfung an LanguageTool (languagetool.org) geschickt wird. Ich schreibe keine echten Namen, Adressen oder Telefonnummern in den Text.')),
        h('div', { class: 'row' }, ltBtn),
        ltBox, localBox),
      h('section', { class: 'panel review' },
        h('h3', {}, 'C Selbstcheck ', h('span', { class: 'de-sub' }, 'Lies deinen Text noch einmal.')),
        selfList,
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: finish }, 'Aufgabe abschließen')),
        done),
    ]);

    function ltItem(m, k, stale) {
      const ex = explain(m, lt.text);
      const sug = h('span', { class: 'lt-sug' });
      return h('li', { class: ex.optional ? 'optional' : '' },
        h('div', { class: 'lt-head' },
          h('b', {}, `„${lt.text.substr(m.offset, m.length) || '…'}“`),
          h('span', { class: 'lt-cat' }, ex.label)),
        h('p', { class: 'small' }, ex.tip),
        h('p', { class: 'small muted lt-msg', lang: 'es' }, 'LanguageTool: ', m.message),
        h('div', { class: 'lt-actions' },
          !stale ? h('button', { class: 'btn small', type: 'button', onclick: () => { area.focus(); area.setSelectionRange(m.offset, m.offset + m.length); } }, 'Im Text zeigen') : null,
          m.replacements.length ? h('button', { class: 'btn small', type: 'button', onclick: (e) => { e.target.remove(); sug.textContent = 'Vorschlag: ' + m.replacements.join(' / '); } }, 'Vorschlag zeigen') : null,
          sug));
    }
  }

  // Text mit markierten Fundstellen (nummeriert wie die Liste)
  function marked(text, matches) {
    const out = h('p', { class: 'lt-text', lang: 'es' });
    let pos = 0;
    [...matches].map((m, k) => ({ ...m, k })).sort((a, b) => a.offset - b.offset).forEach((m) => {
      if (m.offset < pos) return;
      out.append(text.slice(pos, m.offset), h('mark', {}, text.substr(m.offset, m.length) || ' ', h('sup', {}, m.k + 1)));
      pos = m.offset + m.length;
    });
    out.append(text.slice(pos));
    return out;
  }

  app.append(
    h('nav', { class: 'crumbs' }, h('a', { href: '#/schreiben' }, lineBadge('T', 'small'), 'Producción de textos'), h('span', { class: 'muted' }, ` Station ${idx + 1} von ${TASKS.length}`)),
    h('header', { class: 'page-head' },
      h('h1', {}, tk.title),
      h('p', {}, tk.de),
      h('p', { class: 'level-line' }, h('span', { class: `dot d${lvl}`, style: '--lc:#14905A' }), `${LEVELS[lvl].es}: ${lvl === 3 ? 'an zwei Tagen geschrieben' : lvl === 2 ? 'einmal abgeschlossen' : lvl === 1 ? 'Entwurf gespeichert' : 'noch nicht geschrieben'}`)),
    h('section', { class: 'panel writing-task' },
      task('Escribe un texto.', tk.situation),
      tk.source && feature('lesen') && textById(tk.source) ? h('details', { class: 'srcbox', open: true }, h('summary', {}, `Der Text: ${textById(tk.source).title}`), textBox(textById(tk.source)),
        h('p', { class: 'muted small' }, 'Schau beim Schreiben nur auf die Hauptpunkte. Schreib in eigenen Worten und im Präsens, ohne Sätze abzuschreiben.')) : null,
      h('p', { class: 'points-head' }, 'Das muss in deinem Text vorkommen:'),
      h('ol', { class: 'points' }, tk.points.map((p) => h('li', {}, p.de))),
      h('p', { class: 'min-words' }, `Mindestens ${tk.min} Wörter`)),
    stepper,
    stage,
  );
  if (!open(step)) step = 1;
  go(step, false);
}

// Kurzer Hinweis, was die automatische Prüfung kann und was nicht (auch in practice.js benutzt)
export function checkInfo() {
  return h('div', { class: 'howcheck', role: 'note' },
    h('p', {}, h('b', {}, 'So hilft dir die Prüfung')),
    h('ul', {},
      h('li', {}, h('b', {}, 'LanguageTool'), ' findet Rechtschreibung, Akzente und manche Grammatikfehler. Deine Aufgabe kennt es nicht.'),
      h('li', {}, h('b', {}, 'Die Seite'), ' prüft, ob dein Text zur Aufgabe passt (z. B. die richtige Person), und sucht typische Fehler.'),
      h('li', {}, h('b', {}, 'Beide können sich irren.'), ' Ein Hinweis ist eine Frage an dich: Stimmt das? Und keine Meldung heißt nicht „alles richtig“.')));
}
