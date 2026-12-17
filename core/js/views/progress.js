import { textArea, state, BADGES, topicLevel, xpToday, DAILY_GOAL, currentStreak, dayStr, dayNum, sectionStats, LEVELS } from '../runtime.js';
import { GRAMMAR } from '../runtime.js';
import { SECTIONS } from '../runtime.js';
import { TEXTS } from '../runtime.js';
import { TASKS } from '../runtime.js';
import { h, ring } from '../ui.js';
import { metroLine, legend } from '../lines.js';

export function render(app) {
  const s = state.stats;
  const acc = s.answers ? Math.round((s.correct / s.answers) * 100) : 0;

  // Letzte 14 Tage als kleiner Kalender
  const today = dayNum();
  const days = [];
  for (let k = 13; k >= 0; k--) {
    const d = new Date(); d.setDate(d.getDate() - k);
    const key = dayStr(d);
    const xp = state.xpDay[key] || 0;
    const wd = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()];
    days.push(h('span', {
      class: 'day ' + (xp >= DAILY_GOAL ? 'full' : xp >= 30 ? 'some' : xp ? 'little' : '') + (k === 0 ? ' today' : ''),
      title: `${key.split('-').reverse().join('.')}: ${xp} XP`,
    }, h('small', {}, k === 0 ? 'heute' : wd), h('b', {}, `${d.getDate()}.${d.getMonth() + 1}.`)));
  }

  app.append(
    h('header', { class: 'page-head section-head' }, h('div', {}, h('h1', {}, 'Mi progreso'), h('p', {}, 'Dein Fortschritt, gespeichert in diesem Browser.')), h('a', { class: 'btn', href: '#/guardar' }, 'Guardar: sichern oder mitnehmen')),
    h('section', { class: 'panel scoreboard' },
      h('div', { class: 'score' }, ring(xpToday(), DAILY_GOAL, 'Tagesziel', 64), h('div', {}, h('b', {}, `${Math.min(xpToday(), DAILY_GOAL)} von ${DAILY_GOAL}`), h('small', {}, 'Meta del día, XP heute'))),
      h('div', { class: 'score' }, h('span', { class: 'score-num' }, currentStreak()), h('div', {}, h('b', {}, `Racha: ${currentStreak() === 1 ? 'Tag' : 'Tage'} in Folge`), h('small', {}, `mit mind. 30 XP. Rekord ${state.streak.best}, Joker ${state.streak.jokers}`))),
      h('div', { class: 'score' }, h('span', { class: 'score-num' }, state.xp), h('div', {}, h('b', {}, 'XP insgesamt'), h('small', {}, `${s.answers} Antworten abgegeben (falsche zählen mit)`))),
      h('div', { class: 'score' }, h('span', { class: 'score-num' }, `${acc}%`), h('div', {}, h('b', {}, 'Anteil richtiger Antworten'), h('small', {}, 'alle Antworten gezählt, auch falsche'))),
    ),
    h('section', { class: 'panel' },
      h('h2', {}, 'Letzte 14 Tage'),
      h('div', { class: 'cal' }, days),
      h('p', { class: 'legend' }, h('span', {}, h('span', { class: 'day-key little' }), 'geübt'), h('span', {}, h('span', { class: 'day-key some' }), 'zählt für die Racha (30 XP)'), h('span', {}, h('span', { class: 'day-key full' }), 'Tagesziel erreicht')),
      h('details', { class: 'how' }, h('summary', {}, 'Wie bekomme ich Punkte?'),
        h('ul', {},
          h('li', {}, 'Richtig beim ersten Versuch: 10 XP. Mit kleinem Akzent- oder Artikelfehler: 7 XP.'),
          h('li', {}, 'Fällige Vokabel wiederholt: 5 XP Bonus. Wiederholen lohnt sich am meisten.'),
          h('li', {}, 'Fälligen Fehler aus „Mis errores“ richtig wiederholt: 5 XP Bonus.'),
          h('li', {}, 'Zweite Versuche und Karteikarten zum Kennenlernen geben keine Punkte.'),
          h('li', {}, 'Ein Tag zählt für die Racha ab 30 XP. Für je 7 Tage in Folge gibt es einen Joker (höchstens 2), der einen verpassten Tag überbrückt.'),
          h('li', {}, 'Eine Station ist dominado, wenn du an zwei verschiedenen Tagen mindestens 5 Aufgaben mit 80 % richtig gelöst hast.'),
        )),
    ),
    h('header', { class: 'page-head' }, h('h2', {}, 'Mi red'), h('p', {}, 'Wie weit du auf jeder Linie bist.'), legend()),
    h('div', { class: 'network' },
      metroLine(textArea.line, TEXTS.map((t) => ({ label: t.title, level: topicLevel(textArea.key + ':' + t.id), href: `#/${textArea.route}/${t.id}` }))),
      metroLine('V', SECTIONS.map((x) => { const st = sectionStats(x.id); return { label: x.title, sub: `${st.solid} von ${st.total} Wörtern sicher`, level: topicLevel('vocab:' + x.id), href: '#/vocabulario' }; })),
      metroLine('G', GRAMMAR.map((g) => ({ label: g.es, level: topicLevel(g.id), href: `#/gramatica/${g.id}` }))),
      metroLine('T', TASKS.map((t) => ({ label: t.title, level: topicLevel('schreiben:' + t.id), href: `#/schreiben/${t.id}` })))),
    h('section', { class: 'panel' },
      h('h2', {}, 'Insignias ', h('span', { class: 'de-sub' }, 'Abzeichen')),
      h('div', { class: 'badges' }, BADGES.map((b) => {
        const got = state.badges[b.id];
        return h('div', { class: 'badge' + (got ? ' got' : '') },
          h('span', { class: 'b-icon', 'aria-hidden': 'true' }, got ? b.icon : '🔒'),
          h('b', {}, b.es), h('small', {}, b.de),
          got ? h('small', { class: 'muted' }, got.split('-').reverse().join('.')) : null);
      })),
    ),
    h('p', { class: 'center' }, h('a', { class: 'btn', href: '#/guardar' }, 'Fortschritt sichern oder mitnehmen')),
  );
}
