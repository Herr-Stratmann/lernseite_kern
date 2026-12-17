// Weitere Aufgaben je Station, geordnet nach Paso (Lernschritt):
//   1 Entender  – erkennen und zuordnen
//   2 Practicar – Formen bilden, Sätze bauen
//   3 Aplicar   – im Zusammenhang anwenden: Lückentexte, Fehler verbessern, umformen
//   4 Producir  – eigene (Teil-)Sätze schreiben
// Neue Typen:
//   match: { t:'match', q, pairs:[[links, rechts], …] }
//   order: { t:'order', w:'Wort|Wort|…', a:['Lösungssatz', …], de:'Bedeutung' }
//   cloze: { t:'cloze', title, text:'… {lösung|hinweis} …' }  (mehrere Lösungen mit / trennen)
//   fix:   { t:'fix', q:'fehlerhafter Satz', a:['korrigiert', …], e }
//   tr:    { t:'tr', q:'Ausgangssatz', how:'Anweisung', a:[…] }
//   write: { t:'write', q:'Schreibauftrag', need:[[regex, 'Hinweis'], …], min:Wörter, model:'Beispiel' }
//          (\\b in den Mustern wird als Wortgrenze mit Akzentbuchstaben gelesen, siehe needRe)

import { EX3 } from './exercises3.js';

