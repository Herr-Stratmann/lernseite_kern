// Aufgabenauswertung ohne DOM. Ansicht und Prüfskript rufen dieselben Funktionen auf.
// Format der Aufgaben: schema/aufgaben.schema.json und docs/AUFGABENTYPEN.md.
//
//   evaluate(it, response, env)  wertet eine Antwort aus
//   solve(it, env)               liefert die Musterantwort in der Form von `response`
//   → Prüfskript: evaluate(it, solve(it)).ok muss für jede Aufgabe gelten.
//
// env = { profile }  (Sprachprofil, siehe check.js)
import { checkTyped, clean, loose } from './check.js';

/** Typen, die in den Fehlerspeicher („Mis errores“) dürfen: kurze Formate mit eindeutig richtig/falsch. */
export const ELIGIBLE = new Set(['mc', 'gap', 'order', 'fix', 'tr', 'forma', 'match', 'tab']);
/** Typen ohne zweiten Versuch am Rundenende. */
export const NO_RETRY = new Set(['cloze', 'write', 'kasten']);
export const TYPES = ['mc', 'gap', 'tab', 'match', 'order', 'forma', 'fix', 'tr', 'cloze', 'kasten', 'write'];
/** Anteil richtiger Lücken/Sätze, ab dem ein Lückentext als richtig zählt. */
export const CLOZE_PASS = 0.8;

const R = (ok, extra = {}) => ({ ok, hint: false, ...extra });

// ---------- Lückentext ----------
/** `{lösung/alternative|hinweis}` im Text → Lücken. */
export function parseCloze(text) {
  const gaps = [];
  text.split(/(\{[^}]+\})/).forEach((seg) => {
    const m = seg.match(/^\{([^|}]+)\|?([^}]*)\}$/);
    if (m) gaps.push({ ans: m[1].split('/').map((s) => s.trim()), hint: (m[2] || '').trim() });
  });
  return gaps;
}
/** Text mit eingesetzten ersten Lösungen. */
export const filledCloze = (text) => text.replace(/\{([^|}]+)\|?[^}]*\}/g, (_, a) => a.split('/')[0].trim());
/** Klammern des Lückentexts stimmig? */
export const clozeBracketsOk = (text) => {
  const o = (text.match(/\{/g) || []).length, c = (text.match(/\}/g) || []).length;
  return o === c && o === parseCloze(text).length;
};

// ---------- Satzbaukasten ----------
/** Erwartete Verbform samt Ergänzung für eine Zeile (Person-Index, Ergänzungs-Index). */
export const kastenExpected = (it, subjIdx, destIdx) => [it.subj[subjIdx][1], it.mid, it.dest[destIdx][1]].filter(Boolean).join(' ');
/** Alle möglichen Erwartungen (für das Prüfskript). */
export function kastenAll(it) {
  const out = [];
  for (let s = 0; s < it.subj.length; s++) for (let d = 0; d < it.dest.length; d++) out.push(kastenExpected(it, s, d));
  return out;
}

// ---------- Auswertung ----------
/**
 * Antwort auswerten.
 * response je Typ:
 *   mc     { choice }                      gap/forma/tr/fix  { text }
 *   tab    { texts: [6] }                  match  { values: [rechte Seite je Paar] }
 *   order  { text }  (Kärtchen mit Leerzeichen verbunden)
 *   cloze  { texts: [je Lücke] }           kasten { rows: [{ subj, dest, text }] }  (Indizes in it.subj / it.dest)
 * @returns {{ok:boolean, hint:boolean, empty?:boolean, unchanged?:boolean, good?:number, total?:number, rows?:object[], expected?:string}}
 */
