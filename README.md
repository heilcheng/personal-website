# personal-website

My site at haileycheng.com. Plain HTML and CSS, served by GitHub Pages. Edit `index.html` directly. Longer pieces live in `writing/<slug>/index.html`.

The Traditional Chinese version mirrors every page under `zh/`, so change both. For a new piece, copy an
existing `writing/<slug>/` folder in both places; the message box comes with it. Set `data-page` on the form
to the new slug so the email says which piece it is about.

Preview locally:

```bash
python3 -m http.server 8000
```
