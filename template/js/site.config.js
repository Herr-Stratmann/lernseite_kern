// Konfiguration der Seite für den Kern (core/). Inhalte liegen in js/data/, hier steht nur, was die Seite ausmacht.
// Ausführliche Anleitung: docs/SEITE-EINRICHTEN.md im Kern-Repo.
import { profile as es } from '../core/langpacks/es/profile.js';
import { profile as de } from '../core/langpacks/de/profile.js';
import { createSatzcheck } from '../core/langpacks/es/satzcheck.js';
import * as languagetool from '../core/langpacks/es/languagetool.js';
import * as topics from './data/topics.js';
import * as vocab from './data/vocab.js';
import * as exercises from './data/exercises.js';
import * as exercises2 from './data/exercises2.js';
import * as checkin from './data/checkin.js';
import * as lesen from './data/lesen.js';
import * as schreiben from './data/schreiben.js';

// Abzeichen: Texte und Symbole der Seite (die Bedingungen stehen im Kern, core/js/store.js)
const BADGES = [
  { id: 'primer-paso', icon: '👣', es: 'Primer paso', de: 'Die erste Aufgabe gelöst' },
  { id: 'checkin', icon: '🧭', es: 'Brújula', de: 'Den Check-in gemacht' },
  { id: 'meta', icon: '🎯', es: 'Meta cumplida', de: 'Das Tagesziel erreicht' },
  { id: 'racha3', icon: '🔥', es: 'Tres días', de: '3 Tage in Folge geübt' },
  { id: 'racha7', icon: '🌋', es: 'Una semana', de: '7 Tage in Folge geübt' },
  { id: 'repaso25', icon: '🔁', es: 'Repetidor', de: '25 fällige Vokabeln wiederholt' },
  { id: 'repaso100', icon: '🏋️', es: 'Memoria de hierro', de: '100 fällige Vokabeln wiederholt' },
  { id: 'palabras50', icon: '📚', es: '50 palabras', de: '50 Vokabeln sicher gekonnt' },
  { id: 'palabras150', icon: '🗺️', es: '150 palabras', de: '150 Vokabeln sicher gekonnt' },
  { id: 'errores5', icon: '🩹', es: 'Aprendo de mis errores', de: '5 Fehler überwunden (3 Wiederholungen an verschiedenen Tagen richtig)' },
  { id: 'errores20', icon: '🛡️', es: 'Cazador de errores', de: '20 Fehler überwunden' },
  { id: 'escritor', icon: '✍️', es: 'Pluma de oro', de: 'Drei Schreibaufgaben abgeschlossen' },
  { id: 'oyente', icon: '📖', es: 'Buen lector', de: 'Alle Lesetexte bearbeitet' },
  { id: 'dominado1', icon: '⭐', es: 'Primer tema dominado', de: 'Ein Grammatikthema an zwei Tagen sicher' },
  { id: 'dominado6', icon: '🌟', es: 'Seis temas', de: 'Sechs Grammatikthemen dominado' },
  { id: 'dominado-todo', icon: '🏆', es: '¡Todo dominado!', de: 'Alle Grammatikthemen dominado' },
];

export const config = {
  id: 'neue-seite',                       // kurze Kennung, kommt in jeden Sicherungscode
  title: '¡A practicar! NEUE SEITE',
  storageKey: 'neue-seite-v1',            // ändert sich nie wieder, sobald Lernende die Seite nutzen
  textArea: 'lesen',                      // 'lesen' (Linie L) oder 'hoeren' (Linie H, mit Audio)
  lines: {
    L: { color: '#C8236A', es: 'Comprensión lectora', de: 'Leseverstehen' },
    V: { color: '#1F5FBF', es: 'Vocabulario', de: 'Wortschatz' },
    G: { color: '#C46200', es: 'Gramática', de: 'Grammatik' },
    T: { color: '#14905A', es: 'Producción de textos', de: 'Textproduktion' },
  },
  features: { lesen: true, schreiben: true, checkin: true, jetzt: true, errores: true, probe: false, languagetool: true, zufall: false },
  texts: {
    downloadPrefix: 'neue-seite-',
    shareTitle: 'Mein Spanisch-Lernstand',
    networkIntro: 'Jede Linie ist ein Bereich, jede Station ein Thema. Hake ab, was du schon sicher kannst.',
    vocabIntro: 'Der Wortschatz dieser Einheit.',
    unitTitle: 'Einheit 1 ', unitSub: 'Mi casa',
    aboutText: 'Diese Lernseite begleitet den Spanischkurs. Alle Übungen und Texte sind eigens geschrieben. TEXT ANPASSEN.',
  },
  vocabDefault: (sections) => sections.map((s) => s.id),   // vorgewählte Vokabelabschnitte
  badges: BADGES,
  lang: { profile: es, native: de, languagetool, satz: createSatzcheck({ VOCAB: vocab.VOCAB, EX: exercises.EX, EX2: exercises2.EX2 }) },
  data: { topics, vocab, exercises, exercises2, checkin, hoeren: lesen, schreiben },
};
