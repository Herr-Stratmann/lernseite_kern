// Themen der Checkliste „Practicar para el segundo examen – Unidad 2“.
// Erklärungen und Beispiele sind eigene Formulierungen.

export const AREAS = [
  { id: 'hoeren', es: 'Comprensión auditiva', de: 'Hörverstehen', icon: '🎧' },
  { id: 'wg', es: 'Vocabulario y gramática', de: 'Wortschatz und Grammatik', icon: '🧩' },
  { id: 'schreiben', es: 'Producción de textos', de: 'Textproduktion', icon: '✍️' },
];

export const GRAMMAR = [
  {
    id: 'numeros', es: 'Los números', de: 'Zahlen 0–100 und große Zahlen', ref: 'Los números, S. 215',
    can: 'Zahlen von 0 bis 100 sowie große Zahlen verstehen und ausschreiben.',
    explain: [
      '16–19 und 21–29 schreibt man in <b>einem</b> Wort: <i>dieciséis, veintiuno, veintidós, veintitrés, veintiséis</i>.',
      'Ab 31 kommt ein <b>y</b> dazwischen: <i>treinta y uno, cuarenta y cinco, noventa y nueve</i>.',
      '100 = <i>cien</i>, aber 101 = <i>ciento uno</i>. Besondere Hunderter: <i>quinientos</i> (500), <i>setecientos</i> (700), <i>novecientos</i> (900).',
    ],
    ojo: 'Akzente bei <i>dieciséis, veintidós, veintitrés, veintiséis</i>.',
  },
  {
    id: 'adjetivos', es: 'Los adjetivos', de: 'Adjektive: Angleichung und Stellung', ref: 'Gramática, S. 218/10',
    can: 'Adjektive in Genus und Numerus angleichen und hinter das Substantiv stellen.',
    explain: [
      'Das Adjektiv richtet sich nach dem Substantiv: <i>un parque bonito → una plaza bonita → dos parques bonitos → muchas plazas bonitas</i>.',
      'Adjektive auf <b>-e</b> oder Konsonant haben für m. und f. dieselbe Form: <i>un museo interesante, una calle interesante; un plan genial, una idea genial</i>.',
      'Das Adjektiv steht meistens <b>hinter</b> dem Substantiv: <i>una ciudad tranquila</i>.',
    ],
    ojo: 'Plural: Vokal + <b>s</b> (<i>bonitos</i>), Konsonant + <b>es</b> (<i>geniales</i>).',
  },
  {
    id: 'estar', es: 'El verbo estar', de: 'estar konjugieren', ref: 'Gramática, S. 218/11',
    can: 'estar konjugieren und benutzen, um zu sagen, wo sich etwas befindet.',
    explain: [
      '<i>estoy, estás, está, estamos, estáis, están</i>',
      'Mit <i>estar</i> sagst du, <b>wo</b> sich eine bestimmte Person oder Sache befindet: <i>La biblioteca está en la plaza.</i>',
    ],
    ojo: 'Akzente auf <i>estás, está, estáis, están</i>.',
  },
  {
    id: 'ser-estar-hay', es: '¿Ser, estar o hay?', de: 'ser, estar oder hay unterscheiden', ref: 'Gramática, S. 218/11 und 218/12',
    can: 'ser, estar und hay richtig unterscheiden.',
    explain: [
      '<b>ser</b>: wer oder wie jemand/etwas ist, Herkunft, Beruf: <i>Mi pueblo es pequeño. Soy de Colonia.</i>',
      '<b>estar</b>: wo sich etwas <b>Bestimmtes</b> befindet: <i>El cine está cerca del parque.</i>',
      '<b>hay</b>: <b>dass</b> es etwas gibt. Mit <i>un/una</i>, Zahlen, <i>mucho/poco</i> oder ohne Artikel: <i>En mi barrio hay un cine y muchas tiendas.</i>',
    ],
    ojo: 'Nach <i>hay</i> steht <b>nie</b> der bestimmte Artikel (<i>el, la, los, las</i>).',
  },
  {
    id: 'mucho-poco', es: 'Mucho y poco', de: 'Begleiter mucho/-a/-os/-as und poco/-a/-os/-as', ref: 'Gramática, S. 219/15',
    can: 'mucho und poco an das Substantiv angleichen.',
    explain: [
      '<i>mucho</i> und <i>poco</i> stehen <b>vor</b> dem Substantiv und gleichen sich an wie ein Adjektiv:',
      '<i>mucho tráfico, mucha gente, muchos coches, muchas tiendas</i> · <i>poco ruido, poca música, pocos bares, pocas plazas</i>',
    ],
    ojo: 'Nach dem Verb ohne Substantiv bleibt es unverändert: <i>Me gusta mucho.</i>',
  },
  {
    id: 'del-al', es: 'Del y al', de: 'Kontraktionen del und al', ref: 'Gramática, S. 218/13 und 220/19',
    can: 'de + el zu del und a + el zu al zusammenziehen.',
    explain: [
      '<b>de + el = del</b>: <i>El kiosco está cerca del cine.</i>',
      '<b>a + el = al</b>: <i>Vamos al teatro.</i>',
    ],
    ojo: 'Nur mit <i>el</i>! <i>de la, a la, de los, a las</i> bleiben getrennt.',
  },
  {
    id: 'posesivos', es: 'Los posesivos', de: 'Possessivbegleiter', ref: 'Gramática, S. 219/14',
    can: 'Possessivbegleiter richtig auswählen und angleichen.',
    explain: [
      '<i>mi/mis, tu/tus, su/sus, nuestro/-a/-os/-as, vuestro/-a/-os/-as, su/sus</i>',
      'Sie richten sich nach dem <b>Besitzgegenstand</b>, nicht nach dem Besitzer: <i>nuestra abuela, nuestros primos</i>.',
      '<i>su/sus</i> kann „sein, ihr, Ihr“ bedeuten: <i>Ana y su perro, Pablo y sus hermanas</i>.',
    ],
    ojo: '<i>tu</i> (dein) ohne Akzent, <i>tú</i> (du) mit Akzent.',
  },
  {
    id: 'e-ie', es: 'Verbos con e → ie', de: 'Gruppenverben e → ie: querer, preferir, tener, venir', ref: 'Gramática, S. 217/9',
    can: 'querer, preferir, tener und venir konjugieren.',
    explain: [
      'Im Stamm wird <b>e</b> zu <b>ie</b>, aber nicht bei <i>nosotros</i> und <i>vosotros</i>:',
      '<i>quiero, quieres, quiere, queremos, queréis, quieren</i> · <i>prefiero, prefieres, prefiere, preferimos, preferís, prefieren</i>',
      'Bei <i>tener</i> und <i>venir</i> ist zusätzlich die 1. Person besonders: <i>tengo, tienes … · vengo, vienes …</i>',
    ],
    ojo: '<i>tenemos, venimos</i>: kein ie!',
  },
  {
    id: 'o-ue', es: 'Verbos con o → ue', de: 'Gruppenverben o → ue: poder, probar, costar', ref: 'Gramática, S. 219/16',
    can: 'poder, probar und costar konjugieren.',
    explain: [
      'Im Stamm wird <b>o</b> zu <b>ue</b>, außer bei <i>nosotros</i> und <i>vosotros</i>:',
      '<i>puedo, puedes, puede, podemos, podéis, pueden</i> · <i>pruebo, pruebas, prueba, probamos, probáis, prueban</i>',
      '<i>costar</i> brauchst du fast nur in der 3. Person: <i>¿Cuánto cuesta el refresco? Las entradas cuestan diez euros.</i>',
    ],
  },
  {
    id: 'modales', es: 'Poder, querer, tener que + infinitivo', de: 'Modalverben + Infinitiv', ref: 'Gramática, S. 219/17',
    can: 'Mit poder, querer und tener que + Infinitiv sagen, was man kann, will oder muss.',
    explain: [
      'Das konjugierte Verb und der Infinitiv stehen <b>direkt hintereinander</b>: <i>Puedo venir. Quieres bailar. Tenemos que estudiar.</i>',
      '„müssen“ heißt <i>tener <b>que</b></i> + Infinitiv.',
    ],
    ojo: 'Anders als im Deutschen steht der Infinitiv nicht am Satzende.',
  },
  {
    id: 'ir', es: 'El verbo ir', de: 'ir (+ a)', ref: 'Gramática, S. 220/18',
    can: 'ir konjugieren und mit a verwenden.',
    explain: [
      '<i>voy, vas, va, vamos, vais, van</i>',
      'Meist mit <b>a</b> (Richtung): <i>Voy a la piscina. Vamos al cine.</i> Frage: <i>¿Adónde vas?</i>',
    ],
    ojo: '<i>vais</i> hat keinen Akzent.',
  },
  {
    id: 'hacer', es: 'El verbo hacer (y salgo, pongo, traigo)', de: 'hacer sowie salgo, pongo, traigo', ref: 'Gramática, S. 220/20',
    can: 'hacer konjugieren und die 1. Person von salir, poner und traer bilden.',
    explain: [
      '<i>hago, haces, hace, hacemos, hacéis, hacen</i>',
      'Nur in der 1. Person Singular unregelmäßig sind auch: <i>salir → salgo, poner → pongo, traer → traigo</i>. Der Rest ist regelmäßig.',
    ],
  },
  {
    id: 'c-qu', es: 'C y qu', de: 'Rechtschreibung und Aussprache von c und qu', ref: 'Lehrbuch, S. 40/6',
    can: 'c und qu richtig schreiben und aussprechen.',
    explain: [
      '<i>ce, ci</i> spricht man [θ] wie englisch „th“: <i>cine, centro, cerca</i>.',
      '<i>ca, co, cu</i> und <i>que, qui</i> spricht man [k]: <i>casa, coche, cuánto, parque, kiosco, quiero</i>.',
    ],
    ojo: 'Für den k-Laut vor e und i schreibt man <b>qu</b> (das u spricht man nicht).',
  },
];

