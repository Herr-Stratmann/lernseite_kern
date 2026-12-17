// Check-in: kurze Standortbestimmung. Eigene Sätze, bewusst Einzelsätze ohne Dialog- oder Textrahmen.
// type: 'mc' (Auswahl) | 'gap' (Eintippen). topic: Grammatik-ID oder 'vocab:<abschnitt>'.

export const CHECKIN_ITEMS = [
  { topic: 'numeros', type: 'gap', q: 'Schreibe die Zahl aus: <b>37</b>', a: ['treinta y siete'] },
  { topic: 'numeros', type: 'mc', q: '<i>veintiséis</i> = ?', options: ['26', '62', '16', '36'], a: '26' },

  { topic: 'adjetivos', type: 'mc', q: 'Las calles de mi barrio son muy ___.', options: ['bonitas', 'bonitos', 'bonita', 'bonito'], a: 'bonitas' },
  { topic: 'adjetivos', type: 'mc', q: 'Valencia es una ciudad ___.', options: ['interesante', 'interesanta', 'interesantes', 'interesanto'], a: 'interesante' },

  { topic: 'estar', type: 'gap', q: 'Nosotros ___ en la biblioteca. <span class="hint">(estar)</span>', a: ['estamos'] },
  { topic: 'estar', type: 'mc', q: 'Oye, Marta, ¿dónde ___?', options: ['estás', 'está', 'estoy', 'estáis'], a: 'estás' },

  { topic: 'ser-estar-hay', type: 'mc', q: 'En el centro ___ un cine y dos museos.', options: ['hay', 'está', 'es', 'están'], a: 'hay' },
  { topic: 'ser-estar-hay', type: 'mc', q: 'El estadio ___ cerca del aeropuerto.', options: ['está', 'hay', 'es', 'son'], a: 'está' },

  { topic: 'mucho-poco', type: 'mc', q: 'En mi pueblo hay ___ tiendas.', options: ['pocas', 'pocos', 'poca', 'poco'], a: 'pocas' },
  { topic: 'mucho-poco', type: 'gap', q: 'En la calle principal hay ___ tráfico. <span class="hint">(viel)</span>', a: ['mucho'] },

  { topic: 'del-al', type: 'mc', q: 'El gimnasio está cerca ___ instituto.', options: ['del', 'de el', 'al', 'de la'], a: 'del' },
  { topic: 'del-al', type: 'mc', q: '¿Vamos ___ concierto esta noche?', options: ['al', 'a el', 'del', 'a la'], a: 'al' },

  { topic: 'posesivos', type: 'mc', q: 'Laura y yo vivimos con ___ abuelos.', options: ['nuestros', 'nuestras', 'mis', 'vuestros'], a: 'nuestros' },
  { topic: 'posesivos', type: 'mc', q: 'Pablo, ¿cómo se llama ___ gata?', options: ['tu', 'tus', 'tú', 'su'], a: 'tu' },

  { topic: 'e-ie', type: 'gap', q: '¿Qué ___, un café o un refresco? <span class="hint">(preferir, tú)</span>', a: ['prefieres'] },
  { topic: 'e-ie', type: 'mc', q: 'Nosotros ___ un perro y dos gatos.', options: ['tenemos', 'tienemos', 'tienen', 'tengo'], a: 'tenemos' },

  { topic: 'o-ue', type: 'gap', q: '¿Cuánto ___ la entrada para la exposición? <span class="hint">(costar)</span>', a: ['cuesta'] },
  { topic: 'o-ue', type: 'mc', q: 'Chicos, ¿___ venir a las seis?', options: ['podéis', 'puedéis', 'pueden', 'podemos'], a: 'podéis' },

  { topic: 'modales', type: 'mc', q: 'Mañana tengo ___ estudiar mucho.', options: ['que', 'de', 'a', '—'], a: 'que' },
  { topic: 'modales', type: 'mc', q: 'Welcher Satz ist richtig?', options: ['Quiero probar los calamares.', 'Quiero a probar los calamares.', 'Quiero pruebo los calamares.', 'Quiero los calamares probar.'], a: 'Quiero probar los calamares.' },

  { topic: 'ir', type: 'gap', q: 'Los sábados mis primos ___ al polideportivo. <span class="hint">(ir)</span>', a: ['van'] },
  { topic: 'ir', type: 'mc', q: '¿Adónde ___ vosotros?', options: ['vais', 'váis', 'vamos', 'van'], a: 'vais' },

  { topic: 'hacer', type: 'gap', q: 'Por la tarde ___ los deberes. <span class="hint">(hacer, yo)</span>', a: ['hago'] },
  { topic: 'hacer', type: 'mc', q: 'Los domingos ___ con mis amigos. <span class="hint">(salir, yo)</span>', options: ['salgo', 'salo', 'sale', 'saligo'], a: 'salgo' },

  { topic: 'c-qu', type: 'mc', q: 'Welches Wort ist richtig geschrieben?', options: ['el parque', 'el parqe', 'el parce', 'el parke'], a: 'el parque' },
  { topic: 'c-qu', type: 'mc', q: 'In welchem Wort spricht man das c wie englisch „th“?', options: ['cine', 'casa', 'coche', 'cuánto'], a: 'cine' },

  { topic: 'vocab:vamos', type: 'mc', q: '<i>la edad</i> = ?', options: ['das Alter', 'die Stadt', 'die Adresse', 'der Ort'], a: 'das Alter' },
  { topic: 'vocab:a', type: 'mc', q: '<i>ruidoso</i> = ?', options: ['laut', 'ruhig', 'hässlich', 'lustig'], a: 'laut' },
  { topic: 'vocab:b', type: 'mc', q: '<i>pesado</i> = ?', options: ['nervig', 'schwer verständlich', 'schüchtern', 'streng'], a: 'nervig' },
  { topic: 'vocab:c', type: 'mc', q: '<i>la entrada</i> = ?', options: ['die Eintrittskarte', 'die Küche', 'das Getränk', 'das Turnier'], a: 'die Eintrittskarte' },
  { topic: 'vocab:u1h', type: 'mc', q: '<i>la lengua</i> = ?', options: ['die Sprache', 'der Idiot', 'das Land', 'die Zunge'], a: 'die Sprache' },
  { topic: 'vocab:u1a', type: 'mc', q: '<i>quedar</i> = ?', options: ['sich verabreden', 'bleiben', 'vergessen', 'bezahlen'], a: 'sich verabreden' },
  { topic: 'vocab:u1b', type: 'mc', q: '<i>el apellido</i> = ?', options: ['der Familienname', 'der Vorname', 'die Adresse', 'der Spitzname'], a: 'der Familienname' },
  { topic: 'vocab:u1c', type: 'mc', q: '<i>repasar algo</i> = ?', options: ['etwas wiederholen', 'etwas reparieren', 'etwas verpassen', 'etwas vorbereiten'], a: 'etwas wiederholen' },
];

// Selbsteinschätzung für Hören und Schreiben (1 = noch unsicher, 2 = geht so, 3 = sicher)
export const CHECKIN_SELF = [
  { id: 'hoeren', text: 'Ich verstehe in einer kurzen spanischen Sprachnachricht, worum es geht und wichtige Details (Namen, Zahlen, Orte).' },
  { id: 'schreiben', text: 'Ich kann einen kurzen Text über mich, meine Familie oder meinen Wohnort schreiben.' },
];
