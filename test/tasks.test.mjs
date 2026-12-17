import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, solve, parseCloze, filledCloze, kastenExpected } from '../core/js/tasks.js';
import { profile } from '../langpacks/es/profile.js';
const env = { profile };

test('mc: erste Option ist richtig', () => {
  const it = { t: 'mc', q: 'x', o: ['es', 'está'] };
  assert.ok(evaluate(it, { choice: 'es' }, env).ok); assert.ok(!evaluate(it, { choice: 'está' }, env).ok);
});
test('gap: Akzent fehlt = richtig mit Hinweis, leer = empty', () => {
  const it = { t: 'gap', q: '___', a: ['está'] };
  assert.deepEqual([evaluate(it, { text: 'esta' }, env).ok, evaluate(it, { text: 'esta' }, env).hint], [true, true]);
  assert.ok(evaluate(it, { text: ' ' }, env).empty);
});
test('fix: unveränderter Satz wird nicht gewertet', () => {
  const it = { t: 'fix', q: 'Yo es Ana.', a: ['Yo soy Ana.'] };
  assert.ok(evaluate(it, { text: 'yo es ana' }, env).unchanged);
  assert.ok(evaluate(it, { text: 'Yo soy Ana' }, env).ok);
});
test('tab, match, order', () => {
  const tab = { t: 'tab', verb: 'ser', a: ['soy', 'eres', 'es', 'somos', 'sois', 'son'] };
  assert.ok(evaluate(tab, solve(tab), env).ok);
  assert.ok(!evaluate(tab, { texts: ['soy', 'eres', 'es', 'somos', 'sois', 'x'] }, env).ok);
  const m = { t: 'match', q: '', pairs: [['a', 'x'], ['b', 'x '], ['c', 'y']] };
  assert.ok(evaluate(m, solve(m), env).ok);
  assert.equal(evaluate(m, { values: ['x', 'x', 'x'] }, env).good, 2);
  assert.ok(evaluate(m, { values: ['x', '', 'y'] }, env).empty);
  const o = { t: 'order', w: 'yo|soy|Ana', a: ['Yo soy Ana'] };
  assert.ok(evaluate(o, { text: 'yo soy ana' }, env).ok);
});
test('cloze: ab 80 % richtig', () => {
  const it = { t: 'cloze', text: '{a} {b} {c} {d} {e}' };
  assert.equal(parseCloze(it.text).length, 5);
  assert.ok(evaluate(it, { texts: ['a', 'b', 'c', 'd', 'x'] }, env).ok);
  assert.ok(!evaluate(it, { texts: ['a', 'b', 'c', 'x', 'x'] }, env).ok);
  assert.equal(filledCloze('Hola {soy/es|ser}.'), 'Hola soy.');
});
test('kasten: „no“ davor erlaubt', () => {
  const it = { t: 'kasten', verb: 'ir', mid: '', n: 1, subj: [['yo', 'voy']], dest: [['la playa', 'a la playa']] };
  assert.equal(kastenExpected(it, 0, 0), 'voy a la playa');
  assert.ok(evaluate(it, { rows: [{ subj: 0, dest: 0, text: 'no voy a la playa' }] }, env).ok);
});

test('fix: bei reiner Akzentaufgabe zählt nur der exakte Akzent', () => {
  const it = { t: 'fix', q: 'Tu hablabas mucho.', a: ['Tú hablabas mucho.'] };
  assert.equal(evaluate(it, { text: 'Tú hablabas mucho.' }, env).ok, true);
  assert.equal(evaluate(it, { text: 'Tù hablabas mucho.' }, env).ok, false);
  assert.equal(evaluate(it, { text: 'Tu hablabas mucho.' }, env).ok, false);
});
