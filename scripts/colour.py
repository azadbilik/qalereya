# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow", "numpy", "scipy", "scikit-learn", "scikit-image", "umap-learn"]
# ///
"""Builds reng/ for «Rənglər» (/qalereya/reng/): the gallery's pictures laid out by the likeness of
their colours.

    uv run scripts/colour.py

Reads data/gallery.json and thumbs/, writes reng/colours.json and reng/mosaic.webp.

For each picture (its thumbnail without a 5% border, at 48 x 48):
- a colour histogram in CIELAB (4 x 8 x 8) of its painted part (bare paper left out), by which pictures are compared;
- its five main colours (k-means in CIELAB) with the share of each;
- the share of the picture taken by each colour family of FAMILIES (by hue, saturation and lightness).
UMAP puts the histograms on a plane, and each picture then takes the nearest free cell of a grid
(one cell each, the least total movement), once for a wide screen and once for a narrow one.
mosaic.webp holds every picture's middle square, in the wide grid's order.
"""
import json, colorsys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.optimize import linear_sum_assignment
from skimage.color import rgb2lab, lab2rgb
from sklearn.cluster import KMeans
import umap

ROOT = Path(__file__).resolve().parent.parent
WIDE, NARROW = (39, 20), (12, 65)      # columns, rows: both hold 780
TILE, SIDE, SEED = 72, 48, 7
PAPER = (62, 32)                         # paper: lighter than this (L*) and paler than this (chroma)

# name: test on hue (degrees), saturation, value
FAMILIES = {
    'blue': lambda h, s, v: (h >= 185) & (h < 265) & (s > .22) & (v > .2),
    'red': lambda h, s, v: ((h < 22) | (h >= 345)) & (s > .45) & (v > .3),
    'gold': lambda h, s, v: (h >= 28) & (h < 62) & (s > .42) & (v > .5),
    'green': lambda h, s, v: (h >= 65) & (h < 185) & (s > .18) & (v > .2),
    'pink': lambda h, s, v: (h >= 265) & (h < 345) & (s > .15) & (v > .3),
    'dark': lambda h, s, v: v < .22,
}

items = json.loads((ROOT / 'data/gallery.json').read_text())['items']
assert len(items) <= WIDE[0] * WIDE[1] and len(items) <= NARROW[0] * NARROW[1], 'the grids are too small: change WIDE and NARROW'

feats, out, tiles = [], [], []
for it in items:
    im = Image.open(ROOT / it['thumb']).convert('RGB')
    w, h = im.size
    side = min(w, h)
    tiles.append(im.crop(((w - side) // 2, (h - side) // 2, (w + side) // 2, (h + side) // 2)).resize((TILE, TILE), Image.LANCZOS))
    px = np.asarray(im.crop((int(w * .05), int(h * .05), int(w * .95), int(h * .95))).resize((SIDE, SIDE), Image.LANCZOS), dtype=np.float64) / 255
    lab = rgb2lab(px).reshape(-1, 3)
    km = KMeans(5, n_init=4, random_state=SEED).fit(lab)
    # Bare paper (a light, pale group of pixels) is left out of the comparison, or the margins of a whole
    # page would outweigh its painting; a picture that is nearly all paper is compared as it is
    c = km.cluster_centers_
    paper = np.isin(km.labels_, np.where((c[:, 0] > PAPER[0]) & (np.hypot(c[:, 1], c[:, 2]) < PAPER[1]))[0])
    painted = lab[~paper] if (~paper).mean() >= .1 else lab
    hist, _ = np.histogramdd(painted, bins=(4, 8, 8), range=((0, 100), (-50, 70), (-60, 80)))
    feats.append(np.sqrt(hist.ravel() / hist.sum()))          # square roots: the distance between two is Hellinger's
    share = np.bincount(km.labels_, minlength=5) / len(lab)
    rgb = (lab2rgb(km.cluster_centers_.reshape(1, -1, 3)).reshape(-1, 3) * 255).round().astype(int)
    pal = sorted(zip(share, rgb.tolist()), reverse=True)
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in px.reshape(-1, 3)])
    hue, s, v = hsv[:, 0] * 360, hsv[:, 1], hsv[:, 2]
    place = it.get('place') or {}
    out.append({
        'id': it['id'], 'title': it['title'], 'when': it.get('when') or it.get('date'), 'y': it.get('year'), 'city': place.get('city'), 'museum': it['museum'],
        'w': it['w'], 'h': it['h'],
        'pal': [['#%02x%02x%02x' % tuple(c), round(float(sh), 3)] for sh, c in pal],
        'fam': {k: round(float(f(hue, s, v).mean()), 3) for k, f in FAMILIES.items()},
    })

xy = umap.UMAP(n_neighbors=15, min_dist=.3, random_state=SEED).fit_transform(np.array(feats))
xy = (xy - xy.min(0)) / (xy.max(0) - xy.min(0))

def grid(cols, rows, flip):
    p = xy[:, ::-1] if flip else xy            # the narrow grid is tall: the plane's long side goes down
    cells = np.array([[(c + .5) / cols, (r + .5) / rows] for r in range(rows) for c in range(cols)])
    scale = np.array([cols, rows])              # distances in cells, so the grid's shape does not stretch them
    cost = (((p[:, None, :] - cells[None, :, :]) * scale) ** 2).sum(-1)
    who, where = linear_sum_assignment(cost)
    return {int(i): int(c) for i, c in zip(who, where)}

wide, narrow = grid(*WIDE, False), grid(*NARROW, True)
sheet = Image.new('RGB', (WIDE[0] * TILE, WIDE[1] * TILE), (20, 16, 13))
for i, o in enumerate(out):
    o['a'], o['b'] = wide[i], narrow[i]         # the cell in the wide grid (and in the mosaic), and in the narrow one
    sheet.paste(tiles[i], (wide[i] % WIDE[0] * TILE, wide[i] // WIDE[0] * TILE))
sheet.save(ROOT / 'reng/mosaic.webp', quality=78, method=6)
(ROOT / 'reng/colours.json').write_text(json.dumps({'wide': WIDE, 'narrow': NARROW, 'tile': TILE, 'items': out}, ensure_ascii=False, separators=(',', ':')))
print(len(out), 'pictures;', {k: sum(o['fam'][k] > .12 for o in out) for k in FAMILIES})
