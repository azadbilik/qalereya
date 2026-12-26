// Builds data/gallery.json from data/artworks.json (kitabxana's artworks, scripts/export.sh)
// and the scene catalogues: data/scenes/<poem>.json (scenes in story order, each with the
// kitabxana chapters it happens in) and data/tags/<poem>.json (artwork id → scene).
//
//   node scripts/build.mjs
import { readFile, readdir, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const root = new URL('../data/', import.meta.url);
const read = async (p) => JSON.parse(await readFile(new URL(p, root), 'utf8'));
const list = async (dir) => (await readdir(new URL(dir, root)).catch(() => [])).filter((f) => f.endsWith('.json'));

const artworks = await read('artworks.json');
// Each thumbnail's size (scripts/dims.mjs), so the page can lay the picture out before it loads
const dims = await read('dims.json').catch(() => ({}));
// Where and when each manuscript was made (data/manuscripts.json, kept by hand): its catalogue
// name replaces the label guessed from a title, and the workshops map reads it
const catalogue = await read('manuscripts.json').catch(() => ({ manuscripts: [], items: {} }));
const msById = new Map(catalogue.manuscripts.map((m) => [m.id, m]));
// A page its museum left undated takes its manuscript's date from the catalogue (BL Or. 405: 1664)
// A page painted at another time than its manuscript was copied takes its own date from the
// catalogue's "dates" (Walters W.608: text of 1563, seven miniatures painted new in the 19th century)
for (const x of artworks) {
  const d = catalogue.dates?.[x.id];
  if (d) { x.yearStart = d.yearStart; x.yearEnd = d.yearEnd ?? d.yearStart; if (d.date) x.date = d.date; }
}
for (const x of artworks) {
  const m = msById.get(catalogue.items[x.id]);
  if (x.yearStart == null && x.yearEnd == null && m?.yearStart) { x.yearStart = m.yearStart; x.yearEnd = m.yearEnd ?? m.yearStart; }
}

// Poems in the order Nizami wrote the Khamsa, then Fuzuli; an artwork with no poem goes last
const POEMS = [
  ['nizami-mexzenul-esrar', 'Sirlər xəzinəsi', 'The Treasury of Mysteries', 'Сокровищница тайн'],
  ['nizami-xosrov-va-sirin', 'Xosrov və Şirin', 'Khusraw and Shirin', 'Хосров и Ширин'],
  ['nizami-leyli-va-macnun', 'Leyli və Məcnun', 'Layla and Majnun', 'Лейли и Меджнун'],
  ['nizami-heft-peyker', 'Yeddi gözəl', 'The Seven Beauties', 'Семь красавиц'],
  ['nizami-serefname', 'Şərəfnamə', 'Iskandarnama: Sharafnama', 'Искандер-наме: Шараф-наме'],
  ['nizami-xerednama', 'İqbalnamə', 'Iskandarnama: Iqbalnama', 'Искандер-наме: Икбал-наме'],
  ['fuzuli-leyli-ve-mecnun', 'Füzuli: Leyli və Məcnun', 'Fuzuli: Layla and Majnun', 'Физули: Лейли и Меджнун'],
  ['fuzuli-hediqetus-sueda', 'Hədiqətüs-süəda', 'Fuzuli: Garden of the Blessed', 'Физули: Сад блаженных'],
];

const scenes = {};
for (const f of await list('scenes/')) scenes[f.replace(/\.json$/, '')] = await read(`scenes/${f}`);
// A tag file is named after its poem: an artwork kitabxana hasn't filed under a poem joins the
// poem its scene belongs to
const tags = {};
for (const f of await list('tags/')) {
  const key = f.replace(/\.json$/, '');
  const poem = POEMS.find(([slug]) => slug === key || slug === `nizami-${key}`)?.[0];
  for (const [id, t] of Object.entries(await read(`tags/${f}`))) tags[id] = { ...t, poem };
}

// Commons titles sometimes arrive as raw template text: title QS:P1476,en:"…"
const cleanTitle = (t) => {
  const qs = t.match(/QS:\w+,(?:\w+:)?"([^"]+)"/);
  return (qs ? qs[1] : t.replace(/\s*(?:label|title)?\s*QS:.*$/, '')).replace(/^"([^"]+)"/, '$1').replace(/\s+/g, ' ').trim();
};