export const EX2 = {
  numeros: [
    { p: 3, t: 'cloze', title: 'Números en frases', text: 'Tengo {dieciséis|16} años y mi hermano tiene {veintiuno|21}. Mi abuela tiene {ochenta y dos|82} años. En mi instituto hay {quinientos|500} alumnos. El bocadillo cuesta {cuatro|4} euros. Valencia está a {trescientos cincuenta|350} kilómetros de Madrid.' },
    { p: 3, t: 'fix', q: 'Mi primo tiene veinte y dos años.', a: ['Mi primo tiene veintidós años.'], e: '21–29 schreibt man in einem Wort.' },
    { p: 3, t: 'fix', q: 'En mi calle hay ciento casas.', a: ['En mi calle hay cien casas.'], e: 'Genau 100 = cien.' },
    { p: 4, t: 'write', q: 'Wie viele Schülerinnen und Schüler gibt es ungefähr an deiner Schule? Schreib die Zahl als Wort.', need: [['\\bhay\\b', 'Benutze hay.'], ['^[^0-9]*$', 'Schreib die Zahl als Wort (z. B. ochocientos), nicht als Ziffern.']], min: 6, model: 'En mi instituto hay ochocientos cincuenta alumnos.' },
  ],
  adjetivos: [
    { p: 1, t: 'match', q: 'Welche Form passt?', pairs: [['un parque', 'bonito'], ['una plaza', 'bonita'], ['dos museos', 'bonitos'], ['muchas calles', 'bonitas']] },
    { p: 2, t: 'order', w: 'Valencia|es|una|ciudad|muy|bonita', a: ['Valencia es una ciudad muy bonita'], de: 'Valencia ist eine sehr schöne Stadt.' },
    { p: 2, t: 'order', w: 'Vivo|en|un|pueblo|tranquilo', a: ['Vivo en un pueblo tranquilo'], de: 'Ich wohne in einem ruhigen Dorf.' },
    { p: 2, t: 'order', w: 'Mis|primos|son|muy|divertidos', a: ['Mis primos son muy divertidos'], de: 'Meine Cousins sind sehr lustig.' },
    { p: 3, t: 'cloze', title: 'Mi barrio', text: 'Mi barrio es {pequeño|pequeño} y {tranquilo|tranquilo}. Hay dos plazas muy {bonitas|bonito} y una catedral {antigua|antiguo}. Los bares son un poco {ruidosos|ruidoso}, pero las calles son {tranquilas|tranquilo}.' },
    { p: 3, t: 'fix', q: 'Tengo dos gatas muy tímidos.', a: ['Tengo dos gatas muy tímidas.'] },
    { p: 3, t: 'fix', q: 'Bilbao es una moderna ciudad.', a: ['Bilbao es una ciudad moderna.'], e: 'Das Adjektiv steht hinter dem Substantiv.' },
    { p: 3, t: 'fix', q: 'Las profesoras son jovenes.', a: ['Las profesoras son jóvenes.'] },
    { p: 3, t: 'tr', q: 'Mi hermano es simpático.', how: 'Setze in den Plural: Mis hermanos …', a: ['Mis hermanos son simpáticos.'] },
    { p: 3, t: 'tr', q: 'El museo es antiguo.', how: 'Ersetze el museo durch la catedral.', a: ['La catedral es antigua.'] },
    { p: 4, t: 'write', q: 'Beschreib deine Stadt oder dein Dorf mit zwei Adjektiven.', need: [['\\b(es|son)\\b', 'Benutze es oder son.']], min: 5, model: 'Mi pueblo es pequeño y muy tranquilo.' },
    { p: 4, t: 'write', q: 'Beschreib eine Person aus deiner Familie mit zwei Adjektiven.', need: [['\\b(es|son)\\b', 'Benutze es oder son.']], min: 5, model: 'Mi prima es muy divertida, pero un poco pesada.' },
  ],
  estar: [
    { p: 1, t: 'match', q: 'Ordne die Formen von estar zu.', pairs: [['yo', 'estoy'], ['tú', 'estás'], ['nosotros', 'estamos'], ['ellos', 'están']] },
    { p: 2, t: 'order', w: 'El|museo|está|cerca|del|parque', a: ['El museo está cerca del parque'], de: 'Das Museum ist in der Nähe des Parks.' },
    { p: 2, t: 'order', w: '¿Dónde|estás|ahora?', a: ['¿Dónde estás ahora?'], de: 'Wo bist du jetzt?' },
    { p: 3, t: 'cloze', title: 'Un mensaje', text: '¡Hola, Marta! Yo {estoy|estar} en Valencia con mis padres. Nosotros {estamos|estar} en casa de mi tía. Su casa {está|estar} cerca de la catedral. Y tú, ¿dónde {estás|estar}? ¿Tus abuelos {están|estar} en el pueblo?' },
    { p: 3, t: 'fix', q: 'Mis padres estan en Madrid.', a: ['Mis padres están en Madrid.'] },
    { p: 3, t: 'fix', q: 'Nosotros estáis en la piscina.', a: ['Nosotros estamos en la piscina.'] },
    { p: 3, t: 'tr', q: 'Estoy en el parque.', how: 'Schreib den Satz mit nosotros.', a: ['Estamos en el parque.', 'Nosotros estamos en el parque.'] },
    { p: 4, t: 'write', q: 'Wo bist du gerade? Schreib einen Satz mit estar.', need: [['\\best(oy|á|amos)\\b', 'Benutze eine Form von estar.']], min: 4, model: 'Ahora estoy en mi casa con mi hermana.' },
    { p: 4, t: 'write', q: 'Wo liegt deine Schule? Schreib einen Satz.', need: [['\\bestá\\b', 'Benutze está.']], min: 4, model: 'Mi instituto está cerca del centro.' },
  ],
  'ser-estar-hay': [
    { p: 1, t: 'match', q: 'Wann benutzt man was?', pairs: [['dass es etwas gibt', 'hay'], ['wo etwas Bestimmtes ist', 'estar'], ['wie etwas ist, Herkunft', 'ser']] },
    { p: 2, t: 'order', w: 'En|mi|barrio|hay|dos|cines', a: ['En mi barrio hay dos cines', 'Hay dos cines en mi barrio'], de: 'In meinem Viertel gibt es zwei Kinos.' },
    { p: 2, t: 'order', w: 'El|cine|está|en|la|plaza', a: ['El cine está en la plaza'], de: 'Das Kino ist am Platz.' },
    { p: 2, t: 'order', w: 'Mi|ciudad|es|grande|y|moderna', a: ['Mi ciudad es grande y moderna'], de: 'Meine Stadt ist groß und modern.' },
    { p: 3, t: 'cloze', title: 'Zaragoza', text: 'Vivo en Zaragoza. Zaragoza {es|ser, estar o hay} una ciudad grande. {Está|ser, estar o hay} en el norte de España. En el centro {hay|ser, estar o hay} una catedral muy famosa. La catedral {está|ser, estar o hay} en una plaza grande. En mi barrio no {hay|ser, estar o hay} cine, pero {hay|ser, estar o hay} muchos bares. Los bares {son|ser, estar o hay} muy divertidos.' },
    { p: 3, t: 'fix', q: 'Hay el estadio cerca del aeropuerto.', a: ['El estadio está cerca del aeropuerto.', 'Hay un estadio cerca del aeropuerto.'], e: 'Nach hay kein bestimmter Artikel.' },
    { p: 3, t: 'fix', q: 'El cine es en la plaza.', a: ['El cine está en la plaza.'] },
    { p: 3, t: 'fix', q: 'Mi abuela está de Málaga.', a: ['Mi abuela es de Málaga.'], e: 'Herkunft: ser de.' },
    { p: 4, t: 'write', q: 'Schreib zwei Sätze über deinen Ort: einen mit hay und einen mit está oder están.', need: [['\\bhay\\b', 'Benutze hay.'], ['\\bestán?\\b', 'Benutze está oder están.']], min: 8, model: 'En mi pueblo hay un parque bonito. El parque está cerca de mi casa.' },
  ],
  'mucho-poco': [
    { p: 1, t: 'match', q: 'Welche Form passt?', pairs: [['___ tráfico', 'mucho'], ['___ música', 'mucha'], ['___ coches', 'muchos'], ['___ tiendas', 'muchas']] },
    { p: 2, t: 'order', w: 'En|mi|pueblo|hay|pocos|bares', a: ['En mi pueblo hay pocos bares', 'Hay pocos bares en mi pueblo'], de: 'In meinem Dorf gibt es wenige Bars.' },
    { p: 2, t: 'order', w: 'Tengo|mucha|hambre', a: ['Tengo mucha hambre'], de: 'Ich habe großen Hunger.' },
    { p: 3, t: 'cloze', title: 'Mi barrio', text: 'En mi barrio hay {muchas|viele} tiendas y {muchos|viele} bares, pero hay {poco|wenig} tráfico. En el parque hay {pocos|wenige} turistas y {mucha|viel} vida.' },
    { p: 3, t: 'fix', q: 'Hay muchos tiendas en el centro.', a: ['Hay muchas tiendas en el centro.'] },
    { p: 3, t: 'fix', q: 'En mi pueblo hay poca bares.', a: ['En mi pueblo hay pocos bares.'] },
    { p: 4, t: 'write', q: 'Was gibt es in deinem Ort viel und was wenig? Schreib einen Satz mit mucho und poco (in der passenden Form).', need: [['\\bmuch[oa]s?\\b', 'Benutze mucho/-a/-os/-as.'], ['\\bpoc[oa]s?\\b', 'Benutze poco/-a/-os/-as.']], min: 7, model: 'En mi pueblo hay muchos parques, pero pocas tiendas.' },
  ],
  'del-al': [
    { p: 1, t: 'match', q: 'Ordne zu.', pairs: [['de + el', 'del'], ['a + el', 'al'], ['de + la', 'de la'], ['a + la', 'a la']] },
    { p: 2, t: 'order', w: 'El|kiosco|está|cerca|del|parque', a: ['El kiosco está cerca del parque'], de: 'Der Kiosk ist in der Nähe des Parks.' },
    { p: 2, t: 'order', w: 'Mañana|vamos|al|teatro', a: ['Mañana vamos al teatro', 'Vamos al teatro mañana'], de: 'Morgen gehen wir ins Theater.' },
    { p: 3, t: 'cloze', title: 'Los sábados', text: 'Los sábados voy {al|a + el} polideportivo con mi hermano. Después vamos {a la} piscina. El polideportivo está cerca {del|de + el} instituto y lejos {de la} plaza.' },
    { p: 3, t: 'fix', q: 'Voy a el cine con Diego.', a: ['Voy al cine con Diego.'] },
    { p: 3, t: 'fix', q: 'La biblioteca está cerca de el parque.', a: ['La biblioteca está cerca del parque.'] },
  ],
  posesivos: [
    { p: 1, t: 'match', q: 'Was passt zusammen?', pairs: [['mein Bruder', 'mi hermano'], ['meine Brüder', 'mis hermanos'], ['unsere Stadt', 'nuestra ciudad'], ['eure Eltern', 'vuestros padres'], ['ihre Katze (von Ana)', 'su gata']] },
    { p: 2, t: 'order', w: 'Nuestra|casa|está|cerca|del|parque', a: ['Nuestra casa está cerca del parque'], de: 'Unser Haus ist in der Nähe des Parks.' },
    { p: 2, t: 'order', w: '¿Cómo|se|llama|tu|hermana?', a: ['¿Cómo se llama tu hermana?'], de: 'Wie heißt deine Schwester?' },
    { p: 3, t: 'cloze', title: 'Una foto', text: 'Esta es una foto de la familia de Pablo. {Sus|seine} padres son muy simpáticos. {Su|seine} hermana Sara tiene un gato. Pablo y Sara: „{Nuestro|unser} gato es muy pesado.“ ¿Y vosotros? ¿Cómo se llama {vuestro|euer} gato?' },
    { p: 3, t: 'fix', q: 'Mis hermana se llama Sara.', a: ['Mi hermana se llama Sara.'] },
    { p: 3, t: 'fix', q: 'Nosotros vivimos con nuestros abuela.', a: ['Nosotros vivimos con nuestra abuela.'] },
    { p: 4, t: 'write', q: 'Stell eine Person aus deiner Familie in einem Satz vor (mit mi).', need: [['\\bmis?\\b', 'Benutze mi oder mis.']], min: 5, model: 'Mi tía se llama Eva y vive en Hamburgo.' },
  ],
  'e-ie': [
    { p: 1, t: 'match', q: 'Ordne die Verbformen zu.', pairs: [['yo', 'quiero'], ['nosotros', 'queremos'], ['ellas', 'prefieren'], ['tú', 'tienes'], ['vosotros', 'venís']] },
    { p: 2, t: 'order', w: '¿Quieres|un|bocadillo|de|jamón?', a: ['¿Quieres un bocadillo de jamón?'], de: 'Willst du ein Schinkenbrötchen?' },
    { p: 2, t: 'order', w: 'Mis|padres|prefieren|el|café', a: ['Mis padres prefieren el café'], de: 'Meine Eltern mögen lieber Kaffee.' },
    { p: 3, t: 'cloze', title: 'Un animal', text: 'Mi hermana y yo {tenemos|tener} un gato. Mi hermana {quiere|querer} un perro también, pero mis padres {prefieren|preferir} un gato. Mañana mis primos {vienen|venir} a casa. ¿Y tú? ¿{Tienes|tener} un animal?' },
    { p: 3, t: 'fix', q: 'Nosotros quieremos ir al cine.', a: ['Nosotros queremos ir al cine.'] },
    { p: 3, t: 'fix', q: 'Yo tieno dos hermanos.', a: ['Yo tengo dos hermanos.'] },
    { p: 3, t: 'fix', q: 'Mis amigos vengen a las seis.', a: ['Mis amigos vienen a las seis.'] },
    { p: 3, t: 'tr', q: 'Tengo un perro.', how: 'Schreib den Satz mit nosotros.', a: ['Tenemos un perro.', 'Nosotros tenemos un perro.'] },
    { p: 3, t: 'tr', q: 'Prefiero el queso.', how: 'Schreib den Satz mit ella.', a: ['Prefiere el queso.', 'Ella prefiere el queso.'] },
    { p: 4, t: 'write', q: 'Was möchtest du heute essen oder trinken? Schreib einen Satz mit quiero oder prefiero.', need: [['\\b(quiero|prefiero)\\b', 'Benutze quiero oder prefiero.']], min: 4, model: 'Quiero un bocadillo de queso y un refresco.' },
  ],
  'o-ue': [
    { p: 1, t: 'match', q: 'Ordne zu.', pairs: [['yo', 'puedo'], ['nosotros', 'podemos'], ['tú', 'pruebas'], ['las entradas', 'cuestan'], ['el café', 'cuesta']] },
    { p: 2, t: 'order', w: '¿Cuánto|cuesta|la|entrada?', a: ['¿Cuánto cuesta la entrada?'], de: 'Wie viel kostet die Eintrittskarte?' },
    { p: 2, t: 'order', w: 'Hoy|no|puedo|venir', a: ['Hoy no puedo venir', 'No puedo venir hoy'], de: 'Heute kann ich nicht kommen.' },
    { p: 3, t: 'cloze', title: 'En el bar', text: 'Diego {prueba|probar} los calamares. Lucía no {puede|poder} comer jamón. —¿Cuánto {cuestan|costar} las tapas? —Las tapas {cuestan|costar} tres euros. —Lucía, ¿{puedes|poder} probar el queso?' },
    { p: 3, t: 'fix', q: 'Nosotros puedemos ir a la piscina.', a: ['Nosotros podemos ir a la piscina.'] },
    { p: 3, t: 'fix', q: '¿Cuánto costa el bocadillo?', a: ['¿Cuánto cuesta el bocadillo?'] },
    { p: 3, t: 'tr', q: 'Puedo bailar.', how: 'Schreib den Satz mit vosotros.', a: ['Podéis bailar.', 'Vosotros podéis bailar.'] },
    { p: 4, t: 'write', q: 'Frag nach dem Preis von etwas, z. B. in der Bar oder im Kino.', need: [['¿\\s*cu[aá]nto', 'Beginne mit ¿Cuánto …'], ['\\bcuestan?\\b', 'Benutze cuesta oder cuestan.']], min: 3, model: '¿Cuánto cuesta un refresco de limón?' },
  ],
  modales: [
    { p: 1, t: 'match', q: 'Was bedeutet was?', pairs: [['Ich will …', 'Quiero …'], ['Ich kann …', 'Puedo …'], ['Ich muss …', 'Tengo que …']] },
    { p: 2, t: 'order', w: 'Tengo|que|hacer|los|deberes', a: ['Tengo que hacer los deberes'], de: 'Ich muss die Hausaufgaben machen.' },
    { p: 2, t: 'order', w: '¿Puedes|venir|a|las|seis?', a: ['¿Puedes venir a las seis?'], de: 'Kannst du um sechs kommen?' },
    { p: 2, t: 'order', w: 'Mi|hermano|quiere|ir|al|concierto', a: ['Mi hermano quiere ir al concierto'], de: 'Mein Bruder will zum Konzert gehen.' },
    { p: 3, t: 'cloze', title: 'Una nota', text: 'Hoy no {puedo|poder} ir a la piscina porque {tengo que|tener que} estudiar. Mi hermana {quiere|querer} bailar en el festival, pero {tiene que|tener que} hacer los deberes. ¿{Podemos|poder, nosotros} ir a la piscina mañana?' },
    { p: 3, t: 'fix', q: 'Tengo de estudiar.', a: ['Tengo que estudiar.'] },
    { p: 3, t: 'fix', q: 'Puedo a bailar muy bien.', a: ['Puedo bailar muy bien.'] },
    { p: 3, t: 'fix', q: 'Quiero voy al cine.', a: ['Quiero ir al cine.'] },
    { p: 3, t: 'tr', q: 'Estudio.', how: 'Sag, dass du lernen musst (tener que).', a: ['Tengo que estudiar.'] },
    { p: 4, t: 'write', q: 'Was musst du heute noch machen? Schreib einen Satz mit tengo que.', need: [['\\btengo que \\S*(ar|er|ir|ír)\\b', 'Benutze tengo que + Infinitiv.']], min: 4, model: 'Hoy tengo que hacer los deberes de inglés.' },
    { p: 4, t: 'write', q: 'Was kannst du gut? Schreib einen Satz mit puedo.', need: [['\\bpuedo \\S*(ar|er|ir|ír)\\b', 'Benutze puedo + Infinitiv.']], min: 3, model: 'Puedo cantar y bailar muy bien.' },
  ],
  ir: [
    { p: 1, t: 'match', q: 'Ordne die Formen von ir zu.', pairs: [['yo', 'voy'], ['tú', 'vas'], ['nosotros', 'vamos'], ['vosotros', 'vais'], ['ellos', 'van']] },
    { p: 2, t: 'order', w: '¿Adónde|vas|después|de|las|clases?', a: ['¿Adónde vas después de las clases?'], de: 'Wohin gehst du nach dem Unterricht?' },
    { p: 2, t: 'order', w: 'Mis|primos|van|a|la|feria', a: ['Mis primos van a la feria'], de: 'Meine Cousins gehen auf den Jahrmarkt.' },
    { p: 3, t: 'cloze', title: 'Nuestra semana', text: 'Normalmente {voy|ir} al gimnasio. Mi hermano {va|ir} a la biblioteca. Los sábados mis padres y yo {vamos|ir} al centro. ¿Y vosotros? ¿Adónde {vais|ir}?' },
    { p: 3, t: 'fix', q: 'Mis amigos vais al cine.', a: ['Mis amigos van al cine.'] },
    { p: 3, t: 'fix', q: 'Nosotros vamos a el teatro.', a: ['Nosotros vamos al teatro.'] },
    { p: 4, t: 'write', q: 'Wohin gehst du manchmal in deiner Freizeit? Schreib einen Satz mit voy a oder voy al.', need: [['\\bvoy (a|al)\\b', 'Benutze voy a / voy al.']], min: 4, model: 'A veces voy al cine con mi prima.' },
  ],
  hacer: [
    { p: 1, t: 'match', q: 'Ordne zu.', pairs: [['salir (yo)', 'salgo'], ['poner (yo)', 'pongo'], ['traer (yo)', 'traigo'], ['hacer (yo)', 'hago'], ['hacer (nosotros)', 'hacemos']] },
    { p: 2, t: 'order', w: '¿Qué|haces|en|tu|tiempo|libre?', a: ['¿Qué haces en tu tiempo libre?'], de: 'Was machst du in deiner Freizeit?' },
    { p: 2, t: 'order', w: 'Yo|pongo|la|mesa', a: ['Yo pongo la mesa'], de: 'Ich decke den Tisch.' },
    { p: 3, t: 'cloze', title: 'Por la tarde', text: 'Por la tarde {hago|hacer} los deberes. Después {salgo|salir} con mis amigos. Mis amigos {hacen|hacer} deporte, pero yo prefiero leer. Para la fiesta de mi hermana yo {traigo|traer} los refrescos.' },
    { p: 3, t: 'fix', q: 'Yo hace deporte.', a: ['Yo hago deporte.'] },
    { p: 3, t: 'fix', q: 'Yo salo con mis amigos.', a: ['Yo salgo con mis amigos.'] },
    { p: 4, t: 'write', q: 'Was machst du normalerweise am Nachmittag? Schreib einen Satz mit hago oder salgo.', need: [['\\b(hago|salgo)\\b', 'Benutze hago oder salgo.']], min: 4, model: 'Normalmente hago deporte o salgo con mis amigos.' },
  ],
  'c-qu': [
    { p: 1, t: 'match', q: 'Wie spricht man es aus?', pairs: [['ca', '[k]'], ['ce', '[θ]'], ['qui', '[k] (u stumm)'], ['ci', '[θ]'], ['co', '[k]']] },
    { p: 3, t: 'cloze', title: 'c oder qu?', text: '{c|c/qu}ine – par{qu|c/qu}e – {qu|c/qu}eso – {c|c/qu}entro – {c|c/qu}asa – ¿{c|c/qu}uánto? – tran{qu|c/qu}ilo – {c|c/qu}oche' },
    { p: 3, t: 'fix', q: 'Mi barrio es muy tranqilo.', a: ['Mi barrio es muy tranquilo.'] },
    { p: 3, t: 'fix', q: 'Kiero un bocadillo de keso.', a: ['Quiero un bocadillo de queso.'] },
  ],
};

