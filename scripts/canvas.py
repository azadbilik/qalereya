# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Builds ketan/ for the zoomable canvas (/qalereya/ketan/): every picture of the gallery, whole, on one
sheet that the page draws from while a picture is small on screen.

    uv run scripts/canvas.py

Reads data/gallery.json, reng/colours.json (each picture's cell on the colour wall, wide and narrow) and thumbs/; writes
ketan/sheet.webp (every picture fitted into BOX x BOX pixels, packed in rows) and ketan/items.json
(what the page needs of each picture, and where it sits on the sheet). Run it after scripts/colour.py
whenever pictures are added.
"""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BOX, WIDTH = 96, 2400

g = json.loads((ROOT / 'data/gallery.json').read_text())
cell = {o['id']: (o['a'], o['b']) for o in json.loads((ROOT / 'reng/colours.json').read_text())['items']}
small = []
for it in g['items']:
    im = Image.open(ROOT / it['thumb']).convert('RGB')
    k = BOX / max(im.size)
    small.append(im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS))
# rows of pictures, tallest first, so that little of the sheet is left empty
order = sorted(range(len(small)), key=lambda i: (-small[i].height, -small[i].width))
x = y = row = 0
at = {}
for i in order:
    w, h = small[i].size
    if x + w > WIDTH: x, y, row = 0, y + row, 0
    at[i] = (x, y); x += w; row = max(row, h)
sheet = Image.new('RGB', (WIDTH, y + row), (20, 16, 13))
for i, (px, py) in at.items(): sheet.paste(small[i], (px, py))
sheet.save(ROOT / 'ketan/sheet.webp', quality=82, method=6)
items = []
for i, it in enumerate(g['items']):
    items.append({'id': it['id'], 'title': it['title'], 'when': it.get('when'), 'y': it['year'], 'city': (it.get('place') or {}).get('city'),
                  'museum': it.get('museum'), 'ms': it.get('ms'), 'poem': it.get('poem'), 'w': it['w'], 'h': it['h'], 'a': cell[it['id']][0], 'b': cell[it['id']][1],
                  's': [*at[i], *small[i].size]})
poems = [{'slug': p['slug'], 'n': [p['az'], p['ru'], p['en']]} for p in g['poems']]
(ROOT / 'ketan/items.json').write_text(json.dumps({'sheet': list(sheet.size), 'poems': poems, 'items': items}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(items), 'pictures; sheet', sheet.size)
