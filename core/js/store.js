// Lernstand einer Seite: Speicher, Schemaversion und Migration, XP/Racha/Abzeichen, Karteikasten, Sichern.
// Kein DOM: der Speicher (localStorage oder eine Attrappe) und die Seitenangaben werden übergeben.
//
//   const store = createStore({ siteId, storageKey, storage, vocab, topicIds, ... });
//
// Format und Regeln: docs/DATENFORMATE.md. Wichtig: `v: 1` bleibt (so erkennen ältere Versionen den Stand),
// die echte Schemaversion steht in `sv` (fehlt = 1). Jede Änderung am Aufbau bekommt eine Stufe in MIGRATIONS.
import * as P from './progress.js';
import { migrateVocabIds } from './vocab.js';

export const SCHEMA_VERSION = 2;

/** Stufen der Schema-Migration: MIGRATIONS[n] hebt einen Stand von sv n auf sv n+1. */
export const MIGRATIONS = {
  // 1 → 2: Seitenkennung und Schemaversion (die Daten selbst bleiben unverändert)
  1: (s, cfg) => { s.site ||= cfg.siteId; return s; },
};

export function freshState(cfg = {}) {
  return {
    v: 1, sv: SCHEMA_VERSION, site: cfg.siteId || null,
    created: P.dayStr(), xp: 0, xpDay: {},
    streak: { count: 0, best: 0, last: null, jokers: 0 },
    vocab: {},     // id → [fach, fällig_am(Tagnummer), serie]
    topics: {},    // themaId → { d: { 'JJJJ-MM-TT': [richtig, gesamt] } }
    can: {},       // Checklisten-Häkchen (Selbsteinschätzung)
    badges: {},    // abzeichenId → Datum
    checkin: null, // { date, scores: {thema: [r, n]}, self: {…} }
    pasos: {},     // themaId → { paso: beste Quote in % }
    writing: {},   // aufgabeId → { text, days: ['JJJJ-MM-TT', …] }
    stats: { answers: 0, correct: 0, reviews: 0, fixed: 0 },
    last: null,    // zuletzt besuchte Seite
    xpKeys: null,  // { day, keys: [..] } – Aufgaben, für die heute schon XP vergeben wurden (Hören)
    saved: null,   // { day, xp } – wann zuletzt Link/Code/Datei erzeugt wurde
    errors: {},    // „Mis errores“: schlüssel → { topic, it, b, due, n, d }
    hist: {},      // 'JJJJ-MM-TT' → { w, f }, nur die letzten 30 Tage
    ...(cfg.extraState ? JSON.parse(JSON.stringify(cfg.extraState)) : {}),
  };
}

/**
 * Einen (alten, fremden, unvollständigen) Stand auf das heutige Schema bringen. Wirft nie.
 * Fehlende Felder bekommen Standardwerte, Felder mit falschem Typ werden zurückgesetzt, IDs werden migriert.
 */
export function migrateState(s, cfg = {}) {
  const f = freshState(cfg);
  if (!s || typeof s !== 'object' || Array.isArray(s)) return f;
  let sv = Number.isInteger(s.sv) ? s.sv : 1;
  const out = Object.assign(f, s);
  for (; sv < SCHEMA_VERSION; sv++) if (MIGRATIONS[sv]) MIGRATIONS[sv](out, cfg);
  out.sv = SCHEMA_VERSION; out.v = 1;
  const d = freshState(cfg);
  out.streak = Object.assign(d.streak, s.streak || {});
  out.stats = Object.assign(d.stats, s.stats || {});
  // Typ der Standardwerte erzwingen (Objekte bleiben Objekte, Listen Listen)
  for (const [k, def] of Object.entries(d)) {
    if (def && typeof def === 'object' && !Array.isArray(def) && (typeof out[k] !== 'object' || out[k] === null || Array.isArray(out[k]))) out[k] = def;
    if (Array.isArray(def) && !Array.isArray(out[k])) out[k] = [];
  }
  if (cfg.vocab) out.vocab = migrateVocabIds(out.vocab, cfg.vocab);
  return out;
}

