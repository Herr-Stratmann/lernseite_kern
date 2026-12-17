import { state, save, on, xpToday, DAILY_GOAL, currentStreak, checkBadges, feature, textArea, TEXT_AREAS } from './runtime.js';
import { h, toast, ring } from './ui.js';
import * as home from './views/home.js';
import * as checkin from './views/checkin.js';
import * as vocab from './views/vocab.js';
import * as grammar from './views/grammar.js';
import * as areas from './views/areas.js';
import * as progress from './views/progress.js';
import * as saveView from './views/save.js';
import * as practice from './views/practice.js';
import * as hoeren from './views/hoeren.js';
import * as lesen from './views/lesen.js';
import * as schreiben from './views/schreiben.js';
import * as errores from './views/errores.js';
import * as probe from './views/probe.js';
import * as jetzt from './jetzt-ui.js';
import { startUpdateCheck } from './update.js';

const ROUTES_ALL = [
  [/^$/, home.render],
  [/^red$/, home.renderNetwork],
  [/^checkin$/, checkin.render, 'checkin'],
  [/^vocabulario$/, vocab.renderMenu],
  [/^vocabulario\/(\w+)\/([\w,-]+)$/, vocab.renderSession],
  [/^gramatica$/, grammar.renderList],
  [/^gramatica\/([\w-]+)$/, grammar.renderTopic],
  [/^ejercicios\/([\w-]+)(?:\/(\w+))?$/, practice.renderPractice],
  [/^errores$/, errores.render, 'errores'],
  [/^wortschatz-grammatik$/, areas.renderWG],
  [/^hoeren$/, hoeren.renderList, 'hoeren'],
  [/^hoeren\/([\w-]+)$/, hoeren.renderText, 'hoeren'],
  [/^lesen$/, lesen.renderList, 'lesen'],
  [/^lesen\/([\w-]+)$/, lesen.renderText, 'lesen'],
  [/^schreiben$/, schreiben.renderList, 'schreiben'],
  [/^schreiben\/([\w-]+)$/, schreiben.renderTask, 'schreiben'],
  [/^progreso$/, progress.render],
  [/^jetzt$/, () => jetzt.start(), 'jetzt'],
  [/^probeklausur$/, probe.render, 'probe'],
  [/^guardar$/, saveView.render],
  [/^laden\/(.+)$/, saveView.renderLoad],
];
const ROUTES = () => ROUTES_ALL.filter((r) => !r[2] || (feature(r[2]) && (!(r[2] in TEXT_AREAS) || textArea.feature === r[2])));

const app = document.getElementById('app');

function updateHeader() {
  const box = document.getElementById('hud');
  box.replaceChildren(
    h('a', { href: '#/progreso', class: 'hud-item', title: 'Meta del día | Tagesziel' },
      ring(xpToday(), DAILY_GOAL, `Tagesziel: ${xpToday()} von ${DAILY_GOAL} XP`, 34),
      h('span', {}, h('b', {}, Math.min(xpToday(), DAILY_GOAL)), `/${DAILY_GOAL}`)),
    h('a', { href: '#/progreso', class: 'hud-item', title: 'Racha | Tage in Folge' },
      h('span', { class: 'flame', 'aria-hidden': 'true' }, '🔥'), h('b', {}, currentStreak())),
    h('a', { href: '#/progreso', class: 'hud-item', title: 'Puntos | Punkte gesamt' },
      h('span', { 'aria-hidden': 'true' }, '✦'), h('b', {}, state.xp), ' XP'),
  );
}

