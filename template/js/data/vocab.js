// Vokabeln: Abschnitte und Zeilen [spanisch, deutsch, optionen]. BEISPIELDATEN.
// optionen: a (weitere akzeptierte Antworten), mc (nur Auswahl), id (stabile ID), group ('alt' = früherer Stoff)
import { buildVocab } from '../../core/js/vocab.js';

export const SECTIONS = [{ id: 'casa', title: 'Mi casa', sub: 'Wohnen', page: 'S. 10' }];
const RAW = {
  casa: [
    ['la casa', 'das Haus'], ['la cocina', 'die Küche'], ['el dormitorio', 'das Schlafzimmer'], ['la ventana', 'das Fenster'],
    ['vivir', 'wohnen'], ['grande', 'groß'], ['pequeño,-a', 'klein'],
  ],
};
// Die Ansichten erwarten das Feld „es“ (Fremdsprache); der Kern nennt es „fl“.
export const VOCAB = buildVocab(RAW).map((v) => ({ ...v, es: v.fl }));