// The manuscript a page comes from, where its title or source says so
const MANUSCRIPTS = [
  [/Walters Ms\.? ?(W\.\d+)/i, (m) => `Walters ${m[1]}`],
  [/(?:British (?:Library|Museum)|\bBL\b)[ ,_]*(?:MS\.? )?Or\.?[ _]?(\d+)/i, (m) => `British Library Or. ${m[1]}`],
  [/\b(?:BL )?Add\.? ?MS\.? ?(\d{4,6})/i, (m) => `British Library Add. ${m[1]}`],
  [/Topkap[ıi][^)]*?H\.? ?(\d+)/i, (m) => `Topkapı H. ${m[1]}`],
  [/Bodleian[^)]*?MS\.? ([A-Za-z]+\.? ?\d+)/i, (m) => `Bodleian ${m[1]}`],
  [/Staatsbibliothek[^)]*?Ms\.? or\.? (quart|fol)\.? ?(\d+)/i, (m) => `Berlin Ms. or. ${m[1]}. ${m[2]}`],
];
const manuscript = (x) => {
  const text = `${x.title} ${x.source ?? ''} ${x.credit ?? ''}`;
  for (const [rx, label] of MANUSCRIPTS) { const m = text.match(rx); if (m) return label(m); }
  return null;
};

// Commons originals are large: the grid takes a 500px thumbnail, the viewer the original
// A TIFF (a museum's master scan) has its thumbnails as JPEGs of its first page
const commonsThumb = (url, w) => url.replace(/\?.*$/, '').replace(/\/commons\/(.\/..\/)([^/]+)$/, (_, dir, name) =>
  /\.tiff?$/i.test(name) ? `/commons/thumb/${dir}${name}/lossy-page1-${w}px-${name}.jpg` : `/commons/thumb/${dir}${name}/${w}px-${name}`);
// Every picture's thumbnail and viewer image are kept here (scripts/mirror.sh: thumbs/, large/);
// a newly added picture shows from its host, as below, until the mirror has copied it
const local = (x) => existsSync(new URL(`../thumbs/${x.id}.jpg`, import.meta.url)) ? `thumbs/${x.id}.jpg` : null;
const thumb = (x) => {
  if (local(x)) return local(x);
  if (/upload\.wikimedia\.org\/wikipedia\/commons\/(?!thumb)/.test(x.image)) return commonsThumb(x.image, 500);
  if (/images\.metmuseum\.org/.test(x.thumb)) return x.thumb;
  return x.thumb ?? x.image;
};
// The viewer's image: the size a screen needs, not the museum's original (often several MB).
// Our 1400px copy (scripts/mirror.sh); until it exists, Commons' 1280px standard thumbnail or the
// Rijksmuseum's image server at 1600px, else the original
const large = (x) => {
  if (existsSync(new URL(`../large/${x.id}.jpg`, import.meta.url))) return `large/${x.id}.jpg`;
  if (/upload\.wikimedia\.org\/wikipedia\/commons\/(?!thumb)/.test(x.image)) return commonsThumb(x.image, 1280);
  if (/ggpht\.com\/.*=s0$/.test(x.image)) return x.image.replace(/=s0$/, '=s1600');
  return undefined;
};
// Cities and dynasties in Azerbaijani and Russian (the catalogue names them in English)
const PLACE = { Tabriz: ['Təbriz', 'Тебриз'], Shiraz: ['Şiraz', 'Шираз'], Herat: ['Herat', 'Герат'], Baghdad: ['Bağdad', 'Багдад'], Isfahan: ['İsfahan', 'Исфахан'], Bukhara: ['Buxara', 'Бухара'], Kabul: ['Kabil', 'Кабул'], Tehran: ['Tehran', 'Тегеран'], Qazvin: ['Qəzvin', 'Казвин'], Kashan: ['Kaşan', 'Кашан'], Kerman: ['Kirman', 'Керман'], Istanbul: ['İstanbul', 'Стамбул'], Lahore: ['Lahor', 'Лахор'], Abarkuh: ['Əbərkuh', 'Аберкух'], Hyderabad: ['Heydərabad', 'Хайдарабад'], Golconda: ['Qolkonda', 'Голконда'], Ahmedabad: ['Əhmədabad', 'Ахмадабад'], Gaur: ['Qaur', 'Гаур'], Delhi: ['Dehli', 'Дели'], Agra: ['Aqra', 'Агра'], Samarkand: ['Səmərqənd', 'Самарканд'], Mashhad: ['Məşhəd', 'Мешхед'], Yazd: ['Yəzd', 'Йезд'], London: ['London', 'Лондон'] };
const DYNASTY = { 'Aq Qoyunlu': ['Ağqoyunlu', 'Ак-Коюнлу'], 'Qara Qoyunlu': ['Qaraqoyunlu', 'Кара-Коюнлу'], Safavid: ['Səfəvi', 'Сефевиды'], Timurid: ['Teymuri', 'Тимуриды'], Jalayirid: ['Cəlairi', 'Джалаириды'], Muzaffarid: ['Müzəffəri', 'Музаффариды'], Shaybanid: ['Şeybani', 'Шейбаниды'], Ashtarkhanid: ['Həştərxani', 'Аштарханиды'], Mughal: ['Böyük Moğol', 'Великие Моголы'], Ottoman: ['Osmanlı', 'Османская империя'], Qajar: ['Qacar', 'Каджары'], Zand: ['Zənd', 'Зенды'], 'Qutb Shahi': ['Qütbşahi', 'Кутбшахи'], 'Husain Shahi (Bengal Sultanate)': ['Benqal sultanlığı', 'Бенгальский султанат'] };
const names = (table, en) => en ? { az: table[en]?.[0] ?? en, ru: table[en]?.[1] ?? en, en } : null;
const unnamed = (table, xs) => [...new Set(xs.filter((x) => x && !table[x]))];
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
// A short Common-era date: "1481", "1539–1543", or "XVI əsr" for a whole-century estimate
// The century of a year, or of a span by its middle: 1500–1599 and 1501–1600 are both the 16th
// (taken from the first year alone, 1500–1599 came out as the 15th)
const centOf = (a, b = a) => Math.floor(((a + b) / 2 - 1) / 100) + 1;
const when = (x) => {
  const [a, b] = [x.yearStart, x.yearEnd ?? x.yearStart];
  if (!a) return null;
  if (b - a >= 90) return `${ROMAN[centOf(a, b)]} əsr`;
  return a === b ? String(a) : `${a}–${b}`;
};
const century = (x) => {
  const y = x.yearStart ?? x.yearEnd;
  return y ? centOf(y, x.yearEnd ?? y) : null;
};

