# Costoff Clarity & Change – Website

Statische Website für costoff.de nach dem Briefing vom 04.12.2026, deployt über GitHub Pages (`.github/workflows/deploy.yml`).

- `src/` – Seiten als Fragmente. Jede Seite nennt oben ihre Adresse (`<!-- path: … -->`); die alten Adressen von costoff.de bleiben erhalten:
  - `/` Startseite (`index.html`)
  - `/karriere-coaching/` Karriere-Coaching
  - `/karriere-coaching/bewerbungstraining-akut/` Bewerbungstraining & Outplacement
  - `/onboarding-coaching/` Onboarding
  - `/fuehrungskraeftecoaching/` Executive Coaching (Abschnitt `#selbst-und-stressmanagement`)
  - `/fuehrungskraeftecoaching/potenzialanalyse/` Hogan
  - `/outplacement-unternehmen/` Für Unternehmen mit Formular
  - `/uber-uns/` Über mich, `/impressum/`, `/datenschutz/`
- Gemeinsame Bausteine: `_head`, `_header`, `_footer`, Chat-Beispiele `_chat-1` bis `_chat-7`, `_included` (Was in jeder Begleitung dazugehört), `_signature`, `_ex-note`. Eingebunden mit `<!-- include: _chat-1.html -->`.
- `assets/` – `site.css`, `site.js`, lokal eingebundene Schriften (`fonts/`) und Bilder.
- `scripts/build.sh` – baut `_site/` (vollständige HTML-Dokumente, `noindex` bis zum Livegang). `{{cal}}` wird zum Calendly-Link, `{{r}}` zum relativen Pfad zur Startseite.

Lokal bauen und ansehen:

```sh
./scripts/build.sh
python3 -m http.server -d _site 8000
```

Offen:

- Selbsttest: Fragen, Punkte und Ergebnistexte in `assets/site.js` sind Platzhalter, bis der Code des Prototyps vorliegt.
- Formular für Unternehmen: in `src/unternehmen.html` `data-access-key` mit dem Web3Forms-Schlüssel füllen. Ohne Schlüssel zeigt das Formular einen Hinweis und versendet nichts.
- Livegang (Kapitel 7): Search Console, Weiterleitungen, robots.txt, Sitemap, `noindex` entfernen.
