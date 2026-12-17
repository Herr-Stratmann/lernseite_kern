// Probeklausur: ein Eintrag, drei Teile (Hören, Wortschatz und Grammatik, Schreiben), Zeitlimit, keine Hilfen.
// Rückmeldung gibt es erst nach dem Abgeben (oder wenn die Zeit abläuft); die Auswertung verweist auf passende Stationen.
import { state, save, dayStr, addXP, checkBadges } from '../runtime.js';
import { PROBE_TEXT } from '../runtime.js';
import { PROBE_MINUTES, PROBE_WG, PROBE_WRITE } from '../runtime.js';
import { grammarById } from '../runtime.js';
import { checkSentence, plausibility } from '../runtime.js';
import { h, task, shuffle } from '../ui.js';
import { checkTyped, loose } from '../runtime.js';
import { lineBadge } from '../lines.js';
import { enterFocus, exitFocus } from '../quiz.js';

const pts = (n) => (n === 1 ? '1 Punkt' : `${n} Punkte`);
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const wordCount = (t) => (t.trim().match(/\p{L}+/gu) || []).length;
const typed = (label, extra = {}) => h('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': label, ...extra });
let stopAudio = () => {};

export function render(app) {
  stopAudio();
  const last = state.probe[state.probe.length - 1];
  app.append(
    h('nav', { class: 'crumbs' }, h('a', { href: '#/' }, '‹ Inicio')),
    h('header', { class: 'page-head' },
      h('h1', {}, 'Probeklausur ', h('span', { class: 'de-sub' }, 'Üben unter Klausurbedingungen')),
      h('p', {}, 'Eine Klausur wie die echte, nur zum Üben. Du bekommst erst am Ende eine Auswertung und siehst dann, was du noch wiederholen solltest.')),
    h('section', { class: 'panel' },
      h('ol', { class: 'probe-parts' },
        h('li', {}, lineBadge('H'), h('span', {}, h('b', {}, 'Hören'), h('small', {}, 'Ein Hörtext mit Fragen. Du darfst ihn nur zweimal hören.'))),
        h('li', {}, lineBadge('G'), h('span', {}, h('b', {}, 'Wortschatz und Grammatik'), h('small', {}, 'Fünf Aufgaben zu den zentralen Themen: Texte mit Lücken, ser/estar/hay, Verben, Possessiva und Fragen. Alles mit neuen Texten.'))),
        h('li', {}, lineBadge('T'), h('span', {}, h('b', {}, 'Schreiben'), h('small', {}, `Ein Chat-Schreibauftrag mit ${PROBE_WRITE.points.length} Inhaltspunkten, mindestens ${PROBE_WRITE.min} Wörter.`)))),
      h('ul', { class: 'probe-rules' },
        h('li', {}, h('b', {}, `${PROBE_MINUTES} Minuten`), ' für alles zusammen. Danach wird automatisch abgegeben.'),
        h('li', {}, h('b', {}, 'Hörtext nur zweimal'), ': Die Wiedergabe ist technisch begrenzt. Ein Abbruch mit „Stopp“ zählt als Durchgang.'),
        h('li', {}, 'Keine Hilfen: keine Rückmeldung, keine Wörterhilfe, kein Transkript, keine Regeln.'),
        h('li', {}, 'Kopfhörer, Ruhe und Papier für Notizen helfen. Starte erst, wenn du Zeit am Stück hast.')),
      last ? h('p', { class: 'small muted' }, `Letzte Probeklausur (${last.day.split('-').reverse().join('.')}): Hören ${last.h} %, Wortschatz und Grammatik ${last.w} %, Schreiben ${last.s} %.`) : null,
      h('button', { class: 'btn primary block', onclick: () => { app.replaceChildren(); exam(app); } }, 'Probeklausur starten')),
  );
}

