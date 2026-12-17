// Sprachprofil Deutsch als Antwortsprache (z. B. Richtung Spanisch → Deutsch im Vokabeltrainer).
// Deutsch ist hier nur „Muttersprache“: keine Satzprüfung, kein Sprachpaket im vollen Sinn.

/** @type {import('../../core/js/check.js').LangProfile} */
export const profile = {
  code: 'de',
  name: 'Deutsch',
  articles: ['der', 'die', 'das', 'ein', 'eine'],
  optionalTails: [],
  optionalHeads: [/^(etw\.|jdn\.|jdm\.|jmdn\.|jmdm\.)\s*/i],
  // Artikel dürfen bei deutschen Antworten immer fehlen (ohne Hinweis).
  stripArticlesFreely: true,
  // Umlaute und ß gleichwertig zu ae/oe/ue/ss, Bindestriche egal. Wird auf beiden Seiten angewandt (kein Hinweis).
  fold: (s) => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/-/g, ''),
  specialChars: ['ä', 'ö', 'ü', 'ß'],
  hints: {},
};
