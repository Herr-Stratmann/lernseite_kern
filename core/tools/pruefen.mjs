// Prüfskript des Kerns. Läuft ohne Abhängigkeiten (Node ≥ 18) und ohne Browser-Attrappe,
// weil die Prüflogik in reinen Modulen liegt (core/js/check.js, progress.js, tasks.js, vocab.js).
//
//   node core/tools/pruefen.mjs <adapter.mjs> [bereich …] [--dump=datei]
//
// Bereiche: vokabeln, uebungen, zahlen, saetze, logik   (ohne Angabe: alle)
// Der Adapter liefert die Daten einer Seite (Beispiel: test/fixtures/ef/adapter.mjs).
// Ausgabe: FEHLER (muss behoben werden), WARNUNG (prüfen, kann Absicht sein). Exit-Code 1 bei FEHLER.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { clean, loose, checkTyped, checkNative, foreignAnswers, nativeAnswers, siblingsOf } from '../js/check.js';
import { evaluate, solve, parseCloze, filledCloze, clozeBracketsOk, kastenAll, modelProblems, TYPES, ELIGIBLE } from '../js/tasks.js';
import * as P from '../js/progress.js';
import { idProblems, migrateVocabIds } from '../js/vocab.js';
import { keyOf } from '../js/errors.js';

const args = process.argv.slice(2);
const adapterPath = args.find((a) => !a.startsWith('--') && /\.m?js$/.test(a));
if (!adapterPath) { console.error('Aufruf: node core/tools/pruefen.mjs <adapter.mjs> [bereich …] [--dump=datei]'); process.exit(2); }
const A = await import(pathToFileURL(resolve(adapterPath)).href);
const want = args.filter((a) => !a.startsWith('--') && a !== adapterPath);
const dumpFile = (args.find((a) => a.startsWith('--dump=')) || '').slice(7);
const on = (k) => !want.length || want.includes(k);

const out = [];
let nErr = 0, nWarn = 0;
const rep = (level, area, msg) => { out.push(`${level} [${area}] ${msg}`); if (level === 'FEHLER') nErr++; else nWarn++; };
const err = (area, msg) => rep('FEHLER', area, msg);
const warn = (area, msg) => rep('WARNUNG', area, msg);
const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, '');
const dump = [];

const profile = A.foreign, native = A.native, lang = A.lang;
const env = { profile };
const sentenceWarn = (w, what, text, it) => {
  const f = lang.checkSentence(text, { topic: it.topic }, lang.needRe);
  if (f.length) warn('saetze', `${what} wird von der Satzprüfung beanstandet: ${w}: „${text}“ → ${f.map((g) => g.msg).join('; ')}`);
};
const sig = (it) => JSON.stringify([it.t, it.q, it.w, it.verb, it.o, it.a, it.pairs, it.text, it.subj, it.dest]);

