// Versionsanzeige für „Über diese Seite“ (liest die Meta-Tags, die core/tools/stamp.py schreibt).
export function pageVersion(doc = document) {
  const m = (n) => doc.querySelector(`meta[name="${n}"]`)?.content || '';
  return { no: m('app-no'), date: m('app-date'), hash: m('app-version') };
}
/** „Version 1.4.2 (Stand 17.12.2026, 16:46 Uhr)“; ohne Stempel (lokale Entwicklung): „Version: Entwicklung“. */
export function versionLine({ no, date }) {
  if (!no) return 'Version: Entwicklung';
  return date ? `Version ${no} (Stand ${date} Uhr)` : `Version ${no}`;
}
