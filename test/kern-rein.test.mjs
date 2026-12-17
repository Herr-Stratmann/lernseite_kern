// Der Kern enthält Technik, keine Inhalte einer Seite (docs/ZUSTAENDIGKEIT.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = ['core', 'langpacks'].flatMap((d) => walk(join(root, d))).map((f) => relative(root, f));

test('Kern: keine Audios, PDFs oder Dokumente', () => {
  const bad = files.filter((f) => /\.(mp3|wav|m4a|ogg|pdf|docx?|pptx?)$/i.test(f));
  assert.deepEqual(bad, [], 'Medien und Dokumente gehören in die Seite');
});
test('Kern: keine Inhaltsdaten einer Seite', () => {
  const bad = files.filter((f) => (!f.startsWith('core/js/') && /(^|\/)(vocab|exercises\d*|lesen|hoeren|schreiben|topics|checkin)\.js$/.test(f)) || /\/data\//.test(f));
  assert.deepEqual(bad, [], 'Inhalte gehören nach js/data/ der Seite');
});
