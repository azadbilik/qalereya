# Qalereya

**[azadbilik.org/qalereya](https://azadbilik.org/qalereya/)**: miniatures painted for the poems of Nizami Ganjavi and Fuzuli, from museums' open collections, each linked to the poem on [kitabxana.az](https://kitabxana.az) it illustrates. Part of [Azad Bilik](https://azadbilik.org).

A poem with a scene catalogue reads in story order: each scene (Khusraw sees Shirin bathing, Farhad carries Shirin and her horse…) with every painting of it, from every manuscript, and a link to the chapter where it happens.

| Path | What |
|---|---|
| `data/artworks.json` | kitabxana.az's published artworks, exported by `scripts/export.sh` from its database |
| `data/scenes/<poem>.json` | The illustrated scenes of a poem in story order, each with the kitabxana chapters it happens in |
| `data/tags/<poem>.json` | Artwork id → scene |
| `data/gallery.json` | What the page reads, built by `node scripts/build.mjs` |
| `data/network.json` | What the painters' network reads, built by `node scripts/network.mjs` from `manuscripts.json` and `gallery.json` |
| `rassamlar/` | The painters' network page (`/qalereya/rassamlar/`, az/ru/en), the hub's shared graph view |
| `data/dims.json` | Each thumbnail's width and height, so the page lays it out before it loads (`node scripts/dims.mjs`) |
| `data/manuscripts.json` | Where and when each manuscript was made, kept by hand; the workshops map reads it |
| `p/<id>/` | One small page per picture with its own link-preview tags (og:/twitter:) that sends a visitor to the gallery with that picture open; the viewer's Share button links here. Made by `scripts/build.mjs`, regenerated on every run |
| `thumbs/`, `large/` | Our copy of every picture at the sizes the site shows: the thumbnail and the viewer's image (at most 1400px), made by `scripts/mirror.sh` |

Adding pictures: `scripts/export.sh` → `node scripts/build.mjs` → `scripts/mirror.sh` → `node scripts/dims.mjs` → `node scripts/build.mjs`.

## Painters' network

[`/qalereya/rassamlar/`](https://azadbilik.org/qalereya/rassamlar/): two graphs from the same catalogue. **Painters and patrons:** the manuscripts of `data/manuscripts.json` that name a painter or a patron (28 of 142), linked to their painters, their patron and their city (or dynasty when the catalogue has no city). "Bihzad (attributed)" and "(ascribed)" are one painter, the link marked probable; "Mirak" and "Aqa Mirak" are not merged (unchecked). Painters "who worked together" are only those named in the same manuscript's entry, not on the same folio. **Scenes that travelled:** scenes (`data/tags`) painted in manuscripts of two or more cities, linked to those cities, with the earliest year per city; only the 407 of 780 pictures whose manuscript has a city count. Rebuild: `node scripts/network.mjs`. Rendering: the hub's shared graph view, `/shared/graph.js` + `/shared/graph.css` of [azadbilik.org](https://github.com/azadbilik/azadbilik.org) (served beside the gallery, so the page loads them by absolute path): sigma.js 3.0.3 over graphology 0.26.0 (MIT) from jsDelivr, ForceAtlas2 seeded and run a fixed number of iterations, so the picture is the same on every load. Painters are discs, manuscripts hollow squares, cities diamonds, patrons triangles; painters, patrons and cities are always named where there is room, a manuscript when it or a neighbour is focused, a scene when there is room. In the scenes view a line's width is the number of miniatures of the scene in that city. Hover fades all but a node's neighbours, a click pins it and opens the card (side panel; a bottom sheet on a phone); search, zoom and drag in the graph's toolbar. One graph per view, rebuilt only when the view changes.

## Up close: `yaxindan/`

[`/qalereya/yaxindan/mekteb/`](https://azadbilik.org/qalereya/yaxindan/mekteb/): one miniature read step by step. The picture stays in view and each step of text moves the camera to a part of it. Everything is in the page's `page.js`: `STEPS` names each part as fractions of the image (left, top, right, bottom) with its text in az/ru/en. The texts say only what can be seen in the painting or what the museum's record gives. `folio.webp` is the museum's original (the Met's, CC0) at full size, `folio-1200.webp` the copy shown until it arrives; both made with `cwebp`. For another picture, copy the folder and replace the images, `STEPS`, the ids at the top of the script and the page's head.

## The zoomable canvas: `ketan/`

[`/qalereya/ketan/`](https://azadbilik.org/qalereya/ketan/): every picture of the gallery, whole, on one `<canvas>` that is dragged and zoomed (wheel, pinch, the buttons, the keyboard) down to a single picture, in three layouts: stacks of 25 years (`?v=` absent), the colour wall's grid (`?v=colour`) and stacks by poem (`?v=poem`); `?i=<id>` opens on one picture. Each layout takes the stack width that shows the pictures largest on the reader's screen. `uv run scripts/canvas.py` makes `ketan/sheet.webp` (every picture fitted into 96 × 96 pixels) and `ketan/items.json`; run it after `scripts/colour.py` whenever pictures are added. A picture is drawn from the sheet while small, from `thumbs/` once it is bigger than that, and from `large/` once it is bigger than its thumbnail; at most 220 thumbnails and 10 large copies are held at a time.

## By colour: `reng/`

[`/qalereya/reng/`](https://azadbilik.org/qalereya/reng/): every picture of the gallery as one tile of a wall, laid out by the likeness of its colours; pointing at a tile shows the picture's five main colours, and a colour's chip lights the 60 pictures with the most of it. `uv run scripts/colour.py` makes `reng/colours.json` (each picture's cell in the wide and the narrow grid, its palette, the share of each colour family) and `reng/mosaic.webp` (every picture's middle square in the wide grid's order); the method is in the script's header. Run it after pictures are added: with more than 780 pictures, `WIDE` and `NARROW` in the script need a bigger grid. Likeness is by colour only, and depends on the photograph as much as on the painting. A switch turns the wall into rows of 25 years («by year», `?v=time`): the same tiles by the gallery's date, and with a colour chosen each row counts its lit pictures.

## Azerbaijani art: `tarix/`

**[azadbilik.org/qalereya/tarix](https://azadbilik.org/qalereya/tarix/)**: a sourced catalogue of Azerbaijani art from the Gobustan rock engravings to today, with a timeline, filters by kind, place and museum, and a viewer. Data in `data/art/` (`catalogue.json`, `catalogue.csv`, `artists.json`), method, licences, counts and gaps in [`data/art/sources.md`](data/art/sources.md), scripts in `scripts/art/`. A picture is kept only when its licence is free and the work is out of copyright (author died before 1956); every other work is listed with a link to its holder.

## Page scripts

Each page's script is `page.js` beside its `index.html` (and the workshop's style `emalatxana/page.css`); the page loads `page.min.js`. After changing one, run `sh scripts/minify.sh` and commit both.

## Images and licences

Every picture is free to reuse: the Metropolitan Museum's, the Walters Art Museum's and the Cleveland Museum of Art's are CC0, the Rijksmuseum's and Wikimedia Commons' public domain, the Chester Beatty's CC BY 4.0 (credited beside the picture). So the gallery keeps its own screen-sized copies in `thumbs/` and `large/` and loads nothing from the museums' servers, which can be slow; the original stays at its source, linked from the viewer with its licence.

The code is MIT. The scene catalogues and tags are CC0.
