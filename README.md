# lernseite-kern

Gemeinsamer technischer Kern für statische Lernseiten (Antwortprüfung, Fortschrittslogik, Aufgabenauswertung, später Ansichten, Design-Tokens, Prüfskript, Versionsstempel, Update-Banner, Audio-Werkzeug). Kein Build, kein Server, kein Login, keine Abhängigkeiten.

**Inhalte** (Vokabeln, Aufgaben, Hörtexte, Audios) gehören immer in die jeweilige Seite, nie in diesen Kern.

## Stand

Schritte 1 und 2 der Migration sind erledigt: Struktur und die reinen Funktionen ohne DOM.

| Modul | Aufgabe |
| --- | --- |
| `core/js/check.js` | Normalisierung, Antwortprüfung, akzeptierte Schreibweisen (mit Sprachprofil) |
| `core/js/progress.js` | Karteikasten, Serie, Lernstufen, Pasos, XP, Racha, Wochenmeldung, Sichern-Erinnerung |
| `core/js/tasks.js` | Auswertung aller Aufgabentypen (`evaluate`, `solve`), Lückentext, Satzbaukasten, Schreibaufgabe |
| `core/js/vocab.js` | Vokabelliste mit stabilen IDs, Migration alter IDs |
| `core/tools/pruefen.mjs` | Prüfskript (nutzt dieselben Module wie die Seiten) |
| `langpacks/es`, `langpacks/de` | Sprachprofile (Artikel, Zeichenleiste, Zusätze) |

## Testen

```
npm test            # Einheitentests (node:test)
npm run pruefen     # Prüfskript mit den EF-Daten als Fixture (test/fixtures/ef)
```

Beides braucht nur Node ≥ 18. Exit-Code 1 bei Fehlern.

## Wie eine Seite den Kern nutzt

Variante A: Die Seite hat ein Verzeichnis `core/` (Kopie einer getaggten Kern-Version) und holt es mit `tools/sync-core.mjs` (kommt in Schritt 3). Seiten ändern `core/` nicht von Hand. Siehe `docs/ARCHITEKTUR.md`.

Regeln für die Arbeit am Kern: `CLAUDE.md`. Lizenz: MIT (Schriften: OFL).
