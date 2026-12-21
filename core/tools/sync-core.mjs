#!/usr/bin/env node
// Holt eine Kern-Version in eine Seite (Variante A: Kopie, kein Build, kein Submodul).
//
//   node core/tools/sync-core.mjs --tag=v0.2.0                (aus dem Kern-Repo auf GitHub)
//   node core/tools/sync-core.mjs --from=../lernseite_kern    (aus einem lokalen Klon, z. B. zum Testen)
//   node core/tools/sync-core.mjs --branch[=main]             (ohne Tag: Stand des Branchs, Version aus package.json)
//   node core/tools/sync-core.mjs --check                     (nur prüfen: wurde core/ von Hand geändert?)
//
// Im Wurzelverzeichnis der Seite ausführen (oder --site=<ordner>). Ersetzt core/ vollständig:
//   core/            ← Kern: core/ (js, css, fonts, tools, schema)
//   core/langpacks/  ← Kern: langpacks/  (nur die in --langs genannten, Standard: alle)
//   core/VERSION, core/MANIFEST.json (Hash je Datei)
// Seiten ändern core/ nicht von Hand: --check meldet jede Abweichung (Exit-Code 1).
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';

const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
const REPO = 'Herr-Stratmann/lernseite_kern';
const site = resolve(opt.site || '.');
const target = join(site, 'core');

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const hashOf = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16);
export function manifestOf(dir) {
  const out = {};
  for (const f of walk(dir).sort()) {
    const rel = relative(dir, f).split(sep).join('/');
    if (rel === 'MANIFEST.json') continue;
    out[rel] = hashOf(f);
  }
  return out;
}
/** Abweichungen von core/MANIFEST.json: { changed, missing, extra } */
export function drift(dir) {
  const mf = join(dir, 'MANIFEST.json');
  if (!existsSync(mf)) return null;
  const want = JSON.parse(readFileSync(mf, 'utf8')).files, have = manifestOf(dir);
  return {
    changed: Object.keys(want).filter((k) => k in have && have[k] !== want[k]),
    missing: Object.keys(want).filter((k) => !(k in have)),
    extra: Object.keys(have).filter((k) => !(k in want)),
  };
}

function main() {
  if (opt.check) {
    const d = drift(target);
    if (!d) { console.error('core/MANIFEST.json fehlt: core/ stammt nicht aus sync-core.'); process.exit(1); }
    const n = d.changed.length + d.missing.length + d.extra.length;
    if (n) {
      console.error(`core/ weicht vom Kern ab (${n}):`);
      for (const k of d.changed) console.error(`  geändert: ${k}`);
      for (const k of d.missing) console.error(`  fehlt:    ${k}`);
      for (const k of d.extra) console.error(`  zusätzlich: ${k}`);
      console.error('Änderungen gehören in den Kern-Repo. Mit sync-core zurücksetzen.');
      process.exit(1);
    }
    console.log('core/ stimmt mit dem Kern überein.');
    return;
  }

  let src, cleanup = null;
  if (opt.from) src = resolve(opt.from);
  else if ((opt.tag && opt.tag !== true) || opt.branch) {
    const ref = opt.branch ? `heads/${opt.branch === true ? 'main' : opt.branch}` : `tags/${opt.tag}`;
    const tmp = mkdtempSync(join(tmpdir(), 'kern-'));
    cleanup = tmp;
    const tgz = join(tmp, 'kern.tar.gz');
    execFileSync('curl', ['-fsSL', '-o', tgz, `https://codeload.github.com/${REPO}/tar.gz/refs/${ref}`]);
    execFileSync('tar', ['-xzf', tgz, '-C', tmp, '--strip-components=1']);
    src = tmp;
  } else { console.error('Aufruf: --tag=<version> | --branch[=main] | --from=<ordner> | --check'); process.exit(2); }

  try {
    const version = opt.tag && opt.tag !== true ? opt.tag.replace(/^v/, '') : JSON.parse(readFileSync(join(src, 'package.json'), 'utf8')).version;
    if (!existsSync(join(src, 'core', 'js'))) throw new Error(`Kein Kern unter ${src}`);
    rmSync(target, { recursive: true, force: true });
    cpSync(join(src, 'core'), target, { recursive: true });
    const langs = opt.langs && opt.langs !== true ? String(opt.langs).split(',') : readdirSync(join(src, 'langpacks'));
    for (const l of langs) {
      if (!existsSync(join(src, 'langpacks', l))) throw new Error(`Sprachpaket ${l} gibt es nicht`);
      cpSync(join(src, 'langpacks', l), join(target, 'langpacks', l), { recursive: true });
    }
    writeFileSync(join(target, 'VERSION'), version + '\n');
    const mf = { core: version, source: opt.branch ? `${REPO}@${opt.branch === true ? 'main' : opt.branch}` : opt.tag && opt.tag !== true ? `${REPO}@${opt.tag}` : 'lokal', files: manifestOf(target) };
    mkdirSync(target, { recursive: true });
    writeFileSync(join(target, 'MANIFEST.json'), JSON.stringify(mf, null, 1) + '\n');
    console.log(`core/ auf Kern ${version} gesetzt (${Object.keys(mf.files).length} Dateien).`);
  } finally { if (cleanup) rmSync(cleanup, { recursive: true, force: true }); }
}

// als Modul (Tests) nur die Funktionen anbieten
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('sync-core.mjs')) main();
