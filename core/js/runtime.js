// Laufzeit einer Seite: verbindet Konfiguration (site.config.js), Lernstand und Daten für die Ansichten.
// Eine Seite ruft EINMAL initSite(config) auf, bevor die Ansichten benutzt werden (js/setup.js, siehe docs/SEITE-EINRICHTEN.md).
// Die Ansichten importieren alles Seitenabhängige von hier. Die Bindungen sind „live“: Sie sind nach initSite belegt.
//
// config = {
//   id, title, storageKey,                 Pflicht, storageKey eindeutig je Seite
//   textArea: 'hoeren' | 'lesen',          Textbereich (Standard hoeren), data.hoeren liefert die Texte (TEXTS)
//   lines, features, texts,                Linien (siehe lines.js), Funktionen an/aus, Texte der Seite
//   badges, extraState,                    Abzeichen-Texte, zusätzliche Standfelder (z. B. {probe: []})
//   lang: { profile, native, satz, languagetool },   Sprachprofile, Satzprüfung (createSatzcheck), LanguageTool
//   data: { topics, vocab, exercises, exercises2, checkin, hoeren, schreiben, probe, probeHoeren },  Datenmodule (import * as)
//   storage?, location?                    für Tests (Standard: localStorage, location)
// }
import { createStore } from './store.js';
import { createErrors } from './errors.js';
import { recommendations as recosOf } from './reco.js';
import { buildPlan as buildPlanOf, createPlanTracker } from './jetzt.js';
import * as check from './check.js';
import * as P from './progress.js';
import { labelOf as labelOfTask, answerText } from './tasks.js';
import { initLines } from './lines.js';

export const { dayStr, dayNum, DAILY_GOAL, LEVELS } = P;
export { labelOfTask as labelOf, answerText as answerOf };

// ---- belegt von initSite ----
export let site = null, store = null, errorsApi = null, planTracker = null;
export let state, save, on, addXP, recordAnswer, vocabResult, sectionStats, dueCount, topicLevel, needsSave, weekSummary,
  saveDraft, finishWriting, xpToday, currentStreak, checkBadges, markSaved, exportCode, exportLink, decodeCode, replaceState, resetState;
export let noteResult, isDue, buildRound, errorCounts, errorList;
export let BADGES = [];
export let GRAMMAR = [], HOEREN_CAN = [], LESEN_CAN = [], SCHREIBEN_CAN = [], grammarById = () => undefined;
export let SECTIONS = [], VOCAB = [], PLAN_OLD = [], TYPES = [];
export let EX = {}, EX2 = {}, PERSONS = [], numberItems = () => [], numEs = () => '', needRe = (s) => new RegExp(s, 'iu');
export let CHECKIN_ITEMS = [], CHECKIN_SELF = [];
export let TEXTS = [], textById = () => undefined;
export let TASKS = [], taskById = () => undefined, sameStarts = () => false;
export let PROBE_TEXT = null, PROBE_MINUTES = 75, PROBE_WG = [], PROBE_WRITE = null;
export let checkSentence = () => [], checkPersons = () => [], plausibility = () => null, hasNumberWord = () => false, COMPARE = {}, COMPARE_ALL = '';
export let checkSpanish, LTError, LT_MESSAGES = {}, ltConsent = () => false, setLtConsent = () => {}, explain = () => ({});
export let profile = check.NEUTRAL, nativeProfile = check.NEUTRAL;
/** Der Textbereich der Seite: Hören (EF, Standard) oder Lesen (WPS). Bestimmt Linie, Route, Lernstand-Präfix und Texte. */
export const TEXT_AREAS = {
  hoeren: { key: 'hoeren', line: 'H', icon: '🎧', route: 'hoeren', feature: 'hoeren', noun: 'Hörtexten', sub: 'Hörverstehen', why: 'Ein Hörtext, den du noch nicht sicher verstanden hast.' },
  lesen: { key: 'lesen', line: 'L', icon: '📖', route: 'lesen', feature: 'lesen', noun: 'Lesetexten', sub: 'Leseverstehen', why: 'Ein Lesetext, den du noch nicht sicher verstanden hast.' },
};
export let textArea = TEXT_AREAS.hoeren;

// Antwortprüfung mit dem Sprachprofil der Seite
export const clean = check.clean, loose = check.loose;
export const checkTyped = (input, answers, opt = {}) => check.checkTyped(input, answers, { profile, ...opt });
export const foreignAnswers = (v, siblings = []) => check.foreignAnswers({ fl: v.es ?? v.fl, a: v.a }, { profile, siblings: siblings.map((o) => ({ fl: o.es ?? o.fl, a: o.a })) });
export const nativeAnswers = (v) => check.nativeAnswers({ de: v.de }, { profile: nativeProfile });
export const checkNative = (input, v) => check.checkNative(input, { de: v.de }, { profile: nativeProfile });
export const normNative = (s) => check.norm(s, nativeProfile);
export const siblingsOf = (v) => VOCAB.filter((o) => o !== v && check.norm(o.de, nativeProfile) === check.norm(v.de, nativeProfile));

