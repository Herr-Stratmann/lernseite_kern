// Schreibanlässe: je ein Teilaspekt, bewusst andere Situationen als in den Vorschlägen zur Leistungsmessung.
// Kein Mustertext. Jede Aufgabe führt in vier Schritten zum Text (siehe js/views/schreiben.js):
//   points  Leitpunkte. Je Punkt: de (Text), ok (grobe Inhaltsprüfung, nur Hinweis),
//           words (Wortschatz-Hilfe, Stufe 1) und phrases (Redemittel, werden einzeln aufgedeckt).
//   frame   optionale Redemittel für Anfang und Schluss (Brief, Nachricht).
//   lupe    Textlupe zum Verbessern, passend zur Aufgabe: { label, find, need, tip, ex }.
//   check   Selbstcheck „Sprache“ vor dem Abschließen.
//   persons Erwartete Person für die Prüfung „Person und Bezug“ (js/satzcheck.js, checkPersons):
//           { mode: 'third' } = Text über eine andere Person, { address: true } = Text spricht jemanden mit tú an.

// ---------- Wortlisten für Textlupe und Inhaltsprüfung ----------
// W(…) findet ganze Wörter auch mit Akzenten (ohne Lookbehind, damit ältere Safari-Versionen laufen).
const W = (alts) => new RegExp(`(^|[^\\p{L}])(${alts})(?=[^\\p{L}]|$)`, 'giu');

/** Verschiedene Treffer eines W-Musters, z. B. ['muy', 'un poco'] */
export function distinct(re, text, key = (s) => s) {
  const seen = new Map();
  for (const m of text.matchAll(re)) {
    const s = m[2].toLowerCase();
    const k = key(s);
    if (!seen.has(k)) seen.set(k, s);
  }
  return [...seen.values()];
}

const ADJ = W([
  '(?:simp[aá]tic|antip[aá]tic|alt|baj|guap|fe|t[ií]mid|divertid|aburrid|seri|estrict|tranquil|ruidos|modern|antigu|bonit|peque[ñn]|delgad|rubi|moren|list|maj|pesad|abiert|perezos|nuev|viej|limpi|suci|famos|precios|tont|cari[ñn]os|creativ)(?:o|a|os|as)',
  'deportistas?', 'inteligentes?', 'interesantes?', 'grandes?', 'alegres?', 'amables?', 'sociables?', 'responsables?',
  'agradables?', 'incre[ií]bles?', 'horribles?', 'j[oó]ven(?:es)?', 'mayor(?:es)?', 'menor(?:es)?', 'genial(?:es)?',
  'especial(?:es)?', 'fatal', 'guay', 'trabajador(?:a|as|es)?',
].join('|'));
const adjKey = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(as|os|es|a|o|s)$/, '');
const CONN = W('y|pero|tambi[eé]n|adem[aá]s|porque|por eso|cuando|primero|luego|despu[eé]s|al final|entonces|sin embargo');
const INTENS = W('muy|bastante|un poco|demasiado|s[uú]per|tan');
const FREQ = W('siempre|casi siempre|normalmente|a menudo|a veces|de vez en cuando|casi nunca|nunca|todos los d[ií]as|cada d[ií]a|los fines de semana|los (?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados|domingos)');
const PLACE = W('cerca del?|lejos del?|al lado del?|enfrente del?|delante del?|detr[aá]s del?|en el centro|en el norte|en el sur|en el este|en el oeste|a la izquierda|a la derecha|entre');
const TIME = W('el (?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)|ma[ñn]ana|pasado ma[ñn]ana|por la ma[ñn]ana|por la tarde|por la noche|a las \\d+|a la una|el fin de semana|la semana que viene');
const QUANT = W('mucho|mucha|muchos|muchas|poco|poca|pocos|pocas|bastantes');
const QUESTION = /¿[^?¿]{2,}\?/g;

const adj = (t) => distinct(ADJ, t, adjKey);
const conn = (t) => distinct(CONN, t);
const questions = (t) => (t.match(QUESTION) || []).map((q) => q.length > 28 ? q.slice(0, 26) + '…?' : q);

