# lernseite-kern

Gemeinsamer technischer Kern für statische Lernseiten (Antwortprüfung, Fortschrittslogik, Aufgabenauswertung, später Ansichten, Design-Tokens, Prüfskript, Versionsstempel, Update-Banner, Audio-Werkzeug). Kein Build, kein Server, kein Login, keine Abhängigkeiten.

**Inhalte** (Vokabeln, Aufgaben, Hörtexte, Audios) gehören immer in die jeweilige Seite, nie in diesen Kern.

## Stand

Erledigt: Schritte 1 und 2 (Struktur, reine Funktionen), 3 (Werkzeuge) und 4 (Store mit Schemaversion, Fehlerspeicher, Empfehlungen, Jetzt üben) und 5 (CSS in Dateien aufgeteilt, Fokus-Modus, DOM-Hilfen; Design unverändert wie EF).

| Modul | Aufgabe |
| --- | --- |
| `core/js/check.js` | Normalisierung, Antwortprüfung, akzeptierte Schreibweisen (mit Sprachprofil) |
| `core/js/progress.js` | Karteikasten, Serie, Lernstufen, Pasos, XP, Racha, Wochenmeldung, Sichern-Erinnerung |
| `core/js/tasks.js` | Auswertung aller Aufgabentypen (`evaluate`, `solve`), Lückentext, Satzbaukasten, Schreibaufgabe |
| `core/js/vocab.js` | Vokabelliste mit stabilen IDs, Migration alter IDs |
| `core/tools/pruefen.mjs` | Prüfskript (nutzt dieselben Module wie die Seiten) |
| `core/js/store.js`, `errors.js`, `reco.js`, `jetzt.js` | Lernstand mit Schemaversion und Migration, Fehlerspeicher, Empfehlungen, Jetzt-üben-Plan (Speicher und Daten werden übergeben) |
| `core/css/*`, `core/fonts/` | Design der EF-Seite, auf Dateien verteilt (`docs/DESIGN.md`) |
| `core/js/ui.js`, `quiz.js`, `lines.js` | DOM-Helfer, Fokus-Modus (Kopf, Aktionsleiste), Linien aus der Konfiguration |
| `core/js/update.js`, `version.js` | Update-Banner („Dein Lernstand bleibt erhalten“), Versionszeile |
| `core/tools/stamp.py` | Versionsstempel: Hash, `version.json`, Import-Map mit `?v=`, Version X.Y.Z |
| `core/tools/sync-core.mjs` | Kern-Version in eine Seite kopieren (`--tag`, `--branch`, `--from`, `--check`) |
| `core/tools/build_audio.py` | Hörtexte aus Sprecherspuren zusammensetzen (ffmpeg) |
| `langpacks/es`, `langpacks/de` | Sprachprofile (Artikel, Zeichenleiste, Zusätze) |

## Testen

```
npm test            # Einheitentests (node:test)
npm run pruefen     # Prüfskript mit den EF-Daten als Fixture (test/fixtures/ef)
npm run browser     # Rauchtest im Browser (Playwright): Design, Aktionsleiste, Tippflächen
```

Beides braucht nur Node ≥ 18. Exit-Code 1 bei Fehlern.

## Wie eine Seite den Kern nutzt

Variante A: Die Seite hat ein Verzeichnis `core/` (Kopie einer getaggten Kern-Version) und holt es mit `tools/sync-core.mjs` . Seiten ändern `core/` nicht von Hand. Siehe `docs/ARCHITEKTUR.md`.

Regeln für die Arbeit am Kern: `CLAUDE.md`. Lizenz: MIT (Schriften: OFL).
