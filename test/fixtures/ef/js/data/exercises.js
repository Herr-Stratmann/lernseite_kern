// Übungen zu Wortschatz und Grammatik. Alle Sätze sind eigene Einzelsätze mit Wortschatz aus Unidad 1 und 2.
// Typen:
//   gap: { t:'gap', q:'Satz mit ___', h:'Hinweis', a:['Lösung', 'Alternative'], e:'Erklärung (optional)' }
//   mc:  { t:'mc', q:'Frage', o:['richtig', 'falsch', …], e:'…' }   → die ERSTE Option ist richtig (wird gemischt)
//   tab: { t:'tab', verb:'querer', a:[6 Formen] }                      → Konjugationstabelle

export const PERSONS = ['yo', 'tú', 'él / ella', 'nosotros/-as', 'vosotros/-as', 'ellos / ellas'];

export const EX = {
  adjetivos: [
    { t: 'gap', q: 'Mi barrio es muy ___.', h: 'tranquilo', a: ['tranquilo'] },
    { t: 'gap', q: 'La catedral es muy ___.', h: 'antiguo', a: ['antigua'], e: 'la catedral ist feminin → antigua.' },
    { t: 'gap', q: 'En el centro hay museos muy ___.', h: 'interesante', a: ['interesantes'], e: 'Plural: interesante + s.' },
    { t: 'gap', q: 'Las calles del centro histórico son ___.', h: 'bonito', a: ['bonitas'] },
    { t: 'gap', q: 'Mis primos son muy ___.', h: 'divertido', a: ['divertidos'] },
    { t: 'gap', q: 'Tengo dos gatas muy ___.', h: 'tímido', a: ['tímidas'] },
    { t: 'gap', q: 'Bilbao tiene un museo muy ___.', h: 'moderno', a: ['moderno'] },
    { t: 'gap', q: 'Mi profesora de español es ___.', h: 'joven', a: ['joven'], e: 'Adjektive auf Konsonant haben für m. und f. dieselbe Form.' },
    { t: 'gap', q: 'Los profesores de mi instituto son ___.', h: 'joven', a: ['jóvenes'], e: 'Plural von joven: jóvenes (mit Akzent!).' },
    { t: 'gap', q: 'Cerca de mi casa hay dos parques ___.', h: 'grande', a: ['grandes'] },
    { t: 'gap', q: 'Zaragoza es una ciudad ___.', h: 'grande', a: ['grande'], e: 'Adjektive auf -e haben für m. und f. dieselbe Form.' },
    { t: 'mc', q: 'Welche Stellung ist richtig?', o: ['un pueblo tranquilo', 'un tranquilo pueblo'], e: 'Das Adjektiv steht meistens hinter dem Substantiv.' },
    { t: 'mc', q: 'Las tapas del bar son muy ___.', o: ['buenas', 'buenos', 'buena', 'bueno'] },
    { t: 'mc', q: 'Mi hermano es un poco ___.', o: ['pesado', 'pesada', 'pesados', 'pesadas'] },
    { t: 'mc', q: 'Valencia y Málaga son ciudades ___.', o: ['turísticas', 'turísticos', 'turística', 'turístico'] },
    { t: 'mc', q: 'Mis abuelos son muy ___.', o: ['simpáticos', 'simpáticas', 'simpático', 'simpática'] },
  ],
  estar: [
    { t: 'tab', verb: 'estar', a: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'] },
    { t: 'gap', q: '¿Dónde ___?', h: 'estar, tú', a: ['estás'] },
    { t: 'gap', q: 'Mis padres ___ en Madrid.', h: 'estar', a: ['están'] },
    { t: 'gap', q: 'Yo ___ en la biblioteca con Diego.', h: 'estar', a: ['estoy'] },
    { t: 'gap', q: 'Lucía y yo ___ en la piscina.', h: 'estar', a: ['estamos'] },
    { t: 'gap', q: 'Chicos, ¿___ en el centro?', h: 'estar, vosotros', a: ['estáis'] },
    { t: 'gap', q: 'El aeropuerto ___ lejos de la ciudad.', h: 'estar', a: ['está'] },
    { t: 'gap', q: 'Las Islas Canarias ___ cerca de África.', h: 'estar', a: ['están'] },
    { t: 'mc', q: '¿Dónde está el museo? – ___ en la plaza.', o: ['Está', 'Es', 'Hay', 'Están'] },
    { t: 'mc', q: 'Welche Form ist richtig geschrieben?', o: ['estáis', 'estais', 'éstais'] },
    { t: 'mc', q: 'Mi gata ___ en la terraza.', o: ['está', 'estás', 'es', 'hay'] },
  ],
  'ser-estar-hay': [
    { t: 'mc', q: 'En mi barrio ___ dos cines.', o: ['hay', 'están', 'son'], e: 'Dass es etwas gibt → hay.' },
    { t: 'mc', q: 'El cine ___ cerca del parque.', o: ['está', 'hay', 'es'], e: 'Wo sich etwas Bestimmtes befindet → estar.' },
    { t: 'mc', q: 'Mi ciudad ___ grande y moderna.', o: ['es', 'está', 'hay'], e: 'Wie etwas ist → ser.' },
    { t: 'mc', q: '___ un bar muy bueno en la plaza.', o: ['Hay', 'Está', 'Es'] },
    { t: 'mc', q: 'El bar Sol ___ en la plaza.', o: ['está', 'hay', 'es'] },
    { t: 'mc', q: 'Mis abuelos ___ muy simpáticos.', o: ['son', 'están', 'hay'] },
    { t: 'mc', q: 'En el centro ___ mucho tráfico.', o: ['hay', 'está', 'es'] },
    { t: 'mc', q: 'La biblioteca ___ cerca del instituto.', o: ['está', 'hay', 'es'] },
    { t: 'mc', q: '¿Dónde ___ los chicos? – En el polideportivo.', o: ['están', 'hay', 'son'] },
    { t: 'mc', q: 'Zaragoza ___ una ciudad muy bonita.', o: ['es', 'está', 'hay'] },
    { t: 'mc', q: 'En mi pueblo no ___ cine.', o: ['hay', 'está', 'es'] },
    { t: 'mc', q: 'Welcher Satz ist falsch?', o: ['Hay el museo en el centro.', 'El museo está en el centro.', 'Hay un museo en el centro.'], e: 'Nach hay steht nie el, la, los, las.' },
    { t: 'gap', q: 'Yo ___ de Colonia, pero vivo en Valencia.', h: 'ser', a: ['soy'] },
    { t: 'gap', q: 'En mi calle ___ muchas tiendas.', h: 'ser, estar oder hay', a: ['hay'] },
    { t: 'gap', q: 'El estadio ___ lejos del centro.', h: 'ser, estar oder hay', a: ['está'] },
    { t: 'gap', q: 'Mi hermana ___ muy inteligente.', h: 'ser, estar oder hay', a: ['es'] },
  ],
  'mucho-poco': [
    { t: 'gap', q: 'En mi pueblo hay ___ coches.', h: 'wenige', a: ['pocos'] },
    { t: 'gap', q: 'En el centro hay ___ bares.', h: 'viele', a: ['muchos'] },
    { t: 'gap', q: 'En la ciudad hay ___ tráfico.', h: 'viel', a: ['mucho'] },
    { t: 'gap', q: 'En mi barrio hay ___ plazas.', h: 'wenige', a: ['pocas'] },
    { t: 'gap', q: 'Tengo ___ tiempo libre.', h: 'wenig', a: ['poco'] },
    { t: 'gap', q: 'Mi hermano tiene ___ amigas.', h: 'viele', a: ['muchas'] },
    { t: 'gap', q: 'En el festival hay ___ música.', h: 'viel', a: ['mucha'] },
    { t: 'gap', q: 'En el centro comercial hay ___ tiendas de ropa.', h: 'viele', a: ['muchas'] },
    { t: 'mc', q: 'En Bilbao hay ___ museos.', o: ['muchos', 'muchas', 'mucho', 'mucha'] },
    { t: 'mc', q: 'El pádel mola ___.', o: ['mucho', 'mucha', 'muchos'], e: 'Nach dem Verb, ohne Substantiv: mucho bleibt unverändert.' },
    { t: 'mc', q: 'En mi pueblo hay ___ actividades para jóvenes.', o: ['pocas', 'pocos', 'poca', 'poco'] },
    { t: 'mc', q: 'Hoy hay ___ conciertos en el centro cultural.', o: ['muchos', 'mucho', 'muchas'] },
  ],
  'del-al': [
    { t: 'mc', q: 'El kiosco está cerca ___ parque.', o: ['del', 'de el', 'de la', 'al'] },
    { t: 'mc', q: 'Vamos ___ cine.', o: ['al', 'a el', 'a la', 'del'] },
    { t: 'mc', q: 'Mi casa está lejos ___ centro.', o: ['del', 'de el', 'al'] },
    { t: 'mc', q: '¿Vienes ___ concierto?', o: ['al', 'a el', 'del'] },
    { t: 'mc', q: 'La biblioteca está cerca ___ plaza.', o: ['de la', 'del', 'de el'], e: 'Nur de + el wird zu del. de la bleibt.' },
    { t: 'mc', q: 'Voy ___ piscina con mi prima.', o: ['a la', 'al', 'a el'] },
    { t: 'mc', q: 'Welcher Satz ist richtig?', o: ['Vamos al museo.', 'Vamos a el museo.', 'Vamos del museo.'] },
    { t: 'gap', q: 'Los sábados voy ___ polideportivo.', h: 'a + el', a: ['al'] },
    { t: 'gap', q: 'El estadio está cerca ___ aeropuerto.', h: 'de + el', a: ['del'] },
    { t: 'gap', q: 'Mañana vamos ___ teatro.', h: 'a + el', a: ['al'] },
    { t: 'gap', q: 'Es la casa ___ abuelos de Nerea.', h: 'de + los', a: ['de los'] },
    { t: 'gap', q: 'El gimnasio está cerca ___ instituto.', h: 'de + el', a: ['del'] },
  ],
  posesivos: [
    { t: 'mc', q: 'Yo vivo con ___ padres.', o: ['mis', 'mi', 'sus', 'tus'] },
    { t: 'mc', q: 'Óscar, ¿cómo se llama ___ hermana?', o: ['tu', 'tus', 'tú', 'su'] },
    { t: 'mc', q: 'Lucía pasea con ___ perro.', o: ['su', 'sus', 'tu', 'mi'] },
    { t: 'mc', q: 'Mis primos viven con ___ padres en Zaragoza.', o: ['sus', 'su', 'mis', 'nuestros'] },
    { t: 'mc', q: 'Nosotros vivimos en ___ casa en el pueblo.', o: ['nuestra', 'nuestro', 'nuestras', 'vuestra'] },
    { t: 'mc', q: 'Chicos, ¿dónde está ___ instituto?', o: ['vuestro', 'vuestra', 'vuestros', 'nuestra'] },
    { t: 'mc', q: '„tu“ ohne Akzent bedeutet …', o: ['dein / deine', 'du'], e: 'tú (mit Akzent) = du, tu (ohne Akzent) = dein.' },
    { t: 'gap', q: 'Ana, ¿cuál es ___ dirección?', h: 'dein', a: ['tu'] },
    { t: 'gap', q: 'Diego y yo visitamos a ___ abuela.', h: 'unser', a: ['nuestra'] },
    { t: 'gap', q: '___ hermanos son muy simpáticos.', h: 'mein', a: ['mis'] },
    { t: 'gap', q: 'Carmen y Pablo, ¿cómo se llama ___ gato?', h: 'euer', a: ['vuestro'] },
    { t: 'gap', q: 'Marcos vive con ___ abuelos.', h: 'sein', a: ['sus'] },
    { t: 'gap', q: 'Nerea, ¿son ___ amigas?', h: 'dein', a: ['tus'] },
    { t: 'gap', q: '___ ciudad es muy antigua.', h: 'unser', a: ['nuestra'] },
  ],
  'e-ie': [
    { t: 'tab', verb: 'querer', a: ['quiero', 'quieres', 'quiere', 'queremos', 'queréis', 'quieren'] },
    { t: 'tab', verb: 'tener', a: ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'] },
    { t: 'tab', verb: 'preferir', a: ['prefiero', 'prefieres', 'prefiere', 'preferimos', 'preferís', 'prefieren'] },
    { t: 'tab', verb: 'venir', a: ['vengo', 'vienes', 'viene', 'venimos', 'venís', 'vienen'] },
    { t: 'gap', q: '¿___ un refresco?', h: 'querer, tú', a: ['quieres'] },
    { t: 'gap', q: 'Mis padres ___ un café.', h: 'preferir', a: ['prefieren'] },
    { t: 'gap', q: 'Yo ___ dos hermanos.', h: 'tener', a: ['tengo'] },
    { t: 'gap', q: 'Nosotros ___ a las seis.', h: 'venir', a: ['venimos'], e: 'nosotros und vosotros ohne ie.' },
    { t: 'gap', q: 'Chicos, ¿___ hambre?', h: 'tener, vosotros', a: ['tenéis'] },
    { t: 'gap', q: 'Ainhoa ___ ir a la exposición.', h: 'querer', a: ['quiere'] },
    { t: 'gap', q: 'Yo ___ un bocadillo de queso.', h: 'preferir', a: ['prefiero'] },
    { t: 'gap', q: '¿Cuándo ___ tus primos?', h: 'venir', a: ['vienen'] },
    { t: 'mc', q: 'Nosotros ___ un perro.', o: ['tenemos', 'tienemos', 'tienen', 'tengo'] },
    { t: 'mc', q: 'Welche Form gibt es nicht?', o: ['quieremos', 'queremos', 'quieren', 'quiero'], e: 'nosotros: queremos (ohne ie).' },
  ],
  'o-ue': [
    { t: 'tab', verb: 'poder', a: ['puedo', 'puedes', 'puede', 'podemos', 'podéis', 'pueden'] },
    { t: 'tab', verb: 'probar', a: ['pruebo', 'pruebas', 'prueba', 'probamos', 'probáis', 'prueban'] },
    { t: 'gap', q: '¿___ venir a mi casa?', h: 'poder, tú', a: ['puedes'] },
    { t: 'gap', q: 'Los bocadillos ___ cuatro euros.', h: 'costar', a: ['cuestan'] },
    { t: 'gap', q: '¿Cuánto ___ la entrada?', h: 'costar', a: ['cuesta'] },
    { t: 'gap', q: 'Yo no ___ ir al concierto.', h: 'poder', a: ['puedo'] },
    { t: 'gap', q: 'Nosotros ___ las tapas del bar.', h: 'probar', a: ['probamos'] },
    { t: 'gap', q: '¿___ el jamón?', h: 'probar, vosotros', a: ['probáis'] },
    { t: 'gap', q: 'Mi hermana ___ cantar muy bien.', h: 'poder', a: ['puede'] },
    { t: 'gap', q: 'Mis amigos no ___ venir hoy.', h: 'poder', a: ['pueden'] },
    { t: 'mc', q: '¿Cuánto ___ las entradas?', o: ['cuestan', 'cuesta', 'costan'] },
    { t: 'mc', q: 'Welche Form ist richtig?', o: ['podemos', 'puedemos'] },
  ],
  modales: [
    { t: 'mc', q: 'Tengo ___ hacer los deberes.', o: ['que', 'de', 'a', '—'] },
    { t: 'gap', q: 'Mañana ___ ir al instituto.', h: 'tener que, yo', a: ['tengo que'] },
    { t: 'gap', q: 'Mi hermana ___ bailar en el festival.', h: 'querer', a: ['quiere'] },
    { t: 'gap', q: '¿___ venir a la biblioteca?', h: 'poder, tú', a: ['puedes'] },
    { t: 'gap', q: 'Nosotros ___ hacer los deberes.', h: 'tener que', a: ['tenemos que'] },
    { t: 'gap', q: 'Mis padres ___ visitar a los abuelos.', h: 'querer', a: ['quieren'] },
    { t: 'gap', q: '¿___ participar en el torneo?', h: 'querer, vosotros', a: ['queréis'] },
    { t: 'gap', q: 'Yo ___ probar los calamares.', h: 'querer', a: ['quiero'] },
    { t: 'mc', q: 'Welcher Satz ist richtig?', o: ['Puedo probar el queso.', 'Puedo pruebo el queso.', 'Puedo a probar el queso.', 'Puedo el queso probar.'] },
    { t: 'mc', q: '„müssen“ heißt auf Spanisch …', o: ['tener que + Infinitiv', 'tener + Infinitiv', 'ir que + Infinitiv'] },
    { t: 'mc', q: 'Lucía no puede ir al cine porque ___ cantar en un concierto.', o: ['tiene que', 'tiene', 'tiene de'] },
    { t: 'mc', q: 'Welcher Satz bedeutet „Ich kann heute nicht kommen“?', o: ['Hoy no puedo venir.', 'Hoy no quiero venir.', 'Hoy no tengo que venir.'] },
  ],
  ir: [
    { t: 'tab', verb: 'ir', a: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'] },
    { t: 'gap', q: 'Yo ___ al gimnasio.', h: 'ir', a: ['voy'] },
    { t: 'gap', q: '¿Adónde ___?', h: 'ir, tú', a: ['vas'] },
    { t: 'gap', q: 'Mis primos ___ a la feria.', h: 'ir', a: ['van'] },
    { t: 'gap', q: 'Nosotros ___ al teatro.', h: 'ir', a: ['vamos'] },
    { t: 'gap', q: '¿___ a la exposición?', h: 'ir, vosotros', a: ['vais'] },
    { t: 'gap', q: 'Carmen ___ a la biblioteca.', h: 'ir', a: ['va'] },
    { t: 'gap', q: 'Los domingos voy ___ cine.', h: 'a + el', a: ['al'] },
    { t: 'mc', q: '¿___ vas? – Voy al parque.', o: ['Adónde', 'Dónde', 'Cuánto'] },
    { t: 'mc', q: 'Welche Form ist richtig geschrieben?', o: ['vais', 'váis'] },
    { t: 'mc', q: 'Vamos ___ piscina.', o: ['a la', 'al', 'a el'] },
  ],
  hacer: [
    { t: 'tab', verb: 'hacer', a: ['hago', 'haces', 'hace', 'hacemos', 'hacéis', 'hacen'] },
    { t: 'gap', q: 'Yo ___ deporte todos los días.', h: 'hacer', a: ['hago'] },
    { t: 'gap', q: '¿Qué ___ en tu tiempo libre?', h: 'hacer, tú', a: ['haces'] },
    { t: 'gap', q: 'Mis amigos ___ los deberes juntos.', h: 'hacer', a: ['hacen'] },
    { t: 'gap', q: 'Por la noche ___ con mis amigos.', h: 'salir, yo', a: ['salgo'] },
    { t: 'gap', q: 'Yo ___ la mesa.', h: 'poner', a: ['pongo'] },
    { t: 'gap', q: 'Yo ___ los refrescos.', h: 'traer', a: ['traigo'] },
    { t: 'gap', q: 'Nosotros ___ los deberes en la biblioteca.', h: 'hacer', a: ['hacemos'] },
    { t: 'gap', q: '¿___ deporte?', h: 'hacer, vosotros', a: ['hacéis'] },
    { t: 'mc', q: 'Welche Form ist richtig?', o: ['salgo', 'salo', 'saligo', 'sale'] },
    { t: 'mc', q: 'Bei salir, poner und traer ist nur … unregelmäßig.', o: ['die 1. Person Singular', 'die 3. Person Plural', 'die nosotros-Form'] },
  ],
  'c-qu': [
    { t: 'mc', q: 'Welches Wort ist richtig geschrieben?', o: ['el parque', 'el parce', 'el parke'] },
    { t: 'mc', q: 'Welches Wort ist richtig geschrieben?', o: ['quiero', 'kiero', 'ciero'] },
    { t: 'mc', q: 'Welches Wort ist richtig geschrieben?', o: ['tranquilo', 'trancilo', 'trankilo'] },
    { t: 'mc', q: 'Welches Wort ist richtig geschrieben?', o: ['el queso', 'el keso', 'el ceso'] },
    { t: 'mc', q: 'Welches Wort ist richtig geschrieben?', o: ['¿cuánto?', '¿quánto?', '¿kuánto?'] },
    { t: 'mc', q: 'Wie spricht man das c in <i>cine</i>?', o: ['wie englisch „th“ [θ]', 'wie k [k]'] },
    { t: 'mc', q: 'Wie spricht man das c in <i>casa</i>?', o: ['wie k [k]', 'wie englisch „th“ [θ]'] },
    { t: 'mc', q: 'Wie spricht man das c in <i>centro</i>?', o: ['wie englisch „th“ [θ]', 'wie k [k]'] },
    { t: 'mc', q: 'Wie spricht man das c in <i>coche</i>?', o: ['wie k [k]', 'wie englisch „th“ [θ]'] },
    { t: 'mc', q: 'In welchem Wort hört man [k]?', o: ['quiero', 'cine', 'centro', 'cerca'] },
    { t: 'mc', q: 'In welchem Wort hört man [θ]?', o: ['cerca', 'casa', 'queso', 'cuánto'] },
    { t: 'mc', q: 'Für den k-Laut vor e und i schreibt man …', o: ['qu', 'c', 'k'] },
  ],
};

// ---------- Zahlen: werden zufällig erzeugt ----------
const U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
  'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const T = { 30: 'treinta', 40: 'cuarenta', 50: 'cincuenta', 60: 'sesenta', 70: 'setenta', 80: 'ochenta', 90: 'noventa' };
const H = { 1: 'ciento', 2: 'doscientos', 3: 'trescientos', 4: 'cuatrocientos', 5: 'quinientos', 6: 'seiscientos', 7: 'setecientos', 8: 'ochocientos', 9: 'novecientos' };

export function numEs(n) {
  if (n < 30) return U[n];
  if (n < 100) { const t = Math.floor(n / 10) * 10, u = n % 10; return u ? `${T[t]} y ${U[u]}` : T[t]; }
  if (n === 100) return 'cien';
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return r ? `${H[h]} ${numEs(r)}` : H[h]; }
  const k = Math.floor(n / 1000), r = n % 1000;
  const head = k === 1 ? 'mil' : `${numEs(k)} mil`;
  return r ? `${head} ${numEs(r)}` : head;
}

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function randomNumber() {
  const r = Math.random();
  if (r < 0.55) return rnd(11, 99);
  if (r < 0.65) return [100, 16, 21, 22, 23, 26][rnd(0, 5)];
  if (r < 0.9) return rnd(101, 999);
  return rnd(1000, 2100);
}

export function numberItems(count = 8) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const n = randomNumber();
    if (i % 2 === 0) out.push({ t: 'gap', q: `Schreibe die Zahl aus: <b>${n}</b>`, a: [numEs(n)] });
    else {
      // Verwechslungsgefahr: Zahlendreher und Nachbarzehner
      const s = String(n);
      const cands = new Set([n]);
      if (s.length === 2 && s[0] !== s[1]) cands.add(Number(s[1] + s[0]));
      cands.add(n + 10 <= 2100 ? n + 10 : n - 10);
      cands.add(n > 10 ? n - 1 : n + 1);
      while ([...cands].filter((x) => x > 0 && x <= 2100).length < 4) cands.add(n + rnd(-20, 20) || n + 3);
      out.push({ t: 'mc', q: `<i>${numEs(n)}</i> = ?`, o: [String(n), ...[...cands].filter((x) => x !== n && x > 0 && x <= 2100).slice(0, 3).map(String)] });
    }
  }
  return out;
}
