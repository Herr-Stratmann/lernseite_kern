// Schreibaufgaben in vier Schritten (Planear, Escribir, Mejorar, Revisar). BEISPIELDATEN.
export const TASKS = [
  {
    id: 'perfil', can: 's-perfil', persons: { address: false },
    title: 'Mi casa', de: 'Das eigene Zuhause beschreiben', min: 15,
    situation: 'Beschreibe in wenigen Sätzen, wo du wohnst.',
    points: [
      { de: 'wo du wohnst', ok: (t) => /vivo|casa|piso/i.test(t), words: 'vivir, la casa, el piso', phrases: [['Vivo en una casa.', 'Ich wohne in einem Haus.']] },
      { de: 'wie dein Zimmer ist', ok: (t) => /dormitorio|habitaci[oó]n/i.test(t), words: 'el dormitorio, grande, pequeño', phrases: [['Mi dormitorio es pequeño.', 'Mein Zimmer ist klein.']] },
    ],
    lupe: [],
    check: ['Die Verbformen passen zur Person.', 'Akzente stehen richtig.'],
  },
];
export const taskById = (id) => TASKS.find((t) => t.id === id);
export function sameStarts(text) {
  const firsts = text.split(/[.!?¡¿\n]+/).map((s) => (s.trim().match(/^[\p{L}]+/u) || [''])[0].toLowerCase()).filter(Boolean);
  const count = {};
  firsts.forEach((f) => { count[f] = (count[f] || 0) + 1; });
  return Object.entries(count).filter(([, n]) => n >= 3).map(([f]) => f);
}
