# awik.io

A static personal website built with HTML, CSS, and JavaScript. No build step or dependencies. Compatible with GitHub Pages; keep `CNAME` when publishing.

## Local preview

From the project directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Visit http://127.0.0.1:4173.

- `index.html`: navigation, illustrated sections, and contact information.
- `styles.css`: palette, paper texture, typography, and responsive layout.
- `script.js`: Swedish/English copy, browser language detection, and manual preference stored as `awik-language` in localStorage. Languages other than Swedish default to English.
- `404.html`: existing error page, unchanged.

Fonts (Bangers, DM Sans, Patrick Hand) load from Google Fonts with system fallbacks. The paper texture is inline SVG, and the workspace uses the supplied PNGs from `assets/illustrations/workspace/` and `assets/characters/`. The existing Google Analytics integration is unchanged.

GitHub Pages publishes from the root of `main`.

## Workspace composition

Each `.workspace-object` uses coordinates on a shared 1000 × 675 canvas. Set `--x`, `--y`, and `--width` in scene units, accounting for the PNG’s transparent padding. Set `--layer` for stacking, `--angle` for the static rotation, and `--pivot` for the transform origin. The outer element holds those settings. Its inner `.workspace-art` image can be transformed independently.

`bird.js` manages a single blue tit. Add `data-bird-perch="x y"` to an illustration or its wrapper inside a section to register another landing spot. After the same section occupies most of the viewport for about three seconds, the bird favors its visible perches. The coordinates are percentages of that object’s image, including its transparent margins. The pose definitions in `bird.js` set each sprite’s scale and anchor relative to its visible artwork.
