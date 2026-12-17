# Design (Stand EF, gilt vorerst für alle Seiten)

Florian, 17.12.2026: Das Design bleibt zunächst wie in der EF-Seite, auch für WPS. Der Kern liefert es unverändert: `core/css/` ist die EF-Datei `css/style.css`, nur auf Dateien verteilt (Zusammensetzen in dieser Reihenfolge ergibt Byte für Byte das Original). Neue Designs erst auf Wunsch, mit dem Skill `frontend-design`.

| Datei | Inhalt |
| --- | --- |
| `fonts.css` | Schriften (Barlow Condensed, Atkinson Hyperlegible, Ziffern), selbst gehostet unter `core/fonts/` mit Lizenzen (SIL OFL) |
| `tokens.css` | Farben, Linienfarben, Schriftstapel, Breiten (`:root`). Eine Seite überschreibt Tokens in ihrer eigenen `css/site.css`, die nach den Kern-Dateien geladen wird |
| `base.css` | Grundregeln (Reset, Body, Überschriften) |
| `components.css` | Komponenten und Ansichten, Touch/iPad-Regeln, Fokus-Modus, Aktionsleiste |
| `probe.css` | nur Probeklausur (optional) |
| `update.css` | Update-Banner |

Einbinden in `index.html` in genau dieser Reihenfolge (der Stempel hängt `?v=` an jede Datei). Die Leitmetapher („Red de metro“) gehört der Seite; Linien kommen aus `site.config.js` (`initLines` in `core/js/lines.js`).

Die folgenden Notizen stammen aus der EF-Seite.


Leitidee: **Red de metro.** Die Unidad heißt „Mi mundo y yo“ und dreht sich um Stadt, Viertel und Wege. Die Seite übernimmt deshalb die Sprache spanischer Metro-Beschilderung: Die drei Klausurbereiche sind Linien, die Themen sind Stationen, der Lernstand ist der Füllgrad der Station.

- **Das eine laute Element:** die Anzeigetafel „Próxima parada“ auf der Startseite (dunkles Schild, große Schmalschrift, Linienbadge). Alles andere bleibt ruhig.
- **Linien** (Farbe trägt Bedeutung, nicht Dekoration): H Hörverstehen `#C8236A`, V Vocabulario `#1F5FBF`, G Gramática `#C46200`, T Textproducción `#14905A`.
- **Text in Linienfarbe** nutzt dunklere Töne, damit kleine Schrift mind. 4,5 : 1 Kontrast hat: `--G-ink #A65300`, `--T-ink #0E6B42`; Erfolgsfarbe `--ok #0E6B42`. Die hellen Linienfarben bleiben für Linien, Punkte, Balken und Badges.
- **Grundfarben:** Bahnsteig `#F4F6F9`, Fläche `#FFFFFF`, Tinte/Schild `#16213E`, gedämpft `#5B6478`, Schiene `#D5DAE3`, Signalgelb `#FFC72C` (nur XP, Racha, Tagesziel).
- **Ziffern:** Im Fließtext kommen 0–9 aus Barlow (Schrift `Ziffern`, `unicode-range`), weil die Null von Atkinson einen Schrägstrich hat und mit 9/θ verwechselt wurde.
- **Schrift:** Barlow Condensed 600/700 für Überschriften, Stationsnamen und Zahlen (Beschilderung); Atkinson Hyperlegible für Fließtext und Aufgaben (gut lesbar, klare Unterscheidung ähnlicher Buchstaben). Beide selbst gehostet (SIL OFL), keine externen Anfragen.
- **Stationen:** 0 = leerer Ring, 1 = dicker Ring, 2 = halb gefüllt, 3 = gefüllt (dominado).
- Satzschreibweise, keine Versal-Labels, keine Mittelpunkt-Ketten in Metadaten.
- Bewegung nur als Antwort auf Handlungen (richtig/falsch, Abzeichen).

## Startseite (Variante A, seit Branch `design/metro-a-ipad`)

