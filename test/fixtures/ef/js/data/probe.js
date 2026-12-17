// Probeklausur: ein Eintrag mit drei Teilen (Hören, Wortschatz und Grammatik, Schreiben), eigene Situationen.
// Umfang und Aufbau orientieren sich an einer Klausur zu Unidad 1 (fünf kurze Grammatikaufgaben, ein Schreibauftrag mit Punkten je Inhalt).
// Bewusst weit weg von den Vorschlägen zur Leistungsmessung (Briefing 3.2): keine Selbstvorstellung mit Leitpunktkatalog,
// kein Gespräch über Alter, Geschwister und Wohnviertel, keine Wochenendpläne mit querer/poder/tener que/ir,
// kein Städteblog zu hay/ser/estar, kein Surfschul-Text zu Possessiven, kein Geburtstagsdialog.
// Die Aufgaben kommen in den Übungen nicht vor (neue Texte, neue Formate). Der Hörtext steht in probe-hoeren.js.

export const PROBE_MINUTES = 75;

// ---------- Teil 2: Wortschatz und Grammatik ----------
// Typen: cloze (Text mit {Lösung|Hinweis}, optional bank), tr (Eingabe mit Varianten, optional card), quest (Frage zur Antwort, 2 Punkte)
// topic = Grammatik-Station (Verweis in der Auswertung)
export const PROBE_WG = [
  {
    id: 'mercado', kind: 'cloze',
    es: 'Completa el texto.', de: 'Ergänze die Adjektive und Begleiter in der richtigen Form. In Klammern steht die Grundform.',
    title: 'El mercado de mi barrio',
    text: 'En mi barrio hay un mercado {pequeño|pequeño}. Hay {muchos|mucho} puestos y {mucha|mucho} gente, sobre todo los sábados. Las frutas son {frescas|fresco} y las verduras son {baratas|barato}, pero hay {poca|poco} carne. Las vendedoras son {simpáticas|simpático} y los vendedores son {amables|amable}. Voy {al|a + el} mercado con mi madre. La entrada {del|de + el} mercado está en la plaza.',
    topics: ['adjetivos', 'mucho-poco', 'mucho-poco', 'adjetivos', 'adjetivos', 'mucho-poco', 'adjetivos', 'adjetivos', 'del-al', 'del-al'],
  },
  {
    id: 'hse', kind: 'cloze',
    es: 'Completa el texto.', de: 'Ergänze es, está, hay oder son. Jedes Wort darfst du mehrfach brauchen.',
    title: 'Mi instituto',
    text: 'Mi instituto {es|ser, estar oder hay} grande y moderno. {Está|ser, estar oder hay} en el centro, al lado de un parque. En el instituto {hay|ser, estar oder hay} trescientos alumnos y {hay|ser, estar oder hay} muchos profesores. {Hay|ser, estar oder hay} una biblioteca y dos gimnasios. La biblioteca {está|ser, estar oder hay} en el primer piso. Los gimnasios {son|ser, estar oder hay} nuevos. El campo de fútbol {está|ser, estar oder hay} detrás del instituto y {hay|ser, estar oder hay} unas mesas en el patio. Mis compañeros {son|ser, estar oder hay} muy simpáticos.',
    topics: ['ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay'],
  },
  {
    id: 'mercadillo', kind: 'cloze',
    es: 'Completa el correo.', de: 'Ergänze die richtige Verbform. In Klammern steht das Verb und, wenn nötig, die Person.',
    title: 'El mercadillo del instituto',
    text: 'Hola Marta:\n¿Qué tal? El sábado {vamos|ir, nosotros} al mercadillo de nuestro instituto. Yo {quiero|querer} vender mis libros y mi hermano Pablo {prefiere|preferir} vender sus juegos. Mis padres {tienen que|tener que} trabajar, pero mi tía {viene|venir} con su coche. Yo {hago|hacer} tartas y Pablo y yo {probamos|probar} una receta nueva. ¿Cuánto {cuesta|costar} una tarta? Solo dos euros.\n¿{Puedes|poder, tú} venir? ¿{Queréis|querer, vosotros} ayudar? Si vosotros {venís|venir} por la mañana, {podemos|poder, nosotros} preparar todo juntos. Carlos {tiene|tener} un examen y no {puede|poder} venir. Yo {tengo que|tener que} estudiar también, pero por la tarde {salgo|salir, yo} con vosotros. ¿Qué {preferís|preferir, vosotros}: té o café? Yo {pongo|poner} las tazas.',
    topics: ['ir', 'e-ie', 'e-ie', 'modales', 'e-ie', 'hacer', 'o-ue', 'o-ue', 'o-ue', 'e-ie', 'e-ie', 'o-ue', 'e-ie', 'o-ue', 'modales', 'hacer', 'e-ie', 'hacer'],
  },
  {
    id: 'nico', kind: 'tr',
    es: 'Corrige la información.', de: 'Raquel sagt etwas Falsches. Korrigiere mit «No, …» und mit dem passenden Possessivbegleiter und gib die richtige Information aus der Karte an.',
    card: ['Nico', 'mochila roja', 'amigos: Pablo y Ana, de Valencia', 'ordenador de su hermana', 'profesora: Elena', 'clase en el aula 12'],
    items: [
      ['Raquel: Tu mochila es azul.', 'Nico:', ['No, mi mochila no es azul. Es roja.', 'No, mi mochila no es azul, es roja.', 'No, mi mochila es roja.'], 'posesivos'],
      ['Raquel: Tus amigos son de Madrid.', 'Nico:', ['No, mis amigos no son de Madrid. Son de Valencia.', 'No, mis amigos son de Valencia.', 'No, mis amigos no son de Madrid, son de Valencia.'], 'posesivos'],
      ['Raquel: Ese ordenador es de tu madre.', 'Nico:', ['No, no es de mi madre. Es de mi hermana.', 'No, no es el ordenador de mi madre. Es de mi hermana.', 'No, es de mi hermana.', 'No, no es de mi madre, es de mi hermana.'], 'posesivos'],
      ['Raquel: Vuestra profesora es Carmen.', 'Nico:', ['No, nuestra profesora no es Carmen. Es Elena.', 'No, nuestra profesora es Elena.', 'No, nuestra profesora no es Carmen, es Elena.'], 'posesivos'],
      ['Raquel: Tu clase está en el patio.', 'Nico:', ['No, mi clase no está en el patio. Está en el aula 12.', 'No, mi clase está en el aula 12.', 'No, mi clase no está en el patio. Está en el aula doce.', 'No, mi clase está en el aula doce.'], 'posesivos'],
    ],
  },
  {
    id: 'preguntas', kind: 'quest',
    es: 'Escribe las preguntas.', de: 'Lies die Antworten und schreibe die passenden Fragen mit einem Fragewort. Für das Fragewort und für die ganze Frage gibt es je einen Punkt.',
    items: [
      ['Tengo catorce años.', 'Frage an einen Freund', ['¿Cuántos años tienes?'], /cuantos/, 'numeros'],
      ['Es simpática.', 'Es geht um deine Lehrerin.', ['¿Cómo es tu profesora?', '¿Cómo es la profesora?'], /como/, 'adjetivos'],
      ['Está al lado del instituto.', 'Es geht um das Polideportivo.', ['¿Dónde está el polideportivo?'], /donde/, 'estar'],
      ['Hay veinte sillas.', 'Es geht um die Klasse.', ['¿Cuántas sillas hay en la clase?', '¿Cuántas sillas hay?', '¿Cuántas sillas hay en tu clase?'], /cuantas/, 'ser-estar-hay'],
      ['Es de Marta.', 'Es geht um einen Rucksack.', ['¿De quién es la mochila?', '¿De quién es?', '¿De quién es esta mochila?'], /de quien/, 'posesivos'],
      ['Voy al cine.', 'Frage an einen Freund', ['¿Adónde vas?', '¿A dónde vas?'], /a ?donde/, 'ir'],
      ['Son Ana y Pablo.', 'Es geht um zwei Personen auf einem Foto.', ['¿Quiénes son?'], /quienes/, 'ser-estar-hay'],
      ['Mi cumpleaños es en mayo.', 'Frage an einen Freund', ['¿Cuándo es tu cumpleaños?'], /cuando/, 'numeros'],
    ],
  },
];