// Bausteine für die Textlupe (find liefert die gefundenen Wörter)
const L = {
  conn: (need = 3) => ({ label: 'Sätze verbinden', find: conn, need,
    tip: `Verbinde deine Sätze mit mindestens ${need} verschiedenen Verbindungswörtern.`, ex: ['y', 'pero', 'también', 'además', 'porque', 'por eso'] }),
  adj: (need, who = 'Personen') => ({ label: 'Adjektive', find: adj, need,
    tip: `Beschreib ${who} genauer: mindestens ${need} verschiedene Adjektive. Achte auf die Endung (-o/-a, -os/-as).`,
    ex: ['simpático/-a', 'divertido/-a', 'tranquilo/-a', 'inteligente', 'un poco tímido/-a'] }),
  intens: () => ({ label: 'Genauer sagen, wie sehr', find: (t) => distinct(INTENS, t), need: 1,
    tip: 'Mach deine Beschreibung genauer mit muy, bastante oder un poco.', ex: ['muy simpática', 'bastante grande', 'un poco estricto'] }),
  question: (ex) => ({ label: 'Eine Frage an deine Leserin oder deinen Leser', find: questions, need: 1,
    tip: 'Ende mit einer Frage. So wird dein Text persönlicher und lädt zum Antworten ein. Denk an ¿ … ?', ex }),
  freq: (need = 2) => ({ label: 'Wie oft?', find: (t) => distinct(FREQ, t), need,
    tip: `Sag, wie oft ihr etwas macht: mindestens ${need} Häufigkeitsangaben.`, ex: ['siempre', 'normalmente', 'a veces', 'nunca', 'los fines de semana'] }),
};

