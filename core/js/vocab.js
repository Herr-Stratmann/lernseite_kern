// Vokabelliste aufbauen, ohne DOM. Stabile IDs: siehe docs/DATENFORMATE.md.

/** Bisherige ID-Bildung (EF/WPS): Abschnitt + Schreibweise. Nur noch für die Migration alter Lernstände. */
export const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const legacyId = (sec, fl) => `${sec}:${slug(fl)}`;

/**
 * @param {Record<string, Array<[string, string, object?]>>} raw  Abschnitt → Zeilen [fremdsprachig, deutsch, optionen]
 *   optionen: a (weitere akzeptierte Antworten), mc (nur Auswahl), id (stabile ID), group (z. B. 'alt' für früheren Stoff)
 * @returns {{id:string, legacyId:string, sec:string, fl:string, de:string, a:string[]|null, mc:boolean, group:string|null}[]}
 */
export function buildVocab(raw) {
  const out = [];
  for (const [sec, list] of Object.entries(raw)) {
    for (const [fl, de, opt = {}] of list) {
      const lid = legacyId(sec, fl);
      out.push({ id: opt.id || lid, legacyId: lid, sec, fl, de, a: opt.a || null, mc: !!opt.mc, group: opt.group || null });
    }
  }
  return out;
}

/**
 * ID-Migration für einen Lernstand: ersetzt alte (aus der Schreibweise abgeleitete) IDs durch stabile.
 * Wirkt nur, wenn ein Eintrag eine explizite `id` hat. Bei Kollision gewinnt der Eintrag mit dem
 * höheren Fach (mehr Lernfortschritt). Gibt eine neue Karte zurück, `stateVocab` bleibt unverändert.
 */
export function migrateVocabIds(stateVocab, vocab) {
  const map = new Map();
  for (const v of vocab) if (v.id !== v.legacyId) map.set(v.legacyId, v.id);
  const out = {};
  for (const [id, card] of Object.entries(stateVocab || {})) {
    const nid = map.get(id) || id;
    if (!out[nid] || (card[0] || 0) > (out[nid][0] || 0)) out[nid] = card;
  }
  return out;
}

/** Doppelte IDs und Kollisionen finden (für das Prüfskript). */
export function idProblems(vocab) {
  const seen = new Map(), probs = [];
  for (const v of vocab) {
    if (seen.has(v.id)) probs.push(`Doppelte ID ${v.id}: ${v.sec}: ${v.fl} und ${seen.get(v.id)}`);
    else seen.set(v.id, `${v.sec}: ${v.fl}`);
  }
  return probs;
}