const items = artworks.map((x) => ({
  id: x.id,
  title: cleanTitle(x.title),
  date: x.date && !/^\d{4}-\d\d-\d\d$/.test(x.date) ? x.date : (x.yearStart ? String(x.yearStart) : null),
  century: century(x),
  year: x.yearStart ?? x.yearEnd ?? null,
  when: when(x),
  // A whole-century estimate, which the page words in the reader's language
  wc: x.yearStart && (x.yearEnd ?? x.yearStart) - x.yearStart >= 90 ? centOf(x.yearStart, x.yearEnd) : undefined,
  artists: x.artists,
  medium: x.medium,
  manuscript: (() => { const m = msById.get(catalogue.items[x.id]); return m && !m.single && !m.kind ? m.label : manuscript(x); })(),
  ms: catalogue.items[x.id] ?? null,
  // Where it was painted, for the viewer: "Təbriz, 1539–1543"
  place: (() => { const m = msById.get(catalogue.items[x.id]); return m?.place ? { city: names(PLACE, m.place), dynasty: names(DYNASTY, m.dynasty) } : null; })(),
  museum: x.museum,
  license: x.license,
  // Free to reuse for anything; CC BY asks for the credit line, shown with the picture
  free: /^(CC0|Public domain|CC BY [\d.]+)$/i.test(x.license),
  credit: /^CC BY/.test(x.license) ? x.credit : undefined,
  source: x.source,
  image: x.image.replace(/\?.*$/, ''),
  thumb: thumb(x),
  large: large(x),
  ...(dims[x.id]?.src === thumb(x) ? { w: dims[x.id].w, h: dims[x.id].h } : {}),
  author: x.author,
  poem: x.poem ?? (tags[x.id]?.scene ? tags[x.id].poem : null),
  chapter: x.chapter,
  scene: tags[x.id]?.scene ?? null,
}));

