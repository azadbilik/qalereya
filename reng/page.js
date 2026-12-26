// Miniatures by colour (/qalereya/reng/): every picture of the gallery as one tile of a wall, laid out
// by the likeness of its colours. colours.json and mosaic.webp are made by scripts/colour.py.
(() => {
const LANGS = ['az', 'ru', 'en'];
const params = new URLSearchParams(location.search);
let lang = (() => { const q = params.get('lang'); if (LANGS.includes(q)) return q; try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {} return 'az'; })();
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TOP = 60;   // a colour's chip keeps this many pictures lit: those with the most of it
// family (as in scripts/colour.py), its swatch, its name
const FAMILIES = [
  ['blue', '#2B4C9B', ['Lacivərd və göy', 'Синий и голубой', 'Blue']], ['red', '#C2372B', ['Qırmızı', 'Красный', 'Red']],
  ['gold', '#D2A63C', ['Qızılı və oxra', 'Золото и охра', 'Gold and ochre']], ['green', '#4E7B46', ['Yaşıl', 'Зелёный', 'Green']],
  ['pink', '#B56A9A', ['Çəhrayı və bənövşəyi', 'Розовый и лиловый', 'Pink and violet']], ['dark', '#1B1714', ['Tünd', 'Тёмный', 'Dark']],
];
const LI = { az: 0, ru: 1, en: 2 };
const T = {
  az: { doc: 'Miniatürlər rənginə görə: 780 şəkil bir lövhədə · Azad Bilik', crumb: '← Qalereya', title: 'Miniatürlər rənginə görə',
    lede: (n) => `Qalereyanın ${n} miniatürü bir lövhədə: rəngləri oxşar olanlar yan-yanadır. Şəklin üstünə gəlin və ya toxunun: beş əsas rəngini görəcəksiniz.`,
    all: 'Hamısı', most: (n, c) => `${c}: bu rəngin ən çox olduğu ${n} şəkil işıqlıdır.`, hint: 'Hər kvadrat bir şəklin ortasıdır.', hintTime: 'Hər sıra iyirmi beş ildir; sıranın içində şəkillər rənginə görə düzülüb.', vColour: 'Rəngə görə', vTime: 'İllərə görə', undated: 'Tarixsiz', of: (n, d) => `${d}-dən ${n}`, idle: 'Şəklin üstünə gəlin: özü və beş əsas rəngi burada görünəcək. Klikləsəniz, yerində qalar.', failed: 'Şəkillər yüklənmədi. Bir az sonra yenidən cəhd edin.',
    open: 'Qalereyada aç →', close: 'Bağla', share: (c, v) => `${c}: şəklin ${v}%-i`, colours: 'Beş əsas rəng',
    notesH: 'Necə düzülüb', notes: [
      'Hər şəkil kiçildilib (kənarlarından 5% kəsilməklə) və rəngləri insan gözünün fərqləndirdiyi kimi ölçən CIELAB fəzasında sayılıb. Rəng bölgüsü oxşar olan şəkillər bir-birinə yaxın qoyulub (UMAP), sonra hər biri tordakı ən yaxın boş xanaya keçib.',
      'Yaxınlıq yalnız rəngə görədir: süjet, məktəb və ya dövr nəzərə alınmır. Ona görə eyni əlyazmanın səhifələri çox vaxt bir yerdədir, amma bir-birinə aidiyyəti olmayan şəkillər də qonşu ola bilər.',
      'Rəng şəklin özü qədər onun fotosundan da asılıdır. Bir çox şəkil bütöv səhifədir. Müqayisədə açıq rəngli boş kağız nəzərə alınmır, amma tünd kağız və mətn sayılır, ona görə lövhənin böyük hissəsi kağız rəngindədir. Muzeylər də müxtəlif işıqda çəkir.',
      'Beş əsas rəng şəklin piksellərini beş qrupa bölməklə tapılıb (k-means) və qrupun orta rəngidir: rəssamın boyası yox, ekrandakı orta ton. Rəng ailələri (göy, qırmızı və s.) çalar, doyğunluq və açıqlığa görə sadə sərhədlərlə ayrılıb; «qızılı və oxra»ya kağızın özü də düşür.',
      '«İllərə görə» düzülüşdə il qalereyadakı tarixdir: əlyazmanın köçürüldüyü il, yalnız dövrü məlumdursa onun ortası. Rəng seçəndə hər sıranın yanında həmin illərdən neçə şəklin işıqlı olduğu yazılır.'] },
  ru: { doc: 'Миниатюры по цвету: 780 листов на одной стене · Azad Bilik', crumb: '← Галерея', title: 'Миниатюры по цвету',
    lede: (n) => `${n} миниатюр галереи на одной стене: рядом те, что похожи по цвету. Наведите на миниатюру или коснитесь её: увидите пять её главных цветов.`,
    all: 'Все', most: (n, c) => `${c}: подсвечены ${n} миниатюр, где этого цвета больше всего.`, hint: 'Каждый квадрат — середина одной миниатюры.', hintTime: 'Каждый ряд — двадцать пять лет; внутри ряда миниатюры идут по цвету.', vColour: 'По цвету', vTime: 'По годам', undated: 'Без даты', of: (n, d) => `${n} из ${d}`, idle: 'Наведите на миниатюру: здесь появятся она сама и пять её главных цветов. Щелчок закрепляет её.', failed: 'Изображения не загрузились. Попробуйте чуть позже.',
    open: 'Открыть в галерее →', close: 'Закрыть', share: (c, v) => `${c}: ${v}% листа`, colours: 'Пять главных цветов',
    notesH: 'Как это разложено', notes: [
      'Каждое изображение уменьшено (без 5% по краям), а его цвета посчитаны в пространстве CIELAB, которое измеряет цвет так, как его различает глаз. Изображения с похожим набором цветов поставлены рядом (UMAP), затем каждое заняло ближайшую свободную клетку сетки.',
      'Близость здесь только по цвету: сюжет, школа и время не учитываются. Поэтому листы одной рукописи часто стоят вместе, но соседями могут оказаться и ничем не связанные миниатюры.',
      'Цвет зависит не только от миниатюры, но и от её снимка. Многие изображения — целые страницы. Светлая пустая бумага в сравнении не учитывается, но тёмная бумага и текст считаются, поэтому большая часть стены цвета бумаги. Музеи к тому же снимают при разном свете.',
      'Пять главных цветов найдены делением пикселей на пять групп (k-means); это средний цвет группы, то есть средний тон на экране, а не краска художника. Семейства цветов (синий, красный и т. д.) выделены простыми границами по тону, насыщенности и светлоте; в «золото и охру» попадает и сама бумага.',
      'В раскладке «по годам» год — это дата из галереи: год переписки рукописи, а если известен только период, его середина. Когда выбран цвет, у каждого ряда написано, сколько миниатюр этих лет подсвечено.'] },
  en: { doc: 'Miniatures by colour: 780 pictures on one wall · Azad Bilik', crumb: '← Gallery', title: 'Miniatures by colour',
    lede: (n) => `The gallery's ${n} miniatures on one wall: those alike in colour sit side by side. Point at a picture or tap it to see its five main colours.`,
    all: 'All', most: (n, c) => `${c}: the ${n} pictures with the most of it are lit.`, hint: 'Each square is the middle of one picture.', hintTime: 'Each row is twenty-five years; inside a row the pictures run by colour.', vColour: 'By colour', vTime: 'By year', undated: 'Undated', of: (n, d) => `${n} of ${d}`, idle: 'Point at a picture: it appears here with its five main colours. A click keeps it in place.', failed: 'The pictures did not load. Try again in a moment.',
    open: 'Open in the gallery →', close: 'Close', share: (c, v) => `${c}: ${v}% of the picture`, colours: 'Five main colours',
    notesH: 'How it is laid out', notes: [
      'Each picture was made small (without 5% at its edges) and its colours counted in CIELAB, a space that measures colour as the eye tells it apart. Pictures with a like spread of colours were put near each other (UMAP), and each then took the nearest free cell of a grid.',
      'Nearness here is by colour only: subject, school and date play no part. So the pages of one manuscript often sit together, but unrelated pictures can be neighbours too.',
      'The colour depends on the photograph as much as on the painting. Many pictures are whole pages. Light bare paper is left out of the comparison, but darker paper and the text still count, which is why much of the wall is the colour of paper. Museums also photograph under different light.',
      'The five main colours come from splitting a picture’s pixels into five groups (k-means); each is the group’s average, a mean tone on a screen and not a painter’s pigment. The colour families (blue, red and so on) are cut by simple bounds of hue, saturation and lightness; the paper itself falls under «gold and ochre».',
      'In the «by year» layout the year is the gallery’s date: the year the manuscript was copied, or the middle of its period when only that is known. With a colour chosen, each row says how many of its pictures are lit.'] },
};
const t = (k) => T[lang][k];
let data = null, fam = FAMILIES.some(([id]) => id === params.get('c')) ? params.get('c') : null, pinned = null, shownId = null, view = params.get('v') === 'time' ? 'time' : 'colour';
let sheet = null;   // the mosaic as a canvas
const still = Object.assign(document.createElement('canvas'), { className: 'still' });   // the wall at rest: see paint()
let flight = null;   // the wall's running move: see fly()
const SPAN = 25;   // years in one row of the «by year» view
const narrow = matchMedia('(max-width: 40rem)');
const wall = document.getElementById('wall'), card = document.getElementById('card');

const litIds = () => (fam ? new Set([...data.items].sort((p, q) => q.fam[fam] - p.fam[fam]).slice(0, TOP).map((o) => o.id)) : null);
// a row of the «by year» view: the colour wall's order, column by column; with a colour chosen, its lit pictures first
const rowOrder = (list, lit) => { const sc = data.wide[0]; return [...list].sort((p, q) => (lit ? lit.has(q.id) - lit.has(p.id) || (lit.has(p.id) ? q.fam[fam] - p.fam[fam] : 0) : 0) || p.a % sc - q.a % sc || p.a - q.a); };
const rowCount = (list, lit) => (lit ? t('of')(list.filter((o) => lit.has(o.id)).length, list.length) : list.length);
function tabStop() {   // one stop for Tab; the arrows move inside
  wall.querySelectorAll('[tabindex="0"]').forEach((b) => { b.tabIndex = -1; });
  (wall.querySelector('[aria-pressed="true"]') ?? wall.querySelector('[data-k="0"]') ?? wall.querySelector('button'))?.setAttribute('tabindex', '0');
}

function build() {
  if (!data) return;
  land();
  const [sc, sr] = data.wide, wide = !narrow.matches;
  const lit = litIds();
  const tile = (o, k, area) => `<button type="button" data-id="${esc(o.id)}" data-k="${k}"${lit?.has(o.id) ? ' data-in' : ''} aria-pressed="${o.id === pinned}" tabindex="-1" aria-label="${esc(o.title)}" style="${area}--x:${(o.a % sc / (sc - 1) * 100).toFixed(3)}%;--y:${(Math.floor(o.a / sc) / (sr - 1) * 100).toFixed(3)}%"></button>`;
  wall.style.setProperty('--sheet-cols', sc); wall.style.setProperty('--sheet-rows', sr);
  wall.dataset.v = view;
  if (fam) wall.dataset.dim = ''; else delete wall.dataset.dim;
  if (view === 'time') {
    // a row for every SPAN years; with a colour chosen, its lit pictures come first, so the rows read as bars
    const cols = wide ? 34 : 12, bands = new Map();
    for (const o of data.items) { const b = o.y == null ? null : Math.floor(o.y / SPAN) * SPAN; if (!bands.has(b)) bands.set(b, []); bands.get(b).push(o); }
    let k = 0;
    wall.style.setProperty('--cols', cols);
    wall.innerHTML = [...bands].sort(([p], [q]) => (p == null) - (q == null) || p - q).map(([b, list]) => {
      return `<section class="band"><h3>${b == null ? t('undated') : `${b}–${b + SPAN - 1}`}<small>${rowCount(list, lit)}</small></h3><div class="tiles">${
        rowOrder(list, lit).map((o) => tile(o, k++, '')).join('')}</div></section>`;
    }).join('');
  } else {
    const [cols] = wide ? data.wide : data.narrow, key = wide ? 'a' : 'b';
    wall.style.setProperty('--cols', cols);
    wall.innerHTML = [...data.items].sort((p, q) => p[key] - q[key]).map((o) => tile(o, o[key], `grid-area:${Math.floor(o[key] / cols) + 1}/${o[key] % cols + 1};`)).join('');
  }
  if (sheet) wall.append(still);
  tabStop();
}
// All the pictures are drawn on one canvas under the tiles, which are then bare buttons for the pointer and the keyboard:
// Safari takes a third of a second to paint 780 pictures one by one. Until the mosaic is in (or if it fails) the tiles
// show it through CSS.
async function cut() {
  const img = new Image(); img.src = 'mosaic.webp'; await img.decode();
  const whole = document.createElement('canvas'); whole.width = img.naturalWidth; whole.height = img.naturalHeight; whole.getContext('2d').drawImage(img, 0, 0);
  sheet = whole;
  wall.append(still); paint();
  wall.dataset.cut = '';
}
const sharp = () => Math.min(devicePixelRatio || 1, 2);
// One tile on a canvas whose corner is at left, top on the page
function stamp(g, o, c, left, top, z) {
  const [sc, sr] = data.wide, w = sheet.width / sc, h = sheet.height / sr;
  // on whole pixels, as the browser lays the tiles themselves
  const x = Math.round((c.x - left) * z), y = Math.round((c.y - top) * z), dx = Math.round((c.x + c.s - left) * z) - x, dy = Math.round((c.y + c.s - top) * z) - y;
  if (c.a < .995) { g.globalAlpha = 1; g.fillStyle = '#14100D'; g.fillRect(x, y, dx, dy); }
  g.globalAlpha = c.a;
  g.drawImage(sheet, o.a % sc * w, Math.floor(o.a / sc) * h, w, h, x, y, dx, dy);
  return [x, y, dx, dy];
}
let painted = '';   // the size the wall at rest was painted at
const size = () => `${wall.clientWidth} ${wall.clientHeight} ${sharp()}`;
function paint() {
  if (!sheet) return;
  const at = wall.getBoundingClientRect(), z = sharp(), now = places(), g = still.getContext('2d');
  still.width = Math.round(at.width * z); still.height = Math.round(at.height * z);   // also clears it
  for (const o of data.items) stamp(g, o, now.get(o.id), at.left + scrollX, at.top + scrollY, z);
  painted = size();
}
// How each tile looks at rest: its place on the page, its size and how lit it is
const DIM = { colour: .12, time: .22 };
function places() {
  const dim = 'dim' in wall.dataset, low = DIM[wall.dataset.v];
  return new Map([...wall.querySelectorAll('[data-id]')].map((b) => { const q = b.getBoundingClientRect(); return [b.dataset.id, { x: q.left + scrollX, y: q.top + scrollY, s: q.width, a: dim && !b.hasAttribute('data-in') ? low : 1 }]; }));
}
// How each tile looks now, even halfway through a move; null when nothing is to move.
// Taken before chips(), whose line of text can wrap and push the wall
const looks = () => (!sheet || matchMedia('(prefers-reduced-motion: reduce)').matches ? null : flight ? flight.now : places());
function land() {
  if (!flight) return;
  cancelAnimationFrame(flight.raf); flight.canvas.remove(); flight = null;
  delete wall.dataset.moving;
}
// The wall moves from the looks it had to those it has now. A second canvas over it draws every frame, the one at rest
// hidden: hundreds of elements animated one by one make Safari stop for a fifth of a second before they start.
function fly(from, ms) {
  land();
  if (!from) { paint(); return; }
  const to = places();
  const at = wall.getBoundingClientRect(), left = at.left + scrollX, top = at.top + scrollY;
  // the canvas is two screens high and follows the reader, who may scroll on before the move is over
  const page = document.documentElement.scrollHeight, high = Math.min(page, innerHeight * 2), z = sharp();
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  canvas.className = 'fly'; canvas.width = Math.round(at.width * z); canvas.height = Math.round(high * z);
  canvas.style.cssText = `top:0;width:${at.width}px;height:${high}px`;
  const list = data.items.map((o) => ({ o, p: from.get(o.id) ?? to.get(o.id), q: to.get(o.id) })).sort((m, n) => m.q.a - n.q.a);   // the lit ones on top
  const now = new Map(to);
  const draw = (t) => {
    const e = 1 - (1 - t) ** 3;
    const y0 = Math.max(0, Math.min(Math.floor(scrollY - (high - innerHeight) / 2), page - high));
    canvas.style.transform = `translateY(${y0 - top}px)`;
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (const { o, p, q } of list) {
      const c = { x: p.x + (q.x - p.x) * e, y: p.y + (q.y - p.y) * e, s: p.s + (q.s - p.s) * e, a: p.a + (q.a - p.a) * e };
      now.set(o.id, c);
      if (c.y + c.s < y0 || c.y > y0 + high) continue;
      const [x, y, dx, dy] = stamp(g, o, c, left, y0, z);
      if (o.id === pinned) { g.globalAlpha = 1; g.lineWidth = 2 * z; g.strokeStyle = '#fff'; g.strokeRect(x + z, y + z, dx - 2 * z, dy - 2 * z); }
    }
  };
  draw(0);
  wall.append(canvas); wall.dataset.moving = '';
  let start = null;   // the clock starts with the first frame, not with the click
  const frame = (t) => { start ??= t; const k = Math.min(1, (t - start) / ms); if (k === 1) { paint(); land(); return; } draw(k); flight.raf = requestAnimationFrame(frame); };
  flight = { canvas, now, width: wall.clientWidth, raf: requestAnimationFrame(frame) };
}
// Another colour chosen: the tiles fade, and in the «by year» view move to their new places (CSS order).
function relight(from) {
  if (!data) return;
  const lit = litIds(), tiles = [...wall.querySelectorAll('[data-id]')];
  if (fam) wall.dataset.dim = ''; else delete wall.dataset.dim;
  for (const b of tiles) b.toggleAttribute('data-in', !!lit?.has(b.dataset.id));
  if (view === 'time') {
    const byId = new Map(data.items.map((o) => [o.id, o]));
    let k = 0;
    for (const band of wall.querySelectorAll('.band')) {
      const els = new Map([...band.querySelectorAll('[data-id]')].map((b) => [b.dataset.id, b])), list = [...els.keys()].map((id) => byId.get(id));
      band.querySelector('small').textContent = rowCount(list, lit);
      rowOrder(list, lit).forEach((o, n) => { const b = els.get(o.id); b.style.order = n; b.dataset.k = k++; });
    }
  }
  tabStop();
  fly(from, 450);
}
// The other view chosen: the wall is laid out anew and each picture slides over from its old place
function switchView(from) {
  // the dark ground fades with them: out at the colour wall's own height, not that of the longer year view
  if (view === 'time') { if (wall.dataset.v !== 'time') wall.style.setProperty('--back', `${wall.offsetHeight}px`); } else wall.style.removeProperty('--back');
  wall.dataset.switched = '';
  build();
  if (from) wall.querySelectorAll('.band h3').forEach((h) => h.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 }));
  fly(from, 700);
}
function chips() {
  document.getElementById('chips').innerHTML = `<button type="button" data-c="" aria-pressed="${!fam}">${t('all')}</button>` +
    FAMILIES.map(([id, sw, n]) => `<button type="button" data-c="${id}" aria-pressed="${fam === id}"><i style="background:${sw}"></i>${n[LI[lang]]}</button>`).join('');
  document.getElementById('views').innerHTML = [['colour', 'vColour'], ['time', 'vTime']].map(([v, k]) => `<button type="button" data-v="${v}" aria-pressed="${view === v}">${t(k)}</button>`).join('');
  document.getElementById('said').textContent = fam ? t('most')(TOP, FAMILIES.find(([id]) => id === fam)[2][LI[lang]]) : t(view === 'time' ? 'hintTime' : 'hint');
}
function show(id) {
  const o = data?.items.find((x) => x.id === id);
  shownId = o ? id : null;
  if (!o) { card.dataset.idle = ''; card.innerHTML = `<p class="idle">${t('idle')}</p>`; return; }
  delete card.dataset.idle;
  const meta = [o.when, o.city?.[lang], o.museum].filter(Boolean).join(' · ');
  const f = fam && FAMILIES.find(([x]) => x === fam);
  card.innerHTML = `<img src="../thumbs/${encodeURIComponent(o.id)}.jpg" width="${o.w}" height="${o.h}" alt="">
    <div class="in"><h2 title="${esc(o.title)}">${esc(o.title)}</h2><p class="meta">${esc(meta)}</p>
    <ol class="pal" aria-label="${esc(t('colours'))}">${o.pal.map(([c, s]) => `<li style="--c:${c};--s:${(s / o.pal[0][1]).toFixed(3)}"><i></i><code>${c.slice(1).toUpperCase()}</code><b>${Math.round(s * 100)}%</b></li>`).join('')}</ol>
    ${f ? `<p class="fam">${esc(t('share')(f[2][LI[lang]], Math.round(o.fam[fam] * 100)))}</p>` : ''}
    <div class="row"><a href="/qalereya/p/${encodeURIComponent(o.id)}/">${t('open')}</a>${pinned === id ? `<button type="button" class="close">${t('close')}</button>` : ''}</div></div>`;
  card.scrollTop = 0;
}
// Unpinned with a mouse or the keyboard, the picture is still pointed at and its card stays; a finger points at nothing
let touch = false;
wall.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; });
addEventListener('keydown', () => { touch = false; });
function pin(id) {
  pinned = pinned === id ? null : id;
  wall.querySelectorAll('[aria-pressed="true"]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  if (pinned) wall.querySelector(`[data-id="${CSS.escape(pinned)}"]`)?.setAttribute('aria-pressed', 'true');
  show(pinned ?? (touch ? null : id));
}
wall.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-id]'); if (b && !pinned && e.pointerType === 'mouse') show(b.dataset.id); });
wall.addEventListener('pointerleave', () => { if (!pinned) show(null); });
// not for a finger: the card would open under it before the tap is done, and take the tap
wall.addEventListener('focusin', (e) => { const b = e.target.closest('[data-id]'); if (b && !pinned && !touch) show(b.dataset.id); });
wall.addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) pin(b.dataset.id); });
const unpin = () => { if (!pinned) return; pin(pinned); show(null); };
card.addEventListener('click', (e) => { if (e.target.closest('.close')) unpin(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') unpin(); });
document.getElementById('chips').onclick = (e) => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  fam = b.dataset.c || null;
  const q = new URLSearchParams(location.search); if (fam) q.set('c', fam); else q.delete('c');
  history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
  const from = looks();
  chips(); relight(from); if (shownId) show(shownId);
};
narrow.addEventListener('change', () => { build(); paint(); });
const fit = () => { if (sheet && size() !== painted && !flight) paint(); };
// a phone's toolbar folding away as the reader scrolls is a resize too: that must not cut a move short
addEventListener('resize', () => { if (!flight) fit(); else if (flight.width !== wall.clientWidth) { land(); paint(); } });
new ResizeObserver(fit).observe(wall);
document.getElementById('views').onclick = (e) => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  view = b.dataset.v;
  const q = new URLSearchParams(location.search); if (view === 'time') q.set('v', 'time'); else q.delete('v');
  history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
  const from = looks();
  chips(); switchView(from);
};
// Arrow keys walk the wall: one tile is in the Tab order at a time
wall.addEventListener('keydown', (e) => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], b = e.target.closest('[data-id]');
  if (!step || !b) return;
  const at = +b.dataset.k;
  let next;
  if (view === 'time') next = wall.querySelector(`[data-k="${at + step[0] + step[1] * +wall.style.getPropertyValue('--cols')}"]`);   // tiles in reading order
  else {
    const [cols, rows] = narrow.matches ? data.narrow : data.wide, col = at % cols + step[0], row = Math.floor(at / cols) + step[1];
    if (col < 0 || col >= cols || row < 0 || row >= rows) return;
    next = wall.querySelector(`[data-k="${row * cols + col}"]`);
  }
  if (!next) return;
  e.preventDefault();
  b.tabIndex = -1; next.tabIndex = 0; next.focus();
});

function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  document.querySelector('.lede').textContent = t('lede')(data ? data.items.length : 780);
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('main [data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  document.getElementById('notes').innerHTML = `<h2>${t('notesH')}</h2>` + t('notes').map((p) => `<p>${p}</p>`).join('');
  chips(); show(shownId);
}
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  const q = new URLSearchParams(location.search); if (lang === 'az') q.delete('lang'); else q.set('lang', lang); history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
  applyLang();
}));
applyLang();
fetch('colours.json').then((r) => r.json()).then((d) => { data = d; applyLang(); build(); cut().catch(() => {}); }).catch(() => { document.getElementById('said').textContent = t('failed'); });
})();
