# Architektur

## Grundsatz

Statische Seiten ohne Build, Server, Login. Der Kern liefert **Technik**, jede Seite liefert **Inhalte** und eine `site.config.js`.

```
Seite                              Kern (Kopie in core/)
  site.config.js  ───────────────▶  Ansichten, Router, Store (ab Schritt 4–6)
  data/ (Vokabeln, Aufgaben, …)  ─▶  core/js/vocab.js, tasks.js
  audio/                             core/js/check.js, progress.js   (reine Funktionen)
                                     langpacks/<sprache>/            (Sprachprofil, Satzprüfung)
```

## Wie der Kern in die Seiten kommt (Variante A)

Die Seite hat `core/` als Kopie einer **getaggten** Kern-Version (`core/VERSION`). `tools/sync-core.mjs` (Schritt 3) holt die Version und ersetzt `core/` vollständig. Seiten ändern `core/` nicht von Hand, das Prüfskript meldet Abweichungen per Hash. Änderungen am Kern: im Kern-Repo, Tag, `sync-core` in jeder Seite.

## Reine Funktionen (Schritt 2)

Kein Modul unter `core/js/` greift auf `document`, `window` oder `localStorage` zu. Zustand wird übergeben, nie importiert. Dadurch benutzen Ansicht und Prüfskript **dieselben** Funktionen (die Nachbildung der Aufgabentypen im alten `pruefen.mjs` entfällt).

| Modul | Wichtige Funktionen |
| --- | --- |
| `check.js` | `clean`, `loose`, `checkTyped(input, answers, {needArticle, profile})`, `foreignAnswers`, `nativeAnswers`, `checkNative`, `siblingsOf` |
| `progress.js` | `vocabStep`, `isSolid`, `sectionStats`, `topicLevelOf`, `vocabLevelOf`, `recommendedPaso`, `recordPaso`, `xpFor`, `touchStreak`, `currentStreak`, `weekSummary`, `needsSave` |
| `tasks.js` | `evaluate(it, response, env)`, `solve(it)`, `parseCloze`, `kastenExpected`, `writeProblems`, `modelProblems`, `ELIGIBLE`, `NO_RETRY` |
| `vocab.js` | `buildVocab`, `legacyId`, `migrateVocabIds`, `idProblems` |

`evaluate` und `solve` sind das Paar, auf dem das Prüfskript beruht: **Jede Musterlösung muss `evaluate(it, solve(it)).ok` bestehen.**

## Fachliche Regeln im Code

Die Regeln aus `CLAUDE.md` („Fachliche Regeln“) sind in `progress.js` und `check.js` umgesetzt und im Prüfskript (Bereich `logik`) und in `test/*.test.mjs` abgesichert. Ändert sich eine Regel, ändert sich der Test zuerst.

## Fahrplan

Schritt 3 Werkzeuge (Stempel, Version, Update-Banner, Audio, sync-core) · 4 Store, Fehlerspeicher, Empfehlungen, Jetzt üben mit Schemaversion · 5 CSS-Tokens, Fokus-Modus · 6 Ansichten · 7 Sprachpaket `es` (Satzprüfung, LanguageTool) · 8 EF-Seite umstellen · 9 WPS umstellen · 10 Template.
