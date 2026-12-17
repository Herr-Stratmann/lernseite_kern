# Datenformate

## Vokabeln

Eingabe (`core/schema/vocab.schema.json`): Abschnitt → Zeilen `[fremdsprachig, deutsch, optionen?]`. `buildVocab()` macht daraus `{id, legacyId, sec, fl, de, a, mc, group}` (`fl` = Fremdsprache, `de` = Muttersprache).

### Stabile IDs (Entscheidung 17.12.2026)

Bisher: `id = Abschnitt:slug(fremdsprachig)`. Eine korrigierte Schreibweise kostete den Lernstand dieses Worts. Künftig darf jede Zeile eine explizite `id` in den Optionen tragen. Ohne `id` gilt weiter die alte Bildung (`legacyId`), damit bestehende Stände ohne Eingriff weiterlaufen.

Umstellung eines Worts auf eine feste ID: `id` eintragen, danach `migrateVocabIds(state.vocab, vocab)` beim Laden des Stands (Store, Schritt 4). Bei Kollision gewinnt die Karte mit dem höheren Fach. Das Prüfskript meldet doppelte IDs.

`group: 'alt'` kennzeichnet früheren Stoff (statt der Abschnitts-ID-Vorsilbe `u1`/`b1`).

### Karteikasten-Eintrag

`state.vocab[id] = [fach, fällig_am (Tagnummer), serie]`. Ältere Einträge mit zwei Elementen bleiben gültig (Serie = 0). Fächer 0–5, Abstände `[0, 1, 2, 4, 7, 14]` Tage. Ein Eintrag je Wort, gemeinsam für alle Modi und beide Richtungen.

## Lernstand (`state`)

Erzeugt und migriert von `core/js/store.js` (`createStore`, `migrateState`). Der **bestehende** Aufbau der EF-Seite bleibt unverändert lesbar; ein Altstand ohne neue Felder wird ohne Verlust übernommen (Test `Altstand ohne sv`).

- `v: 1` bleibt immer so (daran erkennen ältere Seitenversionen den Stand und Sicherungslinks).
- **`sv`** ist die echte Schemaversion (fehlt = 1, heute 2). `MIGRATIONS[n]` hebt von `n` auf `n+1`; jede Änderung am Aufbau bekommt eine Stufe und einen Test mit einem alten Stand.
- **`site`** (ab sv 2) ist die Seitenkennung. Ein Sicherungslink mit fremder Kennung wird abgelehnt („gehört zu einer anderen Lernseite“); Links ohne Kennung (vor sv 2) werden angenommen.
- Seitenspezifische Zusatzfelder (z. B. `probe`) kommen über `createStore({ extraState })`; ihr Typ wird beim Laden erzwungen. `vdir` (Lernrichtung) wird unverändert durchgereicht.
- Kaputte oder fremde Daten werfen nie: fehlende Felder bekommen Standardwerte, Felder mit falschem Typ werden zurückgesetzt, alte Vokabel-IDs werden auf stabile umgestellt.
- Limits (halten den Link kurz): 60 Tage `xpDay`, 30 Tage `hist`, 40 Fehler, Schreibentwurf 2000 Zeichen.

### Fehlerspeicher (`state.errors`)

Schlüssel `topic:hash(signature)` (djb2, Schlüsselbildung in `errors.js` unverändert, Test mit festem Wert aus EF 1.4.0). Eintrag `{topic, it (Kopie der Aufgabe), b (geschaffte Wiederholungen), due (Tagnummer), n (Fehlversuche), d (Tag des ersten Fehlers)}`. Abstände 1, 3, 7 Tage.

## Weitere Schemas

`hoeren.schema.json` (Hörtexte) und die Daten der Schreibaufgaben folgen mit den Ansichten (Schritt 6), weil ihr Format dort festgelegt wird.