export const TASKS = [
  {
    id: 'perfil', can: 's1', title: 'Mi perfil', de: 'Ein Profil für einen Online-Sprachclub', min: 35,
    situation: 'Du meldest dich in einem Online-Club an, in dem sich Jugendliche aus verschiedenen Ländern auf Spanisch schreiben. Schreib einen kurzen Profiltext über dich.',
    points: [
      { de: 'wie du heißt und wie alt du bist', ok: (t) => (/me llamo|mi nombre es/i.test(t) || /\b[Ss]oy [A-ZÁÉÍÓÚÑ]/.test(t)) && /años/i.test(t),
        words: 'llamarse, tener … años, el cumpleaños',
        phrases: [['Me llamo … / Soy …', 'Ich heiße … / Ich bin …'], ['Tengo … años.', 'Ich bin … Jahre alt.'], ['Mi cumpleaños es el … de …', 'Mein Geburtstag ist am …']] },
      { de: 'woher du kommst und wo du wohnst', ok: (t) => /soy de|vivo en|vengo de/i.test(t),
        words: 'ser de, vivir en, la ciudad, el pueblo, Alemania',
        phrases: [['Soy de … , pero vivo en …', 'Ich komme aus …, aber ich wohne in …'], ['Vivo en un pueblo cerca de …', 'Ich wohne in einem Dorf in der Nähe von …']] },
      { de: 'welche Sprachen du sprichst und welche du lernst', ok: (t) => /hablo|estudio|aprendo/i.test(t) && /alem[aá]n|ingl[eé]s|espa[ñn]ol|franc[eé]s|lat[ií]n|turco|ruso|polaco|italiano|[aá]rabe/i.test(t),
        words: 'hablar, estudiar, el alemán, el inglés, el español, un poco',
        phrases: [['Hablo alemán y un poco de …', 'Ich spreche Deutsch und ein bisschen …'], ['Estudio español en el instituto.', 'Ich lerne Spanisch in der Schule.']] },
    ],
    lupe: [
      L.conn(2),
      { label: 'Wie gut sprichst du die Sprachen?', find: (t) => distinct(W('un poco|muy bien|bastante bien|bien|perfectamente|mal'), t), need: 1,
        tip: 'Sag genauer, wie gut du eine Sprache sprichst.', ex: ['Hablo inglés muy bien.', 'Hablo un poco de francés.'] },
      L.question(['¿Y tú? ¿De dónde eres?', '¿Qué lenguas hablas tú?']),
    ],
    check: ['Ich habe die Verben richtig konjugiert (me llamo, tengo, soy, vivo, hablo …).', 'Ich habe die Zahlen richtig ausgeschrieben.', 'Ich habe Sprachen klein geschrieben (alemán, inglés).'],
  },
  {
    id: 'familia', can: 's2', persons: { address: true }, title: 'Mi familia', de: 'Eine Nachricht an deine Austauschpartnerin oder deinen Austauschpartner', min: 45,
    situation: 'Deine Austauschpartnerin Lucía aus Valencia kommt bald zu dir. Sie möchte wissen, wer in deiner Familie lebt. Schreib ihr eine Nachricht nur über deine Familie.',
    points: [
      { de: 'wer zu deiner Familie gehört', ok: (t) => /familia|padre|madre|padres|herman|abuel/i.test(t),
        words: 'el padre, la madre, los padres, el hermano / la hermana, el abuelo / la abuela',
        phrases: [['En mi familia somos cuatro: …', 'In meiner Familie sind wir zu viert: …'], ['Vivo con mi madre y mi hermano.', 'Ich wohne mit meiner Mutter und meinem Bruder.']] },
      { de: 'zwei Personen genauer: Name, Alter, wie sie sind', ok: (t) => /se llama/i.test(t) && adj(t).length >= 2,
        words: 'se llama, tiene … años, es, mayor / menor, simpático/-a, estricto/-a, divertido/-a',
        phrases: [['Mi hermano mayor / menor se llama …', 'Mein älterer / jüngerer Bruder heißt …'], ['Tiene … años.', 'Er/Sie ist … Jahre alt.'], ['Mi madre es muy simpática, pero un poco estricta.', 'Meine Mutter ist sehr nett, aber ein bisschen streng.']] },
      { de: 'ein Haustier oder eine Person, die nicht bei euch wohnt', ok: (t) => /perr|gat|mascota|conej|p[aá]jaro|h[aá]mster|viven? en|abuel|t[ií][oa]s?\b|prim[oa]/i.test(t),
        words: 'el perro, el gato / la gata, el conejo, los abuelos, el tío / la tía, vivir en',
        phrases: [['También tenemos un perro / una gata.', 'Wir haben auch einen Hund / eine Katze.'], ['Mis abuelos viven en …', 'Meine Großeltern wohnen in …']] },
    ],
    frame: [['Hola, Lucía: ¿Qué tal?', 'Hallo Lucía, wie geht\'s?'], ['¡Hasta pronto! Un beso, …', 'Bis bald! Liebe Grüße, …']],
    lupe: [
      L.adj(3),
      L.intens(),
      L.conn(3),
      { label: 'Anrede und Gruß', find: (t) => [/^\s*(hola|querid[ao])/i.test(t) && 'Anrede', /(hasta pronto|hasta luego|un beso|besos|un abrazo|saludos|chao|adi[oó]s)/i.test(t) && 'Gruß'].filter(Boolean), need: 2,
        tip: 'Eine Nachricht beginnt mit einer Anrede und endet mit einem Gruß.', ex: ['Hola, Lucía:', '¡Hasta pronto! Un beso, …'] },
      L.question(['¿Y tu familia? ¿Tienes hermanos?']),
    ],
    check: ['Die Adjektive passen zu den Personen (simpático/simpática, serios …).', 'Ich habe die Possessivbegleiter richtig benutzt (mi/mis, su/sus).', 'Ich habe tener richtig konjugiert (tengo, tiene, tenemos …).'],
  },
  {
    id: 'ficha', can: 's2', persons: { mode: 'third' }, title: 'Una persona inventada', de: 'Steckbrief einer erfundenen Person', min: 40,
    situation: 'Für ein Spiel im Spanischkurs erfindet jede und jeder eine Person. Beschreib deine erfundene Person in ganzen Sätzen, damit die anderen sie erraten können.',
    points: [
      { de: 'Name, Alter und wo die Person wohnt', ok: (t) => /se llama|años/i.test(t) && /vive en|es de/i.test(t),
        words: 'se llama, tiene … años, vive en, es de',
        phrases: [['Mi persona se llama … y tiene … años.', 'Meine Person heißt … und ist … Jahre alt.'], ['Vive en un pueblo pequeño cerca de …', 'Sie wohnt in einem kleinen Dorf in der Nähe von …']] },
      { de: 'wie die Person ist (mindestens drei Adjektive)', ok: (t) => adj(t).length >= 3,
        words: 'alto/-a, bajo/-a, inteligente, tímido/-a, divertido/-a, serio/-a, simpático/-a',
        phrases: [['Es muy inteligente y un poco tímido/-a.', 'Er/Sie ist sehr intelligent und ein bisschen schüchtern.'], ['No es alto/-a, pero es muy deportista.', 'Er/Sie ist nicht groß, aber sehr sportlich.']] },
      { de: 'was sie gern macht oder was sie hat', ok: (t) => /tiene|hace|juega|va (al|a la|a)|toca|escucha|lee|le gusta|le encanta/i.test(t),
        words: 'tener, hacer deporte, ir al cine, tocar la guitarra, en su tiempo libre',
        phrases: [['Tiene dos hermanas y un gato.', 'Er/Sie hat zwei Schwestern und eine Katze.'], ['En su tiempo libre, hace deporte / va al cine.', 'In der Freizeit macht er/sie Sport / geht ins Kino.']] },
    ],
    lupe: [
      L.adj(4, 'die Person'),
      L.intens(),
      { label: 'Noch etwas hinzufügen', find: (t) => distinct(W('adem[aá]s|tambi[eé]n'), t), need: 1,
        tip: 'Füg eine zusätzliche Information an, mit además oder también.', ex: ['Además, tiene un perro.', 'También toca la guitarra.'] },
      L.freq(1),
    ],
    check: ['Alle Adjektive sind an die Person angeglichen.', 'Ich habe die 3. Person Singular benutzt (es, tiene, vive, hace, va).', 'Ich habe keinen echten Namen aus dem Kurs benutzt.'],
  },
  {
    id: 'barrio', can: 's3', title: 'Mi barrio', de: 'Dein Viertel für ein Schulprojekt', min: 50,
    situation: 'Dein Kurs macht eine Ausstellung „Nuestros barrios“ für eine Partnerschule in Spanien. Beschreib dein Viertel oder deinen Ort.',
    points: [
      { de: 'wo dein Viertel oder Ort liegt', ok: (t) => /est[aá] (en|cerca|lejos|al lado)|vivo en|norte|sur|este|oeste|centro/i.test(t),
        words: 'estar en, cerca de, lejos de, el norte, el sur, el centro',
        phrases: [['Vivo en …, un barrio de … / un pueblo cerca de …', 'Ich wohne in …, einem Viertel von … / einem Dorf in der Nähe von …'], ['Mi barrio está en el norte / sur / centro de …', 'Mein Viertel liegt im Norden / Süden / Zentrum von …']] },
      { de: 'wie es ist (mindestens zwei Adjektive)', ok: (t) => adj(t).length >= 2,
        words: 'tranquilo/-a, ruidoso/-a, moderno/-a, antiguo/-a, bonito/-a, pequeño/-a, grande',
        phrases: [['Mi barrio es tranquilo / ruidoso / moderno …', 'Mein Viertel ist ruhig / laut / modern …'], ['Las calles son bonitas, pero un poco ruidosas.', 'Die Straßen sind schön, aber ein bisschen laut.']] },
      { de: 'was es dort gibt und was nicht', ok: (t) => /\bhay\b/i.test(t),
        words: 'hay, no hay, el parque, la tienda, el cine, la piscina, el polideportivo',
        phrases: [['En mi barrio hay un parque, muchas tiendas y …', 'In meinem Viertel gibt es einen Park, viele Geschäfte und …'], ['No hay cine, pero el centro está cerca.', 'Es gibt kein Kino, aber das Zentrum ist nah.']] },
    ],
    lupe: [
      L.adj(3, 'dein Viertel'),
      { label: 'Wo genau?', find: (t) => distinct(PLACE, t), need: 2,
        tip: 'Sag genauer, wo etwas liegt: mindestens zwei Ortsangaben.', ex: ['cerca de mi casa', 'al lado del parque', 'enfrente del instituto'] },
      { label: 'Wie viel?', find: (t) => distinct(QUANT, t), need: 1,
        tip: 'Sag, wie viel es von etwas gibt. Achte auf die Angleichung.', ex: ['muchas tiendas', 'poco tráfico', 'muchos parques'] },
      { label: 'Gegensatz', find: (t) => distinct(W('pero|sin embargo'), t), need: 1,
        tip: 'Zeig auch, was fehlt oder nicht so gut ist, mit pero.', ex: ['Hay un parque, pero no hay cine.'] },
      L.conn(3),
    ],
    check: ['Ich habe ser, estar und hay richtig unterschieden.', 'Nach hay steht kein el/la/los/las.', 'mucho/poco passen zum Substantiv (muchas tiendas, poco tráfico).', 'Ich habe del und al richtig benutzt.'],
  },
  {
    id: 'invitacion', can: 's4', persons: { address: true }, title: 'Una invitación', de: 'Antwort auf eine Einladung mit Gegenvorschlag', min: 45,
    situation: 'Dein Freund Diego schreibt dir: „¿Vienes conmigo al concierto el sábado por la noche?“ Du kannst am Samstag nicht. Antworte ihm und schlag etwas anderes vor.',
    points: [
      { de: 'bedanke dich und sag, dass du nicht kannst', ok: (t) => /gracias/i.test(t) && /no puedo|lo siento|no tengo tiempo/i.test(t),
        words: 'gracias, la invitación, lo siento, no puedo',
        phrases: [['¡Gracias por la invitación!', 'Danke für die Einladung!'], ['Lo siento, pero el sábado no puedo.', 'Tut mir leid, aber am Samstag kann ich nicht.']] },
      { de: 'erkläre, warum (was musst du machen?)', ok: (t) => /tengo que|porque|es que/i.test(t),
        words: 'tener que + Infinitiv, porque, visitar, hacer los deberes, ayudar',
        phrases: [['Tengo que … (visitar a mi tía / hacer los deberes)', 'Ich muss … (meine Tante besuchen / Hausaufgaben machen)'], ['Es que mis abuelos vienen a casa.', 'Meine Großeltern kommen nämlich zu Besuch.']] },
      { de: 'schlag eine andere Aktivität und einen anderen Tag vor', ok: (t) => /quieres|podemos|vamos|prefieres|qu[eé] tal si/i.test(t),
        words: '¿quieres …?, podemos …, ir al cine / a la piscina, el domingo, por la tarde',
        phrases: [['¿Quieres ir al cine / a la piscina el domingo?', 'Willst du am Sonntag ins Kino / ins Schwimmbad gehen?'], ['Si quieres, podemos …', 'Wenn du willst, können wir …'], ['¿Qué prefieres?', 'Was ist dir lieber?']] },
    ],
    frame: [['¡Hola, Diego!', 'Hallo Diego!'], ['¡Hasta pronto! / Un abrazo, …', 'Bis bald! / Liebe Grüße, …']],
    lupe: [
      { label: 'Begründen', find: (t) => distinct(W('porque|es que|por eso'), t), need: 1,
        tip: 'Begründe, warum du nicht kannst, mit porque oder es que.', ex: ['No puedo porque tengo que …', 'Es que …'] },
      { label: 'Wann genau?', find: (t) => distinct(TIME, t), need: 2,
        tip: 'Nenne genaue Zeitangaben für deinen Vorschlag.', ex: ['el domingo', 'por la tarde', 'a las cinco'] },
      L.question(['¿Quieres ir al cine el domingo?', '¿Qué prefieres?']),
      { label: 'Freundlicher Ton', find: (t) => distinct(W('gracias|lo siento|qu[eé] pena|si quieres|hasta pronto|un abrazo|un beso'), t), need: 2,
        tip: 'Sei freundlich: bedanke dich, bedauere die Absage, grüße am Ende.', ex: ['¡Qué pena!', 'Si quieres, …', 'Un abrazo'] },
    ],
    check: ['Ich habe poder, querer und tener que + Infinitiv richtig benutzt.', 'Ich habe ir a / al / a la richtig benutzt.', 'Meine Nachricht hat eine Frage mit ¿ … ?.'],
  },
  {
    id: 'lugar', can: 's4', title: 'Mi lugar favorito', de: 'Ein Post über deinen Lieblingsort', min: 45,
    situation: 'Du machst bei einer Fotoaktion der Partnerschule mit: „Mi lugar favorito“. Schreib einen kurzen Text zu einem Foto von deinem Lieblingsort.',
    points: [
      { de: 'welcher Ort es ist und wo er liegt', ok: (t) => /lugar favorito|es (el|la|un|una)|est[aá] (en|cerca|lejos|al lado)/i.test(t),
        words: 'mi lugar favorito, estar en, cerca de, el parque, la playa, el polideportivo',
        phrases: [['Mi lugar favorito es … porque …', 'Mein Lieblingsort ist …, weil …'], ['Está cerca de mi casa / en el centro.', 'Er liegt in der Nähe meines Hauses / im Zentrum.']] },
      { de: 'mit wem du dort bist', ok: (t) => /\bcon (mi|mis|el|la|los|las)\b|conmigo|\bsol[oa]\b/i.test(t) || /\b[Cc]on [A-ZÁÉÍÓÚÑ]/.test(t),
        words: 'con mi(s) …, con mis amigos, solo/-a',
        phrases: [['Siempre voy con mis amigos / con mi prima.', 'Ich gehe immer mit meinen Freunden / mit meiner Cousine hin.']] },
      { de: 'was ihr dort macht und wie oft', ok: (t) => distinct(FREQ, t).length >= 1 && /hacemos|hago|jugamos|juego|hablamos|hablo|vamos|voy|escuchamos|leo|nadamos/i.test(t),
        words: 'hacer, jugar, hablar, ir, siempre, normalmente, a veces, nunca',
        phrases: [['Normalmente hacemos deporte / hablamos mucho.', 'Normalerweise machen wir Sport / reden viel.'], ['A veces / Nunca …', 'Manchmal / Nie …'], ['¡Me mola mucho!', 'Das finde ich richtig cool!']] },
    ],
    lupe: [
      { label: 'Begründen', find: (t) => distinct(W('porque|por eso'), t), need: 1,
        tip: 'Sag, warum es dein Lieblingsort ist.', ex: ['… porque es muy tranquilo.', 'Por eso voy mucho allí.'] },
      L.freq(2),
      L.adj(2, 'den Ort'),
      { label: 'Deine Meinung', find: (t) => distinct(W('me mola|me gusta|me encanta|es genial|es guay|es incre[ií]ble|es mi lugar favorito|lo mejor'), t), need: 1,
        tip: 'Zeig, wie du den Ort findest.', ex: ['¡Me mola mucho!', 'Es genial.'] },
      L.conn(3),
    ],
    check: ['Ich habe hacer und ir richtig konjugiert (hago, hacemos, voy, vamos …).', 'Häufigkeitswörter stehen an der richtigen Stelle (Normalmente vamos …, Nunca …).', 'Ich habe meine Sätze verbunden (y, pero, porque, además).'],
  },
];