// ---------------------------------------------------------------------------
if (on('uebungen')) {
  const seen = new Map();
  for (const it of A.items) {
    const w = `${it.src} (${it.t}, Paso ${it.p})`;
    const s = sig(it);
    if (seen.has(s)) warn('uebungen', `Doppelte Aufgabe: ${w} = ${seen.get(s)}`); else seen.set(s, w);
    if (!TYPES.includes(it.t)) { err('uebungen', `Unbekannter Typ ${it.t}: ${w}`); continue; }
    if (it.p && ![1, 2, 3, 4].includes(it.p)) err('uebungen', `Ungültiger Paso: ${w}`);
    if (!A.topicById(it.topic)) err('uebungen', `Unbekannte Station ${it.topic}: ${w}`);

    // ---- Die Kernprüfung: Musterlösung muss die eigene Auswertung bestehen (dieselbe Funktion wie in der Ansicht) ----
    if (it.t !== 'write') {
      let r;
      try { r = evaluate(it, solve(it), env); } catch (e) { err('uebungen', `${w}: Auswertung wirft ${e.message}`); continue; }
      if (it.t === 'fix' && r.unchanged) err('uebungen', `fix: Lösung ist gleich dem fehlerhaften Satz (Eingabe wird „nicht geändert“ abgewiesen): ${w}: ${it.q}`);
      else if (!r.ok) err('uebungen', `${it.t}: eigene Musterlösung wird nicht akzeptiert: ${w}`);
      else if (r.hint && it.t !== 'cloze') warn('uebungen', `${it.t}: Musterlösung gilt nur „mit Hinweis“: ${w}`);
    }

    // ---- Formale Prüfungen je Typ ----
    if (it.t === 'mc') {
      if (!Array.isArray(it.o) || it.o.length < 2) { err('uebungen', `mc braucht mind. 2 Optionen: ${w}`); continue; }
      const cl = it.o.map(clean);
      if (new Set(cl).size !== cl.length) err('uebungen', `mc: doppelte Optionen: ${w}: ${strip(it.q)} → ${it.o.join(' | ')}`);
      if (!it.q) err('uebungen', `mc ohne Frage: ${w}`);
      if (it.q?.includes('___')) sentenceWarn(w, 'Richtige mc-Lösung', it.q.replace('___', it.o[0] === '—' ? '' : it.o[0]).replace(/\s+/g, ' '), it);
    }
    if (it.t === 'gap') {
      if (!it.q?.includes('___')) warn('uebungen', `gap ohne ___ in der Frage: ${w}: ${strip(it.q)}`);
      if (!it.a?.length || it.a.some((a) => !clean(a))) err('uebungen', `gap ohne gültige Lösung: ${w}`);
    }
    if (it.t === 'tab' && it.a?.length !== 6) err('uebungen', `tab braucht 6 Formen: ${w}`);
    if (it.t === 'match') {
      const left = it.pairs.map((p) => clean(p[0]));
      if (new Set(left).size !== left.length) err('uebungen', `match: gleiche linke Seite doppelt: ${w}`);
      const rc = it.pairs.map((p) => clean(p[1]));
      rc.forEach((r, i) => { if (rc.indexOf(r) !== i) warn('uebungen', `match: rechte Seite doppelt (Auswahl eindeutig?): ${w}: ${it.pairs[i][1]}`); });
      for (const [l, r] of it.pairs) if (l.includes('___')) sentenceWarn(w, 'match-Paar', l.replace('___', r), it);
    }
    if (it.t === 'order') {
      const tiles = it.w.split('|');
      const bag = (x) => clean(x).split(' ').filter(Boolean).sort().join(' ');
      for (const a of it.a) if (bag(a) !== tiles.map(clean).filter(Boolean).sort().join(' ')) err('uebungen', `order: Lösung lässt sich mit den Kärtchen nicht bauen: ${w}: ${a}`);
      if (!it.a.some((a) => clean(a) === clean(tiles.join(' ')))) warn('uebungen', `order: Kärtchenfolge ist selbst keine akzeptierte Lösung: ${w}`);
      if (!it.de) warn('uebungen', `order ohne deutsche Bedeutung: ${w}`);
      sentenceWarn(w, 'order-Lösung', it.a[0], it);
    }
    if (it.t === 'forma') {
      if (it.w.split('/').length < 2) warn('uebungen', `forma mit nur einem Baustein: ${w}`);
      for (const a of it.a) sentenceWarn(w, 'forma-Lösung', a, it);
      if (it.a.length === 1 && it.w.split('/').length >= 4) warn('mehrdeutig', `forma: nur eine akzeptierte Wortstellung bei ${it.w.split('/').length} Bausteinen: ${w}: ${it.w} → ${it.a[0]}`);
    }
    if (it.t === 'fix') for (const a of it.a) {
      if (loose(a) === loose(it.q)) warn('uebungen', `fix: Lösung unterscheidet sich nur im Akzent (Akzent Pflicht): ${w}`);
      sentenceWarn(w, 'fix-Lösung', a, it);
    }
    if (it.t === 'tr') {
      if (!it.how) err('uebungen', `tr ohne Anweisung: ${w}`);
      for (const a of it.a) { if (clean(a) === clean(it.q)) err('uebungen', `tr: Lösung gleich Ausgangssatz: ${w}`); sentenceWarn(w, 'tr-Lösung', a, it); }
    }
    if (it.t === 'cloze') {
      const gaps = parseCloze(it.text);
      if (!gaps.length) err('uebungen', `cloze ohne Lücken: ${w}`);
      if (!clozeBracketsOk(it.text)) err('uebungen', `cloze: Klammern passen nicht zu den Lücken: ${w}`);
      gaps.forEach((g, k) => { if (g.ans.some((a) => !clean(a))) err('uebungen', `cloze: leere Lösung in Lücke ${k + 1}: ${w}`); });
      if (it.bank) {
        const bag = gaps.map((g) => g.ans[0]);
        if (new Set(bag.map(clean)).size < bag.length) warn('uebungen', `cloze mit Wortkasten: gleiche Wörter mehrfach im Kasten: ${w}: ${bag.join(', ')}`);
      }
      for (const sent of filledCloze(it.text).split(/(?<=[.!?])\s+/)) sentenceWarn(w, 'cloze-Lösung', sent, it);
      gaps.forEach((g, k) => { if (!it.bank && g.hint && clean(g.hint) === clean(g.ans[0]) && it.topic !== 'adjetivos') warn('uebungen', `cloze: Hinweis verrät die Lösung: ${w}: Lücke ${k + 1} (${g.hint})`); });
    }
    if (it.t === 'kasten') {
      const exps = kastenAll(it);
      for (const e of exps) if (!checkTyped(e, [e], env).ok) err('uebungen', `kasten: Erwartung nicht akzeptiert: ${w}: ${e}`);
      const n = it.n || 4;
      if (n > it.dest.length && n > it.subj.length) warn('uebungen', `kasten: n=${n} größer als Personen und Ergänzungen: ${w}`);
      dump.push(`KASTEN ${w}: ${it.verb} · ${[...new Set(exps)].slice(0, 6).join(' | ')} … Ergänzungen: ${it.dest.map((d) => d[0]).join(', ')}`);
    }
    if (it.t === 'write') {
      if (!it.model) { err('uebungen', `write ohne Beispiel: ${w}`); continue; }
      const probs = modelProblems(it, lang);
      const words = (it.model.trim().match(/\S+/g) || []).length;
      if (it.min && words < it.min) probs.push(`Beispiel hat nur ${words} Wörter, verlangt sind ${it.min}`);
      if (probs.length) err('uebungen', `write-Beispiel besteht die eigene Prüfung nicht: ${w}: „${it.model}“ → ${probs.join(' / ')}`);
      if (!(lang.COMPARE[it.topic] || []).length) warn('uebungen', `write ohne Prüffragen: ${w}`);
    }
    dump.push(`${w}: ${strip(it.q || it.w || it.text || it.verb || '')} ⇒ ${strip([].concat(it.o?.[0] ?? it.a ?? it.pairs?.map((p) => p.join('=')) ?? it.model ?? '').join(' / '))}`);
  }
  // Abdeckung: jede Station in jedem Paso
  for (const g of A.topicList) for (let p = 1; p <= 4; p++) {
    const n = A.poolFor(g.id, p).length, need = A.ROUND[p];
    if (n === 0) err('uebungen', `Station ${g.id}, Paso ${p}: keine Aufgaben`);
    else if (n < need) warn('uebungen', `Station ${g.id}, Paso ${p}: nur ${n} Aufgaben (Runde hat ${need}); die Runde wird kürzer`);
  }
}

