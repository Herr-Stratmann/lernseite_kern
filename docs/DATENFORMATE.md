# Datenformate

## Vokabeln

Eingabe (`core/schema/vocab.schema.json`): Abschnitt → Zeilen `[fremdsprachig, deutsch, optionen?]`. `buildVocab()` macht daraus `{id, legacyId, sec, fl, de, a, mc, group}` (`fl` = Fremdsprache, `de` = Muttersprache).

### Stabile IDs (Entscheidung 17.12.2026)

Bisher: `id = Abschnitt:slug(fremdsprachig)`. Eine korrigierte Schreibweise kostete den Lernstand dieses Worts. Künftig darf jede Zeile eine explizite `id` in den Optionen tragen. Ohne `id` gilt weiter die alte Bildung (`legacyId`), damit bestehende Stände ohne Eingriff weiterlaufen.

Umstellung eines Worts auf eine feste ID: `id` eintragen, danach `migrateVocabIds(state.vocab, vocab)` beim Laden des Stands (Store, Schritt 4). Bei Kollision gewinnt die Karte mit dem höheren Fach. Das Prüfskript meldet doppelte IDs.

`group: 'alt'` kennzeichnet früheren Stoff (statt der Abschnitts-ID-Vorsilbe `u1`/`b1`).

### Karteikasten-Eintrag

`state.vocab[id] = [fach, fällig_am (Tagnummer), serie]`. Ältere Einträge mit zwei Elementen bleiben gültig (Serie = 0). Fächer 0–5, Abstände `[0, 1, 2, 4, 7, 14]` Tage. Ein Eintrag je Wort, gemeinsam für alle Modi und beide Richtungen.

## Lernstand (`state`) – Ziel für Schritt 4

Der **bestehende** Aufbau der EF-Seite bleibt unverändert lesbar (siehe Übergabe 1.5). Neu kommt eine echte Schemaversion: `v` zählt ab 2 hoch, `migrate()` führt Stufe für Stufe von der kleineren Version aus. Jede Änderung am Aufbau bekommt eine Stufe und einen Test mit einem alten Stand. `storageKey` und ein Seitenkennzeichen im Sicherungsformat verhindern, dass ein Stand in die falsche Seite geladen wird.

## Weitere Schemas

`hoeren.schema.json` (Hörtexte) und die Daten der Schreibaufgaben folgen mit den Ansichten (Schritt 6), weil ihr Format dort festgelegt wird.
