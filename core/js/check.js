// Antwortprüfung ohne DOM. Wird von den Ansichten und vom Prüfskript gemeinsam benutzt.
// Alles Sprachspezifische (Artikel, Zeichenleiste, Zusätze auf der Karte) kommt aus einem Sprachprofil,
// siehe docs/SPRACHPAKET.md. Der Kern kennt keine Sprache.

/**
 * @typedef {Object} LangProfile
 * @property {string} code            Sprachcode, z. B. 'es'
 * @property {string[]} articles      Artikel, die als Hinweis „fehlt“ gelten dürfen (klein geschrieben)
 * @property {RegExp[]} optionalTails Zusätze am Ende der Karte, die beim Tippen entfallen dürfen
 * @property {RegExp[]} optionalHeads Zusätze am Anfang (z. B. „etw.“), die entfallen dürfen
 * @property {boolean} stripArticlesFreely  Artikel dürfen immer fehlen, ohne Hinweis (Antwortsprache Deutsch)
 * @property {((s: string) => string)|null} fold  zusätzliche Gleichsetzung (Deutsch: ä=ae, ß=ss, Bindestrich egal)
 * @property {string[]} specialChars  Zeichen für die Zeichenleiste
 * @property {{accent?: string, article?: string}} hints
 */

/** @type {LangProfile} */
export const NEUTRAL = { code: 'xx', name: 'neutral', articles: [], optionalTails: [], optionalHeads: [], stripArticlesFreely: false, fold: null, specialChars: [], hints: {} };

const PUNCT = /[¿?¡!.,;:"„“”«»()…]/g;
const COMBINING = /[̀-ͯ]/g;

/** Akzente und Tilden entfernen (ñ → n). */
export const strip = (s) => s.normalize('NFD').replace(COMBINING, '');

/**
 * Grundnormalisierung, tolerant gegenüber iPad/iOS-Tastatur: unsichtbare Zeichen, geschützte Leerzeichen,
 * typografische Zeichen, automatische Großschreibung, Zusatzleerzeichen. Satzzeichen zählen nicht.
 */
export const clean = (s) => String(s ?? '').normalize('NFC')
  .replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, '')
  .toLowerCase().replace(PUNCT, ' ').replace(/[\/+]/g, ' ').replace(/[’‘´`]/g, "'").replace(/\s+/g, ' ').trim();

/** Wie clean, aber ohne Akzente. */
export const loose = (s) => strip(clean(s));

const articleRe = (profile) => (profile.articles.length ? new RegExp(`^(${profile.articles.join('|')}) `) : null);

/**
 * Prüft eine getippte Antwort gegen eine Liste akzeptierter Antworten.
 * @returns {{ok:boolean, hint?:boolean, kind?:'accent'|'article', expected?:string, empty?:boolean}}
 *   hint=true: zählt als richtig mit Hinweis (fehlender Akzent oder Artikel).
 */
export function checkTyped(input, answers, { needArticle = false, profile = NEUTRAL } = {}) {
  const ci = clean(input);
  if (!ci) return { ok: false, empty: true };
  for (const a of answers) if (clean(a) === ci) return { ok: true, expected: a };
  for (const a of answers) if (loose(a) === loose(input)) return { ok: true, hint: true, kind: 'accent', expected: a };
  const art = articleRe(profile);
  if (needArticle && art) {
    for (const a of answers) {
      const ca = clean(a);
      if (art.test(ca)) {
        const bare = ca.replace(art, '');
        if (bare === ci || strip(bare) === strip(ci)) return { ok: true, hint: true, kind: 'article', expected: a };
      }
    }
  }
  return { ok: false, expected: answers[0] };
}

// ---------------------------------------------------------------------------
// Vokabeln: welche Schreibweisen gelten?

/** Normalisierung für Antworten in der Muttersprache (Profil mit fold). */
export const norm = (s, profile = NEUTRAL) => { const c = clean(s); return profile.fold ? profile.fold(c) : c; };

/**
 * Alle Einträge mit gleicher Vorgabe in der Muttersprache wie `v` (ohne `v`).
 * Beispiel: „gut“ = bueno / bien. Dann gelten beim Tippen alle fremdsprachigen Wörter als richtig.
 * @param {{fl:string, de:string}[]} vocab
 */
export function siblingsOf(vocab, v, native = NEUTRAL) {
  const k = norm(v.de, native);
  return vocab.filter((o) => o !== v && norm(o.de, native) === k);
}

/**
 * Akzeptierte Schreibweisen beim Tippen in der Fremdsprache (Richtung Muttersprache → Fremdsprache).
 * Genau das, was auf der Karte steht, gilt immer. Dazu: Alternativen (`a`), Teile an „,“ und „/“,
 * Form ohne optionale Zusätze, ohne Klammerzusatz, Kurzform „famoso, famosa por“ → „famoso por“.
 * @param {{fl:string, a?:string[]|null}} v
 * @param {{profile?:LangProfile, siblings?:object[]}} opt  siblings: Ergebnis von siblingsOf
 */
export function foreignAnswers(v, { profile = NEUTRAL, siblings = [] } = {}) {
  const base = (e) => {
    const set = new Set([e.fl, ...(e.a || [])]);
    for (const part of e.fl.split(/\s*(?:,|\/)\s*/)) set.add(part);
    for (const a of [...set]) {
      for (const tail of profile.optionalTails) set.add(a.replace(tail, ''));
      set.add(a.replace(/\s*\([^)]*\)/g, ''));
    }
    const m = e.fl.match(/^(\S+),\s*(\S+)\s+(.+)$/);
    if (m) set.add(`${m[1]} ${m[3]}`);
    // „hablar de algo/alguien“: jede Wahl hinter dem gemeinsamen Anfang („hablar de alguien“)
    const alt = e.fl.match(/^(.*\s)([^\s/]+(?:\/[^\s/]+)+)$/);
    if (alt) for (const w of alt[2].split('/')) set.add(alt[1] + w);
    return set;
  };
  const set = base(v);
  for (const o of siblings) for (const a of base(o)) set.add(a);
  return [...set].filter((x) => x && x.trim());
}

/**
 * Akzeptierte Antworten beim Tippen in der Muttersprache (Fremdsprache → Muttersprache), bereits normalisiert.
 * Varianten bei Komma, Semikolon, Schrägstrich; ohne Klammern; ohne „etw./jdn.“ und Artikel.
 */
export function nativeAnswers(v, { profile = NEUTRAL } = {}) {
  const set = new Set();
  const art = profile.articles.length ? new RegExp(`^(${profile.articles.join('|')})\\s+`, 'i') : null;
  const add = (x) => {
    x = x.trim();
    if (!x) return;
    set.add(x);
    let y = x;
    for (const head of profile.optionalHeads) y = y.replace(head, '');
    set.add(y);
    if (art) set.add(y.replace(art, ''));
  };
  for (const a of [v.de, v.de.replace(/\([^)]*\)/g, ''), v.de.replace(/[()]/g, '')]) {
    add(a);
    for (const part of a.split(/\s*[,;\/]\s*/)) add(part);
  }
  return [...set].map((x) => norm(x, profile)).filter(Boolean);
}

/** Antwort in der Muttersprache prüfen. */
export function checkNative(input, v, { profile = NEUTRAL } = {}) {
  const i = norm(input, profile);
  if (!i) return { empty: true, ok: false };
  return { ok: nativeAnswers(v, { profile }).includes(i) };
}

/** Leere Antwort? (für die Ansicht: Feld wackeln lassen, nichts werten) */
export const isEmpty = (s) => !clean(s);