export const taskById = (id) => TASKS.find((t) => t.id === id);

/** Satzanfänge: Hinweis, wenn drei oder mehr Sätze mit demselben Wort beginnen (gilt für alle Aufgaben). */
export function sameStarts(text) {
  const firsts = text.split(/[.!?¡¿\n]+/).map((s) => (s.trim().match(/^[\p{L}]+/u) || [''])[0].toLowerCase()).filter(Boolean);
  const count = {};
  firsts.forEach((f) => { count[f] = (count[f] || 0) + 1; });
  return Object.entries(count).filter(([, n]) => n >= 3).map(([f]) => f);
}

// Typische Fehler aus dem Unterricht. Werden seit dem Branch personen-check nicht mehr direkt benutzt:
// Schritt 4 prüft mit js/satzcheck.js (deckt diese Fälle ab). Bleibt als Nachschlageliste mit Fundstellen.
export const FEHLER = [
  { re: /\bhay\s+(el|la|los|las)\b/i, msg: 'Nach hay steht kein bestimmter Artikel.', ref: 'Gramática, S. 218/12' },
  { re: /\ba\s+el\b/i, msg: 'a + el wird zu al.', ref: 'Gramática, S. 220/19' },
  { re: /\bde\s+el\b/i, msg: 'de + el wird zu del.', ref: 'Gramática, S. 218/13' },
  { re: /\b(es|son)\s+(en|cerca|lejos)\b/i, msg: 'Wo sich etwas befindet: estar (está/están), nicht ser.', ref: 'Gramática, S. 218/11' },
  { re: /\b(tengo|tiene|tienes|tenemos|tenéis|tienen)\s+de\s+\w+r\b/i, msg: '„müssen“ heißt tener que + Infinitiv.', ref: 'Gramática, S. 219/17' },
  { re: /\b(quieremos|quieréis|tienemos|tienéis|puedemos|puedéis|vienemos|prefieremos)\b/i, msg: 'Bei nosotros und vosotros gibt es keinen Stammwechsel (queremos, tenemos, podemos …).', ref: 'Gramática, S. 217/9 und 219/16' },
  { re: /\b(soy|es|eres)\s+\d+\s+años\b/i, msg: 'Alter wird mit tener angegeben: Tengo 16 años.', ref: 'Lehrbuch, Unidad 2' },
  { re: /\bváis\b/i, msg: 'vais schreibt man ohne Akzent.', ref: 'Gramática, S. 220/18' },
  { re: /\byo\s+(hace|haco)\b/i, msg: 'yo hago (nicht hace).', ref: 'Gramática, S. 220/20' },
];
