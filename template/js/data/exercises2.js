// Weitere Aufgaben je Station, nach Paso (p: 1–4) geordnet. BEISPIELDATEN.
export const EX2 = {
  estar: [
    { p: 3, t: 'fix', q: 'Nosotros está en la cocina.', a: 'Nosotros estamos en la cocina.', e: 'Zu nosotros gehört estamos.' },
    { p: 3, t: 'tr', q: 'Ich bin zu Hause.', how: 'Schreibe auf Spanisch.', a: ['Estoy en casa.'] },
    { p: 4, t: 'write', q: 'Schreibe einen Satz: Wo bist du?', need: [['\\bestoy\\b', 'Benutze estoy.']], min: 3, model: 'Estoy en casa.' },
  ],
};
export const needRe = (src) => new RegExp(src, 'iu');