// ---------------------------------------------------------------------------
// Formate nach dem Vorbild des Cuaderno (eigene Inhalte):
//   forma:  „Formula frases“ – Bausteine, kursive Wörter müssen angepasst werden
//           { t:'forma', w:'hay / tiendas / *mucho* / en mi barrio', a:[…], de }
//   kasten: Satzbaukasten – Person wählen, Verbform schreiben, Ziel wählen
//           { t:'kasten', verb, subj:[[Person, Form], …], mid, dest:[[Ziel, Verbindungswort], …], n }
//           erwartet wird: Form + (mid) + Verbindungswort, ein vorangestelltes „no“ ist erlaubt
//   cloze mit bank:true zeigt die Lösungen als Wortkasten (leichtere Stufe)
const CUADERNO = {
  numeros: [
    { p: 3, t: 'forma', w: 'mi abuelo / tener / *75* / años', a: ['Mi abuelo tiene setenta y cinco años.'], de: 'Zahl als Wort' },
    { p: 3, t: 'forma', w: 'en mi clase / hay / *28* / alumnos', a: ['En mi clase hay veintiocho alumnos.', 'Hay veintiocho alumnos en mi clase.'] },
    { p: 3, t: 'forma', w: 'la bici / costar / *150* / euros', a: ['La bici cuesta ciento cincuenta euros.'] },
  ],
  adjetivos: [
    { p: 2, t: 'forma', w: 'las playas de Valencia / ser / *bonito*', a: ['Las playas de Valencia son bonitas.'] },
    { p: 2, t: 'forma', w: 'mi barrio / ser / *tranquilo* / y / *verde*', a: ['Mi barrio es tranquilo y verde.'] },
    { p: 3, t: 'forma', w: 'en el centro / hay / calles / *antiguo*', a: ['En el centro hay calles antiguas.', 'Hay calles antiguas en el centro.'] },
    { p: 3, t: 'cloze', bank: true, title: 'Mi prima Lucía', text: 'Mi prima Lucía es {simpática|sympathisch} y muy {divertida|lustig}. Su hermano Leo es un poco {tímido|schüchtern}. Sus padres son {altos|groß} y {deportistas|sportlich}.' },
  ],
  estar: [
    { p: 2, t: 'forma', w: 'la estación / *estar* / cerca de / el centro', a: ['La estación está cerca del centro.'] },
    { p: 2, t: 'forma', w: '¿dónde / *estar* [vosotros]?', a: ['¿Dónde estáis?', '¿Dónde estáis vosotros?', '¿Vosotros dónde estáis?'] },
    { p: 2, t: 'kasten', verb: 'estar', subj: [['Yo', 'estoy'], ['Tú', 'estás'], ['Mi padre', 'está'], ['Nosotros', 'estamos'], ['Vosotras', 'estáis'], ['Mis amigos', 'están']], mid: 'en', dest: [['casa', ''], ['el parque', ''], ['la piscina', ''], ['el centro', '']], n: 4, show: 'en' },
  ],
  'ser-estar-hay': [
    { p: 2, t: 'forma', w: 'en / mi calle / *ser, estar o hay* / una panadería', a: ['En mi calle hay una panadería.', 'Hay una panadería en mi calle.'] },
    { p: 2, t: 'forma', w: 'la panadería / *ser, estar o hay* / al lado de / el bar', a: ['La panadería está al lado del bar.'] },
    { p: 3, t: 'cloze', bank: true, title: 'Mi pueblo', text: 'Mi pueblo {es|?} pequeño y tranquilo. {Está|?} cerca de Granada. En el pueblo {hay|?} una plaza con muchos árboles. La plaza {es|?} muy bonita. El instituto {está|?} en Granada.' },
  ],
  'mucho-poco': [
    { p: 2, t: 'forma', w: 'hay / tiendas / *mucho* / en mi barrio', a: ['En mi barrio hay muchas tiendas.', 'Hay muchas tiendas en mi barrio.'] },
    { p: 2, t: 'forma', w: 'en mi pueblo / hay / *poco* / tráfico', a: ['En mi pueblo hay poco tráfico.', 'Hay poco tráfico en mi pueblo.'] },
    { p: 2, t: 'forma', w: 'Sevilla / tener / parques / *mucho*', a: ['Sevilla tiene muchos parques.'] },
    { p: 3, t: 'forma', w: 'en las calles / no / hay / gente / *mucho*', a: ['En las calles no hay mucha gente.', 'No hay mucha gente en las calles.'] },
    { p: 3, t: 'forma', w: 'mi barrio / tener / zonas verdes / *poco*', a: ['Mi barrio tiene pocas zonas verdes.'] },
  ],
  'del-al': [
    { p: 2, t: 'kasten', verb: 'estar cerca de', subj: [['El museo', 'está'], ['Mi casa', 'está'], ['Las tiendas', 'están'], ['Los bares', 'están']], mid: 'cerca', dest: [['parque', 'del'], ['plaza', 'de la'], ['estación', 'de la'], ['centro', 'del'], ['mercado', 'del']], n: 4 },
    { p: 2, t: 'forma', w: 'el bar / estar / al lado de / el cine', a: ['El bar está al lado del cine.'] },
    { p: 3, t: 'forma', w: 'nosotros / ir / a / el mercado / y / a / la playa', a: ['Vamos al mercado y a la playa.', 'Nosotros vamos al mercado y a la playa.'] },
  ],
  posesivos: [
    { p: 2, t: 'forma', w: '*mi* / hermanas / ser / *simpático*', a: ['Mis hermanas son simpáticas.'] },
    { p: 2, t: 'forma', w: '*nuestro* / casa / estar / en el centro', a: ['Nuestra casa está en el centro.'] },
    { p: 3, t: 'cloze', bank: true, title: 'El árbol de familia', text: 'Hola, soy Nico. Ana y Pedro son {mis|meine} padres. Ana tiene un hermano, Tomás. Tomás es {mi|mein} tío. {Su|seine} mujer se llama Elena. Tomás y Elena tienen dos hijos: {sus|ihre} hijos son {mis|meine} primos. Mi hermana y yo vamos mucho a {su|ihr} casa.' },
  ],
  'e-ie': [
    { p: 2, t: 'forma', w: 'mi hermana / *preferir* / el cine', a: ['Mi hermana prefiere el cine.'] },
    { p: 2, t: 'forma', w: '¿*querer* [tú] / ir / a / el parque?', a: ['¿Quieres ir al parque?', '¿Tú quieres ir al parque?'] },
    { p: 2, t: 'forma', w: 'nosotros / no / *entender* / la pregunta', a: ['No entendemos la pregunta.', 'Nosotros no entendemos la pregunta.'] },
    { p: 2, t: 'kasten', verb: 'preferir', subj: [['Yo', 'prefiero'], ['Tú', 'prefieres'], ['Mi madre', 'prefiere'], ['Nosotros', 'preferimos'], ['Vosotros', 'preferís'], ['Mis primos', 'prefieren']], dest: [['el fútbol', ''], ['la música', ''], ['los videojuegos', ''], ['el cine', '']], n: 4 },
    { p: 3, t: 'forma', w: 'la clase de español / *empezar* / a las nueve', a: ['La clase de español empieza a las nueve.'] },
  ],
  'o-ue': [
    { p: 2, t: 'forma', w: 'el bocadillo / *costar* / tres euros', a: ['El bocadillo cuesta tres euros.'] },
    { p: 2, t: 'forma', w: '¿*poder* [yo] / ir / a / el baño?', a: ['¿Puedo ir al baño?'] },
    { p: 2, t: 'forma', w: 'mis primos / *volver* / el domingo', a: ['Mis primos vuelven el domingo.', 'El domingo vuelven mis primos.', 'El domingo mis primos vuelven.'] },
    { p: 2, t: 'kasten', verb: 'poder', subj: [['Yo', 'puedo'], ['Tú', 'puedes'], ['Mi hermano', 'puede'], ['Nosotras', 'podemos'], ['Vosotros', 'podéis'], ['Mis padres', 'pueden']], dest: [['jugar al fútbol', ''], ['ir a la playa', ''], ['comer en casa', ''], ['hacer los deberes', '']], n: 4 },
    { p: 3, t: 'forma', w: '¿*dormir* [vosotros] / en casa de los abuelos?', a: ['¿Dormís en casa de los abuelos?', '¿Vosotros dormís en casa de los abuelos?'] },
  ],
  modales: [
    { p: 2, t: 'kasten', verb: 'tener que', subj: [['Yo', 'tengo que'], ['Tú', 'tienes que'], ['Mi hermana', 'tiene que'], ['Nosotros', 'tenemos que'], ['Vosotras', 'tenéis que'], ['Mis amigos', 'tienen que']], dest: [['estudiar', ''], ['ayudar en casa', ''], ['ir al médico', ''], ['ordenar la habitación', '']], n: 4 },
    { p: 3, t: 'forma', w: 'hoy / *tener que* [yo] / estudiar / para el examen', a: ['Hoy tengo que estudiar para el examen.', 'Tengo que estudiar para el examen hoy.'] },
    { p: 3, t: 'forma', w: 'mi hermano / no / *poder* / salir / hoy', a: ['Mi hermano no puede salir hoy.', 'Hoy mi hermano no puede salir.'] },
  ],
  ir: [
    { p: 2, t: 'kasten', verb: 'ir', subj: [['Yo', 'voy'], ['Tú', 'vas'], ['Mi hermana', 'va'], ['Nosotros', 'vamos'], ['Vosotros', 'vais'], ['Mis padres', 'van']], dest: [['cine', 'al'], ['piscina', 'a la'], ['estadio', 'al'], ['playa', 'a la'], ['mercado', 'al'], ['biblioteca', 'a la']], n: 5 },
    { p: 2, t: 'forma', w: '¿adónde / *ir* [tú] / después de clase?', a: ['¿Adónde vas después de clase?', '¿Tú adónde vas después de clase?', '¿Adónde vas tú después de clase?'] },
    { p: 3, t: 'forma', w: 'mis abuelos / *ir* / a / el pueblo / en verano', a: ['Mis abuelos van al pueblo en verano.', 'En verano mis abuelos van al pueblo.'] },
  ],
  hacer: [
    { p: 2, t: 'forma', w: '¿qué / *hacer* [tú] / el sábado?', a: ['¿Qué haces el sábado?', '¿Qué haces tú el sábado?'] },
    { p: 2, t: 'forma', w: 'yo / *hacer* / los deberes / en la cocina', a: ['Hago los deberes en la cocina.', 'Yo hago los deberes en la cocina.'] },
    { p: 2, t: 'forma', w: 'yo / *salir* / con mis amigos / el viernes', a: ['Salgo con mis amigos el viernes.', 'Yo salgo con mis amigos el viernes.', 'El viernes salgo con mis amigos.'] },
    { p: 3, t: 'forma', w: '¿*hacer* [vosotros] / deporte / en el instituto?', a: ['¿Hacéis deporte en el instituto?', '¿Vosotros hacéis deporte en el instituto?'] },
  ],
  'c-qu': [
    { p: 2, t: 'gap', q: 'Ergänze c oder qu: par___e', a: ['qu'] },
    { p: 2, t: 'gap', q: 'Ergänze c oder qu: ___ine', a: ['c'] },
    { p: 2, t: 'gap', q: 'Ergänze c oder qu: ___ueso', a: ['qu'] },
    { p: 2, t: 'gap', q: 'Ergänze c oder qu: ___asa', a: ['c'] },
    { p: 2, t: 'gap', q: 'Ergänze c oder qu: bus___o', a: ['c'] },
    { p: 2, t: 'gap', q: 'Ergänze c oder qu: ___iero', a: ['qu'] },
    { p: 2, t: 'gap', q: 'Ergänze c oder qu: ___uatro', a: ['c'] },
    { p: 2, t: 'gap', q: 'Ergänze c oder qu: es___ina', a: ['qu'] },
  ],
};
for (const [k, list] of Object.entries(CUADERNO)) (EX2[k] ||= []).push(...list);