// ---------- Abzeichen ----------
// Bedingungen stehen hier, Texte und Symbole liefert die Seite (cfg.badges: [{id, icon, es, de}]).
export function badgeConditions(state, cfg) {
  const solid = P.solidCount(state.vocab);
  const done = Object.values(state.writing).filter((w) => w.days?.length).length;
  const dom = (cfg.topicIds || []).filter((id) => cfg.topicLevel(id) === 3).length;
  const listened = cfg.listenIds?.length && cfg.listenIds.every((t) => state.topics[(cfg.textKey || 'hoeren') + ':' + t]);
  return {
    'primer-paso': state.stats.correct >= 1,
    checkin: !!state.checkin?.self,
    meta: (state.xpDay[P.dayStr()] || 0) >= P.DAILY_GOAL,
    racha3: state.streak.best >= 3,
    racha7: state.streak.best >= 7,
    repaso25: state.stats.reviews >= 25,
    repaso100: state.stats.reviews >= 100,
    errores5: state.stats.fixed >= 5,
    errores20: state.stats.fixed >= 20,
    palabras50: solid >= 50,
    palabras150: solid >= 150,
    escritor: done >= 3,
    oyente: !!listened,
    dominado1: dom >= 1,
    dominado6: dom >= 6,
    'dominado-todo': !!(cfg.topicIds?.length) && dom === cfg.topicIds.length,
  };
}

