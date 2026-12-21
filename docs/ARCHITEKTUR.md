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

Die Seite hat `core/` als Kopie einer **getaggten** Kern-Version (`core/VERSION`). `core/tools/sync-core.mjs` holt die Version und ersetzt `core/` vollständig. Seiten ändern `core/` nicht von Hand, das Prüfskript meldet Abweichungen per Hash. Änderungen am Kern: im Kern-Repo, Tag, `sync-core` in jeder Seite. Den Tag `v<version>` legt die Action `auto-tag` bei Push auf main automatisch an, sobald `package.json` eine neue Version hat; Version also vor dem Merge in `package.json` erhöhen.

## Reine Funktionen (Schritt 2)

Kein Modul unter `core/js/` greift auf `document`, `window` oder `localStorage` zu. Zustand wird übergeben, nie importiert. Dadurch benutzen Ansicht und Prüfskript **dieselben** Funktionen (die Nachbildung der Aufgabentypen im alten `pruefen.mjs` entfällt).

| Modul | Wichtige Funktionen |
| --- | --- |
| `check.js` | `clean`, `loose`, `checkTyped(input, answers, {needArticle, profile})`, `foreignAnswers`, `nativeAnswers`, `checkNative`, `siblingsOf` |
| `progress.js` | `vocabStep`, `isSolid`, `sectionStats`, `topicLevelOf`, `vocabLevelOf`, `recommendedPaso`, `recordPaso`, `xpFor`, `touchStreak`, `currentStreak`, `weekSummary`, `needsSave` |
| `tasks.js` | `evaluate(it, response, env)`, `solve(it)`, `parseCloze`, `kastenExpected`, `writeProblems`, `modelProblems`, `ELIGIBLE`, `NO_RETRY` |
| `vocab.js` | `buildVocab`, `legacyId`, `migrateVocabIds`, `idProblems` |
| `store.js` | `createStore({siteId, storageKey, storage, vocab, …})`, `migrateState`, Sichern (`exportCode`, `exportLink`, `decodeCode`); Speicher wird übergeben, kein DOM |
| `errors.js` | `createErrors(store, {poolFor, hasTopic})`: Fehlerspeicher, Fehlerrunde |
| `reco.js`, `jetzt.js` | `recommendations(ctx)`, `buildPlan(ctx)`, `createPlanTracker()`: reine Funktionen, Quellen und Routen werden übergeben |

`evaluate` und `solve` sind das Paar, auf dem das Prüfskript beruht: **Jede Musterlösung muss `evaluate(it, solve(it)).ok` bestehen.**

## Fachliche Regeln im Code

Die Regeln aus `CLAUDE.md` („Fachliche Regeln“) sind in `progress.js` und `check.js` umgesetzt und im Prüfskript (Bereich `logik`) und in `test/*.test.mjs` abgesichert. Ändert sich eine Regel, ändert sich der Test zuerst.

## Fahrplan

Schritte 3 (Werkzeuge) und 4 (Store, Fehlerspeicher, Empfehlungen, Jetzt üben mit Schemaversion) sind erledigt · 5 CSS-Tokens, Fokus-Modus · 6 Ansichten · 7 Sprachpaket `es` (Satzprüfung, LanguageTool) · 8 EF-Seite umstellen · 9 WPS umstellen · 10 Template.

## Werkzeuge einer Seite

```
node core/tools/sync-core.mjs --tag=v0.2.0 --langs=es   # core/ ersetzen (Kopie + MANIFEST.json)
node core/tools/sync-core.mjs --branch=main --langs=es    # ohne Tag: Stand von main (Version aus package.json)
node core/tools/sync-core.mjs --check                   # Hand-Änderungen an core/ melden (Exit 1)
python3 core/tools/stamp.py                             # Stempel; per GitHub Action bei Push auf main
python3 core/tools/build_audio.py <spuren> [text-id]    # Hörtexte (ffmpeg), Manifest tools/audio-manifest.json
```

`stamp.py` nimmt alle `*.js` unter `js/` und `core/` (ohne `core/tools`) und alle `*.css` unter `css/` und `core/css/` in Hash und Import-Map auf. Bei Merge-Konflikten in `index.html` oder `version.json` nie von Hand lösen, sondern `stamp.py` neu laufen lassen. Die Action liegt in `template/.github/workflows/stamp.yml` (Schritt 10).
