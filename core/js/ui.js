// Kleine Hilfsfunktionen für die Oberfläche (DOM). Die Antwortprüfung liegt in check.js (ohne DOM).

/** Element bauen: h('div', {class: 'x', onclick: fn}, 'Text', kind) */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export const html = (s) => { const t = document.createElement('template'); t.innerHTML = s; return t.content; };

/**
 * Arbeitsanweisung zweisprachig wie im Lehrwerk. Als deutlicher Kasten mit Symbol gesetzt,
 * damit sie über der Aufgabe nicht übersehen wird (spanisch fett, deutsch darunter, beide in Tintenfarbe).
 */
const TASK_ICON = '<svg viewBox="0 0 20 20" width="20" height="20"><path d="M4 14.5V16h1.5l8.2-8.2-1.5-1.5L4 14.5zm11.4-8.1a1 1 0 0 0 0-1.4l-1.4-1.4a1 1 0 0 0-1.4 0l-1 1 2.8 2.8 1-1z" fill="currentColor"/></svg>';
export const task = (es, de) => h('div', { class: 'task' },
  h('span', { class: 'task-ico', 'aria-hidden': 'true', html: TASK_ICON }),
  h('p', {}, h('span', { class: 'es' }, es), h('span', { class: 'sep' }, ' | '), h('span', { class: 'de' }, de)));

/** Leere Antwort abgeschickt: Feld wackelt kurz, Platzhalter sagt, was zu tun ist (statt stillem Fokus) */
export function emptyHint(input, text = 'Schreib zuerst deine Antwort hier hinein.') {
  input.placeholder = text;
  input.classList.remove('nudge'); void input.offsetWidth; input.classList.add('nudge');
  input.focus();
}

export const ref = (r) => h('span', { class: 'ref' }, `[→ ${r}]`);

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---------- Hinweise (Toasts) ----------
let toastBox;
export function toast(text, kind = '') {
  toastBox ||= document.getElementById('toasts');
  const t = h('div', { class: `toast ${kind}`, role: 'status' }, text);
  toastBox.append(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3200);
}

/** Fortschrittsring als SVG */
export function ring(value, max, label, size = 56) {
  const r = size / 2 - 5, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, value / max));
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('width', size); svg.setAttribute('height', size);
  svg.setAttribute('class', 'ring');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  svg.innerHTML = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`;
  return svg;
}

export function levelDots(level) {
  return h('span', { class: `level l${level}`, 'aria-label': `Stufe ${level} von 3` },
    [1, 2, 3].map((i) => h('i', { class: i <= level ? 'on' : '' })));
}

/** replaceChildren ohne „null“-Texte */
export const fill = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));
