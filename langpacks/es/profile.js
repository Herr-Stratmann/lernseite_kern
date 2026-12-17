// Sprachprofil Spanisch: alles, was die Antwortprüfung (core/js/check.js) über die Sprache wissen muss.
// Schnittstelle: docs/SPRACHPAKET.md

/** @type {import('../../core/js/check.js').LangProfile} */
export const profile = {
  code: 'es',
  name: 'Spanisch',
  // Fehlt nur der Artikel, zählt die Antwort als richtig mit Hinweis (needArticle).
  articles: ['el', 'la', 'los', 'las', 'un', 'una'],
  // Zusätze, die auf der Karte stehen dürfen, aber beim Tippen weggelassen werden können.
  optionalTails: [/\s+(algo|a alguien|alguien)$/i, /\s*\+\s*infinitiv\w*$/i],
  optionalHeads: [],
  // Antworten in dieser Sprache werden ohne Artikel nicht frei akzeptiert (sondern mit Hinweis).
  stripArticlesFreely: false,
  // Vergleich ohne Akzente: zählt als „richtig mit Hinweis“ (kind: 'accent').
  fold: null,
  // Zeichenleiste unter Eingabefeldern
  specialChars: ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'],
  hints: {
    accent: 'Fast! Achte auf die Akzente und ñ.',
    article: 'Lerne Substantive immer mit Artikel.',
  },
};