// Nizami's poems in order, then Fuzuli's, then the rest; within a poem, oldest first
const rank = (x) => { const i = POEMS.findIndex(([slug]) => slug === x.poem); return i < 0 ? POEMS.length : i; };
items.sort((a, b) => rank(a) - rank(b) || (a.year ?? 9999) - (b.year ?? 9999) || (a.manuscript ?? '~').localeCompare(b.manuscript ?? '~'));

const poems = POEMS.map(([slug, az, en, ru]) => ({
  slug, az, en, ru,
  count: items.filter((x) => x.poem === slug).length,
  scenes: (scenes[slug.replace(/^nizami-/, '')] ?? scenes[slug] ?? []).map((s) => ({
    id: s.id, az: s.az, en: s.en, ru: s.ru ?? s.en, chapters: s.chapters ?? [],
    count: items.filter((x) => x.poem === slug && x.scene === s.id).length,
  })),
})).filter((p) => p.count > 1); // a poem with a single picture is shown among the others, not as a tab

const missing = [...unnamed(PLACE, catalogue.manuscripts.map((m) => m.place)), ...unnamed(DYNASTY, catalogue.manuscripts.map((m) => m.dynasty))];
if (missing.length) console.warn(`no Azerbaijani/Russian name for: ${missing.join(', ')}`);
// The workshops map names its cities and dynasties from the same tables
await writeFile(new URL('gallery.json', root), JSON.stringify({ poems, items, names: { places: PLACE, dynasties: DYNASTY } }) + '\n');
const n = (f) => items.filter(f).length;
console.log(`${n((x) => x.w)} with a known size · ${items.length} artworks · ${n((x) => x.poem)} in a poem · ${n((x) => x.scene)} with a scene · ${n((x) => x.manuscript)} with a manuscript · ${n((x) => x.free)} free to reuse`);

// One small page per picture, p/<id>/: what a link preview (Telegram, WhatsApp, Facebook, X: no JS)
// reads, which then sends a visitor on to the gallery with that picture open. The share button in the
// viewer links here. Regenerated in full on every run.
const SITE = 'https://azadbilik.org/qalereya/';
const attr = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clip = (s, n) => s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.(-]+\S*$/, '') + '…';
// A JPEG's size, read from its start-of-frame marker
const jpegSize = async (path) => {
  const b = await readFile(path);
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
};
const pdir = new URL('../p/', import.meta.url);
await rm(pdir, { recursive: true, force: true });
let pages = 0;
for (const x of items) {
  if (!x.large?.startsWith('large/')) continue; // the preview image must be ours and absolute
  const poem = poems.find((p) => p.slug === x.poem) ?? POEMS.filter(([s]) => s === x.poem).map(([slug, az]) => ({ az }))[0];
  const scene = poem?.scenes?.find((s) => s.id === x.scene);
  const title = scene?.az ?? clip(x.title, 90);
  const desc = [poem?.az, x.manuscript].filter(Boolean).join(' · ');
  const holder = [x.museum, x.license, x.credit && x.credit !== x.museum ? x.credit : null].filter(Boolean).join(', ');
  const description = clip(`${desc ? desc + '. ' : ''}${holder}`, 200);
  const size = await jpegSize(new URL(`../${x.large}`, import.meta.url));
  const url = `${SITE}p/${encodeURIComponent(x.id)}/`;
  const html = `<!doctype html>
<html lang="az">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attr(title)} · Qalereya</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Azad Bilik · Qalereya">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:image" content="${SITE}${x.large}">${size ? `
<meta property="og:image:width" content="${size.w}">
<meta property="og:image:height" content="${size.h}">` : ''}
<meta property="og:image:alt" content="${attr(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${attr(title)}">
<meta name="twitter:description" content="${attr(description)}">
<meta name="twitter:image" content="${SITE}${x.large}">
<script>location.replace('../../' + location.search + '#${encodeURIComponent(x.id)}');</script>
<noscript><meta http-equiv="refresh" content="0;url=../../#${encodeURIComponent(x.id)}"></noscript>
</head>
<body>
<p><a href="../../#${encodeURIComponent(x.id)}">${attr(clip(x.title, 90))}</a></p>
</body>
</html>
`;
  await mkdir(new URL(`${encodeURIComponent(x.id)}/`, pdir), { recursive: true });
  await writeFile(new URL(`${encodeURIComponent(x.id)}/index.html`, pdir), html);
  pages++;
}
console.log(`${pages} share pages in p/`);