function setActiveNav(path) {
  const top = path.split('/')[0];
  const map = {
    '': 'inicio', red: 'inicio', checkin: 'inicio', jetzt: 'inicio', probeklausur: 'inicio',
    hoeren: 'hoeren', lesen: 'lesen', vocabulario: 'vocabulario', gramatica: 'gramatica', ejercicios: 'gramatica', errores: 'gramatica', 'wortschatz-grammatik': 'gramatica',
    schreiben: 'schreiben', progreso: 'progreso', guardar: 'progreso', laden: 'progreso',
  };
  document.querySelectorAll('.nav a').forEach((a) => {
    const on = a.dataset.nav === map[top];
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

let shownHash = location.hash;
// Mitten in einer Übungsrunde (mindestens ein Schritt erledigt, nicht alle): vor dem Verlassen nachfragen
function roundInProgress() {
  if (!document.body.classList.contains('focus')) return false;
  const li = [...document.querySelectorAll('.quiz-steps li')];
  const done = li.filter((x) => /\b(ok|hint|bad|peek)\b/.test(x.className)).length;
  return done > 0 && done < li.length;
}
function route() {
  if (location.hash !== shownHash && roundInProgress() && !confirm('Runde abbrechen?\nDie bisherigen Antworten dieser Runde gehen dabei verloren (schon erhaltene Punkte bleiben).')) {
    history.replaceState(null, '', shownHash || '#/'); // bei „Abbrechen“ zurück zur Runde
    return;
  }
  shownHash = location.hash;
  jetzt.sync(location.hash);
  const path = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  for (const [re, fn] of ROUTES()) {
    const m = path.match(re);
    if (m) {
      app.replaceChildren();
      document.body.classList.remove('focus'); // Fokus-Modus setzt die Übungsansicht selbst
      fn(app, ...m.slice(1));
      if (!path.startsWith('laden/') && !path.includes('/')) { state.last = path; save(); }
      setActiveNav(path);
      updateHeader();
      window.scrollTo(0, 0);
      app.focus({ preventScroll: true });
      return;
    }
  }
  location.hash = '#/';
}

/** Seite starten (nach initSite). */
export function start() {
  on((ev) => {
    if (ev.type === 'badge') toast(`${ev.badge.icon} Neues Abzeichen: ${ev.badge.es} – ${ev.badge.de}`, 'got-badge');
    if (ev.type === 'goal') toast('🎯 ¡Meta del día cumplida! Tagesziel erreicht.', 'goal');
    if (ev.type === 'jokerEarned') toast('🃏 Du hast einen Joker verdient: Ein verpasster Tag unterbricht deine Racha nicht.', 'goal');
    if (ev.type === 'joker') toast('🃏 Ein Joker hat deine Racha gerettet.', 'goal');
    updateHeader();
  });

  window.addEventListener('hashchange', route);
  // iPad: Bei offener Bildschirmtastatur die feste Leiste unten ausblenden (siehe CSS body.typing).
  const coarse = window.matchMedia('(hover: none) and (pointer: coarse)');
  const isField = (el) => el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|file|range)$/.test(el.type)));
  // Nur wenn das Feld selbst angetippt wurde: Ein automatischer focus() öffnet auf dem iPad keine Tastatur.
  let lastDown = { el: null, t: 0 };
  document.addEventListener('pointerdown', (e) => {
    lastDown = { el: e.target, t: Date.now() };
    // Feld war schon (automatisch) fokussiert: Antippen öffnet jetzt die Tastatur, ohne neues focusin
    if (coarse.matches && isField(e.target) && document.activeElement === e.target) document.body.classList.add('typing');
  }, true);
  document.addEventListener('focusin', (e) => {
    if (!coarse.matches || !isField(e.target)) return;
    const tapped = lastDown.el && (lastDown.el === e.target || e.target.contains(lastDown.el) || lastDown.el.closest?.('.accents')) && Date.now() - lastDown.t < 1500;
    if (tapped || document.body.classList.contains('typing')) document.body.classList.add('typing');
  });
  document.addEventListener('focusout', () => setTimeout(() => { if (!isField(document.activeElement)) document.body.classList.remove('typing'); }, 50));
  // Tastatur: 1–4 wählt eine Antwort
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    const n = Number(e.key);
    if (n >= 1 && n <= 4) {
      const opts = document.querySelectorAll('.options .opt:not(.idk):not(:disabled)');
      if (opts[n - 1]) { e.preventDefault(); opts[n - 1].click(); }
    }
  });
  checkBadges();
  route();
  startUpdateCheck();
}