function exam(app) {
  enterFocus();
  const units = [];      // { part: 'h'|'w', label, topic, grade() → {ok, hint} , sol, given() }
  let lastInput = null;
  let done = false;
  const started = Date.now();
  const total = PROBE_MINUTES * 60;
  const track = (inp) => { inp.addEventListener('focus', () => { lastInput = inp; }); return inp; };

  // ----- Teil 1: Hören -----
  const text = PROBE_TEXT;
  const STAGES = [['global', 'Comprensión global', 'Worum geht es?'], ['selektiv', 'Comprensión selectiva', 'Einzelne Informationen'], ['detail', 'Comprensión detallada', 'Details']];
  let plays = 0, audio = null;
  const status = h('span', { class: 'play-status', 'aria-live': 'polite' }, 'Noch nicht gehört. Du darfst den Text zweimal hören.');
  const label = () => (audio ? '■ Stopp' : plays >= 2 ? 'Zweimal gehört' : plays === 1 ? '▶ Zum 2. Mal abspielen' : '▶ Hörtext abspielen');
  const playBtn = h('button', { class: 'btn primary play', type: 'button', onclick: () => toggle() }, label());
  const miniBtn = h('button', { class: 'btn listen-mini', type: 'button', onclick: () => toggle() });
  const sync = () => {
    playBtn.textContent = label();
    miniBtn.textContent = audio ? '■ Stopp' : plays >= 2 ? '🎧 2/2' : `🎧 Hören ${plays}/2`;
    playBtn.disabled = miniBtn.disabled = !audio && plays >= 2;
    playBtn.classList.toggle('playing', !!audio); miniBtn.classList.toggle('playing', !!audio);
    status.textContent = audio ? `Läuft … (${plays}. Mal von 2)` : plays === 0 ? 'Noch nicht gehört. Du darfst den Text zweimal hören.' : plays === 1 ? '1 Mal gehört. Noch einmal erlaubt.' : 'Du hast den Text zweimal gehört.';
  };
  const stopNow = () => { if (audio) { audio.onended = null; audio.pause(); audio = null; } };
  const toggle = () => {
    if (audio) { stopNow(); sync(); return; } // Stopp: die Wiedergabe zählt trotzdem
    if (plays >= 2) return;
    plays++;
    const a = new Audio(`audio/${text.id}.mp3`);
    audio = a;
    const fail = () => { if (audio !== a) return; plays--; audio = null; sync(); status.textContent = 'Die Aufnahme lässt sich gerade nicht abspielen. Versuch es noch einmal.'; };
    a.onended = () => { audio = null; sync(); };
    a.onerror = fail;
    a.play().catch(fail);
    sync();
  };
  stopAudio = stopNow;
  sync();

  let qn = 0;
  const hearBox = STAGES.map(([key, es, de]) => {
    const wrap = h('div', { class: 'probe-task' }, h('h3', {}, `${es} `, h('span', { class: 'de-sub' }, de)));
    const before = units.length;
    for (const it of text.q[key]) {
      const k = qn++;
      const box = h('div', { class: 'hq' }, h('p', { class: 'hq-q', html: `<b>${k + 1}.</b> ` + it.q.replace('___', '<span class="blank">___</span>') }));
      if (it.t === 'mc') {
        let val = '';
        const opts = shuffle(it.o).map((o) => h('button', { type: 'button', class: 'opt', onclick: (e) => {
          val = o; box.querySelectorAll('.opt').forEach((b2) => b2.classList.remove('sel')); e.currentTarget.classList.add('sel');
        } }, o));
        box.append(h('div', { class: 'options' }, opts));
        units.push({ part: 'h', label: it.q.replace(/ \| .*$/, ''), given: () => val, sol: it.o[0], topic: 'hoeren:' + text.id, grade: () => ({ ok: val === it.o[0] }) });
      } else {
        const inp = track(typed('Antwort'));
        box.append(inp);
        units.push({ part: 'h', label: it.q.replace('___', '…'), given: () => inp.value, sol: it.a[0], topic: 'hoeren:' + text.id, grade: () => checkTyped(inp.value, it.a) });
      }
      wrap.append(box);
    }
    if (key === 'detail' && text.check) {
      const c = text.check;
      const box = h('div', { class: 'hq' }, h('p', { class: 'hq-q' }, h('b', {}, `${++qn}. `), c.q));
      const cbs = [];
      shuffle(c.options).forEach(([label, truth]) => {
        const cb = h('input', { type: 'checkbox' });
        box.append(h('label', { class: 'can-wrap probe-check' }, cb, h('span', {}, label)));
        units.push({ part: 'h', label: `„${label}“`, given: () => (cb.checked ? 'angekreuzt' : 'nicht angekreuzt'), sol: truth ? 'trifft zu (ankreuzen)' : 'trifft nicht zu (nicht ankreuzen)', topic: 'hoeren:' + text.id, grade: () => ({ ok: cbs.some((x) => x.checked) && cb.checked === truth }) });
        cbs.push(cb);
      });
      wrap.append(box);
    }
    wrap.firstChild.append(h('span', { class: 'probe-pts' }, ` ${pts(units.length - before)}`));
    return wrap;
  });

  // ----- Teil 2: Wortschatz und Grammatik -----
  const wgBoxes = PROBE_WG.map((t, ti) => {
    const u0 = units.length;
    const head3 = h('h3', {}, `${ti + 1}`);
    const sec = h('div', { class: 'probe-task' }, head3, task(t.es, t.de));
    const body = h('div', { class: 'probe-items' });
    if (t.kind === 'sel') {
      if (t.id === 'ort') body.append(h('p', { class: 'probe-bank' }, t.bank.join(' · ')));
      t.items.forEach(([q, a, tp]) => {
        const sel = h('select', { 'aria-label': q }, h('option', { value: '' }, '–'), shuffle(t.bank).map((o) => h('option', { value: o }, o)));
        body.append(h('div', { class: 'match-row' }, h('span', { class: 'match-l' }, q), sel));
        units.push({ part: 'w', label: q, topic: tp || t.topic, sol: a, given: () => sel.value, grade: () => ({ ok: sel.value === a }) });
      });
    } else if (t.kind === 'gap') {
      t.items.forEach(([q, a]) => {
        const inp = track(typed(q, { class: 'answer short' }));
        body.append(h('div', { class: 'probe-line' }, h('span', {}, q.replace('___', '')), inp));
        units.push({ part: 'w', label: q.replace('___', '…'), topic: t.topic, sol: a[0], given: () => inp.value, grade: () => checkTyped(inp.value, a, { needArticle: !!t.article }) });
      });
    } else if (t.kind === 'fix') {
      t.items.forEach(([q, a, topic]) => {
        const inp = track(typed('Verbesserter Satz', { class: 'answer wide', value: q }));
        body.append(h('div', { class: 'probe-line stack' }, inp));
        units.push({ part: 'w', label: q, topic, sol: a[0], given: () => inp.value, grade: () => (checkTyped(inp.value, [q]).ok ? { ok: false } : checkTyped(inp.value, a)) });
      });
    } else if (t.kind === 'cloze') {
      let g = 0;
      const gapsOf = [];
      body.append(h('h4', { class: 'cloze-title' }, t.title));
      const paras = t.text.split('\n').map((line) => {
        const p = h('p', { class: 'cloze-text' });
        line.split(/(\{[^}]+\})/).forEach((seg) => {
          const m = seg.match(/^\{([^|}]+)\|?([^}]*)\}$/);
          if (!m) { p.append(seg); return; }
          const ans = m[1].split('/').map((x) => x.trim());
          const hint = t.bank ? '' : (m[2] || '').trim();
          const inp = track(typed(`Lücke ${g + 1}`, { class: 'gap-in', size: Math.max(5, ans[0].length + 1) }));
          p.append(h('span', { class: 'gap-wrap' }, inp, hint ? h('span', { class: 'gap-hint' }, `(${hint})`) : null));
          const topic = t.topics[g++];
          gapsOf.push(ans[0]);
          units.push({ part: 'w', label: `Lücke ${g} im Text „${t.title}“`, topic, sol: ans[0], given: () => inp.value, grade: () => checkTyped(inp.value, ans) });
        });
        return p;
      });
      if (t.bank) body.append(h('p', { class: 'probe-bank' }, shuffle([...new Set(gapsOf)]).join(' · ')));
      body.append(...paras);
    } else if (t.kind === 'quest') {
      t.items.forEach(([a, ctx, variants, wordRe, topic], k) => {
        const inp = track(typed('Frage', { class: 'answer wide' }));
        body.append(h('div', { class: 'probe-line stack' },
          h('p', { class: 'question' }, h('b', {}, `${k + 1}. `), `– ${a} `, h('span', { class: 'de-sub' }, `(${ctx})`)), inp));
        units.push({ part: 'w', label: `Frage ${k + 1} zu „${a}“: Fragewort`, topic, sol: variants[0], given: () => inp.value, grade: () => ({ ok: wordRe.test(loose(inp.value)) }) });
        units.push({ part: 'w', label: `Frage ${k + 1} zu „${a}“: ganze Frage`, topic, sol: variants[0], given: () => inp.value, grade: () => checkTyped(inp.value, variants) });
      });
    } else if (t.kind === 'forma' || t.kind === 'tr') {
      if (t.card) body.append(h('div', { class: 'probe-card' }, h('b', {}, t.card[0]), h('ul', {}, t.card.slice(1).map((c) => h('li', {}, c)))));
      t.items.forEach((it) => {
        const [q, a2, a3, a4] = it;
        const answers = t.kind === 'forma' ? a2 : a3, topic = t.kind === 'forma' ? a3 : a4;
        const inp = track(typed('Dein Satz', { class: 'answer wide' }));
        body.append(h('div', { class: 'probe-line stack' },
          h('p', { class: t.kind === 'forma' ? 'chunks' : 'question' }, q.split(' / ').length > 1 && t.kind === 'forma' ? q.split(' / ').map((c) => h('span', { class: 'chunk' }, c)) : q),
          t.kind === 'tr' ? h('p', { class: 'how' }, a2) : null, inp));
        units.push({ part: 'w', label: q.replaceAll(' / ', ' / '), topic, sol: answers[0], given: () => inp.value, grade: () => checkTyped(inp.value, answers) });
      });
    }
    sec.append(body);
    head3.append(h('span', { class: 'probe-pts' }, ` ${pts(units.length - u0)}`));
    return sec;
  });

  // ----- Teil 3: Schreiben -----
  const area = h('textarea', { class: 'write-area', rows: 16, spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', 'aria-label': 'Deine Nachricht' });
  track(area);
  const wc = h('span', { class: 'wc' }, `0 / ${PROBE_WRITE.min} Wörter`);
  area.addEventListener('input', () => { const n = wordCount(area.value); wc.textContent = `${n} / ${PROBE_WRITE.min} Wörter`; wc.classList.toggle('ok', n >= PROBE_WRITE.min); });

  // ----- Rahmen -----
  const timer = h('span', { class: 'probe-time', role: 'timer', 'aria-label': 'Verbleibende Zeit' }, mmss(total));
  const accents = h('div', { class: 'accents probe-acc', 'aria-label': 'Sonderzeichen einfügen' },
    ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'].map((c) => h('button', { type: 'button', class: 'acc keep', tabindex: '-1', onmousedown: (e) => e.preventDefault(), onclick: () => {
      const inp = lastInput; if (!inp || inp.disabled) return;
      const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? s;
      inp.value = inp.value.slice(0, s) + c + inp.value.slice(e);
      inp.focus(); inp.setSelectionRange(s + 1, s + 1); inp.dispatchEvent(new Event('input'));
    } }, c)));
  const quit = h('button', { class: 'quiz-close', type: 'button', 'aria-label': 'Probeklausur abbrechen', title: 'Abbrechen', onclick: () => {
    if (confirm('Probeklausur abbrechen?\nDeine Antworten gehen dabei verloren.')) { done = true; stopAudio(); location.hash = '#/'; }
  }, html: '<svg viewBox="0 0 18 18" width="18" height="18"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>' });
  const head = h('header', { class: 'quiz-head probe-head' }, quit,
    h('div', { class: 'quiz-meta' }, h('p', { class: 'quiz-title' }, h('b', {}, 'Probeklausur'), h('span', { class: 'quiz-count' }, 'Zeit bis zur Abgabe')), accents),
    miniBtn, timer);
  const submitBtn = h('button', { class: 'btn primary block', type: 'button', onclick: () => {
    const open = units.filter((u) => !String(u.given()).trim()).length;
    const msg = open ? `Es sind noch ${open} Antworten leer. Jetzt abgeben?` : 'Jetzt abgeben? Danach kannst du nichts mehr ändern.';
    if (confirm(msg)) finish(false);
  } }, 'Abgeben');

  app.append(
    head,
    h('section', { class: 'panel probe-sec' },
      h('h2', {}, lineBadge('H', 'small'), 'Teil 1: Hören ', h('span', { class: 'de-sub' }, 'Comprensión auditiva')),
      task('Escucha y contesta.', 'Hör den Text (höchstens zweimal) und beantworte die Fragen. Zahlen darfst du als Ziffern schreiben.'),
      h('p', { class: 'probe-warn', role: 'note' }, h('b', {}, '⚠ Achtung: '), 'Der Hörtext lässt sich nur zweimal abspielen. Auch ein Abbruch mit „Stopp“ zählt als Durchgang. Lies zuerst die Fragen und starte erst, wenn du bereit bist.'),
      h('div', { class: 'player' }, h('div', { class: 'row' }, playBtn, status)),
      hearBox),
    h('section', { class: 'panel probe-sec' },
      h('h2', {}, lineBadge('G', 'small'), 'Teil 2: Wortschatz und Grammatik ', h('span', { class: 'de-sub' }, 'Vocabulario y gramática')),
      wgBoxes),
    h('section', { class: 'panel probe-sec' },
      h('h2', {}, lineBadge('T', 'small'), 'Teil 3: Schreiben ', h('span', { class: 'de-sub' }, 'Producción de textos')),
      task(PROBE_WRITE.es, PROBE_WRITE.de),
      h('p', {}, h('b', {}, PROBE_WRITE.situacion)),
      h('p', { class: 'probe-bank' }, h('b', {}, 'Escribe sobre estos temas: '), PROBE_WRITE.temas),
      h('p', { class: 'small' }, h('b', {}, 'Schreib mindestens ' + PROBE_WRITE.min + ' Wörter.'), ' Sprich Lucas mit „tú“ an und gliedere deine Nachricht (Anrede, Inhalt, Gruß).'),
      h('ol', { class: 'points' }, PROBE_WRITE.points.map((p) => h('li', {}, p.de))),
      area, h('p', { class: 'wc-row' }, wc)),
    h('div', { class: 'probe-submit' }, submitBtn),
  );

  const tick = () => {
    if (done) return;
    if (!document.body.contains(timer)) { done = true; stopAudio(); return; } // Seite wurde verlassen
    const left = Math.max(0, total - Math.round((Date.now() - started) / 1000));
    timer.textContent = mmss(left);
    timer.classList.toggle('low', left <= 300);
    if (left <= 0) finish(true);
    else setTimeout(tick, 500);
  };
  tick();

  // ----- Auswertung -----
  function finish(timeUp) {
    if (done && !timeUp) return;
    done = true;
    stopAudio();
    exitFocus();
    const used = Math.min(total, Math.round((Date.now() - started) / 1000));
    const graded = units.map((u) => ({ ...u, r: u.grade(), g: u.given() }));
    const part = (p) => { const l = graded.filter((u) => u.part === p); return { all: l, good: l.filter((u) => u.r.ok).length }; };
    const H = part('h'), W = part('w');

    const txt = area.value;
    const n = wordCount(txt);
    const pts = PROBE_WRITE.points.map((p) => ({ de: p.de, ok: p.ok(txt) }));
    const plaus = txt.trim() ? plausibility(txt) : null;
    const finds = txt.trim() && !plaus ? checkSentence(txt, { persons: { address: true } }) : [];
    const tGood = pts.filter((p) => p.ok).length + (n >= PROBE_WRITE.min ? 1 : 0);
    const tAll = pts.length + 1;
    const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
    const hp = pct(H.good, H.all.length), wp = pct(W.good, W.all.length), sp = pct(tGood, tAll);

    // Ergebnis merken (höchstens 5) und einmal pro Tag 50 XP für die Mühe
    const firstToday = !state.probe.some((x) => x.day === dayStr());
    state.probe.push({ day: dayStr(), h: hp, w: wp, s: sp });
    if (state.probe.length > 5) state.probe.splice(0, state.probe.length - 5);
    if (firstToday) addXP(50);
    checkBadges();
    save();

    // Was als Nächstes üben? Stationen mit den meisten Fehlern, dazu Hörtext, Wortschatz, Schreiben
    const wrongTopics = {};
    for (const u of graded) if (!u.r.ok && u.topic && u.topic !== 'voc' && !u.topic.startsWith('hoeren:') && grammarById(u.topic)) wrongTopics[u.topic] = (wrongTopics[u.topic] || 0) + 1;
    const tips = Object.entries(wrongTopics).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => ({ line: 'G', label: `${grammarById(id).es} üben`, href: `#/ejercicios/${id}` }));
    if (H.good < H.all.length) tips.push({ line: 'H', label: 'Hörverstehen mit den Hörtexten üben', href: '#/hoeren' });
    if (graded.some((u) => !u.r.ok && u.topic === 'voc')) tips.push({ line: 'V', label: 'Vokabeln wiederholen', href: '#/vocabulario' });
    if (sp < 100) tips.push({ line: 'T', label: 'Eine Schreibaufgabe mit Hilfen üben', href: '#/schreiben' });

    const row = (id, label, good, all, p, note) => h('li', { class: 'probe-score' },
      lineBadge(id), h('span', { class: 'ps-body' }, h('b', {}, label, h('span', { class: 'ps-num' }, `${good} von ${all}`)),
        h('span', { class: 'line-bar', role: 'img', 'aria-label': `${p} Prozent`, style: `--lc:${{ H: '#C8236A', G: '#C46200', T: '#14905A' }[id]}` }, h('span', { style: `width:${p}%` })),
        note ? h('small', {}, note) : null));
    const wrongList = (list) => {
      const bad = list.filter((u) => !u.r.ok || u.r.hint);
      if (!bad.length) return h('p', { class: 'ok-note' }, '✓ Alles richtig.');
      return h('ul', { class: 'probe-wrong' }, bad.map((u) => h('li', {},
        h('span', { class: 'pw-q' }, u.label),
        h('span', { class: 'pw-a' }, u.r.ok ? h('span', {}, 'Richtig, aber mit Akzent: ', h('b', {}, u.sol), ' (in der Klausur gibt es dafür Abzug)') : h('span', {}, String(u.g).trim() ? h('s', {}, u.g) : h('i', {}, 'leer'), ' → ', h('b', {}, u.sol))))));
    };

    app.replaceChildren(
      h('header', { class: 'page-head' },
        h('h1', {}, timeUp ? 'Zeit abgelaufen' : 'Abgegeben', ' ', h('span', { class: 'de-sub' }, 'Deine Auswertung')),
        h('p', {}, `Du hast ${mmss(used)} von ${PROBE_MINUTES}:00 Minuten gebraucht.${firstToday ? ' +50 XP für die Probeklausur.' : ''}`)),
      h('section', { class: 'panel' },
        h('ol', { class: 'probe-scores' },
          row('H', 'Hören', H.good, H.all.length, hp, `${text.title}, ${text.theme}`),
          row('G', 'Wortschatz und Grammatik', W.good, W.all.length, wp),
          row('T', 'Schreiben', tGood, tAll, sp, 'Grobe Einschätzung der Seite: Wortzahl und Inhaltspunkte. Dein Text braucht trotzdem ein Gegenlesen.')),
        h('p', { class: 'small muted' }, 'Das ist eine Übung ohne Note. Die Prozentzahlen zeigen dir, wo du noch üben kannst.')),
      tips.length ? h('section', { class: 'panel' }, h('h2', {}, 'Das solltest du jetzt üben'),
        h('ul', { class: 'probe-tips' }, tips.map((t) => h('li', {}, h('a', { class: 'btn', href: t.href }, lineBadge(t.line, 'small'), t.label, ' ›'))))) : h('section', { class: 'panel' }, h('p', {}, h('b', {}, '¡Muy bien!'), ' Nichts zu verbessern. Wiederhole die Probeklausur in ein paar Tagen.')),
      h('section', { class: 'panel' }, h('h2', {}, lineBadge('H', 'small'), 'Hören: ', text.title), wrongList(H.all),
        h('details', { class: 'how' }, h('summary', {}, 'Transkript ansehen'), h('div', { class: 'transcript' }, text.lines.map((l) => h('p', {}, text.lines.length > 1 ? h('b', {}, l.s + ': ') : null, l.t))))),
      h('section', { class: 'panel' }, h('h2', {}, lineBadge('G', 'small'), 'Wortschatz und Grammatik'), wrongList(W.all)),
      h('section', { class: 'panel' }, h('h2', {}, lineBadge('T', 'small'), 'Schreiben'),
        h('p', {}, `${n} von ${PROBE_WRITE.min} Wörtern${n >= PROBE_WRITE.min ? ' ✓' : ''}`),
        h('ul', { class: 'probe-points' }, pts.map((p) => h('li', { class: p.ok ? 'ok' : 'no' }, p.ok ? '✓ ' : '✗ ', p.de, p.ok ? '' : ' (nicht erkannt)'))),
        plaus ? h('p', { class: 'small' }, plaus) : null,
        finds.length ? h('div', {}, h('h3', {}, 'Das solltest du prüfen'), h('ul', { class: 'probe-wrong' }, finds.map((f) => h('li', {}, h('span', { class: 'pw-q' }, f.at), h('span', { class: 'pw-a' }, f.msg))))) : null,
        txt.trim() ? h('details', { class: 'how' }, h('summary', {}, 'Dein Text'), h('p', { class: 'user-text' }, txt)) : h('p', { class: 'small' }, 'Du hast nichts geschrieben.'),
        h('h3', {}, 'Selbstcheck'), h('ul', { class: 'probe-self' }, PROBE_WRITE.selfcheck.map((s) => h('li', {}, h('label', { class: 'can-wrap' }, h('input', { type: 'checkbox' }), h('span', {}, s)))))),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/' }, 'Zur Startseite'), h('button', { class: 'btn', onclick: () => { app.replaceChildren(); render(app); } }, 'Noch eine Probeklausur')),
    );
    window.scrollTo(0, 0);
  }
}
