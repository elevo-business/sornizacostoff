"""Assemble the static site into _site/.

Each page in src/ is a fragment:
  <!-- path: karriere-coaching/ -->   output folder ("" = site root)
  <!-- nav: angebote -->              optional key for aria-current in the header
  <title>…</title> <meta …>
  <!-- body -->
  page markup

Shared snippets: <!-- include: _chat-1.html --> inserts src/_chat-1.html.

Placeholders, filled per page:
  {{r}}    relative prefix to the site root ("./", "../", "../../"), so the site works
           on the GitHub Pages preview (sub-folder) and later on costoff.de unchanged
  {{cal}}  Calendly link for "Erstgespräch vereinbaren"

Pages keep the old costoff.de addresses (briefing, chapter 7), so fewer redirects are
needed when the domain moves.

src/404.html (<!-- path: 404.html -->) becomes _site/404.html with absolute links ("/"),
because the server delivers it under any address.

Live switch: LIVE=1 builds for https://costoff.de – no noindex, <link rel="canonical"> on
every page, robots.txt allows crawling. Without LIVE (default: GitHub Pages preview,
Coolify test address) every page keeps noindex and robots.txt disallows everything.
sitemap.xml is always written (base https://costoff.de).

redirects.csv (repo root) is the single source of the 301 redirects of old addresses. The
build checks every target and writes _nginx/redirects.map for the server (deploy/nginx.conf).
"""
import csv, os, pathlib, re, shutil, sys

CAL = "https://calendly.com/contact-costoff/30min"
SITE = "https://costoff.de"
LIVE = os.environ.get("LIVE", "").strip().lower() in ("1", "true", "yes")
ROBOTS_META = '<meta name="robots" content="noindex, nofollow">'

root = pathlib.Path(__file__).resolve().parent.parent
src, out = root / "src", root / "_site"
if out.exists():
    shutil.rmtree(out)
out.mkdir()
shutil.copytree(root / "assets", out / "assets")

ABBR = {"ca", "bzw", "B", "a", "Abs", "lit", "Nr", "insb", "ggf", "Dipl", "Str", "u", "z", "v", "m", "usw", "etc", "inkl", "evtl"}
MAX = 180  # briefing 1.7: at most 4–5 lines per paragraph on a phone


def split_sentences(inner):
    """Split paragraph HTML at sentence ends that sit outside inline tags."""
    parts, start, depth, i = [], 0, 0, 0
    while i < len(inner):
        c = inner[i]
        if c == "<":
            j = inner.index(">", i)
            tag = inner[i:j + 1]
            if not tag.startswith("<br") and not tag.endswith("/>"):
                depth += -1 if tag.startswith("</") else 1
            i = j + 1
            continue
        if c in ".!?" and depth == 0 and inner[i + 1:i + 2] == " ":
            nxt = inner[i + 2:i + 3]
            word = re.findall(r"([A-Za-zÄÖÜäöüß]+)$", inner[start:i])
            if nxt and (nxt.isupper() or nxt in "„\"") and not (word and word[0] in ABBR):
                parts.append(inner[start:i + 1])
                start = i + 2
        i += 1
    parts.append(inner[start:])
    return [p for p in parts if p.strip()]


def split_long_paragraphs(html):
    def fix(m):
        attrs, inner = m.group(1), m.group(2)
        if len(re.sub(r"<[^>]+>", "", inner)) <= MAX + 40:
            return m.group(0)
        chunks, cur = [], ""
        for s in split_sentences(inner):
            if cur and len(re.sub(r"<[^>]+>", "", cur + " " + s)) > MAX:
                chunks.append(cur)
                cur = s
            else:
                cur = f"{cur} {s}" if cur else s
        chunks.append(cur)
        return "".join(f"<p{attrs}>{c}</p>" for c in chunks)
    return re.sub(r"<p((?: [^>]*)?)>((?:(?!</?p[ >]).)*?)</p>", fix, html, flags=re.S)


def include(text):
    return re.sub(r"<!-- include: (\S+) -->", lambda m: (src / m.group(1)).read_text().rstrip("\n"), text)

head = (src / "_head.html").read_text()
if ROBOTS_META not in head:
    sys.exit("build: _head.html has no robots meta line")
header = include((src / "_header.html").read_text())
footer = (src / "_footer.html").read_text()

