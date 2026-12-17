// Hörtexte: eigene Texte, bewusst andere Situationen als die Vorschläge zur Leistungsmessung.
// Sprecher-IDs verweisen auf ElevenLabs-Stimmen (siehe audio/README.md). Fehlt eine MP3, liest der Browser vor.
// Fragen in drei Stufen: global → selektiv → detail. Typen wie bei den Übungen (mc: erste Option richtig).

export const TEXTS = [
  {
    id: 'polideportivo', title: 'Texto 1', de: 'Hörtext', kind: 'Ansage', theme: 'Freizeit',
    lines: [
      { s: 'Ansage', v: 'marc', t: '¡Hola a todos! Bienvenidos al polideportivo San Isidro. Hoy hay muchas actividades para jóvenes. A las cinco hay una clase de baile en la sala dos. La clase cuesta tres euros. ¿Prefieres nadar? La piscina está abierta hasta las nueve de la noche. Y el gimnasio es nuevo: es muy grande y moderno. Los domingos, la entrada es gratis para jóvenes de catorce a dieciocho años. ¡Hasta luego!' },
    ],
    notes: [['la sala', 'der Raum, der Saal'], ['nadar', 'schwimmen'], ['abierto/-a', 'geöffnet'], ['hasta', 'bis'], ['nuevo/-a', 'neu'], ['¡Hasta luego!', 'Bis später!']],
    q: {
      global: [{ t: 'mc', q: '¿Dónde escuchas este anuncio? | Wo hörst du diese Ansage?', o: ['en un polideportivo', 'en un museo', 'en un aeropuerto'] }],
      selektiv: [
        { t: 'mc', q: 'Welche Aktivität beginnt um fünf Uhr?', o: ['eine Tanzstunde', 'ein Turnier', 'ein Konzert'] },
        { t: 'mc', q: 'Wann ist der Eintritt für Jugendliche gratis?', o: ['sonntags', 'samstags', 'jeden Tag'] },
      ],
      detail: [
        { t: 'gap', q: 'Die Tanzstunde kostet ___ Euro.', a: ['3', 'tres'] },
        { t: 'gap', q: 'Das Schwimmbad ist bis ___ Uhr abends geöffnet.', a: ['9', 'nueve', '21'] },
        { t: 'mc', q: 'Wie ist das Fitnessstudio?', o: ['neu, groß und modern', 'alt und klein', 'laut und voll'] },
        { t: 'gap', q: 'Gratis ist der Eintritt für Jugendliche von 14 bis ___ Jahren.', a: ['18', 'dieciocho'] },
      ],
    },
  },
  {
    id: 'valencia', title: 'Texto 2', de: 'Hörtext', kind: 'Stadtführung', theme: 'Wohnort und Stadt',
    lines: [
      { s: 'Guía', v: 'alvaro', t: 'Buenos días y bienvenidos a Valencia. Valencia está en el este de España, cerca del mar. Ahora estamos en el centro histórico. Aquí hay muchas calles pequeñas y muchos bares con terraza. A la derecha está la catedral. Es muy antigua y muy bonita. Cerca de la catedral hay un museo muy interesante. Después vamos al jardín botánico. Es muy tranquilo y perfecto para pasear. Y por la tarde vamos al puerto y al paseo marítimo. ¡Ojo! En el centro hay mucho tráfico, pero el paseo marítimo es muy tranquilo.' },
    ],
    notes: [['el este', 'der Osten'], ['a la derecha', 'rechts'], ['después', 'danach'], ['por la tarde', 'am Nachmittag']],
    q: {
      global: [{ t: 'mc', q: '¿Quién habla? | Wer spricht?', o: ['ein Stadtführer', 'ein Lehrer', 'ein Kellner'] }],
      selektiv: [
        { t: 'mc', q: 'Wo liegt Valencia?', o: ['im Osten, in der Nähe des Meeres', 'im Norden, weit weg vom Meer', 'auf einer Insel'] },
        { t: 'mc', q: 'Was ist rechts?', o: ['die Kathedrale', 'das Museum', 'der Hafen'] },
        { t: 'mc', q: 'Wohin geht die Gruppe am Nachmittag?', o: ['zum Hafen und zur Strandpromenade', 'ins Museum', 'in den botanischen Garten'] },
      ],
      detail: [
        { t: 'mc', q: 'Wie ist die Kathedrale?', o: ['alt und schön', 'modern und groß', 'klein und hässlich'] },
        { t: 'mc', q: 'Was gibt es im historischen Zentrum viel?', o: ['kleine Straßen und Bars mit Terrasse', 'Einkaufszentren', 'Parks und Stadien'] },
        { t: 'mc', q: 'Wo gibt es viel Verkehr?', o: ['im Zentrum', 'an der Strandpromenade', 'im botanischen Garten'] },
      ],
    },
  },
  {
    id: 'fotos', title: 'Texto 3', de: 'Hörtext', kind: 'Gespräch', theme: 'Familie und Personen',
    lines: [
      { s: 'Marcos', v: 'marc', t: 'Ainhoa, ¿quién es la chica de la foto?' },
      { s: 'Ainhoa', v: 'f-young', t: 'Es mi prima Nerea. Tiene dieciséis años y vive en Bilbao.' },
      { s: 'Marcos', v: 'marc', t: '¿Y el chico?' },
      { s: 'Ainhoa', v: 'f-young', t: 'Es Iker, el novio de Nerea. Es muy majo, pero un poco tímido.' },
      { s: 'Marcos', v: 'marc', t: '¿Y el perro?' },
      { s: 'Ainhoa', v: 'f-young', t: 'Es Toby, el perro de mis tíos. Es muy divertido, pero un poco pesado.' },
      { s: 'Marcos', v: 'marc', t: '¿Y esta señora es tu abuela?' },
      { s: 'Ainhoa', v: 'f-young', t: 'No, es mi tía Carmen, la madre de Nerea. Es profesora de inglés. Es simpática, pero muy estricta.' },
      { s: 'Marcos', v: 'marc', t: '¿Y tu abuela?' },
      { s: 'Ainhoa', v: 'f-young', t: 'Mi abuela no está en la foto. ¡Ella hace las fotos!' },
    ],
    notes: [['la señora', 'die Frau, die Dame'], ['ella', 'sie']],
    q: {
      global: [{ t: 'mc', q: '¿De qué hablan Marcos y Ainhoa? | Worüber sprechen sie?', o: ['über Fotos von Ainhoas Familie', 'über einen Ausflug nach Bilbao', 'über die Schule'] }],
      selektiv: [
        { t: 'mc', q: 'Wer ist Nerea?', o: ['Ainhoas Cousine', 'Ainhoas Schwester', 'Ainhoas Tante'] },
        { t: 'gap', q: 'Nerea ist ___ Jahre alt.', a: ['16', 'dieciséis'] },
        { t: 'mc', q: 'Wer ist Carmen?', o: ['Ainhoas Tante', 'Ainhoas Großmutter', 'Ainhoas Lehrerin'] },
      ],
      detail: [
        { t: 'mc', q: 'Wie ist Iker?', o: ['nett, aber ein bisschen schüchtern', 'lustig, aber nervig', 'ernst und streng'] },
        { t: 'mc', q: 'Was ist Carmen von Beruf?', o: ['Englischlehrerin', 'Spanischlehrerin', 'Fotografin'] },
        { t: 'mc', q: 'Warum ist die Großmutter nicht auf dem Foto?', o: ['Sie macht die Fotos.', 'Sie wohnt in Bilbao.', 'Sie mag keine Fotos.'] },
      ],
    },
  },
  {
    id: 'bar', title: 'Texto 4', de: 'Hörtext', kind: 'Gespräch', theme: 'Essen und Trinken',
    lines: [
      { s: 'Camarero', v: 'alvaro', t: '¡Hola, chicos! ¿Qué queréis tomar?' },
      { s: 'Lucía', v: 'f-young', t: 'Yo quiero un refresco de limón, por favor.' },
      { s: 'Diego', v: 'marc', t: 'Para mí, un café.' },
      { s: 'Camarero', v: 'alvaro', t: '¿Y para comer? Hoy hay tapas de jamón, de queso y calamares.' },
      { s: 'Lucía', v: 'f-young', t: 'Tengo mucha hambre. ¡Quiero probar los calamares!' },
      { s: 'Diego', v: 'marc', t: 'Yo prefiero un bocadillo de queso. ¿Cuánto cuesta?' },
      { s: 'Camarero', v: 'alvaro', t: 'El bocadillo cuesta cuatro euros cincuenta y los calamares, seis euros.' },
      { s: 'Diego', v: 'marc', t: 'Perfecto. ¿Y cuánto es todo?' },
      { s: 'Camarero', v: 'alvaro', t: 'Son catorce euros.' },
    ],
    notes: [['tomar', 'nehmen, trinken'], ['por favor', 'bitte'], ['para mí', 'für mich'], ['¿Cuánto es todo?', 'Was macht das zusammen?']],
    q: {
      global: [{ t: 'mc', q: '¿Dónde están Lucía y Diego? | Wo sind sie?', o: ['in einer Bar', 'zu Hause', 'im Schwimmbad'] }],
      selektiv: [
        { t: 'mc', q: 'Was trinkt Lucía?', o: ['eine Zitronenlimonade', 'einen Kaffee', 'Wasser'] },
        { t: 'mc', q: 'Was isst Diego?', o: ['ein Käsebrötchen', 'Tintenfischringe', 'Schinken-Tapas'] },
      ],
      detail: [
        { t: 'gap', q: 'Die Calamares kosten ___ Euro.', a: ['6', 'seis'] },
        { t: 'gap', q: 'Alles zusammen kostet ___ Euro.', a: ['14', 'catorce'] },
        { t: 'mc', q: 'Warum bestellt Lucía etwas zu essen?', o: ['Sie hat großen Hunger.', 'Es ist gratis.', 'Diego hat Geburtstag.'] },
      ],
    },
  },
  {
    id: 'encuesta', title: 'Texto 5', de: 'Hörtext', kind: 'Umfrage', theme: 'Freizeit',
    lines: [
      { s: 'Reportera', v: 'carmen', t: 'Hola, somos de Radio Instituto. Hoy preguntamos: ¿qué haces en tu tiempo libre? ¿Cómo te llamas?' },
      { s: 'Óscar', v: 'marc', t: 'Me llamo Óscar. Normalmente hago deporte. Voy al polideportivo tres veces por semana. ¡El baloncesto me mola mucho!' },
      { s: 'Reportera', v: 'carmen', t: '¿Y tú?' },
      { s: 'Sara', v: 'f-young', t: 'Soy Sara. Yo nunca hago deporte. Prefiero leer. Siempre voy a la biblioteca después de las clases. A veces escribo poesía.' },
      { s: 'Reportera', v: 'carmen', t: '¿Y tú, cómo te llamas?' },
      { s: 'Pablo', v: 'alvaro', t: 'Pablo. Yo canto en un grupo de música. A veces tenemos conciertos en el centro cultural. ¡Y las entradas son gratis!' },
    ],
    notes: [['tres veces por semana', 'dreimal pro Woche'], ['el baloncesto', 'Basketball'], ['después de', 'nach'], ['el grupo de música', 'die Band']],
    q: {
      global: [{ t: 'mc', q: '¿Qué es? | Was hörst du?', o: ['eine Umfrage im Schulradio', 'ein Telefongespräch', 'eine Ansage im Sportzentrum'] }],
      selektiv: [
        { t: 'mc', q: 'Wer macht nie Sport?', o: ['Sara', 'Óscar', 'Pablo'] },
        { t: 'mc', q: 'Wer singt in einer Band?', o: ['Pablo', 'Óscar', 'Sara'] },
      ],
      detail: [
        { t: 'gap', q: 'Óscar geht ___-mal pro Woche ins Sportzentrum.', a: ['3', 'tres'] },
        { t: 'mc', q: 'Was macht Sara manchmal?', o: ['Sie schreibt Gedichte.', 'Sie tanzt.', 'Sie spielt Basketball.'] },
        { t: 'mc', q: 'Wo gibt die Band manchmal Konzerte?', o: ['im Kulturzentrum', 'in der Bibliothek', 'im Sportzentrum'] },
      ],
    },
  },
];

export const textById = (id) => TEXTS.find((t) => t.id === id);
