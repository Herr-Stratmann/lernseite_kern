# Sprachpaket

Der Kern kennt keine Sprache. Alles Sprachspezifische liegt in `langpacks/<code>/` und wird übergeben (kein Import des Kerns aus `langpacks/`). Gebaut ist nur `es` (und `de` als Antwortsprache). Eine neue Sprache braucht dieselben Bausteine.

## Sprachprofil (`profile.js`, Typ `LangProfile` in `core/js/check.js`)

| Feld | Bedeutung |
| --- | --- |
| `code`, `name` | Kennung |
| `articles` | Artikel; fehlt nur er, zählt die Antwort als richtig mit Hinweis (`needArticle`) |
| `optionalTails`, `optionalHeads` | Zusätze auf der Karte, die beim Tippen entfallen dürfen (`algo`, `+ Infinitiv`; `etw.`) |
| `stripArticlesFreely` | Artikel dürfen immer fehlen (Antwortsprache Deutsch) |
| `fold` | zusätzliche Gleichsetzung (Deutsch: ä=ae, ß=ss, Bindestrich egal) |
| `specialChars` | Zeichenleiste unter Eingabefeldern |
| `hints` | Texte für „Akzent“ und „Artikel“ |

Akzente werden sprachunabhängig über Unicode-Zerlegung gleichgesetzt (`loose`).

## Sprachpaket für Freitext (kommt in Schritt 7)

`lang = { checkSentence(text, item, needRe), plausibility(text), hasNumberWord(text), needRe(src), COMPARE }`, dazu `languagetool.config.js` (Adresse, Sprachcode, deutsche Einordnung der Treffer). Das Prüfskript nimmt es über den Adapter (`A.lang`). Bis dahin liegt die spanische Satzprüfung als Kopie in `test/fixtures/ef/js/satzcheck.js`.

Regeln der Satzprüfung: lieber nichts beanstanden als zu Unrecht; „Beispiel zeigen“ ist keine Antwort; jede Musterlösung besteht die eigene Prüfung; die Regressionsliste `korrekte-saetze.txt` wächst bei jedem Fehlalarm.

## Stand es (Schritt 7)

`langpacks/es/` enthält Sprachprofil, Zahlwörter, `satzcheck.js` und `languagetool.js`. `createSatzcheck({ VOCAB, EX, EX2 })` ist eine Fabrik: Die Seite übergibt ihre Daten, der Kern importiert nie aus einer Seite. Das Prüfskript (Bereich `saetze`) nutzt dieselbe Fabrik wie die Seite.
