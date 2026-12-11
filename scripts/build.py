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
"""
import pathlib, re, shutil, sys

CAL = "https://calendly.com/contact-costoff/30min"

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
header = include((src / "_header.html").read_text())
footer = (src / "_footer.html").read_text()

seen = set()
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
    depth = len([p for p in path.split("/") if p])
    r = "../" * depth or "./"
    nav_key = re.search(r"<!-- nav: (\S+) -->", text)

    text = include(text)
    page_head, body = text.split("<!-- body -->", 1)
    page_head = re.sub(r"<!-- (path|nav):\s*\S*?\s*-->\n?", "", page_head)
    nav = header
    if nav_key:
        nav = nav.replace(f'data-nav="{nav_key.group(1)}"', f'data-nav="{nav_key.group(1)}" aria-current="page"')
    html = (
        "<!doctype html>\n<html lang=\"de\">\n<head>\n" + head + page_head.strip() + "\n</head>\n"
        f"<body data-page=\"{page.stem}\">\n" + nav + body.strip() + "\n" + footer + "</body>\n</html>\n"
    )
    html = split_long_paragraphs(html.replace("{{r}}", r).replace("{{cal}}", CAL))
    if "{{" in html:
        sys.exit(f"build: unreplaced placeholder in {page.name}")
    target = out / path / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html)
    print(f"build: /{path + '/' if path else ''} ← {page.name} ({len(html)} bytes)")

(out / ".nojekyll").touch()
