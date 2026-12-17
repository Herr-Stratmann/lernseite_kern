// Sprachprüfung mit LanguageTool (https://languagetool.org), einziger externer Dienst der Seite.
// Wird nur auf Knopfdruck und nach Zustimmung genutzt (siehe js/views/schreiben.js, Schritt 4).
//
// Öffentliche API, ohne Schlüssel: https://dev.languagetool.org/public-http-api
// Grenzen: 20 Anfragen pro Minute und IP, 75 KB Text pro Minute, 20 KB pro Anfrage.
// Im Schulnetz teilen sich oft alle Geräte eine IP. Wer eine eigene LanguageTool-Instanz
// betreibt (z. B. per Docker), trägt hier ihre Adresse ein.
export const LT_URL = 'https://api.languagetool.org/v2/check';

const COOLDOWN = 8000; // ms zwischen zwei Prüfungen auf einem Gerät
let lastCall = 0;

export class LTError extends Error {
  constructor(kind, wait = 0) { super(kind); this.kind = kind; this.wait = wait; }
}

export const LT_MESSAGES = {
  offline: 'LanguageTool ist gerade nicht erreichbar. Bist du online? Die typischen Fehler aus dem Unterricht wurden trotzdem geprüft.',
  limit: 'LanguageTool ist gerade ausgelastet, weil viele aus eurem Netz gleichzeitig prüfen. Versuch es in einer Minute noch einmal.',
  server: 'LanguageTool hat einen Fehler gemeldet. Versuch es später noch einmal. Die typischen Fehler aus dem Unterricht wurden trotzdem geprüft.',
  wait: 'Einen Moment noch, dann kannst du wieder prüfen.',
};

/**
 * Spanischen Text prüfen.
 * @returns {Promise<Array<{offset, length, message, replacements, cat, issue, rule}>>}
 * @throws {LTError} kind: 'wait' | 'offline' | 'limit' | 'server'
 */
export async function checkSpanish(text) {
  const wait = lastCall + COOLDOWN - Date.now();
  if (wait > 0) throw new LTError('wait', Math.ceil(wait / 1000));
  lastCall = Date.now();
  let res;
  try {
    res = await fetch(LT_URL, {
      method: 'POST',
      body: new URLSearchParams({ text, language: 'es', motherTongue: 'de' }),
    });
  } catch (e) { throw new LTError('offline'); }
  if (res.status === 429) throw new LTError('limit');
  if (!res.ok) throw new LTError('server');
  let data;
  try { data = await res.json(); } catch (e) { throw new LTError('server'); }
  return (data.matches || []).map((m) => ({
    offset: m.offset,
    length: m.length,
    message: m.message || m.shortMessage || '',
    replacements: (m.replacements || []).slice(0, 3).map((r) => r.value),
    cat: m.rule?.category?.id || '',
    issue: m.rule?.issueType || '',
    rule: m.rule?.id || '',
  }));
}

// Zustimmung zur Übertragung an LanguageTool (nur auf diesem Gerät gespeichert)
const CONSENT = 'ef-espanol-lt-ok';
// Einwilligung gilt nur, solange die Seite offen ist (kein gespeicherter Stand): jede Sitzung fragt neu.
let consented = false;
try { localStorage.removeItem(CONSENT); } catch (e) { /* ignore */ }
export function ltConsent() { return consented; }
export function setLtConsent(v) { consented = !!v; }

const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Deutsche Einordnung eines Treffers, weil LanguageTool seine Hinweise auf Spanisch gibt.
 * @returns {{label, tip, optional}}
 */
export function explain(m, text) {
  const wrong = text.substr(m.offset, m.length);
  if (m.replacements.some((r) => plain(r) === plain(wrong) && r !== wrong)) {
    return { label: 'Akzent', tip: 'Das Wort stimmt fast. Prüf die Akzente (á, é, í, ó, ú) und ñ.' };
  }
  if (m.cat === 'FALSE_FRIENDS') return { label: 'Falscher Freund', tip: 'Dieses Wort sieht aus wie ein deutsches, bedeutet aber etwas anderes.' };
  if (m.issue === 'misspelling' || m.cat === 'TYPOS') return { label: 'Rechtschreibung', tip: 'Prüf, wie man das Wort schreibt. Schau im Vokabelteil nach.' };
  if (m.cat === 'CASING') return { label: 'Groß und klein', tip: 'Satzanfänge und Namen schreibt man groß, Sprachen und Wochentage klein.' };
  if (m.cat === 'PUNCTUATION' || m.cat === 'TYPOGRAPHY' || m.issue === 'typographical' || m.issue === 'whitespace') {
    return { label: 'Zeichensetzung', tip: 'Prüf Satzzeichen und Leerzeichen. Fragen und Ausrufe beginnen mit ¿ und ¡.' };
  }
  if (m.cat === 'CONFUSED_WORDS') return { label: 'Verwechslung', tip: 'Hier ist vielleicht ein ähnliches Wort gemeint.' };
  if (m.issue === 'style' || m.cat === 'STYLE' || m.cat === 'REDUNDANCY' || m.cat === 'REPETITIONS_STYLE') {
    return { label: 'Stil', tip: 'Kein Fehler, nur ein Vorschlag. Du entscheidest.', optional: true };
  }
  if (m.issue === 'grammar' || m.cat === 'GRAMMAR' || m.cat === 'AGREEMENT') {
    return { label: 'Grammatik', tip: 'Passen Verb und Person, Artikel und Nomen, Adjektiv und Nomen zusammen?' };
  }
  return { label: 'Hinweis', tip: 'Prüf diese Stelle noch einmal.' };
}
