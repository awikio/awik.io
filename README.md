# awik.io

A static personal website built with HTML, CSS, and JavaScript. No build step or dependencies. Compatible with GitHub Pages; keep `CNAME` when publishing.

## Local preview

From the project directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Visit http://127.0.0.1:4173.

- `index.html`: header, hero, and an inline SVG illustration placeholder.
- `styles.css`: palette, paper texture, typography, and responsive layout.
- `script.js`: Swedish/English copy, browser language detection, and manual preference stored as `awik-language` in localStorage. Languages other than Swedish default to English.
- `404.html`: existing error page, unchanged.

Fonts (Bangers, DM Sans, Patrick Hand) load from Google Fonts with system fallbacks. The paper texture and illustration are inline SVG; no image service is required. The existing Google Analytics integration is unchanged.

Future navigation labels are intentionally non-interactive until those sections exist. No ambient animations are implemented. Nothing is automatically published.
