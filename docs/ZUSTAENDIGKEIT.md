# Zuständigkeit: Kern oder Seite?

Drei Repos, drei Aufgaben. Wer eine Änderung beginnt, entscheidet zuerst, wohin sie gehört. Im Zweifel anhalten und Florian fragen, nicht „kurz hier mitändern“.

| Änderung | Gehört in | Beispiel |
| --- | --- | --- |
| Neue Vokabel, Aufgabe, Lesetext, Hörtext, Audio, Checkliste, Thementext | **Seite** (`js/data/`, `audio/`) | Aufgabe zu Station 3 ergänzen |
| Seitenname, Linien, Abzeichen, Texte der Startseite, Funktionen an/aus | **Seite** (`js/site.config.js`) | Probe ausschalten |
| Seitenspezifische Satzregeln | **Seite** (`js/satz-rules.js`) | Regel nur für Station 5 |
| Wie Antworten geprüft werden, XP, Karteikasten, Ansichten, Aufgabentypen, Design, Prüfskript, Update-Banner, Stempel | **Kern** | Neuer Aufgabentyp, Button größer |
| Fehler in einer Ansicht, die auf jeder Seite auftritt | **Kern** | Ergebnisseite zeigt „undefined“ |
| Sprachlogik (Zahlwörter, Artikel, Akzent-Toleranz, allgemeine Satzprüfung) | **Kern** (`langpacks/`) | Neue Regel für alle es-Seiten |
| `core/` in einer Seite | **nie von Hand**, nur `sync-core` | |
| Lernstand-Format, `storageKey` | **Kern** mit `migrate()` und Test; `storageKey` nie ändern | |

## Anhalten und fragen, wenn

- in einer Seite eine Datei unter `core/` geändert werden müsste (Fehler oder Wunsch gehört in den Kern),
- im Kern ein Vokabel-, Aufgaben- oder Texteintrag einer echten Seite landen würde (Inhalt gehört in die Seite; Ausnahme: `template/` und `test/fixtures/` als Beispiele und Testfälle),
- eine Änderung beide Seiten betrifft, aber nur in einer gemacht wird (danach erst Kern, dann Tag, dann `sync-core` in jeder Seite),
- die EF-Seite betroffen ist: sie ist bei SuS in Benutzung (kein Verlust des Lernstands, keine sichtbare Änderung ohne Absprache).

## Technische Sicherung

- Seiten: `node core/tools/sync-core.mjs --check` meldet jede Abweichung in `core/` (Hash je Datei, `core/MANIFEST.json`). Läuft als GitHub Action bei jedem Push und nach jedem Prüflauf.
- Kern: `test/kern-rein.test.mjs` schlägt an, wenn in `core/` oder `langpacks/` Audios, PDFs oder Inhaltsdaten liegen (z. B. `vocab.js`, `exercises*.js`, `lesen.js`).
- Beides ist ein Hinweis, kein Ersatz für die Frage oben.

## Kern ändern und verteilen

1. Branch im Kern-Repo, `npm test`, `npm run pruefen`, bei CSS/DOM `npm run browser`.
2. Nach Freigabe auf `main`, Tag setzen (Florian).
3. In jeder Seite: `node core/tools/sync-core.mjs --from=<kern>` (oder `--tag=vX.Y.Z`), Prüfskript der Seite, Browsertest, Commit.
