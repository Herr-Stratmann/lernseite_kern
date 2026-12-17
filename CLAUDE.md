# CLAUDE.md für `lernseite_kern`

Stand 17.12.2026, Schritte 1 bis 10 (Kern, Ansichten, Sprachpaket es, Template). Neue Seite: `docs/SEITE-EINRICHTEN.md`. Ausführliche Begründungen stehen in den Übergabedateien im Projektordner (nicht im Repo) und in `docs/`.

## Worum es geht

`lernseite_kern` ist der gemeinsame technische Kern für statische Lernseiten von Florian (Lehrkraft): die EF-Spanisch-Seite (`spanisch_ef0`), die WP10-Seite und künftige Seiten. Der Kern enthält **Technik** (Antwortprüfung, Fortschrittslogik, Ansichten, Design-Komponenten, Prüfskript, Versionsstempel, Update-Banner, Audio-Werkzeug). **Inhalte** (Vokabeln, Aufgaben, Hörtexte, Audios) gehören immer in die jeweilige Seite, nie in den Kern.

## Harte Regeln

1. **Kein Build, kein Server, kein Login.** Statisches HTML/CSS/ES-Module. Keine externen Schriften, Tracker oder CDNs. Einzige erlaubte externe Verbindung: LanguageTool, nur opt-in mit Zustimmung pro Sitzung.
2. **Alte Lernstände müssen weiterlaufen.** Jede Änderung am `state` bekommt einen Eintrag in `migrate()` und einen Test mit einem alten Stand. Der `storageKey` einer Seite ändert sich nie ohne Migration.
3. **Keine Lehrwerksinhalte** (PDFs, Lehrerband, Klausurvorschläge, Originaltexte) im Repo oder in Commit-Texten.
4. **Schlank bleiben.** Neue Funktion nur, wenn sie Übungszeit oder Lernfortschritt verbessert. Funktionen sind pro Seite in `site.config.js` abschaltbar. Im Zweifel weglassen.
5. **Seiten ändern `core/` nicht.** Änderungen passieren im Kern-Repo, dann Tag, dann `tools/sync-core.mjs` in der Seite.

## Fachliche Regeln (nicht ohne Absprache ändern)

- XP nur beim ersten Versuch; „Weiß ich nicht“, zweite Versuche und Karteikarten geben keine XP. Hören zählt nur den 1. Versuch für Fortschritt.
- Vokabel „gekonnt“: Fach ≥ 3 oder dreimal in Folge richtig; **dieselbe Karte direkt hintereinander zählt nicht** für die Serie.
- Ein Karteikasteneintrag pro Vokabel, gemeinsam für alle Modi und beide Lernrichtungen.
- Station gekonnt = alle vier Pasos ≥ 80 %. Themenlevel „dominado“ = an zwei verschiedenen Tagen sicher (≥ 5 Aufgaben, ≥ 80 %).
- Antwortprüfung: Normalisierung tolerant gegenüber iPad-Eingaben, fehlender Akzent/Artikel = richtig mit Hinweis, die auf der Karte angezeigte Schreibweise gilt immer, gleiche Vorgabe bei mehreren Wörtern = alle gelten.
- Satzprüfung: lieber nichts beanstanden als zu Unrecht (Falsch-Positive sind schlimmer). „Beispiel zeigen“ ist keine Antwort. Jede Musterlösung muss die eigene Prüfung bestehen; `korrekte-saetze.txt` ist die Regressionsliste.
- Ergebnisseiten zeigen nie „null“ oder „undefined“.

## Versionen und Update

- `core/tools/stamp.py` (Hash, `version.json`, Import-Map mit `?v=`) läuft per GitHub Action bei Push auf `main`. Bei Merge-Konflikten in `index.html`/`version.json`: nie von Hand lösen, `python3 core/tools/stamp.py` neu laufen lassen.
- Seitenversion X.Y.Z: Z automatisch, X.Y bewusst in `version-base.txt`. Kern-Version als SemVer-Tag im Kern-Repo, in `version.json` unter `core`.
- Update-Banner (`update.js`): Prüfung beim Start, alle 10 Minuten, bei Sichtbarwerden und `pageshow`; Text „Dein Lernstand bleibt erhalten“.

## Prüfen (vor jedem „fertig“)

1. `npm test` (Einheitentests) und `npm run pruefen` (Prüfskript mit den EF-Daten als Fixture; nach der ersten kompletten Prüfung nur den betroffenen Bereich: `node core/tools/pruefen.mjs test/fixtures/ef/adapter.mjs vokabeln|uebungen|saetze|zahlen|logik`). Exit-Code 1 = Fehler. Bei Änderungen an CSS oder DOM-Modulen zusätzlich `npm run browser`. Bereiche `hoeren | probe | schreiben` kommen mit den Ansichten (Schritt 6).
2. Im Browser aus **Schülersicht** und mit Fehleingaben prüfen, **inklusive iPad** (Bildschirmtastatur offen, Tippflächen ≥ 44 px, kein Hover, Safe Areas). Konsole ohne Fehler.
3. Einmal komplett, danach nur Geändertes. Läufe, die nach der letzten Änderung schon grün waren, nicht wiederholen.
4. Alten Spielstand laden, Sicherungslink in einem zweiten Browser öffnen.