// zusätzliche Aufgaben für Paso 1 (Zuordnen) und Paso 4 (selbst formulieren)
const MORE = {
  numeros: [
    { p: 4, t: 'write', q: 'Was kostet etwas, das du gern isst oder trinkst? Schreib einen ganzen spanischen Satz mit cuesta/cuestan; den Preis schreibst du als Wort.', need: [['\\bcuesta|cuestan\\b', 'Benutze cuesta oder cuestan.'], ['^[^0-9]*$', 'Schreib die Zahl als Wort.']], min: 5, model: 'Un bocadillo de queso cuesta tres euros.' },
    { p: 4, t: 'write', q: 'Wie weit ist deine Stadt von einer anderen Stadt entfernt? Schreib einen ganzen spanischen Satz mit kilómetros; die Zahl schreibst du als Wort.', need: [['\\bkilómetros?|kilometros?\\b', 'Benutze das Wort kilómetros in deinem Satz.'], ['^[^0-9]*$', 'Schreib die Zahl als Wort.']], min: 6, model: 'Mi pueblo está a doscientos kilómetros de Berlín.' },
  ],
  adjetivos: [
    { p: 4, t: 'write', q: 'Beschreib zwei Dinge in deinem Zimmer oder deiner Straße mit passenden Adjektiven (einmal Plural).', need: [['\\bson\\b', 'Benutze für den Plural son.']], min: 6, model: 'Mi calle es tranquila. Las casas son antiguas y bonitas.' },
  ],
  estar: [
    { p: 1, t: 'match', q: 'Wer ist wo? Ordne die passende Form zu.', pairs: [['Mis padres ___ en casa.', 'están'], ['¿Dónde ___ tú?', 'estás'], ['Nosotras ___ en la plaza.', 'estamos'], ['Yo ___ en el parque.', 'estoy'], ['¿___ vosotros en el bar?', 'Estáis']] },
    { p: 4, t: 'write', q: 'Wo sind gerade zwei Personen aus deiner Familie? Schreib einen Satz.', need: [['\\bestá|están\\b', 'Benutze está oder están.']], min: 5, model: 'Mi madre está en el trabajo y mi hermano está en el instituto.' },
  ],
  'ser-estar-hay': [
    { p: 4, t: 'write', q: 'Beschreib einen Platz oder Park in deinem Ort: Wie ist er, wo ist er, was gibt es dort?', need: [['\\b(es|son)\\b', 'Sag mit es, wie er ist.'], ['\\b(está|están)\\b', 'Sag mit está, wo er ist.'], ['\\bhay\\b', 'Sag mit hay, was es dort gibt.']], min: 12, model: 'El parque es grande y verde. Está cerca de la estación. Allí hay un lago y muchos árboles.' },
    { p: 4, t: 'write', q: 'Was gibt es in deiner Straße nicht? Schreib einen Satz mit no hay.', need: [['\\bno hay\\b', 'Benutze no hay.']], min: 4, model: 'En mi calle no hay tiendas.' },
  ],
  'mucho-poco': [
    { p: 4, t: 'write', q: 'Was machst du viel, was wenig? Schreib einen Satz mit mucho als Adverb (ohne Endung).', need: [['\\bmucho\\b', 'Benutze mucho.']], min: 4, model: 'Estudio mucho, pero leo poco.' },
  ],
  'del-al': [
    { p: 4, t: 'write', q: 'Wo liegt dein Lieblingsort? Benutze cerca del / de la oder al lado del / de la.', need: [['\\b(del|de la)\\b', 'Benutze del oder de la.']], min: 6, model: 'Mi lugar favorito es el parque. Está al lado del río.' },
    { p: 4, t: 'write', q: 'Wohin gehst du nach der Schule? Schreib einen Satz mit al oder a la.', need: [['\\b(al|a la)\\b', 'Benutze al oder a la.']], min: 4, model: 'Después de clase voy al polideportivo.' },
  ],
  posesivos: [
    { p: 4, t: 'write', q: 'Stell zwei Personen aus deiner Familie vor. Benutze mi/mis und su/sus.', need: [['\\bmis?\\b', 'Benutze mi oder mis.'], ['\\bsus?\\b', 'Benutze su oder sus.']], min: 8, model: 'Mi tía se llama Eva. Sus hijos son mis primos Tim y Lara.' },
    { p: 4, t: 'write', q: 'Beschreib etwas, das euch gehört (Familie oder Klasse). Benutze nuestro/nuestra.', need: [['\\bnuestr[oa]s?\\b', 'Benutze nuestro, nuestra, nuestros oder nuestras.']], min: 5, model: 'Nuestra casa es pequeña, pero nuestro jardín es grande.' },
  ],
  'e-ie': [
    { p: 1, t: 'match', q: 'Welche Form gehört zu welcher Person?', pairs: [['yo', 'quiero'], ['tú', 'prefieres'], ['ella', 'empieza'], ['nosotros', 'queremos'], ['ellos', 'entienden']] },
    { p: 4, t: 'write', q: 'Was möchtest du am Wochenende machen? Schreib einen Satz mit quiero.', need: [['\\bquiero\\b', 'Benutze quiero.']], min: 4, model: 'Quiero ir a la piscina con mi hermana.' },
    { p: 4, t: 'write', q: 'Was ist dir lieber? Schreib einen Satz mit prefiero.', need: [['\\bprefiero\\b', 'Benutze prefiero.']], min: 4, model: 'Prefiero el baloncesto al fútbol.' },
  ],
  'o-ue': [
    { p: 1, t: 'match', q: 'Welche Form gehört zu welcher Person?', pairs: [['yo', 'puedo'], ['tú', 'vuelves'], ['él', 'cuesta'], ['nosotras', 'podemos'], ['ellas', 'duermen']] },
    { p: 4, t: 'write', q: 'Was kannst du gut? Schreib einen Satz mit puedo.', need: [['\\bpuedo\\b', 'Benutze puedo.']], min: 4, model: 'Puedo tocar la guitarra un poco.' },
    { p: 4, t: 'write', q: 'Was kostet etwas in der Schulcafeteria? Schreib einen Satz mit cuesta oder cuestan.', need: [['\\bcuesta|cuestan\\b', 'Benutze cuesta oder cuestan.']], min: 4, model: 'Un zumo cuesta un euro y cincuenta.' },
  ],
  modales: [
  ],
  ir: [
    { p: 1, t: 'match', q: 'Welche Form gehört zu welcher Person?', pairs: [['yo', 'voy'], ['tú', 'vas'], ['mi hermano', 'va'], ['vosotros', 'vais'], ['mis padres', 'van']] },
    { p: 4, t: 'write', q: 'Wohin gehen du und deine Freunde gern? Schreib einen Satz mit vamos.', need: [['\\bvamos\\b', 'Benutze vamos.']], min: 4, model: 'Mis amigos y yo vamos mucho al cine.' },
    { p: 4, t: 'write', q: 'Frag eine Person, wohin sie heute geht.', need: [['\\badónde|adonde\\b', 'Benutze adónde.'], ['\\bvas\\b', 'Benutze vas.']], min: 3, model: '¿Adónde vas hoy?' },
  ],
  hacer: [
    { p: 1, t: 'match', q: 'Welche Form passt?', pairs: [['yo (hacer)', 'hago'], ['yo (salir)', 'salgo'], ['tú (hacer)', 'haces'], ['nosotros (hacer)', 'hacemos'], ['yo (poner)', 'pongo']] },
    { p: 4, t: 'write', q: 'Was machst du nach der Schule? Schreib einen Satz mit hago.', need: [['\\bhago\\b', 'Benutze hago.']], min: 4, model: 'Después de clase hago los deberes.' },
    { p: 4, t: 'write', q: 'Frag eine Person, was sie am Sonntag macht.', need: [['\\bhaces\\b', 'Benutze haces.']], min: 3, model: '¿Qué haces el domingo?' },
  ],
  'c-qu': [
    { p: 4, t: 'write', q: 'Schreib einen Satz mit zwei Wörtern, in denen qu vorkommt (z. B. parque, queso, quiero).', need: [['qu.*qu', 'Es fehlen Wörter mit qu.']], min: 4, model: 'Quiero comer un bocadillo de queso en el parque.' },
    { p: 4, t: 'write', q: 'Schreib einen Satz mit zwei Wörtern mit ca, co oder cu (z. B. casa, comer, cuatro).', need: [['\\b\\w*c[aou]\\w*\\b.*\\b\\w*c[aou]\\w*\\b', 'Es fehlen Wörter mit ca, co oder cu.']], min: 4, model: 'Mi casa está cerca del colegio.' },
  ],
};
for (const [k, list] of Object.entries(MORE)) (EX2[k] ||= []).push(...list);
for (const [k, list] of Object.entries(EX3)) (EX2[k] ||= []).push(...list);

const B = '(?:(?<![\\p{L}\\p{N}])(?=[\\p{L}\\p{N}])|(?<=[\\p{L}\\p{N}])(?![\\p{L}\\p{N}]))';
/** Regex für write-Aufgaben: \\b berücksichtigt auch á, é, ñ … */
export const needRe = (src) => new RegExp(src.replaceAll('\\b', B), 'iu');