- Oben die Anzeigetafel mit großem Knopf „Los geht’s“, darunter ggf. der Streifen „Vokabeln fällig“.
- Darunter **„Tus líneas“: vier Linien-Karten** (2 × 2, auf dem Handy untereinander) mit Fortschrittsbalken, Kennzahl und nächster offener Station. Jede Karte führt zur Übersichtsseite der Linie.
- Das **ganze Netz** mit allen Stationen und „kann ich“-Häkchen liegt unter `#/red` („Ganzes Netz ›“).

## Navigation

- Leiste unten mit sechs Zielen: Inicio, Hören, Vokabeln, Grammatik, Schreiben, Progreso. Jede Linie hat ihr Badge als Symbol. Guardar ist über Progreso und die Startseite erreichbar und markiert in der Leiste „Progreso“.

## Touch und iPad (verbindlich)

- Jede Tippfläche mindestens 44 × 44 px (auch Häkchen-Labels, aufklappbare `summary`, Rücksprung-Links).
- `:hover`-Effekte nur in `@media (hover: hover) and (pointer: fine)`, sonst „kleben“ sie nach dem Tippen.
- Die Zahlen 1–4 vor Antworten (Tastenkürzel) werden auf reinen Touch-Geräten ausgeblendet.
- Ist ein Textfeld fokussiert (Bildschirmtastatur offen), blendet `body.typing` die Leiste unten aus.
- Safe Areas (`env(safe-area-inset-*)`) für Kopfzeile, Inhalt und Leiste; ab 1100 px Breite ist die Spalte 1000 px breit statt 860 px.

## Übungsrunden: Fokus-Modus (seit Branch `design/uebungen-fokus`)

Gemeinsamer Rahmen in `js/quiz.js`, genutzt von Grammatik-Übungen, Vokabeln (auch Karteikarten), Hören und Check-in.

- Während einer Runde sind Kopfzeile und Leiste unten ausgeblendet (`body.focus`). Oben steht ein eigener Kopf: ✕ (zurück zur Übersicht), Titel mit Linien-Badge, Zähler, XP der Runde und ein **Fortschritt aus Einzelschritten** (grün richtig, gelb fast, rot falsch, dunkel aktuell).
- **Aktionsleiste unten rechts** an immer derselben Stelle: vorher „Prüfen“ (+ „Weiß ich nicht“), danach „Weiter“ bzw. „Zum Ergebnis“. Der Hauptknopf steht immer ganz rechts.
- Ist die Bildschirmtastatur offen (`body.typing`), rutscht die Aktionsleiste unter die Aufgabe, statt über der Tastatur zu hängen.
- Ergebnisseiten verlassen den Fokus-Modus wieder (Leiste unten sichtbar).

## Arbeitsanweisungen

- Jede Anweisung (`task()` in `ui.js`) ist ein deutlicher Kasten mit Stift-Symbol: spanisch fett (1,1 rem), deutsch darunter in Tintenfarbe, nicht grau. Hinweise zum Format (`p.how`, Stufen-Tipps beim Hören, Platzhalter „Tippe die Wörter …“) ebenfalls in Tintenfarbe.
- Schreibaufgaben: Situation im Anweisungskasten, Pflichtpunkte als nummerierte Liste „Das muss in deinem Text vorkommen“, Mindestwortzahl als grüne Markierung, Ablauf in zwei nummerierten Schritten.

## Erinnerung an „Guardar“

- Auf der Startseite erscheint ein gelber Hinweis, sobald es etwas zu verlieren gibt (ab 50 XP) und noch nie gesichert wurde, seit dem letzten Sichern 150 XP dazukamen oder es 7 Tage her ist. Gesichert gilt, sobald Link, Code oder Datei erzeugt wurde (`state.saved`).

- Hören: Links in der Aktionsleiste steht immer „Nochmal hören“, damit niemand für den Player nach oben scrollen muss.
- Leere Antwort abgeschickt: Feld wackelt, Platzhalter sagt, was zu tun ist (`emptyHint`). Hinweise wie „Beantworte erst alle Fragen“ verschwinden, sobald sie erledigt sind.
