# Neue Seite in einem Nachmittag

Ziel: Aus dem Ordner `template/` entsteht eine eigene Lernseite. Der Kern liefert Technik und Design, die Seite liefert nur Konfiguration und Inhalte.

## 1. Repo anlegen

1. Neues GitHub-Repo für die Seite anlegen, Inhalt von `template/` hineinkopieren (inklusive `.github/` und `.nojekyll`).
2. Kern holen: `node <pfad-zum-kern>/core/tools/sync-core.mjs --from=<pfad-zum-kern>` (oder mit `--tag=v0.1.0`, sobald es einen Tag gibt). Das legt `core/` mit `VERSION` und `MANIFEST.json` an. **`core/` wird nie von Hand geändert.**
3. `python3 core/tools/stamp.py` erzeugt `version.json` und den Stempel in `index.html`. Danach macht das die GitHub Action bei jedem Push auf `main`.

## 2. Konfiguration (`js/site.config.js`)

| Feld | Bedeutung |
| --- | --- |
| `id`, `storageKey` | Kennung der Seite und Schlüssel des Lernstands. **Eindeutig je Seite und nie wieder ändern**, sobald Lernende die Seite nutzen. Beide Seiten unter `herr-stratmann.github.io` teilen sich sonst den Speicher. |
| `textArea` | `'lesen'` (Linie L) oder `'hoeren'` (Linie H, mit Audio). `data.hoeren` liefert in beiden Fällen die Texte. |
| `lines` | Linien: Kürzel, Farbe, Name. Die Farben bleiben wie in `docs/DESIGN.md`. |
| `features` | Funktionen ein oder aus: `lesen`/`hoeren`, `schreiben`, `checkin`, `jetzt`, `errores`, `probe`, `languagetool`, `zufall`. |
| `texts` | Texte der Seite (Startseite, Vokabelmenü, „Über diese Seite“, Dateiname der Sicherung). |
| `oldSection`, `vocabDefault` | Welche Vokabelabschnitte früherer Stoff sind (einklappbar) und welche vorgewählt sind. |
| `badges` | Abzeichen mit Symbol und Texten. Die Bedingungen stehen im Kern. |
| `lang` | Sprachprofile, Satzprüfung und LanguageTool (Sprachpaket `es`; siehe `docs/SPRACHPAKET.md`). |
| `data` | Die Datenmodule aus `js/data/`. |

## 3. Inhalte (`js/data/`)

Formate: `docs/DATENFORMATE.md` und `docs/AUFGABENTYPEN.md`. Das Template enthält je ein kleines Beispiel. Regeln:

- **Nie Inhalte schätzen.** Vokabellisten, Seitenzahlen und Checklisten kommen von der Lehrkraft.
- Keine Lehrwerksinhalte (Texte, Aufgaben, Beispielsätze) übernehmen. Alles ist eigen geschrieben.
- Vokabel-IDs bleiben stabil: Wer ein Wort umschreibt, vergibt vorher `opt.id`.
- Hörtexte und Audios gehören in die Seite (`audio/`, `tools/audio-manifest.json`). Texte vor der Vertonung zeigen lassen.

## 4. Prüfen

```
node core/tools/pruefen.mjs tools/pruefen-adapter.mjs
```

Exit-Code 1 bedeutet Fehler. Danach `docs/QUALITAET-CHECKLISTE.md` im Browser durchgehen (Schülersicht, iPad, Konsole ohne Fehler, alter Spielstand, Sicherungslink).

## 5. Veröffentlichen

GitHub Pages: Branch `main`, Ordner `/`. Arbeit auf einem Branch, Push nach `main` nur nach Freigabe. Kern-Updates: Tag im Kern-Repo, dann `sync-core` in der Seite, Prüfskript, Browsertest, Commit.
