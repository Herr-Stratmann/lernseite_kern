// Hörverstehen: Liste der Hörtexte und Übungsseite mit drei Verstehensstufen
import { recordAnswer, topicLevel, LEVELS } from '../runtime.js';
import { TEXTS, textById } from '../runtime.js';
import { HOEREN_CAN } from '../runtime.js';
import { fill, h, task, shuffle } from '../ui.js';
import { checkTyped } from '../runtime.js';
import { metroLine, lineBadge, legend } from '../lines.js';
import { enterFocus, quizHead, actionBar, nextButton } from '../quiz.js';

export function renderList(app) {
  app.append(
    h('header', { class: 'page-head' },
      h('h1', {}, lineBadge('H', 'big'), 'Comprensión auditiva'),
      h('p', {}, 'Hörverstehen. Jede Station ist ein kurzer Hörtext mit Aufgaben in drei Stufen: erst worum es geht, dann einzelne Informationen, dann Details.'),
      legend()),
    metroLine('H', TEXTS.map((t) => ({ label: t.title, sub: `Thema: ${t.theme}`, level: topicLevel('hoeren:' + t.id), href: `#/hoeren/${t.id}`, can: 'h-' + t.id })), { title: false }),
    h('section', { class: 'panel' },
      h('h2', {}, 'So übst du'),
      h('ol', {},
        h('li', {}, 'Lies zuerst die Wörterhilfe.'),
        h('li', {}, 'Hör den Text einmal ganz und beantworte die Frage zum Thema.'),
        h('li', {}, 'Hör noch einmal und achte auf einzelne Informationen. Du kannst auch die langsame Version wählen.'),
        h('li', {}, 'Zum Schluss geht es um Details. Erst danach schaust du ins Transkript.')),
      h('p', { class: 'muted small' }, '→ Du kannst ', HOEREN_CAN.map((c) => c.text.charAt(0).toLowerCase() + c.text.slice(1).replace(/\.$/, '')).join(' und '), '.')),
  );
}

// ---------- Abspielen: MP3, sonst Sprachausgabe des Browsers ----------
const hasFile = {};
async function fileExists(url) {
  if (url in hasFile) return hasFile[url];
  try { const r = await fetch(url, { method: 'HEAD' }); hasFile[url] = r.ok; } catch (e) { hasFile[url] = false; }
  return hasFile[url];
}

function spanishVoice(gender) {
  const voices = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
  const es = voices.filter((v) => /es[-_]ES/i.test(v.lang));
  const pool = es.length ? es : voices;
  return pool[gender === 'm' ? Math.min(1, pool.length - 1) : 0] || null;
}