export const VOCAB_TOPIC = {
  id: 'vocab', es: 'Vocabulario', de: 'Vokabeln Unidad 2 (und Unidad 1)', ref: 'Lehrbuch, S. 285–295',
  can: 'Die Vokabeln der Unidad 2 (¡Vamos! bis Texto C) und der Unidad 1.',
};

export const HOEREN_CAN = [
  { id: 'h1', short: 'Worum geht es?', text: 'Nachrichten und Gespräche zu den Themen der Unidad 2 verstehen (Personen, Familie, Wohnort, Freizeitpläne).' },
  { id: 'h2', short: 'Infos und Details heraushören', text: 'Erst das Thema erfassen, dann gezielt Informationen und Details heraushören.' },
];

export const SCHREIBEN_CAN = [
  { id: 's1', short: 'Mich vorstellen', text: 'Mich vorstellen (Name, Alter, Herkunft, Sprachen, Schule oder Arbeit).' },
  { id: 's2', short: 'Familie und Personen beschreiben', text: 'Meine Familie vorstellen und Personen beschreiben.' },
  { id: 's3', short: 'Den Wohnort beschreiben', text: 'Meinen Wohnort beschreiben: wo er liegt, wie er ist und was es dort gibt.' },
  { id: 's4', short: 'Lieblingsort, Freunde, Freizeit', text: 'Von meinem Lieblingsort, meinen Freunden und Freizeitaktivitäten erzählen.' },
];

export const grammarById = (id) => GRAMMAR.find((g) => g.id === id);
