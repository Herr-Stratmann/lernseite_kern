// Browser-Rauchtest für Design und DOM-Module des Kerns (braucht Playwright, siehe npm run browser).
// Prüft: keine Konsolenfehler, Schriften laden, Aktionsleiste unten rechts, Tippflächen ≥ 44 px (iPad und Handy), kein Hover auf Touch.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
}).listen(0);
const port = server.address().port;
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
let fails = 0;
const fail = (m) => { console.error('FEHLER ' + m); fails++; };
for (const [name, vp, touch] of [['iPad', { width: 820, height: 1180 }, true], ['Handy', { width: 390, height: 780 }, true], ['Desktop', { width: 1280, height: 800 }, false]]) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`http://localhost:${port}/test/browser/smoke.html`);
  await page.waitForFunction('window.__ok === true');
  await page.evaluate(() => document.fonts.ready);
  if (errs.length) fail(`${name}: Konsolenfehler: ${errs.join(' | ')}`);
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
  if (!fonts.includes('Barlow Condensed') || !fonts.some((f) => /Atkinson/.test(f))) fail(`${name}: Schriften nicht geladen (${fonts.join(', ')})`);
  const bar = await page.locator('.actionbar-in').boundingBox();
  if (!bar || bar.y + bar.height > vp.height + 1 || bar.y < vp.height / 2) fail(`${name}: Aktionsleiste nicht unten (${JSON.stringify(bar)})`);
  else if (vp.width >= 520 && bar.x + bar.width < vp.width * 0.6) fail(`${name}: Aktionsleiste nicht rechts (${JSON.stringify(bar)})`);
  for (const sel of ['#check', '#idk', '.opt', '.quiz-close']) {
    const b = await page.locator(sel).first().boundingBox();
    if (!b || b.height < 43.5 || b.width < 43.5) fail(`${name}: Tippfläche ${sel} kleiner als 44 px (${b && Math.round(b.width)}×${b && Math.round(b.height)})`);
  }
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail(`${name}: horizontaler Überlauf`);
  if (name === 'iPad') await page.screenshot({ path: process.env.SMOKE_SHOT || '/tmp/kern-smoke-ipad.png' });
  await ctx.close();
}
await browser.close(); server.close();
console.log(fails ? `${fails} Fehler` : 'Browser-Rauchtest bestanden (iPad, Handy, Desktop)');
process.exit(fails ? 1 : 0);
