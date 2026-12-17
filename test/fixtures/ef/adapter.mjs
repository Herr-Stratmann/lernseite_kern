// Adapter: EF-Daten (eingefrorener Stand, siehe README.md) im Format, das core/tools/pruefen.mjs erwartet.
// Eine echte Seite liefert später dieselbe Form aus ihrem site.config.js und data/.
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { profile as es } from '../../../langpacks/es/profile.js';
import { profile as de } from '../../../langpacks/de/profile.js';
import { numberWords } from '../../../langpacks/es/zahlen.js';
import { createSatzcheck } from '../../../langpacks/es/satzcheck.js';

const here = dirname(fileURLToPath(import.meta.url));
const imp = (p) => import(pathToFileURL(join(here, 'js', p)).href);
const [ex, ex2, topics, vocab, checkin] = await Promise.all([
  imp('data/exercises.js'), imp('data/exercises2.js'), imp('data/topics.js'), imp('data/vocab.js'), imp('data/checkin.js'),
]);

const sc = createSatzcheck({ VOCAB: vocab.VOCAB, EX: ex.EX, EX2: ex2.EX2 });

export const id = 'ef';
export const foreign = es;
export const native = de;
export const lang = {
  checkSentence: sc.checkSentence, plausibility: sc.plausibility, hasNumberWord: sc.hasNumberWord,
  needRe: ex2.needRe, COMPARE: sc.COMPARE,
};

// Alle Grammatikaufgaben (wie pasoPool in js/views/practice.js der EF-Seite)
export const items = [];
for (const [topic, list] of Object.entries(ex.EX)) list.forEach((it, i) => items.push({ ...it, topic, src: `exercises.js ${topic}#${i + 1}`, p: it.t === 'mc' ? 1 : 2 }));
for (const [topic, list] of Object.entries(ex2.EX2)) list.forEach((it, i) => items.push({ ...it, topic, src: `exercises2/3.js ${topic}#${i + 1}` }));

export const topicList = topics.GRAMMAR;
export const topicById = topics.grammarById;
// Basisstationen mit Pasos: Mindestzahl Aufgaben je Paso (Runde hat 8/8/6/3)
export const ROUND = { 1: 8, 2: 8, 3: 6, 4: 3 };
export const poolFor = (topic, p) => {
  if (topic === 'numeros' && p <= 2) return Array.from({ length: 8 }, () => ({}));
  return items.filter((i) => i.topic === topic && i.p === p);
};

// Vokabeln im Kern-Format (fl statt es)
export const sections = vocab.SECTIONS;
export const vocabList = vocab.VOCAB.map((v) => ({ id: v.id, legacyId: v.id, sec: v.sec, fl: v.es, de: v.de, a: v.a, mc: v.mc, group: v.sec.startsWith('u1') ? 'alt' : null }));

// Zahlen: Generator der Seite gegen unabhängige Referenz
export const numbers = { generate: ex.numEs, reference: numberWords, max: 2100, items: ex.numberItems };

export const checkinItems = checkin.CHECKIN_ITEMS;
export const regressionSentences = readFileSync(join(here, 'korrekte-saetze.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