export function evaluate(it, response, env = {}) {
  const profile = env.profile;
  const typed = (v, answers, opt = {}) => checkTyped(v, answers, { ...opt, profile });
  switch (it.t) {
    case 'mc': return R(response.choice === it.o[0], { expected: it.o[0] });
    case 'gap': case 'forma': case 'tr': {
      const r = typed(response.text, it.a);
      return r.empty ? R(false, { empty: true }) : R(r.ok, { hint: !!r.hint, kind: r.kind, expected: r.expected || it.a[0] });
    }
    case 'fix': {
      // Unveränderter Satz wird nicht gewertet (Eingabe wackelt, nichts passiert).
      if (clean(response.text) === clean(it.q)) return R(false, { unchanged: true });
      const r = typed(response.text, it.a);
      // Unterscheidet sich die Lösung nur im Akzent vom Fehlersatz, ist der Akzent die Aufgabe: nur exakt zählt.
      if (r.ok && r.hint && loose(it.q) === loose(it.a[0])) return R(false, { expected: it.a[0] });
      return R(r.ok, { hint: !!r.hint, expected: r.expected || it.a[0] });
    }
    case 'tab': {
      let allOk = true, anyHint = false;
      const rows = it.a.map((a, k) => {
        const r = typed(response.texts[k] ?? '', [a]);
        if (!r.ok) allOk = false;
        if (r.hint) anyHint = true;
        return { ok: r.ok, hint: !!r.hint, expected: a };
      });
      return R(allOk, { hint: anyHint, rows });
    }
    case 'match': {
      const pairs = it.pairs.map(([l, r]) => [l, r.trim()]);
      if (pairs.some((_, k) => !response.values[k])) return R(false, { empty: true });
      const rows = pairs.map(([, r], k) => ({ ok: response.values[k] === r, expected: r }));
      const good = rows.filter((x) => x.ok).length;
      return R(good === rows.length, { good, total: rows.length, rows });
    }
    case 'order': {
      const ok = it.a.some((a) => clean(a) === clean(response.text));
      return R(ok, { expected: it.a[0] });
    }
    case 'cloze': {
      const gaps = parseCloze(it.text);
      let good = 0, hint = false;
      const rows = gaps.map((g, k) => {
        const r = typed(response.texts[k] ?? '', g.ans);
        if (r.ok) { good++; if (r.hint) hint = true; }
        return { ok: r.ok, hint: !!r.hint, expected: g.ans[0] };
      });
      return R(good / gaps.length >= CLOZE_PASS, { hint, good, total: gaps.length, rows });
    }
    case 'kasten': {
      let good = 0, hint = false;
      const rows = response.rows.map((row) => {
        const exp = kastenExpected(it, row.subj, row.dest);
        const val = String(row.text ?? '').trim().replace(/^no\s+/i, ''); // „no“ davor ist erlaubt
        const r = typed(val, [exp]);
        if (r.ok) { good++; if (r.hint) hint = true; }
        return { ok: r.ok, hint: !!r.hint, expected: exp };
      });
      return R(good === rows.length, { hint, good, total: rows.length, rows });
    }
    default: throw new Error(`Aufgabentyp ${it.t} wird hier nicht ausgewertet (write: writeProblems)`);
  }
}

/** Musterantwort in der Form von `response`. Für `write` gibt es keine, siehe writeProblems. */
export function solve(it) {
  switch (it.t) {
    case 'mc': return { choice: it.o[0] };
    case 'gap': case 'forma': case 'tr': case 'fix': return { text: it.a[0] };
    case 'tab': return { texts: [...it.a] };
    case 'match': return { values: it.pairs.map(([, r]) => r.trim()) };
    case 'order': return { text: it.a[0] };
    case 'cloze': return { texts: parseCloze(it.text).map((g) => g.ans[0]) };
    case 'kasten': return { rows: Array.from({ length: it.n || 4 }, (_, k) => {
      const subj = k % it.subj.length, dest = k % it.dest.length;
      return { subj, dest, text: kastenExpected(it, subj, dest) };
    }) };
    default: return null;
  }
}

/** Lösungstext für die Anzeige „Richtig ist: …“. */
export function answerText(it) {
  if (it.t === 'mc') return it.o[0];
  if (it.t === 'tab') return it.a.join(', ');
  if (it.t === 'match') return (it.pairs || []).map((p) => p.join(' – ')).join(', ');
  return (it.a || [])[0] || '';
}

/** Kurztext zu einer Aufgabe für Übersichten (z. B. Fehlerspeicher). */
export function labelOf(it) {
  const s = (x) => String(x || '').replace(/<[^>]+>/g, '').replace(/___/g, '…');
  if (it.t === 'tab') return `Konjugation: ${it.verb}`;
  if (it.t === 'order') return s(it.de) || s(it.w).replace(/\|/g, ' ');
  if (it.t === 'forma') return s(it.de) || s(it.w);
  return s(it.q);
}

// ---------- Schreibaufgabe (Paso 4) ----------
/**
 * Probleme eines freien Textes, bevor der Vergleichsschritt kommt.
 * `lang` bringt das Sprachpaket mit: { checkSentence, plausibility, hasNumberWord, needRe }.
 * Rückgabe: { list: harte Hinweise, errs: Treffer der Satzprüfung (der Schüler darf sie überstimmen) }
 */
export function writeProblems(text, it, lang) {
  text = text.trim();
  const words = (text.match(/\S+/g) || []).length;
  const list = [];
  if (it.min && words < it.min) list.push({ msg: `Schreib etwas mehr: mindestens ${it.min} Wörter.` });
  for (const [re, msg] of it.need || []) if (!lang.needRe(re).test(text)) list.push({ msg });
  const wantsNum = (it.need || []).some(([re]) => re === '^[^0-9]*$');
  if (wantsNum && /^[^0-9]*$/.test(text) && !lang.hasNumberWord(text)) list.push({ msg: 'Es fehlt ein Zahlwort, z. B. doscientos oder cuarenta y cinco.' });
  const pl = text ? lang.plausibility(text) : null;
  if (pl) list.push({ msg: pl });
  const errs = lang.checkSentence(text, it, lang.needRe);
  return { list, errs };
}

/** Besteht das Beispiel der Aufgabe die eigene Prüfung? Rückgabe: Liste der Probleme (leer = gut). */
export function modelProblems(it, lang) {
  const { list, errs } = writeProblems(it.model || '', it, lang);
  return [...list.map((p) => p.msg), ...errs.map((e) => `${e.at}: ${e.msg}`)];
}