// ---------- Teil 3: Schreiben ----------
export const PROBE_WRITE = {
  es: 'Escribe un chat con Lucas.', min: 80,
  situacion: 'Lucas, un amigo de Sevilla, pasa un día en tu ciudad. Chateáis y preparáis el día. Tú escribes tus mensajes.',
  temas: 'saludo – encuentro (hora y lugar) – restaurante (lugar) – comida y precio – preguntas – despedida',
  de: 'Dein Freund Lucas aus Sevilla verbringt einen Tag in deiner Stadt. Ihr chattet und bereitet den Tag vor. Schreib deine Nachrichten in einem zusammenhängenden Text.',
  points: [
    { de: 'Ihr begrüßt euch und fragt, wie es geht.', ok: (t) => /\bhola\b|buenos d[ií]as|buenas tardes/i.test(t) && /qu[eé] tal|c[oó]mo est[aá]s/i.test(t) },
    { de: 'wann und wo ihr euch trefft', ok: (t) => /\ba las?\b|\ba la una\b|por la (ma[ñn]ana|tarde)|nos vemos|quedamos/i.test(t) },
    { de: 'wohin ihr zum Essen geht und wo das liegt', ok: (t) => /est[aá] (en|cerca|lejos|al lado)|cerca de|lejos de|al lado de/i.test(t) },
    { de: 'was es dort gibt und was etwas kostet', ok: (t) => /cuest(a|an)|euros?/i.test(t) && /\bhay\b|tiene|tienen|bocadillo|tapas?|queso|jam[oó]n|calamares|refresco|caf[eé]/i.test(t) },
    { de: 'was du dort am liebsten isst oder trinkst und warum', ok: (t) => /prefiero|quiero|pido|tomo|me mola/i.test(t) && /porque|es que/i.test(t) },
    { de: 'mindestens zwei Fragen an Lucas', ok: (t) => (t.match(/¿[^?¿]{3,}\?/g) || []).length >= 2 },
    { de: 'Ihr verabschiedet euch.', ok: (t) => /hasta (luego|pronto|ma[ñn]ana|el)|adi[oó]s|un saludo|un beso|nos vemos/i.test(t) },
  ],
  selfcheck: [
    'Ich spreche Lucas mit „tú“ an (nicht „vosotros“).',
    'Verben passen zur Person (yo prefiero, el bar tiene, los bocadillos cuestan).',
    'Adjektive und Begleiter passen zum Nomen (la tapa buena, los bocadillos pequeños).',
    'Ich begrüße Lucas und verabschiede mich am Ende (Hola, Lucas … ¡Hasta luego!).',
    'Ich habe Verbindungswörter benutzt (y, pero, porque, también, después).',
    'Akzente, ¿ … ? und ¡ … ! stimmen.',
  ],
  topics: ['ser-estar-hay', 'e-ie', 'mucho-poco', 'adjetivos'],
};