// ---------------------------------------------------------------------------
if (on('zahlen') && A.numbers) {
  const N = A.numbers;
  for (let n = 0; n <= N.max; n++) if (N.generate(n) !== N.reference(n)) err('zahlen', `Zahlwort(${n}) = „${N.generate(n)}“, erwartet „${N.reference(n)}“`);
  let few = 0, dup = 0, bad = 0, zero = 0;
  for (let r = 0; r < 600; r++) for (const it of N.items(16)) {
    if (it.t === 'mc') {
      const o = it.o;
      if (o.length < 4) few++;
      if (new Set(o).size !== o.length) dup++;
      if (o.some((x) => !/^\d+$/.test(x))) bad++;
      if (o.includes('0')) zero++;
      if (N.generate(Number(o[0])) !== strip(it.q).replace(' = ?', '')) err('zahlen', `mc: Frage passt nicht zur ersten Option: ${it.q} / ${o[0]}`);
    } else if (!evaluate(it, solve(it), env).ok) err('zahlen', `gap nicht akzeptiert: ${it.q}`);
  }
  if (few) err('zahlen', `Zahlen-mc mit weniger als 4 Optionen in ${few} Fällen`);
  if (dup) err('zahlen', `Zahlen-mc mit doppelten Optionen in ${dup} Fällen`);
  if (bad) err('zahlen', `Zahlen-mc mit ungültigen Optionen in ${bad} Fällen`);
  if (zero) warn('zahlen', `Zahlen-mc enthält die Option „0“ in ${zero} Fällen`);
}