/** Gehört der Abschnitt zum früheren Stoff (einklappbar)? Standard: group 'alt' oder ID beginnt mit u1. */
export const oldSection = (s) => (site?.oldSection ? site.oldSection(s) : s.group === 'alt' || /^u1/.test(s.id));
export const feature = (name) => site?.features?.[name] !== false;
export const text = (key, fallback = '') => site?.texts?.[key] ?? fallback;

export function initSite(config) {
  site = config;
  const d = config.data || {};
  const lang = config.lang || {};
  textArea = { ...TEXT_AREAS[config.textArea || 'hoeren'] };
  profile = lang.profile || check.NEUTRAL; nativeProfile = lang.native || check.NEUTRAL;

  ({ GRAMMAR = [], HOEREN_CAN = [], LESEN_CAN = [], SCHREIBEN_CAN = [], grammarById = () => undefined } = d.topics || {});
  ({ SECTIONS = [], VOCAB = [], PLAN_OLD = [], TYPES = [] } = d.vocab || {});
  ({ EX = {}, PERSONS = [], numberItems = () => [], numEs = () => '' } = d.exercises || {});
  ({ EX2 = {}, needRe = (s) => new RegExp(s, 'iu') } = d.exercises2 || {});
  ({ CHECKIN_ITEMS = [], CHECKIN_SELF = [] } = d.checkin || {});
  ({ TEXTS = [], textById = () => undefined } = d.hoeren || {});
  ({ TASKS = [], taskById = () => undefined, sameStarts = () => false } = d.schreiben || {});
  ({ PROBE_MINUTES = 75, PROBE_WG = [], PROBE_WRITE = null } = d.probe || {});
  PROBE_TEXT = d.probeHoeren?.PROBE_TEXT ?? null;
  BADGES = config.badges || [];

  const satz = lang.satz || {};
  ({ checkSentence = () => [], checkPersons = () => [], plausibility = () => null, hasNumberWord = () => false, COMPARE = {}, COMPARE_ALL = '' } = satz);
  const lt = lang.languagetool || {};
  ({ checkSpanish, LTError, LT_MESSAGES = {}, ltConsent = () => false, setLtConsent = () => {}, explain = () => ({}) } = lt);

  store = createStore({
    siteId: config.id, storageKey: config.storageKey, storage: config.storage || globalThis.localStorage,
    vocab: VOCAB.map((v) => ({ id: v.id, legacyId: v.legacyId ?? v.id, sec: v.sec })),
    topicIds: GRAMMAR.map((g) => g.id), listenIds: TEXTS.map((t) => t.id), textKey: textArea.key,
    badges: BADGES, extraState: config.extraState, location: config.location || globalThis.location,
  });
  ({ state, save, on, addXP, recordAnswer, vocabResult, sectionStats, dueCount, topicLevel, needsSave, weekSummary,
    saveDraft, finishWriting, xpToday, currentStreak, checkBadges, markSaved, exportCode, exportLink } = store);
  decodeCode = (c) => store.decodeCode(c);
  replaceState = (s) => store.replaceState(s);
  resetState = () => store.resetState();

  // Fehlerspeicher: „neuer Satz, gleiche Regel“ aus den Aufgaben der Station
  errorsApi = createErrors(store, {
    poolFor: (topic) => (topic === 'numeros' ? numberItems(12) : [...(EX[topic] || []), ...(EX2[topic] || []).filter((i) => !i.p || i.p <= 3)]),
    hasTopic: (t) => !!grammarById(t),
    shuffle: (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
  });
  ({ noteResult, isDue, buildRound, errorCounts, errorList } = errorsApi);
  planTracker = createPlanTracker();
  initLines({ lines: config.lines, store });
  return store;
}

// ---- Empfehlungen und „Jetzt üben“ (Quellen aus der Seite) ----
const recoCtx = () => ({ due: dueCount(), errDue: errorCounts().due, checkin: state.checkin, topics: GRAMMAR, sections: SECTIONS,
  texts: feature(textArea.feature) ? TEXTS : [], textArea, tasks: feature('schreiben') ? TASKS : [], level: topicLevel, routes: site.routes });
export const recommendations = (max = 4) => recosOf(recoCtx(), max);
export const buildPlan = () => buildPlanOf({ due: dueCount(), errDue: errorCounts().due, recos: recosOf(recoCtx(), 60), routes: site.routes, textLine: textArea.line });
