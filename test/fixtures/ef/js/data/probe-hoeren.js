// Eigener Hörtext nur für die Probeklausur (noch ohne Audio; Vertonung folgt, sobald das ElevenLabs-Kontingent reicht).
// Sprecher-IDs wie in tools/audio-manifest.json: carmen = Profesora Moreno, marc = Nico, f-young = Irene.
// Stufen: global (3), selektiv (9), detail (2 Lücken + 4 Ankreuzoptionen). Typen wie bei den Übungen (mc: erste Option richtig).

export const PROBE_TEXT = {
  id: 'excursion', title: 'Excursión a Cádiz', theme: 'Schulausflug', kind: 'Ansage mit Rückfragen',
  lines: [
    { s: 'Profesora Moreno', v: 'carmen', t: 'Buenos días, chicos. Tengo buenas noticias: el viernes de la próxima semana hacemos una excursión a Cádiz. Cádiz está en el sur de España, cerca del mar. Salimos del instituto a las ocho de la mañana. El viaje en autobús dura dos horas.' },
    { s: 'Profesora Moreno', v: 'carmen', t: 'La excursión cuesta dieciocho euros. Con el precio tenéis el autobús, la entrada al museo y la comida.' },
    { s: 'Nico', v: 'marc', t: '¿Cuántos alumnos vamos, profesora?' },
    { s: 'Profesora Moreno', v: 'carmen', t: 'Somos treinta y dos alumnos y tres profesores. Es un grupo grande, pero es una excursión muy divertida.' },
    { s: 'Nico', v: 'marc', t: '¿Y qué vamos a hacer allí?' },
    { s: 'Profesora Moreno', v: 'carmen', t: 'Primero visitamos el centro histórico y la catedral, que es muy antigua y muy grande. Después vamos al museo. Es un museo pequeño, pero muy interesante. A la una comemos en un bar cerca del puerto. Allí hay tapas y bocadillos muy buenos, y los calamares son famosos.' },
    { s: 'Irene', v: 'f-young', t: 'Yo no como calamares. ¿Hay otras tapas?' },
    { s: 'Profesora Moreno', v: 'carmen', t: 'Claro, Irene. Hay tapas de queso y de jamón, y también bocadillos. Y para beber, refrescos.' },
    { s: 'Nico', v: 'marc', t: '¿Y por la tarde? ¿Tenemos tiempo libre?' },
    { s: 'Profesora Moreno', v: 'carmen', t: 'Sí, por la tarde tenéis dos horas libres. Podéis pasear por el paseo marítimo o ir a la playa. Pero ojo: no podéis nadar, el mar está muy frío.' },
    { s: 'Irene', v: 'f-young', t: '¿Podemos usar el móvil?' },
    { s: 'Profesora Moreno', v: 'carmen', t: 'Sí, pero solo para hacer fotos. A las cinco nos vemos otra vez delante de la catedral. Volvemos al instituto a las siete y media. ¿Alguna pregunta? Pues hasta mañana.' },
  ],
  notes: [['la excursión', 'der Ausflug'], ['el viaje', 'die Reise, die Fahrt'], ['el autobús', 'der Bus'], ['durar', 'dauern'], ['volver', 'zurückkehren'], ['delante de', 'vor'], ['¡Ojo!', 'Achtung!']],
  q: {
    global: [
      { t: 'mc', q: '¿Quién habla? | Wer spricht?', o: ['eine Lehrerin', 'eine Reiseleiterin', 'eine Schülerin'] },
      { t: 'mc', q: '¿De qué habla? | Worum geht es?', o: ['um einen Ausflug der Klasse', 'um die Ferien in Spanien', 'um eine Klassenarbeit'] },
      { t: 'mc', q: '¿Adónde van? | Wohin fahren sie?', o: ['in eine Stadt im Süden am Meer', 'in die Hauptstadt', 'auf eine Insel'] },
    ],
    selektiv: [
      { t: 'mc', q: 'Wann fährt der Bus ab?', o: ['um acht Uhr', 'um neun Uhr', 'um zwei Uhr'] },
      { t: 'gap', q: 'Die Fahrt dauert ___ Stunden.', a: ['2', 'dos'] },
      { t: 'gap', q: 'Der Ausflug kostet ___ Euro.', a: ['18', 'dieciocho'] },
      { t: 'mc', q: 'Was ist im Preis enthalten?', o: ['Bus, Museumseintritt und Essen', 'nur der Bus', 'Bus und Souvenirs'] },
      { t: 'mc', q: 'Wie ist die Kathedrale?', o: ['alt und groß', 'neu und klein', 'modern und laut'] },
      { t: 'gap', q: 'Es fahren ___ Schülerinnen und Schüler mit.', a: ['32', 'treinta y dos'] },
      { t: 'mc', q: 'Wo essen sie zu Mittag?', o: ['in einer Bar in der Nähe des Hafens', 'im Museum', 'am Strand'] },
      { t: 'mc', q: 'Was sagt die Lehrerin über die Calamares?', o: ['Sie sind berühmt.', 'Sie sind teuer.', 'Sie sind gratis.'] },
      { t: 'mc', q: 'Was isst Irene nicht?', o: ['Tintenfischringe', 'Käse', 'Schinken'] },
    ],
    detail: [
      { t: 'gap', q: 'Am Nachmittag treffen sich alle um ___ Uhr vor der Kathedrale.', a: ['5', 'cinco', '17'] },
      { t: 'gap', q: 'Die Rückkehr zum Institut ist um ___ Uhr.', a: ['7:30', '19:30', '7.30', '19.30', 'siete y media', 'sieben Uhr dreißig', 'halb acht', '19 30'] },
    ],
  },
  check: { q: 'Was dürfen die Schülerinnen und Schüler am Nachmittag? Kreuze an, was zutrifft.', options: [['auf der Strandpromenade spazieren gehen', true], ['an den Strand gehen', true], ['im Meer schwimmen', false], ['einkaufen gehen', false]] },
};