// ---------- Sichern: Code, Link, Datei ----------
function b64urlEncode(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pipe(bytes, stream) {
  const s = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(s).arrayBuffer());
}
export async function encodeState(state) {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  if (typeof CompressionStream !== 'undefined') {
    try { return 'z' + b64urlEncode(await pipe(bytes, new CompressionStream('deflate-raw'))); } catch (e) { /* Fallback */ }
  }
  return 'j' + b64urlEncode(bytes);
}
/** Code oder Link → Rohdaten. Wirft bei kaputtem Format oder fremder Seite. */
export async function decodeCodeRaw(code, siteId) {
  code = (code || '').trim().replace(/^.*#\/laden\//, '');
  const kind = code[0];
  let bytes = b64urlDecode(code.slice(1));
  if (kind === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  else if (kind !== 'j') throw new Error('unbekanntes Format');
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!data || data.v !== 1) throw new Error('kein Lernstand');
  // Stände ohne Kennung (vor Schemaversion 2) werden angenommen, fremde Kennung nicht
  if (siteId && data.site && data.site !== siteId) { const e = new Error('Dieser Stand gehört zu einer anderen Lernseite.'); e.kind = 'foreign-site'; throw e; }
  return data;
}

/**
 * @param {object} cfg
 *   siteId, storageKey (Pflicht, eindeutig je Seite), storage (getItem/setItem),
 *   textKey ('hoeren' oder 'lesen', Standard hoeren), vocab (Liste aus buildVocab), topicIds (Grammatikstationen für die Abzeichen), listenIds (Hörtexte, optional),
 *   badges ([{id, icon, es, de}]), extraState (zusätzliche Felder, z. B. {probe: []}),
 *   location ({href}) für exportLink, now (Date-Fabrik, für Tests)
 */
export function createStore(cfg) {
  if (!cfg.storageKey || !cfg.siteId) throw new Error('storageKey und siteId sind Pflicht');
  const storage = cfg.storage;
  const vocab = cfg.vocab || [];
  const mcfg = { ...cfg };

  const loadLocal = () => {
    try { const raw = storage.getItem(cfg.storageKey); if (raw) return migrateState(JSON.parse(raw), mcfg); } catch (e) { /* kaputt: neu anfangen */ }
    return freshState(cfg);
  };
  const state = loadLocal();
  const listeners = new Set();
  const emit = (ev) => listeners.forEach((fn) => fn(ev));
  let lastVocabId = null;

  const api = {
    state,
    on: (fn) => listeners.add(fn),
    save() {
      const keys = Object.keys(state.xpDay).sort();
      if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((k) => delete state.xpDay[k]);
      const hk = Object.keys(state.hist || {}).sort();
      if (hk.length > 30) hk.slice(0, hk.length - 30).forEach((k) => delete state.hist[k]);
      try { storage.setItem(cfg.storageKey, JSON.stringify(state)); } catch (e) { /* privates Fenster o. Ä. */ }
    },
    replaceState(s) {
      const m = migrateState(s, mcfg);
      for (const k of Object.keys(state)) delete state[k];
      Object.assign(state, m);
      api.save();
    },
    resetState() { api.replaceState(freshState(cfg)); },
    markSaved() { state.saved = { day: P.dayStr(), xp: state.xp }; api.save(); },
    needsSave: () => P.needsSave(state),

    // ----- XP und Racha -----
    xpToday: () => state.xpDay[P.dayStr()] || 0,
    currentStreak: () => P.currentStreak(state.streak),
    bump(kind, n = 1) { const day = (state.hist[P.dayStr()] ||= {}); day[kind] = (day[kind] || 0) + n; },
    weekSummary: () => P.weekSummary(state),
    addXP(n) {
      if (!n) return;
      const d = P.dayStr();
      const before = state.xpDay[d] || 0;
      state.xp += n;
      state.xpDay[d] = before + n;
      if (before < P.STREAK_MIN_XP && before + n >= P.STREAK_MIN_XP) {
        const ev = P.touchStreak(state.streak, d);
        if (ev?.joker) emit({ type: 'joker', used: ev.joker });
        if (ev?.jokerEarned) emit({ type: 'jokerEarned' });
        emit({ type: 'streak', count: state.streak.count });
      }
      if (before < P.DAILY_GOAL && before + n >= P.DAILY_GOAL) emit({ type: 'goal' });
      emit({ type: 'xp', n });
    },
    /** Eine beantwortete Aufgabe verbuchen (nur erster Versuch zählt). @returns vergebene XP */
    recordAnswer({ topic, correct, hint = false, review = false, retry = false, key = null, bonus = 0 }) {
      if (retry) return 0;
      const d = P.dayStr();
      state.stats.answers += 1;
      if (topic) {
        const t = (state.topics[topic] ||= { d: {} });
        const r = (t.d[d] ||= [0, 0]);
        r[1] += 1;
        if (correct) r[0] += 1;
      }
      let already = false;
      if (correct && key) {
        if (!state.xpKeys || state.xpKeys.day !== d) state.xpKeys = { day: d, keys: [] };
        if (state.xpKeys.keys.includes(key)) already = true; else state.xpKeys.keys.push(key);
      }
      if (correct) { state.stats.correct += 1; if (review) state.stats.reviews += 1; }
      const xp = P.xpFor({ correct, hint, review, bonus, alreadyToday: already });
      api.addXP(xp);
      api.checkBadges();
      api.save();
      return xp;
    },

    // ----- Karteikasten -----
    vocabCard: (id) => state.vocab[id] || null,
    isDue: (id, t = P.dayNum()) => P.isDueCard(state.vocab[id], t),
    isSolid: P.isSolid,
    /** Ergebnis einer Vokabelabfrage eintragen. @returns ob es eine fällige Wiederholung war */
    vocabResult(id, correct) {
      const again = lastVocabId === id;
      lastVocabId = id;
      const r = P.vocabStep(state.vocab[id], correct, { again });
      state.vocab[id] = r.card;
      if (r.solidDelta) api.bump('w', r.solidDelta);
      return r.review;
    },
    sectionStats: (sec) => P.sectionStats(vocab, state.vocab, sec),
    dueCount: () => P.dueCount(state.vocab),

    // ----- Schreiben -----
    saveDraft(id, text) { const w = (state.writing[id] ||= { text: '', days: [] }); w.text = text.slice(0, 2000); api.save(); },
    /** Schreibaufgabe abschließen: 30 XP, höchstens einmal pro Tag und Aufgabe */
    finishWriting(id) {
      const w = (state.writing[id] ||= { text: '', days: [] });
      const d = P.dayStr();
      if (w.days.includes(d)) return 0;
      w.days.push(d);
      api.addXP(P.XP.writing);
      api.checkBadges();
      api.save();
      return P.XP.writing;
    },

    // ----- Lernstufen -----
    topicLevel(id) {
      if (id.startsWith('vocab:')) return api.vocabLevel(id.slice(6));
      if (id.startsWith('schreiben:')) return P.writingLevelOf(state.writing[id.slice(10)]);
      return P.topicLevelOf(state.topics[id]);
    },
    vocabLevel: (sec) => P.vocabLevelOf(api.sectionStats(sec)),

    // ----- Abzeichen -----
    checkBadges() {
      const c = badgeConditions(state, { ...cfg, topicLevel: api.topicLevel });
      for (const b of cfg.badges || []) {
        if (c[b.id] && !state.badges[b.id]) { state.badges[b.id] = P.dayStr(); emit({ type: 'badge', badge: b }); }
      }
    },

    // ----- Mitnehmen -----
    exportCode() { api.save(); return encodeState(state); },
    async exportLink() { return `${(cfg.location?.href || '').split('#')[0]}#/laden/${await api.exportCode()}`; },
    async decodeCode(code) { return migrateState(await decodeCodeRaw(code, cfg.siteId), mcfg); },
  };
  return api;
}
