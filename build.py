"""Render posts/*.md into writing/<slug>/index.html and refresh the list on the home page.

    pip install markdown
    python3 build.py
"""
import datetime
import html
import pathlib
import re

import markdown

ROOT = pathlib.Path(__file__).parent
POSTS = ROOT / "posts"
OUT = ROOT / "writing"
INDEX = ROOT / "index.html"

# Posts that live elsewhere. Listed on the home page only.
EXTERNAL = [
    {
        "title": "how i landed a google deepmind project in gsoc 2025",
        "url": "https://medium.com/@heilcheng2-c/how-i-landed-a-google-deepmind-project-in-google-summer-of-code-2025-a-step-by-step-guide-ccb2dee66769",
        "date": "2025-05-10",
        "where": "medium",
    },
    {
        "title": "the medisafe controversy, with evidence (chinese)",
        "url": "https://medium.com/@heilcheng2-c/%E5%AE%8C%E6%95%B4%E5%88%86%E6%9E%90%E5%8F%8A%E8%AD%89%E6%93%9A-%E9%A6%99%E6%B8%AF%E5%90%8D%E6%A0%A1%E4%B8%AD%E5%AD%B8%E7%94%9F%E7%99%BC%E6%98%8E-medisafe-%E6%87%89%E7%94%A8%E7%A8%8B%E5%BC%8F%E4%B9%8B%E7%88%AD%E8%AD%B0-43c18f1d8c1b",
        "date": "2025-06-23",
        "where": "medium",
    },
]

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>{title} | Hailey Cheng</title>
<meta name="description" content="{summary}" />
<meta property="og:title" content="{title}" />
<meta property="og:description" content="{summary}" />
<meta property="og:type" content="article" />
<link rel="canonical" href="https://haileycheng.com/writing/{slug}/" />
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🐕</text></svg>" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,700&family=Reenie+Beanie&display=swap" />
<link rel="stylesheet" href="/style.css" />
<script src="/theme.js"></script>
</head>
<body>
<div class="wrap">

  <header>
    <p class="hail"><a href="/">Hail<span class="sr-only">ey Cheng</span></a></p>
    <nav class="links" aria-label="Elsewhere">
      <a href="/">[home]</a>
      <button type="button" id="theme" title="Light or dark" aria-label="Switch between light and dark">[&#9680;]</button>
    </nav>
  </header>

  <div class="post-head">
    <h1>{title}</h1>
    <div class="date">{date_long}</div>
  </div>

  <article class="prose">
{body}
  </article>

  <footer>
    <a href="mailto:haileycheng@proton.me">haileycheng [at] proton [dot] me</a>
  </footer>

</div>
</body>
</html>
"""


def parse(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.S)
    meta = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(":")
        meta[k.strip()] = v.strip().strip('"')
    return meta, m.group(2)


def fmt(date, long=False):
    d = datetime.date.fromisoformat(date)
    return d.strftime("%B %-d, %Y") if long else d.strftime("%b %Y")


def main():
    entries = []
    for path in sorted(POSTS.glob("*.md")):
        meta, body = parse(path)
        slug = path.stem
        rendered = markdown.markdown(body, extensions=["extra", "sane_lists"])
        out = OUT / slug / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(
            PAGE.format(
                title=html.escape(meta["title"]),
                summary=html.escape(meta.get("summary", "")),
                slug=slug,
                date_long=fmt(meta["publishedAt"], long=True),
                body=rendered,
            ),
            encoding="utf-8",
        )
        entries.append((meta["publishedAt"], meta["title"], f"/writing/{slug}/", None))

    for e in EXTERNAL:
        entries.append((e["date"], e["title"], e["url"], e["where"]))

    entries.sort(key=lambda e: (e[0], e[1]), reverse=True)
    rows = []
    for date, title, url, where in entries:
        aside = f' <span class="aside">({where})</span>' if where else ""
        rows.append(
            f'      <li><span class="what"><a href="{url}">{html.escape(title)}</a>{aside}</span>'
            f'<span class="note">{fmt(date)}</span></li>'
        )

    page = INDEX.read_text(encoding="utf-8")
    page = re.sub(
        r"<!-- writing:start -->.*?<!-- writing:end -->",
        "<!-- writing:start -->\n" + "\n".join(rows) + "\n<!-- writing:end -->",
        page,
        flags=re.S,
    )
    INDEX.write_text(page, encoding="utf-8")
    print(f"built {len(entries) - len(EXTERNAL)} posts, {len(entries)} list entries")


if __name__ == "__main__":
    main()
