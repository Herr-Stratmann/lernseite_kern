// Übungen je Station (Pasos 1 und 2). BEISPIELDATEN. Typen und Felder: docs/AUFGABENTYPEN.md im Kern.
export const PERSONS = ['yo', 'tú', 'él / ella', 'nosotros/-as', 'vosotros/-as', 'ellos / ellas'];
export const EX = {
  estar: [
    { t: 'mc', q: 'Yo ___ en casa.', o: ['estoy', 'estás', 'está', 'están'] },
    { t: 'mc', q: 'Mis padres ___ en la cocina.', o: ['están', 'está', 'estamos', 'estoy'] },
    { t: 'gap', q: 'Nosotros ___ en el colegio.', h: 'estar', a: ['estamos'] },
    { t: 'gap', q: '¿Dónde ___ tú?', h: 'estar', a: ['estás'] },
    { t: 'tab', verb: 'estar', a: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'] },
  ],
};
export const numEs = (n) => String(n);
export const numberItems = () => [];
