#!/usr/bin/env python3
"""Versionsstempel für eine Lernseite (lokal oder per GitHub Action bei Push auf main).

Aufruf (im Wurzelverzeichnis der Seite):  python3 core/tools/stamp.py [seitenordner]

Berechnet einen Hash über index.html (ohne Stempel), alle *.js unter js/ und core/ sowie alle *.css
unter css/ und core/css/ und schreibt ihn in
  - version.json   {v, d, base, minor, core}   (wird von core/js/update.js abgefragt)
  - index.html     <meta name="app-version">, app-no, app-date, ?v= an CSS und main.js, Import-Map-Block
Der Import-Map-Block hängt ?v=<Hash> an jedes Modul, damit der Browser nach einem Update nie
alte und neue Module mischt. Unverändert, wenn sich nichts geändert hat (keine Commit-Schleife).

Anzeige-Version „X.Y.Z“: Z zählt bei jeder Änderung automatisch hoch. X.Y steht bewusst in
version-base.txt (Y = neue Funktionen oder Inhalte, X = große Umbauten); danach beginnt Z bei 0.
Die Kern-Version steht in core/VERSION und erscheint in version.json unter „core“.
Zeitzone: Europe/Berlin (STAMP_TZ überschreibt).
"""
import datetime, hashlib, json, os, pathlib, re, sys, zoneinfo

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
index = root / 'index.html'
html = index.read_text(encoding='utf-8')

# Stempel entfernen, damit der Hash nur vom Inhalt abhängt
html = re.sub(r'\s*<script type="importmap">.*?</script>', '', html, flags=re.S)
html = re.sub(r'\?v=[0-9a-f]+', '', html)
old = re.search(r'name="app-date" content="([^"]*)', html)
if 'name="app-version"' not in html:  # neue Seite ohne Stempel-Meta: vor dem Theme-Color einfügen
    html = html.replace('<meta name="theme-color"', '<meta name="app-version" content="dev">\n  <meta name="theme-color"', 1)
html = re.sub(r'(name="app-version" content=")[^"]*', r'\1dev', html)
html = re.sub(r'\s*<meta name="app-(date|no)"[^>]*>', '', html)

def files(sub, pattern):
    d = root / sub
    return sorted(p for p in d.rglob(pattern) if p.is_file()) if d.exists() else []

# core/tools und core/schema sind keine Seitenmodule, test/ ebenso
mods = [p for p in files('js', '*.js') + files('core', '*.js') if '/core/tools/' not in p.as_posix()]
styles = files('css', '*.css') + files('core/css', '*.css')
h = hashlib.sha256()
h.update(html.encode())
for p in mods + styles:
    h.update(p.relative_to(root).as_posix().encode())
    h.update(p.read_bytes())
v = h.hexdigest()[:10]

rel = lambda p: p.relative_to(root).as_posix()
imap = {'imports': {f'./{rel(p)}': f'./{rel(p)}?v={v}' for p in mods}}
block = '  <script type="importmap">\n' + json.dumps(imap, indent=1) + '\n  </script>\n'

vfile = root / 'version.json'
prev = json.loads(vfile.read_text()) if vfile.exists() else {}
base = (root / 'version-base.txt').read_text().strip()  # „X.Y“, bewusst gesetzt
core_v = (root / 'core' / 'VERSION').read_text().strip() if (root / 'core' / 'VERSION').exists() else None
if prev.get('v') == v and prev.get('d') and 'minor' in prev and prev.get('base') == base and prev.get('core') == core_v:
    date, minor = prev['d'], prev['minor']  # unverändert: alten Stand behalten
else:
    tz = zoneinfo.ZoneInfo(os.environ.get('STAMP_TZ', 'Europe/Berlin'))
    date = datetime.datetime.now(tz).strftime('%d.%m.%Y, %H:%M')
    minor = prev['minor'] + 1 if prev.get('base') == base and 'minor' in prev else 0
num = f'{base}.{minor}'
html = html.replace('name="app-version" content="dev">', f'name="app-version" content="{v}">\n  <meta name="app-no" content="{num}">\n  <meta name="app-date" content="{date}">')
for s in styles:
    html = html.replace(f'href="{rel(s)}"', f'href="{rel(s)}?v={v}"')
html = html.replace('src="js/main.js"', f'src="js/main.js?v={v}"')
# Import-Map muss vor dem ersten Modul-Script stehen
html = html.replace('  <script type="module"', block + '  <script type="module"', 1)
index.write_text(html, encoding='utf-8')
out = {'v': v, 'd': date, 'base': base, 'minor': minor}
if core_v: out['core'] = core_v
vfile.write_text(json.dumps(out) + '\n')
print('Version', v, num)