## Design

**Das Design bleibt wie in EF, für alle Seiten (Florian, 17.12.2026); nichts umgestalten.** Tokens (Farben, Linien, Schriften) in `core/css/tokens.css`, Komponenten getrennt (`docs/DESIGN.md`). Verbindlich: Fokus-Modus mit fester Aktionsleiste unten rechts, deutliche Arbeitsanweisungen (Spanisch/Fremdsprache fett, Deutsch darunter in Tintenfarbe), Kontrast ≥ 4,5 : 1, Tippflächen ≥ 44 px, `:hover` nur unter `(hover: hover) and (pointer: fine)`, Barlow-Ziffern im Fließtext. Die Leitmetapher gehört der Seite („Red de metro“ bei EF). Neue Designs mit dem Skill `frontend-design` entwickeln.

## Arbeitsweise mit Florian

- **Erst Plan, dann Schritte.** Plan kurz abstimmen, danach selbstständig und ohne Rückfragen zu Kleinigkeiten arbeiten. Entscheidungskarte nur bei echten Weggabelungen.
- Arbeit auf einem Branch. **Push nach `main` nur nach ausdrücklicher Freigabe per Karte. Keine Pull Requests.** Florian prüft Branches und mergt direkt.
- **Branches löscht Florian selbst** (Remote-Löschen und Tag-Push scheitern aus Cloud-Sessions, nicht erneut versuchen). Florian entwickelt teils selbst in Branches: vor dem Arbeiten `git fetch`; bei abgelehntem Push nicht force-pushen, sondern fetch + merge.
- Antworten an Florian auf Deutsch, kurz, Ergebnis zuerst.
- Nie Inhalte schätzen (Vokabellisten, Checklisten): danach fragen. Scans ohne Textebene seitenweise lesen.
- Hörtexte vor der Vertonung zeigen (ElevenLabs-Credits). Datenschutz im Schulkontext: keine echten Namen im LanguageTool-Text.
- Commit-Texte deutsch, ein Satz: was und warum.

## Zuständigkeit prüfen (vor jeder Änderung)

Kern = Technik, Seite = Inhalt (Tabelle in `docs/ZUSTAENDIGKEIT.md`). Landet ein Vokabel-, Aufgaben- oder Texteintrag einer echten Seite im Kern, oder wünscht Florian eine Inhaltsänderung für EF oder WPS: **anhalten, sagen „das gehört ins EF-/WPS-Projekt (Repo …)“ und nachfragen.** `test/kern-rein.test.mjs` meldet Medien und Inhaltsdaten in `core/` und `langpacks/`. Fehler, die nur in einer Seite auftreten und aus ihren Daten stammen, gehören in die Seite.

## Struktur (Zielbild)

`core/` (`js/` reine Module, `css/`, `fonts/`, `tools/`, `schema/`) · `langpacks/es/` und `langpacks/de/` (Sprachprofil, Zahlwörter, Satzprüfung als Fabrik, LanguageTool) · `test/` (Einheitentests, `fixtures/ef/` = eingefrorene EF-Daten als Testfall) · `template/` (Vorlage für neue Seiten) · `docs/` (ARCHITEKTUR, AUFGABENTYPEN, DATENFORMATE, SPRACHPAKET, QUALITAET-CHECKLISTE).
Reine Logik (Prüfung, Fortschritt, Aufgabenauswertung) liegt **ohne DOM** in `core/js/check.js`, `progress.js`, `tasks.js`, `vocab.js`; Ansichten und Prüfskript rufen dieselben Funktionen auf. Wer einen Aufgabentyp ändert, ändert `tasks.js` (`evaluate`, `solve`), das Schema und `docs/AUFGABENTYPEN.md`, nie nur die Ansicht. Der Kern importiert nie aus `langpacks/` oder aus einer Seite: Sprachprofil und Sprachpaket werden übergeben.

## Entschieden am 17.12.2026 (nicht erneut fragen)

Kern-Repo öffentlich, Lizenz MIT (Schriften OFL) · Variante A: Seiten kopieren `core/` per `tools/sync-core.mjs` · stabile Vokabel-IDs mit Migration (`vocab.js`) · keine Tippfehlertoleranz (kein Buchstabenabstand) · Sprachpaket-Schnittstelle jetzt festgelegt, nur `es` gebaut · Hörtexte und Audios immer in der Seite · **EF-Seite ist bei SuS in Benutzung**: `storageKey` und `state`-Format bleiben, das EF-Repo wird nicht verändert, Umstellung nur ohne sichtbare Änderung und ohne Verlust des Lernstands · WPS ist noch nicht in Benutzung: Fehler dort werden mit der Umstellung behoben.

## Migrationsreihenfolge

Reine Funktionen → Werkzeuge (Stempel, Update, Audio) → Store/Fehlerspeicher/Empfehlungen → CSS-Tokens und Fokus-Modus → Ansichten → Sprachpaket → EF-Seite komplett → WP10-Seite → Template. Jeder Schritt auf eigenem Branch mit grünem Prüfskript, für SuS ohne sichtbare Änderung.