// ---------------------------------------------------------------------------
if (on('vokabeln')) {
  const V = A.vocabList;
  for (const p of idProblems(V)) err('vokabeln', p);
  const deMap = new Map(), esMap = new Map();
  const sib = new Map(V.map((v) => [v, siblingsOf(V, v, native)]));
  const answers = (v) => foreignAnswers(v, { profile, siblings: sib.get(v) });
  for (const v of V) {
    const tag = `${v.sec}: ${v.fl} = ${v.de}`;
    if (!v.fl?.trim() || !v.de?.trim()) { err('vokabeln', `Leeres Feld: ${tag}`); continue; }
    if (!A.sections.some((s) => s.id === v.sec)) err('vokabeln', `Unbekannter Abschnitt: ${tag}`);
    // Tippen in der Fremdsprache: angezeigte Schreibweise muss ohne Hinweis gelten
    if (!v.mc) {
      const ans = answers(v), opt = { needArticle: true, profile };
      const r = checkTyped(v.fl, ans, opt);
      if (!r.ok || r.hint) err('vokabeln', `Angezeigte Schreibweise wird beim Tippen nicht (rein) akzeptiert: ${tag}`);
      for (const a of v.a || []) if (!checkTyped(a, ans, opt).ok) err('vokabeln', `Alternative nicht akzeptiert: ${tag}: ${a}`);
      if (/[…]|\.\.\./.test(v.fl)) warn('vokabeln', `Eintrag mit „…“ ohne mc-Markierung (Tippen schwierig): ${tag}`);
      if (profile.articles.length) {
        const bare = v.fl.replace(new RegExp(`^(${profile.articles.join('|')}) `, 'i'), '');
        if (bare !== v.fl && !checkTyped(bare, ans, opt).ok) err('vokabeln', `Ohne Artikel wird gar nicht akzeptiert: ${tag}`);
      }
      const loosened = v.fl.normalize('NFD').replace(/[̀-ͯ]/g, '');
      if (loosened !== v.fl.normalize('NFC') && !checkTyped(loosened, ans, opt).ok) warn('vokabeln', `Eingabe ohne Akzent wird abgewiesen: ${tag}`);
    }
    // Tippen in der Muttersprache
    if (!checkNative(v.de, v, { profile: native }).ok) err('vokabeln', `Angezeigte deutsche Übersetzung wird nicht akzeptiert: ${tag}`);
    for (const part of v.de.split(/\s*[,;/]\s*/)) if (/\p{L}/u.test(part) && !checkNative(part, v, { profile: native }).ok) warn('vokabeln', `Teil der deutschen Übersetzung wird abgewiesen: ${tag}: „${part}“`);
    const dk = clean(v.de), ek = clean(v.fl);
    (deMap.get(dk) || deMap.set(dk, []).get(dk)).push(v);
    (esMap.get(ek) || esMap.set(ek, []).get(ek)).push(v);
  }
  for (const [, list] of deMap) if (list.length > 1) {
    const diff = new Set(list.map((v) => clean(v.fl)));
    const miss = list.some((v) => list.some((o) => !checkTyped(o.fl, answers(v), { needArticle: true, profile }).ok));
    if (diff.size > 1 && miss) err('vokabeln', `Deutsche Vorgabe mehrdeutig (DE → Fremdsprache): „${list[0].de}“ gehört zu ${list.map((v) => `${v.fl} [${v.sec}]`).join(' / ')}`);
  }
  for (const [, list] of esMap) if (list.length > 1) {
    const diffDe = new Set(list.map((v) => clean(v.de)));
    if (diffDe.size > 1) warn('vokabeln', `Fremdsprachige Vorgabe mit verschiedenen Bedeutungen: „${list[0].fl}“ = ${list.map((v) => `${v.de} [${v.sec}]`).join(' / ')}`);
    else warn('vokabeln', `Doppelter Eintrag in mehreren Abschnitten: ${list[0].fl} (${list.map((v) => v.sec).join(', ')})`);
  }
  const bySec = {}; for (const v of V) (bySec[v.sec] ||= []).push(v);
  for (const list of Object.values(bySec)) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = new Set(nativeAnswers(list[i], { profile: native })), common = nativeAnswers(list[j], { profile: native }).filter((x) => a.has(x));
    if (common.length && clean(list[i].fl) !== clean(list[j].fl)) warn('vokabeln', `Verwechslungsgefahr beim Übersetzen: „${list[i].fl}“ (${list[i].de}) und „${list[j].fl}“ (${list[j].de}) teilen die Antwort „${common[0]}“`);
  }
  const accepted = new Map();
  for (const v of V) if (!v.mc) for (const a of answers(v)) { const k = clean(a); (accepted.get(k) || accepted.set(k, new Set()).get(k)).add(v); }
  for (const [k, set] of accepted) { const l = [...set]; if (l.length > 1 && new Set(l.map((v) => clean(v.fl))).size > 1) warn('vokabeln', `Antwort „${k}“ gilt für mehrere verschiedene Wörter: ${l.map((v) => `${v.fl} (${v.de})`).join(' / ')}`); }
  for (const s of A.sections) { const n = V.filter((v) => v.sec === s.id).length; if (n < 4) warn('vokabeln', `Abschnitt ${s.id} hat nur ${n} Wörter (Auswahlmodus braucht 4)`); }
  dump.push(...V.map((v) => `VOK ${v.sec} | ${v.fl} | ${v.de}${v.mc ? ' | mc' : ''}${v.a ? ' | a=' + v.a.join('/') : ''}`));
}

