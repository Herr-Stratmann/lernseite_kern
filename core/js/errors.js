// „Mis errores“: Fehler aus den Grammatikübungen werden gemerkt und in wachsenden Abständen (1, 3, 7 Tage)
// wieder abgefragt. Dreimal an verschiedenen Tagen richtig = überwunden. Zu jeder fälligen Aufgabe gibt es
// eine neue Aufgabe zur selben Regel („neuer Kontext“).
// Gespeichert wird eine Kopie der Aufgabe (state.errors); das gilt auch für zufällig erzeugte Aufgaben.
import { dayNum } from './progress.js';
import { ELIGIBLE } from './tasks.js';

const GAPS = [1, 3, 7];       // Tage bis zur nächsten Wiederholung nach 0, 1, 2 geschafften Wiederholungen
const MAX_ENTRIES = 40;       // hält Speicherstand und Sicherungslink klein
export const ROUND_EXACT = 5; // so viele alte Aufgaben je Runde (dazu je eine neue zur selben Regel)
export { ELIGIBLE };

// djb2 wie bisher: bestehende Schlüssel in Lernständen müssen weiter passen (Test mit festen Werten).
const hash = (str) => {
  let x = 5381;
  for (let i = 0; i < str.length; i++) x = ((x << 5) + x + str.charCodeAt(i)) | 0;
  return (x >>> 0).toString(36);
};
/** Inhalt der Aufgabe als Kennung (mc-Aufgaben mit gleicher Frage, aber anderen Antworten sind verschieden). */
export const signature = (it) => JSON.stringify([it.t, it.q, it.w, it.verb, it.h, it.o, it.a, it.pairs]);
export const keyOf = (topic, it) => `${topic}:${hash(signature(it))}`;

export function snapshot(it) {
  const c = JSON.parse(JSON.stringify(it));
  delete c.shown; delete c.topic; delete c.transfer; delete c.errKey;
  return c;
}

/** Kurztext zu einer gespeicherten Aufgabe für die Übersicht */
export { labelOf, answerText as answerOf } from './tasks.js';

/**
 * @param {{state:object, bump:Function}} store
 * @param {{poolFor:(topic:string)=>object[], hasTopic:(topic:string)=>boolean, shuffle?:Function}} src
 *   poolFor: alle Aufgaben einer Station, die für „neuer Kontext“ in Frage kommen (die Auswahl nach ELIGIBLE macht errors.js)
 */
export function createErrors(store, src) {
  const state = store.state;
  const shuffle = src.shuffle || ((a) => a.slice().sort(() => Math.random() - 0.5));

  const api = {
    hasEntry: (topic, it) => !!state.errors[keyOf(topic, it)],
    isDue(topic, it) { const e = state.errors[keyOf(topic, it)]; return !!e && e.due <= dayNum(); },

    /** Ergebnis einer Grammatikaufgabe (erster Versuch) eintragen. @returns 'new' | 'again' | 'advanced' | 'solved' | null */
    noteResult(topic, it, ok) {
      if (!topic || topic.startsWith('vocab:') || !ELIGIBLE.has(it.t)) return null;
      const k = keyOf(topic, it);
      const t = dayNum();
      const e = state.errors[k];
      if (!ok) {
        if (e) { e.b = 0; e.n += 1; e.due = t + GAPS[0]; return 'again'; }
        state.errors[k] = { topic, it: snapshot(it), b: 0, due: t + GAPS[0], n: 1, d: t };
        prune();
        return 'new';
      }
      if (!e || e.due > t) return null; // noch nicht fällig: vorzeitiges Üben ändert nichts
      e.b += 1;
      if (e.b >= GAPS.length) { delete state.errors[k]; state.stats.fixed += 1; store.bump('f', 1); return 'solved'; }
      e.due = t + GAPS[e.b];
      return 'advanced';
    },
    errorList: () => Object.entries(state.errors).map(([key, e]) => ({ key, ...e })).sort((a, b) => a.due - b.due || b.n - a.n),
    errorCounts() {
      const t = dayNum();
      const list = Object.values(state.errors);
      return { open: list.length, due: list.filter((e) => e.due <= t).length, fixed: state.stats.fixed || 0 };
    },

    /**
     * Aufgaben für eine Fehlerrunde: fällige alte Aufgaben plus je eine neue zur selben Regel.
     * @param {boolean} force wenn nichts fällig ist, trotzdem offene Fehler üben (ohne Wirkung auf die Abstände)
     */
    buildRound({ force = false } = {}) {
      const t = dayNum();
      let list = api.errorList().filter((e) => e.due <= t);
      if (!list.length && force) list = api.errorList();
      list = list.slice(0, ROUND_EXACT);
      const used = new Set(Object.keys(state.errors));
      const exact = list.map((e) => ({ ...snapshot(e.it), topic: e.topic, errKey: e.key }));
      const fresh = [];
      for (const e of list) {
        if (!src.hasTopic(e.topic)) continue;
        const sib = siblingFor(e.topic, e.it, used);
        if (!sib) continue;
        used.add(keyOf(e.topic, sib));
        fresh.push({ ...snapshot(sib), topic: e.topic, transfer: true });
      }
      return shuffle([...exact, ...fresh]);
    },
  };

  function prune() {
    const keys = Object.keys(state.errors);
    if (keys.length <= MAX_ENTRIES) return;
    // am weitesten fortgeschrittene (b hoch) und älteste zuerst entfernen
    keys.sort((a, b) => state.errors[b].b - state.errors[a].b || state.errors[a].d - state.errors[b].d);
    keys.slice(0, keys.length - MAX_ENTRIES).forEach((k) => delete state.errors[k]);
  }
  function poolFor(topic) { return src.poolFor(topic).filter((i) => ELIGIBLE.has(i.t)); }
  function siblingFor(topic, it, usedKeys) {
    const pool = poolFor(topic).filter((c) => !usedKeys.has(keyOf(topic, c)) && signature(c) !== signature(it));
    const same = pool.filter((c) => c.t === it.t);
    return shuffle(same.length ? same : pool.filter((c) => c.t !== 'tab'))[0] || null;
  }
  return api;
}
