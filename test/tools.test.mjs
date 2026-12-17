// Werkzeuge: Stempel, sync-core, Update-Entscheidungen, Versionsanzeige.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mayCheck, isNewer, MIN_GAP } from '../core/js/update.js';
import { versionLine } from '../core/js/version.js';

const KERN = resolve(fileURLToPath(new URL('..', import.meta.url)));
const sh = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8' });

function makeSite() {
  const d = mkdtempSync(join(tmpdir(), 'site-'));
  mkdirSync(join(d, 'js'), { recursive: true }); mkdirSync(join(d, 'css'));
  writeFileSync(join(d, 'js/main.js'), 'export const a = 1;\n');
  writeFileSync(join(d, 'css/style.css'), 'body{margin:0}\n');
  writeFileSync(join(d, 'version-base.txt'), '1.0\n');
  writeFileSync(join(d, 'index.html'), `<!DOCTYPE html>\n<html><head>\n  <meta name="app-version" content="dev">\n  <link rel="stylesheet" href="css/style.css">\n</head><body>\n  <script type="module" src="js/main.js"></script>\n</body></html>\n`);
  return d;
}

test('sync-core: Kopie, Manifest, Drift-Erkennung', () => {
  const site = makeSite();
  sh('node', [join(KERN, 'core/tools/sync-core.mjs'), `--from=${KERN}`, '--langs=es'], site);
  assert.match(readFileSync(join(site, 'core/VERSION'), 'utf8'), /^\d+\.\d+\.\d+/);
  const ok = spawnSync('node', [join(site, 'core/tools/sync-core.mjs'), '--check'], { cwd: site, encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stderr);
  assert.ok(readFileSync(join(site, 'core/langpacks/es/profile.js'), 'utf8').includes('LangProfile'));
  assert.throws(() => readFileSync(join(site, 'core/langpacks/de/profile.js')));
  writeFileSync(join(site, 'core/js/check.js'), '// von Hand geändert\n');
  const bad = spawnSync('node', [join(site, 'core/tools/sync-core.mjs'), '--check'], { cwd: site, encoding: 'utf8' });
  assert.equal(bad.status, 1); assert.match(bad.stderr, /geändert: js\/check\.js/);
});

test('stamp: Hash, Import-Map, Version X.Y.Z, idempotent', () => {
  const site = makeSite();
  sh('node', [join(KERN, 'core/tools/sync-core.mjs'), `--from=${KERN}`, '--langs=es'], site);
  const stamp = () => sh('python3', ['core/tools/stamp.py'], site);
  stamp();
  const v1 = JSON.parse(readFileSync(join(site, 'version.json'), 'utf8'));
  const html1 = readFileSync(join(site, 'index.html'), 'utf8');
  assert.match(v1.v, /^[0-9a-f]{10}$/); assert.equal(v1.base, '1.0'); assert.equal(v1.minor, 0); assert.ok(v1.core);
  assert.ok(html1.includes(`name="app-no" content="1.0.0"`));
  assert.ok(html1.includes(`css/style.css?v=${v1.v}`) && html1.includes(`js/main.js?v=${v1.v}`));
  const imap = JSON.parse(html1.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  assert.ok(imap['./core/js/check.js'].endsWith(`?v=${v1.v}`) && imap['./js/main.js']);
  assert.ok(!Object.keys(imap).some((k) => k.includes('core/tools') || k.includes('core/schema')));
  stamp();                                                          // unverändert: nichts ändert sich
  assert.equal(readFileSync(join(site, 'index.html'), 'utf8'), html1);
  writeFileSync(join(site, 'js/main.js'), 'export const a = 2;\n'); stamp();   // Änderung: Z + 1
  const v2 = JSON.parse(readFileSync(join(site, 'version.json'), 'utf8'));
  assert.equal(v2.minor, 1); assert.notEqual(v2.v, v1.v);
  writeFileSync(join(site, 'version-base.txt'), '1.1\n'); stamp();             // neue Basis: Z beginnt bei 0
  assert.equal(JSON.parse(readFileSync(join(site, 'version.json'), 'utf8')).minor, 0);
  assert.equal(html1.match(/<script type="module"/g).length, 1);
});

test('update: Entscheidungen', () => {
  const base = { own: 'abc', shown: false, protocol: 'https:', now: 1e6, last: 0 };
  assert.ok(mayCheck(base));
  assert.ok(!mayCheck({ ...base, own: 'dev' }) && !mayCheck({ ...base, own: '' }));
  assert.ok(!mayCheck({ ...base, shown: true }) && !mayCheck({ ...base, protocol: 'file:' }));
  assert.ok(!mayCheck({ ...base, last: base.now - MIN_GAP + 1 }) && mayCheck({ ...base, last: base.now - MIN_GAP }));
  assert.ok(isNewer('a', 'b') && !isNewer('a', 'a') && !isNewer('a', undefined));
});

test('Versionszeile', () => {
  assert.equal(versionLine({ no: '1.4.2', date: '17.12.2026, 16:46' }), 'Version 1.4.2 (Stand 17.12.2026, 16:46 Uhr)');
  assert.equal(versionLine({ no: '', date: '' }), 'Version: Entwicklung');
});