// ---------------------------------------------------------------------------
if (on('logik')) {
  // ---- Karteikasten (progress.js): Serie, Fächer ----
  const run = (seq) => {
    let card, solid = 0;
    for (const ok of seq) { const r = vstep(card, ok); card = r.card; solid += r.solidDelta; }
    return { card, solid };
  };
  // andere Karte dazwischen: again = false
  const vstep = (c, ok, again = false) => P.vocabStep(c, ok, { today: 20000, again });
  let r = run([true, true, true]); if (!P.isSolid(r.card) || r.solid !== 1) err('logik', `Vokabel: 3× richtig in Folge ergibt nicht „gekonnt“ (${JSON.stringify(r)})`);
  r = run([true, true]); if (P.isSolid(r.card)) err('logik', `Vokabel: 2× richtig gilt schon als gekonnt (${JSON.stringify(r.card)})`);
  r = run([true, true, false, true, true]); if (P.isSolid(r.card)) err('logik', `Vokabel: Fehler setzt die Serie nicht zurück (${JSON.stringify(r.card)})`);
  r = run([true, true, true, false]); if (P.isSolid(r.card) || r.solid !== 0) err('logik', `Vokabel: nach einem Fehler gilt ein Wort noch als gekonnt oder die Zählung (netto) stimmt nicht (${JSON.stringify(r)})`);
  { let c; for (let k = 0; k < 5; k++) c = P.vocabStep(c, true, { today: 20000, again: k > 0 }).card; if (P.isSolid(c) && c[0] < 3) err('logik', 'Vokabel: dieselbe Karte direkt hintereinander ergibt „gekonnt“'); }
  { const c = P.vocabStep(undefined, false, { today: 100 }).card; if (c[0] !== 1 || c[1] !== 101 || c[2] !== 0) err('logik', `Vokabel: falsch → Fach 1, morgen wieder (${JSON.stringify(c)})`); }
  { const c = P.vocabStep(undefined, true, { today: 100 }).card; if (c[0] !== 2 || c[1] !== 102) err('logik', `Vokabel: neu und gewusst → Fach 2, in 2 Tagen (${JSON.stringify(c)})`); }
  { const c = P.vocabStep([2, 105, 1], true, { today: 100 }).card; if (c[0] !== 2 || c[1] !== 105) err('logik', `Vokabel: vorzeitiges Üben ändert das Fach (${JSON.stringify(c)})`); }
  { const c = P.vocabStep([2, 100, 0], true, { today: 100 }).card; if (c[0] !== 3 || c[1] !== 104) err('logik', `Vokabel: fällig und gewusst → nächstes Fach (${JSON.stringify(c)})`); }
  { const c = P.vocabStep([1, 100], true, { today: 100 }).card; if (c.length !== 3) err('logik', 'Vokabel: alte Karte mit zwei Elementen wird nicht um die Serie ergänzt'); }
  // ---- Lernstufen, Pasos ----
  if (P.topicLevelOf({ d: { a: [4, 5], b: [4, 5] } }) !== 3) err('logik', 'topicLevel: zwei sichere Tage ergeben nicht „dominado“');
  if (P.topicLevelOf({ d: { a: [4, 5], b: [3, 4] } }) !== 2) err('logik', 'topicLevel: ein sicherer Tag ergibt nicht „casi“');
  if (P.topicLevelOf({ d: { a: [4, 4] } }) !== 1 || P.topicLevelOf(undefined) !== 0) err('logik', 'topicLevel: Grundstufen 0/1 falsch (weniger als 5 Aufgaben zählt nicht als sicher)');
  if (P.recommendedPaso({ x: { 1: 90, 2: 79, 3: 90 } }, 'x') !== 2) err('logik', 'recommendedPaso: erster Paso unter 80 % wird nicht empfohlen');
  if (P.recommendedPaso({ x: { 1: 80, 2: 80, 3: 80, 4: 80 } }, 'x') !== null) err('logik', 'recommendedPaso: Station mit vier Pasos ≥ 80 % ist nicht „gekonnt“');
  { const ps = {}; P.recordPaso(ps, 'x', 1, 3, 4); P.recordPaso(ps, 'x', 1, 1, 4); if (ps.x[1] !== 75) err('logik', 'recordPaso: beste Quote geht verloren'); }
  // ---- XP ----
  const xp = P.xpFor;
  if (xp({ correct: true }) !== 10 || xp({ correct: true, hint: true }) !== 7 || xp({ correct: false }) !== 0) err('logik', 'XP: Grundwerte (10 / 7 / 0) falsch');
  if (xp({ correct: true, retry: true }) !== 0) err('logik', 'XP: zweiter Versuch gibt XP');
  if (xp({ correct: true, review: true }) !== 15) err('logik', 'XP: fällige Wiederholung ergibt nicht +5');
  if (xp({ correct: true, alreadyToday: true }) !== 0) err('logik', 'XP: dieselbe Aufgabe zweimal am Tag gibt XP');
  // ---- Racha ----
  { const s = { count: 0, best: 0, last: null, jokers: 0 };
    P.touchStreak(s, '2026-12-01'); P.touchStreak(s, '2026-12-02'); P.touchStreak(s, '2026-12-02');
    if (s.count !== 2) err('logik', `Racha: zwei aufeinanderfolgende Tage ergeben ${s.count}`);
    P.touchStreak(s, '2026-12-05'); if (s.count !== 1) err('logik', 'Racha: Lücke ohne Joker setzt nicht zurück');
    const j = { count: 6, best: 6, last: '2026-12-01', jokers: 1 }; const ev = P.touchStreak(j, '2026-12-03');
    if (j.count !== 7 || j.jokers !== 1 || !ev.joker || !ev.jokerEarned) err('logik', `Racha: Joker überbrückt einen Tag nicht oder 7. Tag gibt keinen neuen Joker (${JSON.stringify([j, ev])})`);
    if (P.currentStreak({ count: 5, last: '2026-12-01', jokers: 0 }, '2026-12-04') !== 0) err('logik', 'currentStreak: nach Lücke ohne Joker nicht 0');
  }
  // ---- Sichern ----
  if (P.needsSave({ xp: 40, saved: null }, '2026-12-01')) err('logik', 'needsSave: unter 50 XP wird erinnert');
  if (!P.needsSave({ xp: 60, saved: null }, '2026-12-01')) err('logik', 'needsSave: ab 50 XP ohne Sicherung wird nicht erinnert');
  if (!P.needsSave({ xp: 300, saved: { day: '2026-12-01', xp: 100 } }, '2026-12-02')) err('logik', 'needsSave: nach 150 XP wird nicht erinnert');
  if (P.needsSave({ xp: 120, saved: { day: '2026-12-01', xp: 100 } }, '2026-12-05')) err('logik', 'needsSave: erinnert zu früh');
  // ---- Wochenmeldung: netto ----
  { const now = Date.UTC(2026, 11, 10, 12);
    const w = P.weekSummary({ xpDay: { '2026-12-10': 40, '2026-12-09': 20 }, hist: { '2026-12-10': { w: 3, f: 1 }, '2026-12-09': { w: -5 } } }, now);
    if (w.days !== 2 || w.words !== 0 || w.fixed !== 1) err('logik', `weekSummary: ${JSON.stringify(w)}`); }
  // ---- Stabile Vokabel-IDs: Migration ----
  { const vocab = [{ id: 'v1', legacyId: 'a:casa', sec: 'a' }, { id: 'v2', legacyId: 'a:perro', sec: 'a' }, { id: 'a:gato', legacyId: 'a:gato', sec: 'a' }];
    const m = migrateVocabIds({ 'a:casa': [2, 5, 1], 'a:gato': [1, 3, 0], 'fremd': [1, 1, 0] }, vocab);
    if (!m.v1 || m['a:casa'] || !m['a:gato'] || !m.fremd) err('logik', `migrateVocabIds: ${JSON.stringify(m)}`);
    const k = migrateVocabIds({ 'a:casa': [1, 1, 0], v1: [3, 9, 0] }, vocab);
    if (k.v1[0] !== 3) err('logik', 'migrateVocabIds: bei Kollision gewinnt nicht das höhere Fach'); }
  // ---- Check-in (falls die Seite einen hat) ----
  for (const it of A.checkinItems || []) {
    const w = `Check-in ${it.topic}: ${strip(it.q)}`;
    if (it.type === 'mc') {
      if (!it.options.includes(it.a)) err('logik', `${w}: richtige Antwort steht nicht in den Optionen`);
      const cl = it.options.map(clean); if (new Set(cl).size !== cl.length) err('logik', `${w}: doppelte Optionen`);
      if (it.q.includes('___')) sentenceWarn(w, 'Check-in-Lösung', it.q.replace('___', it.a).replace(/<[^>]+>/g, ''), it);
    } else for (const a of it.a) if (!checkTyped(a, it.a, env).ok) err('logik', `${w}: Lösung nicht akzeptiert`);
    if (!it.topic.startsWith('vocab:') && !A.topicById(it.topic)) err('logik', `${w}: unbekannte Station`);
    if (it.topic.startsWith('vocab:') && !A.sections.some((s) => s.id === it.topic.slice(6))) err('logik', `${w}: unbekannter Abschnitt`);
  }
  if (A.checkinItems) { const cov = new Set(A.checkinItems.map((i) => i.topic)); for (const g of A.topicList) if (!cov.has(g.id)) warn('logik', `Check-in deckt Station ${g.id} nicht ab`); }
  // ---- Mis errores: genug Aufgaben für „neuer Satz, gleiche Regel“, keine doppelten Schlüssel ----
  for (const g of A.topicList) {
    const pool = A.items.filter((i) => i.topic === g.id && (!i.p || i.p <= 3) && ELIGIBLE.has(i.t));
    if (pool.length < 4) warn('logik', `Mis errores: Station ${g.id} hat nur ${pool.length} Aufgaben für „neuer Satz, gleiche Regel“`);
    const keys = pool.map((i) => keyOf(g.id, i));
    if (new Set(keys).size !== keys.length) warn('logik', `Mis errores: Station ${g.id} hat Aufgaben mit gleichem Schlüssel (gleiche Aufgabe doppelt)`);
  }
}

// ---------------------------------------------------------------------------
if (on('saetze') || on('logik')) {
  for (const l of A.regressionSentences || []) {
    const f = lang.checkSentence(l, {});
    if (f.length) err('saetze', `Korrekter Satz wird beanstandet: „${l}“ → ${f.map((g) => g.msg).join('; ')}`);
  }
}

const order = { FEHLER: 0, WARNUNG: 1 };
out.sort((a, b) => order[a.split(' ')[0]] - order[b.split(' ')[0]]);
console.log(out.join('\n'));
if (dumpFile) writeFileSync(dumpFile, dump.join('\n'));
console.log(`\n${nErr} Fehler, ${nWarn} Warnungen (${A.items.length} Grammatikaufgaben, ${A.vocabList.length} Vokabeln geprüft)`);
process.exit(nErr ? 1 : 0);
