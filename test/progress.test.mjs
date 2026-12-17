import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../core/js/progress.js';
import { buildVocab, migrateVocabIds, legacyId } from '../core/js/vocab.js';

test('Karteikasten: Fächer, falsch, vorzeitig', () => {
  const t = 1000;
  assert.deepEqual(P.vocabStep(undefined, true, { today: t }).card, [2, t + 2, 1]);
  assert.deepEqual(P.vocabStep(undefined, false, { today: t }).card, [1, t + 1, 0]);
  assert.deepEqual(P.vocabStep([5, t, 0], true, { today: t }).card, [5, t + 14, 1]);
  assert.deepEqual(P.vocabStep([2, t + 3, 1], true, { today: t }).card, [2, t + 3, 2]);
});
test('Serie: gleiche Karte direkt hintereinander zählt nicht', () => {
  let c = P.vocabStep([1, 10, 0], true, { today: 5 }).card;                  // vorzeitig, Serie 1
  c = P.vocabStep(c, true, { today: 5, again: true }).card;                   // gleiche Karte: Serie bleibt 1
  assert.equal(c[2], 1);
  c = P.vocabStep(c, true, { today: 5 }).card; c = P.vocabStep(c, true, { today: 5 }).card;
  assert.ok(P.isSolid(c));
});
test('solidDelta ist netto', () => {
  const up = P.vocabStep([2, 1, 2], true, { today: 5 }); assert.equal(up.solidDelta, 1);
  const down = P.vocabStep([3, 1, 0], false, { today: 5 }); assert.equal(down.solidDelta, -1);
});
test('Pasos', () => {
  assert.equal(P.recommendedPaso({}, 'x'), 1);
  assert.equal(P.recommendedPaso({ x: { 1: 100, 2: 100, 3: 100, 4: 100 } }, 'x'), null);
});
test('stabile Vokabel-IDs', () => {
  const v = buildVocab({ a: [['la casa', 'das Haus', { id: 'haus-1' }], ['el perro', 'der Hund']] });
  assert.equal(v[0].id, 'haus-1'); assert.equal(v[0].legacyId, 'a:la-casa'); assert.equal(v[1].id, 'a:el-perro');
  assert.equal(legacyId('a', 'Él'), 'a:el');
  const m = migrateVocabIds({ 'a:la-casa': [3, 9, 0], 'a:el-perro': [1, 1, 0] }, v);
  assert.deepEqual(Object.keys(m).sort(), ['a:el-perro', 'haus-1']);
});
