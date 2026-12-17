// Metro-Linien: gemeinsame Darstellung der Klausurbereiche als Linien mit Stationen.
// Die Linien (Kürzel, Farbe, Namen) kommen aus site.config.js: initLines({ lines, store }).
// Standard = die vier Linien der EF-Seite.
import { h } from './ui.js';

export const EF_LINES = {
  H: { color: '#C8236A', es: 'Comprensión auditiva', de: 'Hörverstehen' },
  V: { color: '#1F5FBF', es: 'Vocabulario', de: 'Wortschatz' },
  G: { color: '#C46200', es: 'Gramática', de: 'Grammatik' },
  T: { color: '#14905A', es: 'Producción de textos', de: 'Textproduktion' },
};
export let LINES = EF_LINES;
let state = { can: {} }, save = () => {};
/** @param {{lines?:object, store?:{state:object, save:Function}}} cfg */
export function initLines({ lines = EF_LINES, store = null } = {}) {
  LINES = lines;
  if (store) { state = store.state; save = store.save; }
}

export const lineBadge = (id, size = '') => h('span', { class: `lb ${size}`, style: `--lc:${LINES[id].color}`, 'aria-hidden': 'true' }, id);

const LEVEL_TXT = ['noch nicht geübt', 'angefangen', 'einmal sicher', 'dominado'];

/**
 * stations: [{ label, sub, level, href, can }]
 * can = ID für das „Ich kann das“-Häkchen (Selbsteinschätzung)
 */
export function metroLine(id, stations, { title = true } = {}) {
  const L = LINES[id];
  return h('section', { class: 'line', style: `--lc:${L.color}` },
    title ? h('h3', { class: 'line-head' }, lineBadge(id), h('span', {}, L.es), h('small', {}, L.de)) : null,
    h('ol', { class: 'stations' }, stations.map((s) => {
      let canBox = null;
      if (s.can) {
        canBox = h('input', {
          type: 'checkbox', class: 'can-box', title: 'Ich kann das', 'aria-label': `Ich kann das: ${s.label}`,
          onchange: (e) => { state.can[s.can] = e.target.checked; save(); e.target.closest('li').classList.toggle('can-on', e.target.checked); },
        });
        canBox.checked = !!state.can[s.can];
      }
      const lvl = s.level ?? null;
      return h('li', { class: `st${state.can[s.can] ? ' can-on' : ''}` },
        h('span', { class: `dot${lvl != null ? ' d' + lvl : ''}`, title: lvl != null ? LEVEL_TXT[lvl] : '' }),
        h('a', { href: s.href, class: 'st-link' },
          h('b', {}, s.label),
          s.sub ? h('small', {}, s.sub) : null,
          lvl != null ? h('span', { class: 'visually-hidden' }, `, ${LEVEL_TXT[lvl]}`) : null),
        canBox ? h('label', { class: 'can-wrap' }, canBox, h('span', {}, 'kann ich')) : null);
    })),
  );
}

export function legend() {
  return h('p', { class: 'legend' },
    ...[0, 1, 2, 3].map((l) => h('span', {}, h('span', { class: `dot d${l}` }), LEVEL_TXT[l])));
}
