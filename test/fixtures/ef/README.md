# Fixture: EF-Daten

Eingefrorene Kopie der Inhalte und der Satzprüfung der EF-Seite (`Herr-Stratmann/Spanisch_EF0`, Commit `710f92c`, Version 1.4.0, Stand 17.12.2026). Sie dient als Testfall für den Kern: Das Prüfskript lässt jede Aufgabe, jede Vokabel und jeden Satz gegen die Kern-Funktionen laufen.

- `js/data/*.js`, `js/satzcheck.js`, `korrekte-saetze.txt`: unveränderte Kopien. Nicht von Hand ändern; zum Aktualisieren neu kopieren und den Commit oben anpassen.
- `adapter.mjs`: bringt die EF-Daten in die Form, die `core/tools/pruefen.mjs` erwartet.
- Alles sind eigene Texte (keine Lehrwerksinhalte). Die Satzprüfung wandert in Schritt 7 nach `langpacks/es/`; bis dahin liegt sie hier.
