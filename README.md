# personal-website

My site at haileycheng.com. Plain HTML and CSS, served by GitHub Pages.

- `index.html` is the home page. Edit it directly.
- `posts/*.md` are my posts. `build.py` turns them into `writing/<slug>/` and refreshes the writing list on the home page.

To add a post, drop a markdown file with `title`, `publishedAt` and `summary` front matter into `posts/`, then:

```bash
pip install markdown
python3 build.py
```

Preview locally:

```bash
python3 -m http.server 8000
```
