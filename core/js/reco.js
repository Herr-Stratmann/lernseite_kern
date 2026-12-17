// Empfehlungen: Was sollte als Nächstes geübt werden? Reine Funktion, alle Quellen werden übergeben.
//
// ctx: { due (fällige Vokabeln), errDue (fällige Fehler), checkin (state.checkin),
//        topics [{id, es, de}], sections [{id, title, sub}], texts [{id, title}], tasks [{id, title}],
//        level: (id) => 0..3,
//        routes? (Standard: Hash-Routen der EF-Seite) }
// Gewichte: fällige Vokabeln 100, fällige Fehler 95, Stationen 10 − 3·Stufe + 15 je falsches Check-in-Item,
// Vokabelabschnitte 9 − 3·Stufe, nächster Hörtext 6, nächste Schreibaufgabe 5 (je mit Gewicht aus der Selbsteinschätzung).
export const DEFAULT_ROUTES = {
  repaso: '#/vocabulario/repaso/todo', errores: '#/errores',
  topic: (id) => `#/gramatica/${id}`, vocab: (id) => `#/vocabulario/erkennen/${id}`,
  text: (id) => `#/hoeren/${id}`, task: (id) => `#/schreiben/${id}`,
};

export function recommendations(ctx, max = 4) {
  const R = { ...DEFAULT_ROUTES, ...(ctx.routes || {}) };
  const out = [];
  if (ctx.due > 0) out.push({ prio: 100, icon: '🔁', label: `${ctx.due} Vokabel${ctx.due === 1 ? '' : 'n'} wiederholen`, why: 'Heute fällig: Jetzt wiederholen bringt am meisten.', href: R.repaso });
  if (ctx.errDue > 0) out.push({ prio: 95, icon: '🩹', label: `${ctx.errDue} Fehler wiederholen`, sub: 'Mis errores', why: 'Heute fällig: kurz üben, dann sitzt es.', href: R.errores });

  const ci = ctx.checkin;
  for (const g of ctx.topics || []) {
    const lvl = ctx.level(g.id);
    if (lvl === 3) continue;
    let prio = 10 - lvl * 3;
    let why = lvl === 2 ? 'Einmal sicher – heute noch einmal festigen.' : 'Noch nicht sicher geübt.';
    const sc = ci?.scores?.[g.id];
    if (sc) {
      const miss = sc[1] - sc[0];
      prio += miss * 15;
      if (miss) why = `Im Check-in ${miss} von ${sc[1]} falsch.`;
    }
    out.push({ prio, icon: '🧩', label: `${g.es}`, sub: g.de, why, href: R.topic(g.id) });
  }
  for (const s of ctx.sections || []) {
    const lvl = ctx.level('vocab:' + s.id);
    if (lvl === 3) continue;
    let prio = 9 - lvl * 3;
    let why = lvl ? 'Noch nicht alle Wörter sicher.' : 'Noch nicht geübt.';
    const sc = ci?.scores?.['vocab:' + s.id];
    if (sc && sc[0] < sc[1]) { prio += sc[1] >= 2 ? 15 : 5; why = sc[1] >= 2 ? `Im Check-in ${sc[1] - sc[0]} von ${sc[1]} Wörtern falsch.` : 'Im Check-in eine Frage falsch (nur ein Hinweis).'; }
    out.push({ prio, icon: '📚', label: `Vokabeln ${s.title}`, sub: s.sub, why, href: R.vocab(s.id) });
  }
  const ta = { key: 'hoeren', icon: '🎧', sub: 'Hörverstehen', why: 'Ein Hörtext, den du noch nicht sicher verstanden hast.', ...(ctx.textArea || {}) };
  const nextText = (ctx.texts || []).find((t) => ctx.level(ta.key + ':' + t.id) < 2);
  if (nextText) out.push({ prio: 6 + (ci?.self ? (3 - (ci.self[ta.key] ?? 3)) * 10 : 0), icon: ta.icon, label: nextText.title, sub: ta.sub, why: ta.why, href: R.text(nextText.id) });
  const nextTask = (ctx.tasks || []).find((t) => ctx.level('schreiben:' + t.id) < 2);
  if (nextTask) out.push({ prio: 5 + (ci?.self ? (3 - (ci.self.schreiben ?? 3)) * 10 : 0), icon: '✍️', label: nextTask.title, sub: 'Textproduktion', why: 'Eine Schreibaufgabe, die du noch nicht abgeschlossen hast.', href: R.task(nextTask.id) });
  return out.sort((a, b) => b.prio - a.prio).slice(0, max);
}
