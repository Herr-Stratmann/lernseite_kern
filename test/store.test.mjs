import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, encodeState, migrateState, freshState, SCHEMA_VERSION } from '../core/js/store.js';
import { createErrors, keyOf } from '../core/js/errors.js';
import { recommendations } from '../core/js/reco.js';
import { buildPlan, createPlanTracker } from '../core/js/jetzt.js';
import { buildVocab } from '../core/js/vocab.js';
import * as P from '../core/js/progress.js';

const mem = () => { const m = {}; return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; };
const vocab = buildVocab({ a: [['casa', 'Haus'], ['perro', 'Hund'], ['gato', 'Katze'], ['pez', 'Fisch']] });
const mk = (extra = {}, storage = mem()) => createStore({ siteId: 'test', storageKey: 'test-v1', storage, vocab, topicIds: ['t1', 't2'], badges: [{ id: 'primer-paso' }, { id: 'meta' }, { id: 'dominado-todo' }], location: { href: 'http://x/y#/' }, ...extra });

test('storageKey und siteId sind Pflicht', () => assert.throws(() => createStore({ storage: mem() }), /Pflicht/));

test('Altstand ohne sv (EF 1.4) wird übernommen und migriert, v bleibt 1', () => {
  const old = { v: 1, created: '2026-12-01', xp: 120, xpDay: { '2026-12-10': 120 }, vocab: { 'a:casa': [3, 99999, 0], 'a:perro': [1, 5] },
    streak: { count: 2, best: 4, last: '2026-12-10', jokers: 1 }, topics: {}, can: {}, badges: {}, pasos: { t1: { 1: 90 } }, writing: {}, stats: { answers: 9, correct: 7, reviews: 1, fixed: 0 }, errors: {}, hist: {}, probe: [{ day: 'x' }], vdir: 'es-de' };
  const m = migrateState(old, { siteId: 'test', extraState: { probe: [] } });
  assert.equal(m.v, 1); assert.equal(m.sv, SCHEMA_VERSION); assert.equal(m.site, 'test');
  assert.equal(m.xp, 120); assert.deepEqual(m.vocab['a:perro'], [1, 5]); assert.equal(m.vdir, 'es-de'); assert.equal(m.probe.length, 1);
  assert.equal(m.pasos.t1[1], 90); assert.equal(m.streak.jokers, 1);
});
test('Kaputte Stände werden repariert, nie Ausnahme', () => {
  for (const bad of [null, 5, 'x', [], { v: 1, vocab: [], errors: 3, hist: null, streak: 7, stats: null, topics: 'x' }]) {
    const m = migrateState(bad, { siteId: 't' });
    assert.equal(typeof m.vocab, 'object'); assert.ok(!Array.isArray(m.vocab)); assert.equal(typeof m.errors, 'object');
    assert.equal(m.streak.count, 0); assert.equal(m.stats.answers, 0); assert.equal(typeof m.topics, 'object');
  }
});
test('Speichern und Neuladen', () => {
  const storage = mem(); const a = mk({}, storage);
  a.recordAnswer({ topic: 't1', correct: true }); a.vocabResult('a:casa', true); a.save();
  const b = mk({}, storage);
  assert.equal(b.state.xp, 10); assert.deepEqual(b.state.vocab['a:casa'].slice(0, 1), [2]);
  storage.m['test-v1'] = '{kaputt'; assert.equal(mk({}, storage).state.xp, 0);
});
test('XP-Regeln im Store: nur erster Versuch, einmal pro Tag und Aufgabe', () => {
  const s = mk();
  assert.equal(s.recordAnswer({ topic: 't1', correct: true }), 10);
  assert.equal(s.recordAnswer({ topic: 't1', correct: true, hint: true }), 7);
  assert.equal(s.recordAnswer({ topic: 't1', correct: true, retry: true }), 0);
  assert.equal(s.recordAnswer({ topic: 't1', correct: false }), 0);
  assert.equal(s.recordAnswer({ topic: 'hoeren:x', correct: true, key: 'k1' }), 10);
  assert.equal(s.recordAnswer({ topic: 'hoeren:x', correct: true, key: 'k1' }), 0);
  assert.equal(s.state.stats.answers, 5);
});
test('Karteikasten im Store: dieselbe Karte direkt hintereinander zählt nicht', () => {
  const s = mk();
  for (let k = 0; k < 5; k++) s.vocabResult('a:casa', true);
  assert.ok(!P.isSolid(s.state.vocab['a:casa']) || s.state.vocab['a:casa'][0] >= 3);
  const t = mk();
  for (const id of ['a:casa', 'a:perro', 'a:casa', 'a:perro', 'a:casa']) t.vocabResult(id, true);
  assert.ok(P.isSolid(t.state.vocab['a:casa']));
  assert.equal(Object.values(t.state.hist).reduce((n, x) => n + (x.w || 0), 0), P.solidCount(t.state.vocab));
});
test('Abzeichen und Ereignisse', () => {
  const s = mk(); const ev = [];
  s.on((e) => ev.push(e.type));
  s.recordAnswer({ topic: 't1', correct: true });
  assert.ok(ev.includes('badge') && s.state.badges['primer-paso']);
  for (let i = 0; i < 10; i++) s.recordAnswer({ topic: 't1', correct: true });
  assert.ok(ev.includes('goal') && ev.includes('streak') && s.state.badges.meta);
});
test('Sichern: Roundtrip und fremde Seite', async () => {
  const s = mk(); s.recordAnswer({ topic: 't1', correct: true }); s.vocabResult('a:casa', true);
  const link = await s.exportLink();
  assert.match(link, /^http:\/\/x\/y#\/laden\/[zj]/);
  const back = await s.decodeCode(link);
  assert.equal(back.xp, 10); assert.equal(back.site, 'test');
  const other = createStore({ siteId: 'andere', storageKey: 'k', storage: mem(), vocab });
  await assert.rejects(() => other.decodeCode(link), (e) => e.kind === 'foreign-site');
  // Stand ohne Kennung (EF 1.4) wird angenommen
  const legacy = { ...s.state }; delete legacy.site; delete legacy.sv;
  const code = await encodeState(legacy);
  const ok = await createStore({ siteId: 'andere', storageKey: 'k', storage: mem(), vocab }).decodeCode(code);
  assert.equal(ok.xp, 10);
  await assert.rejects(() => s.decodeCode('xyz'), /unbekanntes Format|kein Lernstand|Invalid|Unexpected/);
});
test('Stabile Vokabel-IDs werden beim Laden migriert', () => {
  const v = buildVocab({ a: [['casa', 'Haus', { id: 'haus' }]] });
  const storage = mem(); storage.setItem('k', JSON.stringify({ v: 1, vocab: { 'a:casa': [3, 9, 1] } }));
  const s = createStore({ siteId: 't', storageKey: 'k', storage, vocab: v });
  assert.deepEqual(s.state.vocab, { haus: [3, 9, 1] });
});
test('Lernstufen und Abzeichen „alles dominado“', () => {
  const s = mk();
  for (const d of ['2026-01-01', '2026-01-02']) for (const t of ['t1', 't2']) (s.state.topics[t] ||= { d: {} }).d[d] = [5, 5];
  assert.equal(s.topicLevel('t1'), 3); s.checkBadges(); assert.ok(s.state.badges['dominado-todo']);
});

test('Fehlerspeicher: Schlüssel bleiben stabil, Lebenszyklus, Runde', () => {
  assert.equal(keyOf('estar', { t: 'gap', q: 'Test ___', a: ['x'] }), 'estar:' + keyOf('estar', { t: 'gap', q: 'Test ___', a: ['x'] }).split(':')[1]);
  assert.equal(keyOf('estar', { t: 'gap', q: 'Test ___', a: ['x'] }), 'estar:127pw15');   // fester Wert aus der EF-Seite 1.4.0
  const s = mk(); const items = [{ t: 'gap', q: 'Test ___', a: ['x'] }, { t: 'gap', q: 'Zwei ___', a: ['y'] }, { t: 'write', q: 'w', model: 'm' }];
  const E = createErrors(s, { poolFor: () => items, hasTopic: () => true, shuffle: (a) => a });
  assert.equal(E.noteResult('estar', items[2], false), null);              // write ist nicht ELIGIBLE
  assert.equal(E.noteResult('vocab:a', items[0], false), null);
  assert.equal(E.noteResult('estar', items[0], false), 'new');
  assert.equal(E.noteResult('estar', items[0], true), null);               // noch nicht fällig
  const k = keyOf('estar', items[0]);
  for (let i = 0; i < 2; i++) { s.state.errors[k].due = P.dayNum(); assert.equal(E.noteResult('estar', items[0], true), 'advanced'); }
  s.state.errors[k].due = P.dayNum(); assert.equal(E.noteResult('estar', items[0], true), 'solved');
  assert.ok(!s.state.errors[k]); assert.equal(s.state.stats.fixed, 1);
  E.noteResult('estar', items[0], false); s.state.errors[k].due = P.dayNum();
  const round = E.buildRound();
  assert.equal(round.length, 2); assert.ok(round[0].errKey && round[1].transfer && round[1].q === 'Zwei ___');
  assert.equal(E.errorCounts().due, 1);
});
test('Fehlerspeicher: höchstens 40 Einträge', () => {
  const s = mk(); const E = createErrors(s, { poolFor: () => [], hasTopic: () => true });
  for (let i = 0; i < 60; i++) E.noteResult('x', { t: 'gap', q: 'q' + i + ' ___', a: ['a'] }, false);
  assert.equal(Object.keys(s.state.errors).length, 40);
});

const ctx = (o = {}) => ({ due: 0, errDue: 0, checkin: null, topics: [{ id: 'g1', es: 'G1', de: 'g1' }, { id: 'g2', es: 'G2', de: 'g2' }], sections: [{ id: 's1', title: 'S1', sub: 'x' }],
  texts: [{ id: 'h1', title: 'H1' }], tasks: [{ id: 'w1', title: 'W1' }], level: () => 0, ...o });
test('Empfehlungen: Reihenfolge und Check-in-Gewicht', () => {
  const r = recommendations(ctx({ due: 3, errDue: 2, checkin: { scores: { g2: [1, 4] } } }), 10);
  assert.deepEqual(r.slice(0, 3).map((x) => x.prio), [100, 95, 55]);
  assert.equal(r[2].href, '#/gramatica/g2'); assert.match(r[2].why, /3 von 4/);
  assert.equal(recommendations(ctx({ level: () => 3 })).length, 0);
  assert.equal(recommendations(ctx({ due: 1 }))[0].label, '1 Vokabel wiederholen');
});
test('Jetzt üben: Plan und Fortschritt', () => {
  const recos = recommendations(ctx({ due: 20, errDue: 9 }), 60);
  const plan = buildPlan({ due: 20, errDue: 9, recos });
  assert.deepEqual(plan.map((s) => s.href), ['#/vocabulario/repaso/todo', '#/ejercicios/errores', '#/ejercicios/g1']);
  assert.equal(plan[0].label, '15 fällige Vokabeln'); assert.equal(plan[1].label, '5 Fehler aus Mis errores');
  const none = buildPlan({ due: 0, errDue: 0, recos: recommendations(ctx(), 60) });
  assert.equal(none.length, 2); assert.ok(none.some((s) => s.label === '10 neue Vokabeln'));
  const tr = createPlanTracker();
  assert.equal(tr.start(plan), '#/vocabulario/repaso/todo');
  assert.deepEqual(tr.progress('#/vocabulario/repaso/todo').next.href, '#/ejercicios/errores');
  assert.equal(tr.progress('#/ejercicios/g1/2').done, true);
  assert.equal(tr.progress('#/ejercicios/g1'), null);                       // Runde ist vorbei
  tr.start(plan); tr.sync('#/'); assert.ok(!tr.active());                   // Runde verlassen
  assert.equal(tr.start([]), '#/');
});
