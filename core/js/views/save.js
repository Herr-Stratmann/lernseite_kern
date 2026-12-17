import { text, site, state, exportCode, exportLink, decodeCode, replaceState, resetState, checkBadges, markSaved } from '../runtime.js';
import { h, toast } from '../ui.js';

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('📋 Kopiert!'); }
  catch (e) { toast('Kopieren ging nicht – bitte von Hand markieren und kopieren.'); }
}

function summaryOf(s) {
  const words = Object.values(s.vocab || {}).filter((c) => c[0] >= 3 || (c[2] || 0) >= 3).length;
  return `${s.xp} XP · ${words} sichere Vokabeln · ${Object.keys(s.badges || {}).length} Abzeichen · Racha-Rekord ${s.streak?.best || 0}`;
}

export function render(app) {
  const out = h('div', { class: 'export-out' });
  const importMsg = h('div', { 'aria-live': 'polite' });
  const field = h('textarea', { rows: 3, placeholder: 'Link oder Code hier einfügen', 'aria-label': 'Link oder Code', oninput: () => importMsg.replaceChildren() });

  app.append(
    h('section', { class: 'panel' },
      h('h1', {}, 'Guardar ', h('span', { class: 'de-sub' }, 'Fortschritt sichern')),
      h('p', {}, 'Dein Fortschritt wird automatisch in diesem Browser gespeichert. Es gibt kein Konto, und die Seite schickt deinen Lernstand an keinen Server. Nur wenn du ausdrücklich die LanguageTool-Prüfung für einen Satz benutzt, wird dieser eine Satz an languagetool.org geschickt.'),
      h('p', { class: 'muted' }, 'Wenn du auf einem anderen Gerät oder in einem anderen Browser weiterlernen willst, oder wenn du den Browserverlauf löschst, nimm deinen Stand mit:'),
      h('div', { class: 'row' },
        h('button', {
          class: 'btn primary', onclick: async () => {
            const link = await exportLink();
            markSaved();
            out.replaceChildren(
              h('p', {}, h('b', {}, 'Dein persönlicher Link: '), 'Speichere ihn als Lesezeichen oder schick ihn dir selbst. Wer den Link öffnet, übernimmt diesen Stand.'),
              h('textarea', { rows: 3, readonly: true, class: 'mono', onclick: (e) => e.target.select() }, link),
              h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => copy(link) }, '📋 Link kopieren'),
                navigator.share ? h('button', { class: 'btn', onclick: () => navigator.share({ title: text('shareTitle', 'Mein Spanisch-Lernstand'), url: link }).catch(() => {}) }, '📤 Teilen') : null),
              h('p', { class: 'muted small' }, 'Der Link ist lang, das ist normal: Er enthält deinen ganzen Stand. Kopiere ihn, tippe ihn nicht ab (z. B. per Mail oder Messenger an dich selbst schicken). Der Link speichert den Stand von jetzt. Wenn du weiterlernst, erzeuge später einfach einen neuen.'));
          },
        }, '🔗 Link erzeugen'),
        h('button', {
          class: 'btn', onclick: async () => {
            const code = await exportCode();
            markSaved();
            out.replaceChildren(h('p', {}, h('b', {}, 'Dein Code:')), h('textarea', { rows: 4, readonly: true, class: 'mono', onclick: (e) => e.target.select() }, code),
              h('button', { class: 'btn', onclick: () => copy(code) }, '📋 Code kopieren'));
          },
        }, '🔢 Code anzeigen'),
        h('button', {
          class: 'btn', onclick: async () => {
            const blob = new Blob([JSON.stringify(state)], { type: 'application/json' });
            const a = h('a', { href: URL.createObjectURL(blob), download: `${text('downloadPrefix', site.id + '-')}${state.xpDay ? new Date().toISOString().slice(0, 10) : ''}.json` });
            document.body.append(a); a.click(); a.remove();
            markSaved();
          },
        }, '⬇️ Als Datei speichern'),
      ),
      out,
    ),
    h('section', { class: 'panel' },
      h('h2', {}, 'Cargar ', h('span', { class: 'de-sub' }, 'Stand laden')),
      h('p', { class: 'muted' }, 'Füge deinen Link oder Code ein oder wähle deine gespeicherte Datei.'),
      field,
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: async () => { try { preview(importMsg, await decodeCode(field.value)); } catch (e) { importMsg.replaceChildren(h('p', { class: 'feedback bad' }, 'Das ist kein gültiger Link oder Code.')); } } }, 'Prüfen'),
        h('label', { class: 'btn' }, '📂 Datei wählen', h('input', {
          type: 'file', accept: '.json,application/json', class: 'visually-hidden',
          onchange: async (e) => {
            try { const txt = await e.target.files[0].text(); const data = JSON.parse(txt); if (data.v !== 1) throw new Error(); preview(importMsg, data); }
            catch (err) { importMsg.replaceChildren(h('p', { class: 'feedback bad' }, 'Diese Datei konnte nicht gelesen werden.')); }
          },
        })),
      ),
      importMsg,
    ),
    h('section', { class: 'panel' },
      h('details', {}, h('summary', {}, '🗑️ Neu anfangen'),
        h('p', {}, 'Löscht deinen Fortschritt in diesem Browser. Sichere ihn vorher, falls du ihn noch brauchst.'),
        h('button', { class: 'btn danger', onclick: (e) => {
          const b = e.currentTarget;
          if (b.dataset.sure) { resetState(); toast('Fortschritt gelöscht.'); location.hash = '#/'; }
          else { b.dataset.sure = '1'; b.textContent = 'Wirklich alles löschen? Nochmal tippen.'; }
        } }, 'Fortschritt löschen'))),
  );
}

function preview(box, data) {
  box.replaceChildren(h('div', { class: 'feedback hint' },
    h('p', {}, h('b', {}, 'Gefundener Stand: '), summaryOf(data)),
    h('p', {}, h('b', {}, 'Aktueller Stand hier: '), summaryOf(state)),
    h('p', { class: 'small' }, 'Beim Übernehmen wird der aktuelle Stand in diesem Browser ersetzt.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn primary', onclick: () => { replaceState(data); checkBadges(); toast('✅ Stand übernommen.'); location.hash = '#/'; } }, 'Übernehmen'),
      h('button', { class: 'btn', onclick: () => box.replaceChildren() }, 'Abbrechen'))));
}

export async function renderLoad(app, code) {
  const box = h('div');
  app.append(h('section', { class: 'panel' }, h('h1', {}, 'Lernstand laden'), box));
  try {
    const data = await decodeCode(code);
    preview(box, data);
    box.querySelector('.btn:not(.primary)').onclick = () => { location.hash = '#/'; };
  } catch (e) {
    box.replaceChildren(h('p', { class: 'feedback bad' }, 'Dieser Link ist ungültig oder unvollständig. Kopiere ihn bitte noch einmal vollständig.'), h('a', { class: 'btn', href: '#/' }, 'Zur Startseite'));
  }
}
