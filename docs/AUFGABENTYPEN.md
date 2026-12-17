# Aufgabentypen

Format der Daten: `core/schema/aufgaben.schema.json`. Auswertung: `core/js/tasks.js`. Die Ansicht zeigt nur an und sammelt die Eingaben in der `response`-Form unten ein.

| `t` | Daten | `response` | Wertung |
| --- | --- | --- | --- |
| `mc` | `q`, `o` (erste Option richtig, Ansicht mischt), `h?` | `{choice}` | genau die erste Option |
| `gap` | `q` mit `___`, `a[]`, `h?` | `{text}` | `checkTyped`; fehlender Akzent = richtig mit Hinweis |
| `tab` | `verb`, `a[6]` | `{texts[6]}` | alle sechs Formen; ein Hinweis genügt für „mit Hinweis“ |
| `match` | `q`, `pairs[[links, rechts]]` | `{values[]}` je Paar | alle Paare; leere Auswahl = `empty` (nicht werten) |
| `order` | `w` (Kärtchen mit `|`), `a[]`, `de` | `{text}` Kärtchen mit Leerzeichen | eine der Lösungen nach `clean` |
| `forma` | `w` (Bausteine mit `/`), `a[]`, `de?` | `{text}` | wie `gap` |
| `fix` | `q` (fehlerhafter Satz), `a[]` | `{text}` | unveränderter Satz = `unchanged` (nicht werten); unterscheidet sich die Lösung nur im Akzent von `q`, gilt nur die exakte Schreibweise |
| `tr` | `q`, `how`, `a[]` | `{text}` | wie `gap` |
| `cloze` | `text` mit `{lösung/alt\|hinweis}`, `bank?` | `{texts[]}` je Lücke | ≥ 80 % der Lücken (`CLOZE_PASS`) |
| `kasten` | `verb`, `subj[[anzeige, form]]`, `dest[[anzeige, verbindung]]`, `mid?`, `n?` | `{rows[{subj, dest, text}]}` | jede Zeile gegen `form + mid + verbindung`; „no“ davor erlaubt |
| `write` | `q`, `model`, `min?`, `need?` | – (Ansicht, Vergleichsschritt) | `writeProblems` vor dem Vergleich; Beispiel muss `modelProblems` bestehen |

## Rückgabe von `evaluate`

`{ok, hint, empty?, unchanged?, expected?, good?, total?, rows?}`. `hint` = richtig mit Hinweis (Akzent oder Artikel), `rows` = Ergebnis je Zeile bei `tab`, `match`, `cloze`, `kasten`.

## Regeln

- **XP nur beim ersten Versuch**; `retry`, „Weiß ich nicht“ und „Beispiel zeigen“ geben nichts (`progress.xpFor`).
- **Fehlerspeicher** nimmt nur `ELIGIBLE` (mc, gap, order, fix, tr, forma, match, tab). `NO_RETRY` (cloze, write, kasten) kommen nicht ein zweites Mal in dieselbe Runde.
- Pasos: 1 Entender, 2 Practicar, 3 Aplicar, 4 Producir; Station gekonnt = alle vier ≥ 80 %.
- Neuer Typ: `tasks.js` (`evaluate`, `solve`, `TYPES`), Schema, diese Tabelle, Prüfskript (formale Prüfung) und ein Einheitentest, in dieser Reihenfolge.