seen, pages = set(), []
for page in sorted(p for p in src.glob("*.html") if not p.name.startswith("_")):
    text = page.read_text()
    if "<!-- body -->" not in text:
        sys.exit(f"build: {page.name} has no <!-- body --> marker")
    m = re.search(r"<!-- path:\s*(\S*?)\s*-->", text)
    if not m:
        sys.exit(f"build: {page.name} has no <!-- path: … --> line")
    path = m.group(1).strip("/")
    if path in seen:
        sys.exit(f"build: duplicate path {path!r}")
    seen.add(path)
    is_file = path.endswith(".html")  # 404.html: one file at the root, served under any address
    if is_file:
        r = "/"
    else:
        pages.append(path)
        depth = len([p for p in path.split("/") if p])
        r = "../" * depth or "./"
    page_meta = ROBOTS_META
    if LIVE and not is_file:
        page_meta = f'<link rel="canonical" href="{SITE}/{path + "/" if path else ""}">'
    nav_key = re.search(r"<!-- nav: (\S+) -->", text)

    text = include(text)
    page_head, body = text.split("<!-- body -->", 1)
    page_head = re.sub(r"<!-- (path|nav):\s*\S*?\s*-->\n?", "", page_head)
    nav = header
    if nav_key:
        nav = nav.replace(f'data-nav="{nav_key.group(1)}"', f'data-nav="{nav_key.group(1)}" aria-current="page"')
    html = (
        "<!doctype html>\n<html lang=\"de\">\n<head>\n" + head.replace(ROBOTS_META, page_meta) + page_head.strip() + "\n</head>\n"
        f"<body data-page=\"{page.stem}\">\n" + nav + body.strip() + "\n" + footer + "</body>\n</html>\n"
    )
    html = split_long_paragraphs(html.replace("{{r}}", r).replace("{{cal}}", CAL))
    if "{{" in html:
        sys.exit(f"build: unreplaced placeholder in {page.name}")
    target = out / path if is_file else out / path / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html)
    print(f"build: /{path + ('' if is_file or not path else '/')} ← {page.name} ({len(html)} bytes)")

(out / ".nojekyll").touch()

# robots.txt and sitemap.xml
urls = sorted(f"{SITE}/{p + '/' if p else ''}" for p in pages)
(out / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls)
    + "</urlset>\n"
)
if LIVE:
    # Briefing Kapitel 7: Such- und KI-Crawler ausdrücklich zulassen
    bots = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "*"]
    robots = "".join(f"User-agent: {b}\nAllow: /\n\n" for b in bots) + f"Sitemap: {SITE}/sitemap.xml\n"
else:
    robots = "# Vorschau – nicht indexieren (Build ohne LIVE=1)\nUser-agent: *\nDisallow: /\n"
(out / "robots.txt").write_text(robots)
print(f"build: robots.txt ({'LIVE' if LIVE else 'Vorschau, Disallow'}), sitemap.xml ({len(urls)} Seiten)")

# Redirects: redirects.csv -> _nginx/redirects.map
targets = {"/" + (p + "/" if p else "") for p in pages}
sources, rules, open_rules = set(), [], []
with open(root / "redirects.csv", newline="", encoding="utf-8") as f:
    rows = [r for r in csv.reader(f) if r and r[0].strip() and not r[0].lstrip().startswith("#")]
if not rows or [c.strip() for c in rows[0][:2]] != ["alt", "neu"]:
    sys.exit("build: redirects.csv must start with the header line alt,neu,hinweis")
for n, row in enumerate(rows[1:], 2):
    old, new = row[0].strip(), row[1].strip() if len(row) > 1 else ""
    note = row[2].strip() if len(row) > 2 else ""
    if not old.startswith("/") or old == "/" or any(c in old for c in ' "#?\\'):
        sys.exit(f"build: redirects.csv: invalid old address {old!r}")
    old = old.rstrip("/")
    if old in sources:
        sys.exit(f"build: redirects.csv: {old} listed twice")
    sources.add(old)
    page_part = new.split("#", 1)[0]
    if page_part not in targets or '"' in new:
        sys.exit(f"build: redirects.csv: target {new!r} of {old} is not a page of the site")
    rules.append((old, new))
    if note.upper().startswith("OFFEN"):
        open_rules.append(f"{old} → {new} ({note})")
for old, new in rules:
    if old in targets or old + "/" in targets:
        sys.exit(f"build: redirects.csv: {old} is a page of the new site, it must not redirect")
    if new.split("#", 1)[0].rstrip("/") in sources:
        sys.exit(f"build: redirects.csv: chain {old} → {new}")
nginx = root / "_nginx"
nginx.mkdir(exist_ok=True)
lines = ["# Generated by scripts/build.py from redirects.csv – do not edit.\n"]
for old, new in rules:
    for key in (old, old + "/"):
        lines.append(f'"{key}" "{new}";\n')
(nginx / "redirects.map").write_text("".join(lines))
print(f"build: _nginx/redirects.map ({len(rules)} Weiterleitungen, je mit und ohne /)")
for o in open_rules:
    print(f"build: OFFEN: {o}")
