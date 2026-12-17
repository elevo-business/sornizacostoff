# Costoff Clarity & Change – Website

Statische Website für costoff.de nach dem Briefing vom 04.12.2026, deployt über GitHub Pages (`.github/workflows/deploy.yml`).

- `src/` – Seiten als Fragmente. Jede Seite nennt oben ihre Adresse (`<!-- path: … -->`); die alten Adressen von costoff.de bleiben erhalten:
  - `/` Startseite (`index.html`)
  - `/karriere-coaching/` Karriere-Coaching
  - `/karriere-coaching/bewerbungstraining-akut/` Bewerbungstraining & Outplacement
  - `/karriere-coaching/bewerbungstraining-akut/lebenslauf-optimierung/` und `…/bewerbung-ueber-personalberater/` – alte Unterseiten mit Search-Console-Klicks, Texte wörtlich von der alten Seite
  - `/onboarding-coaching/` Onboarding
  - `/fuehrungskraeftecoaching/` Executive Coaching (Abschnitt `#selbst-und-stressmanagement`)
  - `/fuehrungskraeftecoaching/potenzialanalyse/` Hogan
  - `/outplacement-unternehmen/` Für Unternehmen (Kontakt über Calendly und E-Mail)
  - `/uber-uns/` Über mich, `/impressum/`, `/datenschutz/`
- Gemeinsame Bausteine: `_head`, `_header`, `_footer`, Chat-Beispiele `_chat-1` bis `_chat-7`, `_included` (Was in jeder Begleitung dazugehört), `_signature`, `_ex-note`. Eingebunden mit `<!-- include: _chat-1.html -->`.
- `assets/` – `site.css`, `site.js`, lokal eingebundene Schriften (`fonts/`) und Bilder.
- `scripts/build.sh` – baut `_site/` (vollständige HTML-Dokumente, `noindex` bis zum Livegang). `{{cal}}` wird zum Calendly-Link, `{{r}}` zum relativen Pfad zur Startseite.
- `src/404.html` – Fehlerseite, wird zu `_site/404.html` mit absoluten Links (`/`), weil der Server sie unter jeder Adresse ausliefert.
- `redirects.csv` – einzige Quelle der Weiterleitungen (301) alter Adressen. Eine Zeile je alter Adresse (ohne `/` am Ende, die Variante mit `/` legt der Build an). Der Build bricht ab, wenn ein Ziel keine Seite ist oder eine Kette entsteht, und schreibt daraus `_nginx/redirects.map` für den Server. `OFFEN` in der Spalte `hinweis` markiert ungeklärte Ziele.

Livegang-Schalter: `LIVE=1 ./scripts/build.sh` baut für https://costoff.de – ohne `noindex`, mit `<link rel="canonical">` auf jeder Seite, `robots.txt` mit `Allow: /` (ausdrücklich auch Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot) und Sitemap. Ohne `LIVE` (GitHub-Pages-Vorschau, Coolify-Testadresse) bleibt `noindex` und `robots.txt` sperrt alles. `sitemap.xml` (alle Seiten außer 404) entsteht immer.

Coolify (eigener Server): Build Pack „Dockerfile“, Port 80. Das `Dockerfile` baut die Seite (Build-Argument `LIVE`, Standard `1`) und liefert sie mit nginx aus (`deploy/nginx.conf`: Weiterleitungen, www.costoff.de → costoff.de, echte 404, Cache für `/assets/`). Für die Testadresse in Coolify das Build-Argument `LIVE=0` setzen. TLS und http→https übernimmt Coolifys Proxy.

Lokal bauen und ansehen:

```sh
./scripts/build.sh
python3 -m http.server -d _site 8000
```

Offen:

- Selbsttest (`assets/site.js`): Fragen, Punkte, Auswertung und Ergebnistexte wörtlich aus dem Prototyp der Kundin; es wird nichts gespeichert.
- Kein Formular: Anfragen laufen wie auf der alten Seite über Calendly und E-Mail, bis ein System zur Datenverarbeitung (CRM) steht.
- Livegang (Kapitel 7): Search Console; Weiterleitungen, robots.txt, Sitemap und `noindex` sind über `LIVE=1` und `redirects.csv` vorbereitet.
- Weiterleitungen: `/bg/…` (bulgarische Seiten) noch ohne Regel, Entscheidung der Kundin steht aus.