let current = null;
function stopAll() {
  if (current) { current.pause(); current = null; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

function speak(text, slow, onEnd) {
  const male = { marc: 1, alvaro: 1 };
  let i = 0;
  const next = () => {
    if (i >= text.lines.length) { onEnd(); return; }
    const l = text.lines[i++];
    const u = new SpeechSynthesisUtterance(l.t);
    u.lang = 'es-ES';
    u.rate = slow ? 0.7 : 0.95;
    const v = spanishVoice(male[l.v] ? 'm' : 'f');
    if (v) u.voice = v;
    u.onend = () => setTimeout(next, 350);
    u.onerror = () => onEnd();
    speechSynthesis.speak(u);
  };
  next();
}

function player(text) {
  const status = h('span', { class: 'play-status', 'aria-live': 'polite' });
  const counter = { n: 0 };
  const note = h('p', { class: 'muted small' });
  const mk = (slow) => h('button', {
    class: 'btn play' + (slow ? '' : ' primary'), onclick: async (e) => {
      const btn = e.currentTarget;
      if (btn.classList.contains('playing')) { stopAll(); document.querySelectorAll('.play').forEach((b) => b.classList.remove('playing')); status.textContent = ''; return; }
      stopAll();
      document.querySelectorAll('.play').forEach((b) => b.classList.remove('playing'));
      btn.classList.add('playing');
      counter.n += 1;
      status.textContent = `Läuft … (${counter.n}. Mal gehört)`;
      const done = () => { btn.classList.remove('playing'); status.textContent = `${counter.n}× gehört`; root.dispatchEvent(new CustomEvent('heard')); };
      const src = `audio/${text.id}${slow ? '-lento' : ''}.mp3`;
      if (await fileExists(src)) {
        current = new Audio(src);
        current.onended = done;
        current.play().catch(done);
      } else if ('speechSynthesis' in window) {
        note.textContent = 'Hinweis: Die Aufnahme für diesen Text fehlt noch. Du hörst die Sprachausgabe deines Geräts.';
        speak(text, slow, done);
      } else {
        done();
        note.textContent = 'Dein Browser kann diesen Text gerade nicht abspielen.';
      }
    },
  }, slow ? '🐢 Langsam' : '▶ Normal');
  const root = h('div', { class: 'player' }, h('div', { class: 'row' }, mk(false), mk(true), status), note);
  return root;
}

const STAGES = [
  { key: 'global', es: 'Comprensión global', de: 'Worum geht es?', tip: 'Hör den Text einmal ganz. Achte nur darauf, worum es geht.' },
  { key: 'selektiv', es: 'Comprensión selectiva', de: 'Einzelne Informationen', tip: 'Hör noch einmal und achte auf die gefragten Informationen.' },
  { key: 'detail', es: 'Comprensión detallada', de: 'Details', tip: 'Hör noch einmal genau hin. Zahlen kannst du auch als Ziffern schreiben.' },
];

export function renderText(app, id) {
  const text = textById(id);
  if (!text) { location.hash = '#/hoeren'; return; }
  const idx = TEXTS.indexOf(text);
  const topic = 'hoeren:' + id;
  const lvl = topicLevel(topic);
  const stagesBox = h('div');
  const transcript = h('div');
  const bar = actionBar();
  const stageResults = [null, null, null];
  const tried = new Set(); // nur der erste Versuch je Stufe zählt für Fortschritt und Themen-Level
  let heard = false;
  let stage = 0;
  const makeHead = () => quizHead({
    back: '#/hoeren', line: 'H', title: `${text.title} · Station ${idx + 1} von ${TEXTS.length}`,
    counter: `Stufe ${Math.min(stage + 1, 3)} von 3`, results: stageResults, current: stageResults[stage] ? -1 : stage,
  });
  let qhead = makeHead();
  enterFocus();

  // Abspielen immer erreichbar: kleiner Knopf links in der Aktionsleiste, steuert den Player oben
  const pl = player(text);
  const miniIco = h('span', { 'aria-hidden': 'true' }, '▶');
  const miniTxt = h('span', { class: 'lm-text' }, 'Nochmal hören');
  const mini = h('button', { class: 'btn listen-mini', type: 'button', 'aria-label': 'Hörtext abspielen', onclick: () => {
    const playing = pl.querySelector('.play.playing');
    (playing || pl.querySelector('.play.primary')).click();
  } }, miniIco, miniTxt);
  const syncMini = () => {
    const on = !!pl.querySelector('.play.playing');
    mini.classList.toggle('playing', on);
    miniIco.textContent = on ? '■' : '▶';
    miniTxt.textContent = on ? 'Stopp' : 'Nochmal hören';
    mini.setAttribute('aria-label', on ? 'Hörtext anhalten' : 'Hörtext abspielen');
  };
  new MutationObserver(syncMini).observe(pl, { subtree: true, attributes: true, attributeFilter: ['class'] });
  bar.lead(mini);

  app.append(
    qhead,
    h('header', { class: 'page-head' },
      h('h1', {}, text.title),
      h('p', {}, `Thema: ${text.theme}. Hör zu und löse die Aufgaben.`),
      h('p', { class: 'level-line' }, h('span', { class: `dot d${lvl}`, style: '--lc:#C8236A' }), `${LEVELS[lvl].es}: ${LEVELS[lvl].de}`)),
    h('section', { class: 'panel listen' },
      task('Escucha.', 'Hör zu.'),
      pl,
      h('details', { class: 'how', open: true }, h('summary', {}, 'Wörterhilfe'),
        h('dl', { class: 'notes' }, text.notes.map(([es, de]) => [h('dt', {}, es), h('dd', {}, de)]).flat()))),
    stagesBox,
    transcript,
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
        const inp = h('input', { type: 'text', class: 'answer', autocomplete: 'off', 'aria-label': 'Antwort', oninput: (e) => { answers.set(k, e.target.value); clearPending(); } });
        box.append(inp);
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
          if (ok) right++;
          recordAnswer({ topic, correct: ok, retry: tried.has(stage), key: `${id}:${st.key}:${k}` });
        });
        tried.add(stage);
        stageResults[stage] = right === items.length ? 'ok' : right ? 'hint' : 'bad';
        qhead.replaceWith(qhead = makeHead());
        fb.className = 'feedback ' + (right === items.length ? 'ok' : right ? 'hint' : 'bad');
        fill(fb,
          h('p', {}, `${right} von ${items.length} richtig.`),
          h('p', { class: 'small' }, right === items.length ? '¡Muy bien!' : right ? 'Fast. Hör noch einmal hin, bevor du weitermachst.' : 'Hör den Text noch einmal in Ruhe an und versuch die Stufe erneut.'),
          stage === 2 ? h('p', {}, 'Jetzt kannst du dir das Transkript ansehen.') : null,
          right < items.length ? h('p', { class: 'small' }, 'Nur der erste Versuch zählt für Punkte und Fortschritt.') : null);
        const again = right < items.length ? h('button', { class: 'btn', type: 'button', onclick: () => { stageResults[stage] = null; stagesBox.lastElementChild?.remove(); transcript.replaceChildren(); qhead.replaceWith(qhead = makeHead()); showStage(); } }, 'Stufe noch einmal versuchen') : null;
        if (stage < 2) {
          const go = nextButton(`Weiter zu Stufe ${stage + 2}`, () => { stage++; qhead.replaceWith(qhead = makeHead()); showStage(); });
          bar.set(...[again, go].filter(Boolean));
          go.focus();
        } else showTranscript(again);
      },
    }, 'Prüfen');

    // Antworten erst freischalten, wenn der Text einmal ganz gehört wurde
    const locks = () => [...qs.flatMap((b) => [...b.querySelectorAll('button.opt, input.answer')]), check];
    const lockNote = h('p', { class: 'stage-lock', role: 'status' }, '🔒 Hör zuerst den Text einmal ganz an (▶ Normal oder 🐢 Langsam). Danach kannst du antworten.');
    const unlock = () => { if (!heard) { heard = true; } locks().forEach((e) => { if (!e.closest('[data-done]')) e.disabled = false; }); lockNote.remove(); };
    if (!heard) { locks().forEach((e) => { e.disabled = true; }); pl.addEventListener('heard', unlock, { once: true }); } else lockNote.remove();
    stagesBox.append(h('section', { class: 'panel stage' },
      h('p', { class: 'stage-no' }, `Stufe ${stage + 1} von 3`),
      h('h2', {}, st.es, ' ', h('span', { class: 'de-sub' }, st.de)),
      h('p', { class: 'stage-tip' }, st.tip),
      lockNote, qs, fb));
    bar.set(check);
  };

  const showTranscript = (again) => {
    transcript.append(h('details', { class: 'panel' }, h('summary', {}, h('b', {}, 'Transkript anzeigen')),
      h('div', { class: 'transcript' }, text.lines.map((l) => h('p', {}, text.lines.length > 1 ? h('b', {}, l.s + ': ') : null, l.t)))));
    bar.set(
      again || null,
      h('button', { class: 'btn', onclick: () => { app.replaceChildren(); renderText(app, id); } }, 'Noch einmal üben'),
      TEXTS[idx + 1] ? h('a', { class: 'btn primary', href: `#/hoeren/${TEXTS[idx + 1].id}` }, `Nächster Text: ${TEXTS[idx + 1].title}`) : h('a', { class: 'btn primary', href: '#/hoeren' }, 'Zur Übersicht'));
  };

  showStage();
}
