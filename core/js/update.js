// Update-Banner: prüft, ob es eine neuere Version der Seite gibt, und zeigt dann ein dezentes Banner.
// Die eigene Version steht im <meta name="app-version">, die aktuelle in version.json (core/tools/stamp.py).
// Der Lernstand liegt in localStorage und bleibt erhalten.
// Prüfzeitpunkte: beim Start, alle 10 Minuten, wenn der Tab wieder sichtbar wird, bei pageshow (iPad: Seite aus dem Back-Forward-Cache).
export const MIN_GAP = 60 * 1000;     // höchstens eine Prüfung pro Minute
export const EVERY = 10 * 60 * 1000;  // und sonst alle 10 Minuten bei offenem Tab

/** Reine Entscheidung (testbar): soll geprüft werden? */
export function mayCheck({ own, shown, protocol, now, last }) {
  if (!own || own === 'dev' || shown || !/^https?:$/.test(protocol)) return false;
  return now - last >= MIN_GAP;
}
/** Reine Entscheidung: ist die Serverversion neuer (anders) als die eigene? */
export const isNewer = (own, remote) => !!remote && remote !== own;

export function startUpdateCheck({ doc = document, win = window, loc = location, fetchFn = fetch } = {}) {
  const own = doc.querySelector('meta[name="app-version"]')?.content;
  let last = 0, shown = false;

  async function check() {
    if (!mayCheck({ own, shown, protocol: loc.protocol, now: Date.now(), last })) return;
    last = Date.now();
    try {
      const r = await fetchFn('version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const { v } = await r.json();
      if (isNewer(own, v)) banner();
    } catch (e) { /* offline: später erneut versuchen */ }
  }
  async function reload() {
    try { await fetchFn(loc.pathname, { cache: 'reload' }); } catch (e) { /* egal */ }
    loc.reload();
  }
  function banner() {
    shown = true;
    const b = doc.createElement('div');
    b.className = 'update-bar';
    b.setAttribute('role', 'status');
    const t = doc.createElement('span');
    t.textContent = 'Neue Version verfügbar. Dein Lernstand bleibt erhalten.';
    const go = doc.createElement('button');
    go.className = 'btn primary';
    go.textContent = 'Jetzt aktualisieren';
    go.addEventListener('click', () => { go.disabled = true; reload(); });
    const x = doc.createElement('button');
    x.className = 'update-x';
    x.setAttribute('aria-label', 'Später');
    x.textContent = '×';
    x.addEventListener('click', () => { b.remove(); shown = false; last = Date.now() + EVERY; });
    b.append(t, go, x);
    doc.body.append(b);
  }
  check();
  setInterval(check, EVERY);
  doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'visible') check(); });
  win.addEventListener('pageshow', (e) => { if (e.persisted) check(); });
  return { check };
}
