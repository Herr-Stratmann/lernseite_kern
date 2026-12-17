# Neue Lernseite (Vorlage)

Vorlage für eine Lernseite auf dem gemeinsamen Kern (`lernseite_kern`). Anleitung: `docs/SEITE-EINRICHTEN.md` im Kern-Repo.

1. Inhalt dieses Ordners in ein neues Repo kopieren.
2. `node <kern>/core/tools/sync-core.mjs --from=<kern>` holt `core/`.
3. `js/site.config.js` anpassen (Kennung, `storageKey`, Linien, Texte), `js/data/` mit eigenen Inhalten füllen, `index.html` (Titel, Kopfzeile, Navigation) anpassen.
4. `node core/tools/pruefen.mjs tools/pruefen-adapter.mjs`, danach im Browser prüfen.

Die Beispieldaten sind bewusst winzig und nur zum Starten gedacht.
