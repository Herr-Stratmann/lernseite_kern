// Lesetexte mit Fragen in drei Stufen. BEISPIELDATEN.
export const TEXTS = [
  {
    id: 'casa', title: 'Texto 1: Mi casa', theme: 'Wo ich wohne', resumenId: 'perfil',
    intro: 'Ana beschreibt ihr Zuhause.',
    notes: [['la ventana', 'das Fenster']],
    lines: [{ s: 'Ana', t: 'Vivo en una casa grande. La cocina está al lado del comedor.' }, { s: 'Ana', t: 'Mi dormitorio es pequeño, pero tiene una ventana bonita.' }],
    q: {
      global: [{ t: 'mc', q: 'Worum geht es im Text?', o: ['Ana beschreibt ihr Haus.', 'Ana kocht.', 'Ana sucht eine Wohnung.'] }],
      selektiv: [{ t: 'gap', q: 'Wie ist die Küche? Wo liegt sie? (ein Wort)', a: ['comedor'] }],
      detail: [{ t: 'mc', q: 'Wie ist Anas Zimmer?', o: ['klein', 'groß', 'dunkel'] }],
    },
  },
];
export const textById = (id) => TEXTS.find((t) => t.id === id);
