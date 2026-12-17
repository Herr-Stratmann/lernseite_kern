// Themen (Grammatikstationen) der Seite. BEISPIELDATEN: durch eigene Inhalte ersetzen (docs/DATENFORMATE.md im Kern).
export const GRAMMAR = [
  {
    id: 'estar', es: 'El verbo estar', de: 'estar: Ort und Befinden', ref: 'Seite im Lehrwerk',
    can: 'sagen, wo etwas ist und wie es jemandem geht.',
    explain: ['<b>estar</b>: <i>estoy, estás, está, estamos, estáis, están</i>', 'estar benutzt du für den Ort und für das Befinden.'],
    ojo: 'Akzente: <i>estás, estáis, está, están</i>.',
  },
];
export const HOEREN_CAN = [];
export const LESEN_CAN = [{ id: 'l1', short: 'Hauptaussage finden', text: 'Einem kurzen Text die Hauptaussage entnehmen.' }];
export const SCHREIBEN_CAN = [{ id: 's1', short: 'Sich vorstellen', text: 'Einen kurzen Text über sich selbst schreiben.' }];
export const grammarById = (id) => GRAMMAR.find((g) => g.id === id);
