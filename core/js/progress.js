// Fortschrittslogik ohne DOM und ohne eigenen Zustand: jede Funktion bekommt den Stand (oder Teile davon)
// übergeben und gibt ein Ergebnis zurück oder verändert nur das übergebene Objekt.
// Die fachlichen Regeln stehen in CLAUDE.md („Fachliche Regeln“) und docs/ARCHITEKTUR.md.

export const DAILY_GOAL = 100;       // XP pro Tag für „Meta del día“
export const STREAK_MIN_XP = 30;     // so viel XP braucht ein Tag, damit er für die Racha zählt
export const INTERVALS = [0, 1, 2, 4, 7, 14]; // Tage bis zur nächsten Wiederholung je Karteikasten-Fach
export const XP = { correct: 10, hint: 7, review: 5, writing: 30 };

// ---------- Tage ----------
export function dayStr(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function dayNum(s = dayStr()) {
  const [y, m, d] = s.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}

// ---------- Vokabel-Karteikasten ----------
// Karte = [fach, fällig_am (Tagnummer), serie]. Ältere Stände haben nur zwei Elemente (Serie = 0).

/** „Gekonnt“: Fach ≥ 3 ODER dreimal in Folge richtig. */
export const isSolid = (c) => !!c && (c[0] >= 3 || (c[2] || 0) >= 3);
export const isDueCard = (c, t = dayNum()) => !!c && c[0] >= 1 && c[1] <= t;

/**
 * Ergebnis einer Vokabelabfrage.
 * Dieselbe Karte direkt hintereinander (again) zählt nicht für die Serie.
 * Falsch: Fach 1, morgen wieder, Serie 0. Neu und gleich gewusst: Fach 2.
 * Vorzeitiges Üben (noch nicht fällig) ändert das Fach nicht, die Serie zählt.
 * @param {number[]|undefined} card bisherige Karte
 * @param {boolean} correct
 * @param {{today?:number, again?:boolean}} ctx
 * @returns {{card:number[], review:boolean, solidDelta:-1|0|1}}
 */
export function vocabStep(card, correct, { today = dayNum(), again = false } = {}) {
  const c = card;
  const review = !!c && c[0] >= 1 && c[1] <= today;
  const streak = correct ? ((c && c[2]) || 0) + (again && c ? 0 : 1) : 0;
  let next;
  if (!correct) next = [1, today + 1, 0];
  else if (!c) next = [2, today + INTERVALS[2], streak];
  else if (c[1] <= today) { const box = Math.min(5, c[0] + 1); next = [box, today + INTERVALS[box], streak]; }
  else next = [c[0], c[1], streak];
  const was = isSolid(c), now = isSolid(next);
  return { card: next, review, solidDelta: !was && now ? 1 : was && !now ? -1 : 0 };
}

/** Kennzahlen eines Abschnitts. */
export function sectionStats(vocab, cards, sec, today = dayNum()) {
  const list = vocab.filter((v) => v.sec === sec);
  let seen = 0, solid = 0, due = 0;
  for (const v of list) {
    const c = cards[v.id];
    if (!c) continue;
    seen++;
    if (isSolid(c)) solid++;
    if (isDueCard(c, today)) due++;
  }
  return { total: list.length, seen, solid, due };
}

export const dueCount = (cards, today = dayNum()) => Object.values(cards).filter((c) => isDueCard(c, today)).length;

// ---------- Lernstufen ----------
export const LEVELS = [
  { es: 'nuevo', de: 'noch nicht geübt' },
  { es: 'en camino', de: 'angefangen' },
  { es: 'casi', de: 'einmal sicher – wiederhole an einem anderen Tag' },
  { es: 'dominado', de: 'an zwei Tagen sicher' },
];
// 0 nicht geübt · 1 angefangen · 2 einmal sicher (≥ 5 Aufgaben, ≥ 80 % an einem Tag) · 3 dominado (an zwei Tagen sicher)
export function topicLevelOf(topicEntry) {
  if (!topicEntry) return 0;
  const good = Object.values(topicEntry.d || {}).filter(([c, n]) => n >= 5 && c / n >= 0.8).length;
  return good >= 2 ? 3 : good >= 1 ? 2 : 1;
}
/** Vokabelabschnitt: 2 ab 40 % gekonnt, 3 ab 80 %. */
export function vocabLevelOf(stats) {
  if (!stats.seen) return 0;
  const share = stats.solid / stats.total;
  return share >= 0.8 ? 3 : share >= 0.4 ? 2 : 1;
}
/** Schreiben: Anzahl Tage + 1 (höchstens 3). */
export const writingLevelOf = (w) => (!w ? 0 : Math.min(3, (w.days || []).length + 1));

// ---------- Pasos (Grammatikstationen) ----------
export const PASO_PASS = 80;
export const pasoBest = (pasos, topic, p) => pasos?.[topic]?.[p] ?? null;
/** Erster Paso unter 80 %; null = Station gekonnt (alle vier ≥ 80 %). */
export function recommendedPaso(pasos, topic, count = 4) {
  for (let p = 1; p <= count; p++) { const b = pasoBest(pasos, topic, p); if (b == null || b < PASO_PASS) return p; }
  return null;
}
/** Beste Quote je Paso fortschreiben (verändert `pasos`). */
export function recordPaso(pasos, topic, paso, right, total) {
  if (!total) return pasos;
  const pct = Math.round((right / total) * 100);
  const rec = (pasos[topic] ||= {});
  rec[paso] = Math.max(rec[paso] ?? 0, pct);
  return pasos;
}

// ---------- XP ----------
/**
 * XP für eine Antwort. Nur beim ersten Versuch; falsch gibt nichts.
 * `alreadyToday`: für diese Aufgabe gab es heute schon XP (Hören, einmal pro Tag und Frage).
 */
export function xpFor({ correct, hint = false, review = false, retry = false, bonus = 0, alreadyToday = false }) {
  if (retry || !correct) return 0;
  let xp = hint ? XP.hint : XP.correct;
  if (alreadyToday) xp = 0;
  if (review) xp += XP.review;
  if (bonus) xp += bonus;
  return xp;
}

// ---------- Racha ----------
/**
 * Serie fortschreiben, wenn der Tag `d` zum ersten Mal die Mindest-XP erreicht. Verändert `streak`.
 * Joker überbrücken ausgefallene Tage. Alle sieben Tage gibt es einen Joker (höchstens zwei).
 * @returns {{joker?:number, jokerEarned?:boolean}|null} Ereignisse
 */
export function touchStreak(streak, d) {
  const ev = {};
  if (streak.last === d) return null;
  if (!streak.last) streak.count = 1;
  else {
    const gap = dayNum(d) - dayNum(streak.last);
    if (gap === 1) streak.count += 1;
    else if (gap > 1 && gap - 1 <= streak.jokers) { streak.jokers -= gap - 1; streak.count += 1; ev.joker = gap - 1; }
    else streak.count = 1;
  }
  streak.last = d;
  streak.best = Math.max(streak.best, streak.count);
  if (streak.count % 7 === 0 && streak.jokers < 2) { streak.jokers += 1; ev.jokerEarned = true; }
  return ev;
}

/** Wie die Serie heute gilt (ohne zu verändern). */
export function currentStreak(streak, today = dayStr()) {
  if (!streak.last) return 0;
  const gap = dayNum(today) - dayNum(streak.last);
  if (gap <= 1) return streak.count;
  return gap - 1 <= streak.jokers ? streak.count : 0;
}

// ---------- Wochenmeldung und Sichern ----------
/** Die letzten 7 Tage (heute eingeschlossen): geübte Tage, Wörter neu sicher (netto), Fehler überwunden. */
export function weekSummary(state, now = Date.now()) {
  let days = 0, words = 0, fixed = 0;
  for (let k = 0; k < 7; k++) {
    const d = dayStr(new Date(now - k * 86400000));
    if ((state.xpDay[d] || 0) > 0) days++;
    const x = state.hist[d];
    if (x) { words += x.w || 0; fixed += x.f || 0; }
  }
  return { days, words: Math.max(0, words), fixed };
}

/** Soll an das Sichern erinnert werden? */
export function needsSave(state, today = dayStr()) {
  if (state.xp < 50) return false;
  const s = state.saved;
  if (!s) return true;
  const gained = state.xp - (s.xp || 0);
  return gained >= 150 || (gained > 0 && dayNum(today) - dayNum(s.day) >= 7);
}

// ---------- Tagesabzeichen-Bedingungen, die nur vom Stand abhängen ----------
export const solidCount = (cards) => Object.values(cards).filter(isSolid).length;
