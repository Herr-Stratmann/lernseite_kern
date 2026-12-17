// „Jetzt üben“: eine Runde von etwa 10 Minuten aus bis zu drei Schritten, die es schon gibt:
//   1. fällige Vokabeln   2. fällige Fehler   3. die nächste empfohlene Grammatik-Station
// Sind weniger als zwei Schritte fällig, kommen neue Vokabeln (oder ein anderer Vorschlag) dazu.
// Hier steht nur die Logik (Plan und Fortschritt durch die Schritte); die Anzeige liegt in den Ansichten.
import { DEFAULT_ROUTES } from './reco.js';

/**
 * @param {{due:number, errDue:number, recos:object[], routes?:object, practiceRoute?:(topicId)=>string, errorsPracticeRoute?:string}} ctx
 *   recos: recommendations(…, 60)
 * @returns {{href:string, line:string, label:string}[]}  höchstens drei Schritte
 */
export function buildPlan(ctx) {
  const R = { ...DEFAULT_ROUTES, ...(ctx.routes || {}) };
  const practice = ctx.practiceRoute || ((id) => `#/ejercicios/${id}`);
  const steps = [];
  if (ctx.due) steps.push({ href: R.repaso, line: 'V', label: `${Math.min(ctx.due, 15)} fällige Vokabeln` });
  if (ctx.errDue) steps.push({ href: ctx.errorsPracticeRoute || '#/ejercicios/errores', line: 'G', label: `${Math.min(ctx.errDue, 5)} Fehler aus Mis errores` });
  const topicPrefix = R.topic('');
  const g = ctx.recos.find((r) => r.href.startsWith(topicPrefix));
  if (g) steps.push({ href: practice(g.href.split('/').pop()), line: 'G', label: g.label });
  const vocabPrefix = R.vocab('');
  const skip = [R.repaso, R.errores, topicPrefix.replace(/[^/]*$/, '')];
  const picks = [
    (r) => r.href.startsWith(vocabPrefix),
    (r) => !steps.some((s) => s.href === r.href) && !skip.some((p) => r.href === p || r.href.startsWith(p)) ,
  ];
  for (const pick of picks) {
    if (steps.length >= 2) break;
    const r = ctx.recos.find(pick);
    if (r) steps.push({ href: r.href, line: r.icon === '📚' ? 'V' : r.icon === '✍️' ? 'T' : (ctx.textLine || 'H'), label: r.icon === '📚' ? '10 neue Vokabeln' : r.label });
  }
  return steps.slice(0, 3);
}

/** Merkt sich den Plan nur im Speicher. */
export function createPlanTracker() {
  let plan = null;
  const at = (hash, href) => hash === href || hash.startsWith(href + '/');
  const indexOf = (hash) => (plan ? plan.steps.findIndex((s) => at(hash, s.href)) : -1);
  return {
    /** Route #/jetzt: Plan setzen; gibt die Adresse des ersten Schritts zurück (oder die Startseite). */
    start(steps, home = '#/') { plan = steps.length ? { steps } : null; return steps.length ? steps[0].href : home; },
    /** Bei jedem Seitenwechsel: wer die Runde verlässt, beendet sie. */
    sync(hash) { if (plan && hash !== '#/jetzt' && indexOf(hash) < 0) plan = null; },
    /** Für die Ergebnisseite: null (keine Runde), { done: true } nach dem letzten Schritt, sonst Schritt und nächster Schritt. */
    progress(hash) {
      const i = indexOf(hash);
      if (i < 0) return null;
      const next = plan.steps[i + 1];
      if (!next) { plan = null; return { done: true }; }
      return { done: false, index: i, total: plan.steps.length, next };
    },
    active: () => !!plan,
  };
}
