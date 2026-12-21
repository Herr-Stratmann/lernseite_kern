// Einheitentests für core/js/check.js (Sprachprofil Spanisch/Deutsch aus langpacks/).
import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, loose, checkTyped, foreignAnswers, nativeAnswers, checkNative, siblingsOf, NEUTRAL } from '../core/js/check.js';
import { profile as es } from '../langpacks/es/profile.js';
import { profile as de } from '../langpacks/de/profile.js';

const T = (input, answers, needArticle = false) => checkTyped(input, answers, { needArticle, profile: es });

test('clean: iPad-Zeichen, Satzzeichen, Großschreibung', () => {
  assert.equal(clean('  ¿Dónde\u00A0está\u200B?  '), 'dónde está');
  assert.equal(clean('l’hora'), "l'hora");
  assert.equal(clean('Él/Ella'), 'él ella');
});
test('loose: ohne Akzente und Tilde', () => assert.equal(loose('Cañón'), 'canon'));

test('exakt, Akzent- und Artikelhinweis', () => {
  assert.deepEqual(T('el niño', ['el niño'], true), { ok: true, expected: 'el niño' });
  const acc = T('el nino', ['el niño'], true); assert.ok(acc.ok && acc.hint && acc.kind === 'accent');
  const art = T('nino', ['el niño'], true); assert.ok(art.ok && art.hint && art.kind === 'article');
  assert.equal(T('nino', ['el niño'], false).ok, false);
  assert.equal(T('', ['x']).empty, true);
  assert.equal(T('perro', ['el gato'], true).ok, false);
});
test('ohne Profil kein Artikelhinweis', () => assert.equal(checkTyped('niño', ['el niño'], { needArticle: true, profile: NEUTRAL }).ok, false));

test('Schreibweisen auf der Karte gelten immer', () => {
  const a = foreignAnswers({ fl: 'enseñar algo' }, { profile: es });
  assert.ok(a.includes('enseñar algo') && a.includes('enseñar'));
  const b = foreignAnswers({ fl: 'para + Infinitiv' }, { profile: es }); assert.ok(b.includes('para'));
  const c = foreignAnswers({ fl: 'ser (irr.)' }, { profile: es }); assert.ok(c.includes('ser'));
  const d = foreignAnswers({ fl: 'famoso, famosa por' }, { profile: es }); assert.ok(d.includes('famoso por') && d.includes('famoso'));
  const e = foreignAnswers({ fl: 'el amigo/la amiga' }, { profile: es }); assert.ok(e.includes('el amigo') && e.includes('la amiga'));
  const f = foreignAnswers({ fl: 'x', a: ['y'] }, { profile: es }); assert.ok(f.includes('y'));
});
test('Karten ohne Kurzform: Anzeigeform und Kurzformen werden akzeptiert (WPS)', () => {
  const ok = (fl, input) => checkTyped(input, foreignAnswers({ fl }, { profile: es }), { needArticle: true, profile: es }).ok;
  for (const i of ['nosotros,-as', 'nosotros, -as', 'nosotros']) assert.ok(ok('nosotros,-as', i), i);
  for (const i of ['ser (irr.)', 'ser']) assert.ok(ok('ser (irr.)', i), i);
  for (const i of ['hablar de algo/alguien', 'hablar de algo', 'hablar de alguien', 'hablar de']) assert.ok(ok('hablar de algo/alguien', i), i);
  for (const i of ['el amigo/la amiga', 'el amigo', 'la amiga', 'amigo']) assert.ok(ok('el amigo/la amiga', i), i);
});
test('gleiche deutsche Vorgabe: alle Wörter gelten', () => {
  const v = [{ fl: 'bueno', de: 'gut' }, { fl: 'bien', de: 'gut' }, { fl: 'casa', de: 'Haus' }];
  assert.deepEqual(siblingsOf(v, v[0], de).map((x) => x.fl), ['bien']);
  assert.ok(foreignAnswers(v[0], { profile: es, siblings: siblingsOf(v, v[0], de) }).includes('bien'));
});
test('deutsche Antworten: Varianten, Umlaute, Artikel, etw.', () => {
  const v = { de: 'etw. wiederholen (beim Lernen)' };
  for (const x of ['wiederholen', 'etw. wiederholen', 'etwas wiederholen'.replace('etwas', 'etw.'), 'wiederholen beim lernen']) assert.ok(checkNative(x, v, { profile: de }).ok, x);
  assert.ok(checkNative('Muetze', { de: 'die Mütze' }, { profile: de }).ok);
  assert.ok(checkNative('mütze', { de: 'die Mütze' }, { profile: de }).ok);
  assert.ok(checkNative('Fluss', { de: 'der Fluß' }, { profile: de }).ok);
  assert.ok(checkNative('rot', { de: 'rot, rote' }, { profile: de }).ok);
  assert.ok(!checkNative('blau', { de: 'rot' }, { profile: de }).ok);
  assert.ok(nativeAnswers({ de: 'a/b' }, { profile: de }).includes('b'));
});
