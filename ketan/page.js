// The zoomable canvas (/qalereya/ketan/): every picture of the gallery, whole, on one <canvas> that can be
// dragged and zoomed down to a single picture. items.json and sheet.webp are made by scripts/canvas.py.
// A picture is drawn from the sheet while it is small on screen, from thumbs/ once it is bigger than its
// place on the sheet, and from large/ once it is bigger than its thumbnail.
(() => {
const LANGS = ['az', 'ru', 'en'], LI = { az: 0, ru: 1, en: 2 };
const params = new URLSearchParams(location.search);
let lang = (() => { const q = params.get('lang'); if (LANGS.includes(q)) return q; try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {} return 'az'; })();
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const T = {
  az: { doc: 'Bütün miniatürlər bir kətanda: 780 şəkil, yaxınlaşdırıla bilən · Azad Bilik', crumb: '← Qalereya', title: 'Bütün miniatürlər bir kətanda',
    lede: (n) => `Qalereyanın ${n} miniatürü bir kətanda. Təkərlə və ya iki barmaqla yaxınlaşdırın, sürüşdürün, şəklə toxunun: yaxınlaşdıqca şəkil aydınlaşır.`,
    vTime: 'İllərə görə', vColour: 'Rəngə görə', vPoem: 'Poemalara görə', none: 'Başqa şəkillər',
    hint: 'Təkər və ya iki barmaq yaxınlaşdırır, sürüşdürmə hərəkət etdirir, klik şəkli açır.', failed: 'Şəkillər yüklənmədi. Bir az sonra yenidən cəhd edin.',
    label: 'Miniatürlər kətanı. Oxlar şəkildən şəklə keçir, + və − yaxınlaşdırır, 0 hamısını göstərir, Enter ortadakı şəkli seçir.',
    zin: 'Yaxınlaşdır', zout: 'Uzaqlaşdır', fit: 'Hamısını göstər', open: 'Qalereyada aç →', close: 'Bağla',
    notesH: 'Necə düzülüb', notes: [
      '«İllərə görə»: hər sütun iyirmi beş ildir, şəkillər aşağıdan yuxarı yığılır. İl qalereyadakı tarixdir: əlyazmanın köçürüldüyü il, yalnız dövrü məlumdursa onun ortası. Şəkil olmayan iyirmi beş illiklər buraxılıb, ona görə sütunların altındakı illərə baxın.',
      '«Rəngə görə»: <a href="../reng/" data-keep-lang>rəng lövhəsindəki</a> düzülüşdür, yalnız burada şəkillər bütövdür. Rəngləri oxşar olanlar yan-yanadır; süjet, məktəb və dövr nəzərə alınmır.',
      '«Poemalara görə»: şəkil hansı poemaya çəkilibsə, o qrupdadır; qrupun içində şəkillər illərə görə gedir. Poeması göstərilməyən və ya bu siyahıda olmayan şəkillər axırıncı qrupdadır.',
      'Uzaqdan bütün şəkillər bir kiçik vərəqdən çəkilir. Yaxınlaşdıqca hər şəklin qalereyadakı surəti, daha da yaxınlaşdıqca böyük surəti yüklənir (uzun tərəfi 1400 pikselə qədər), ona görə şəkil bir anlıq bulanıq görünə bilər.'] },
  ru: { doc: 'Все миниатюры на одном полотне: 780 листов, которые можно приблизить · Azad Bilik', crumb: '← Галерея', title: 'Все миниатюры на одном полотне',
    lede: (n) => `${n} миниатюр галереи на одном полотне. Приближайте колесом или двумя пальцами, двигайте, касайтесь миниатюры: чем ближе, тем она чётче.`,
    vTime: 'По годам', vColour: 'По цвету', vPoem: 'По поэмам', none: 'Другие миниатюры',
    hint: 'Колесо или два пальца приближают, перетаскивание двигает, щелчок открывает миниатюру.', failed: 'Изображения не загрузились. Попробуйте чуть позже.',
    label: 'Полотно с миниатюрами. Стрелки переходят от миниатюры к миниатюре, + и − меняют масштаб, 0 показывает всё, Enter выбирает миниатюру в центре.',
    zin: 'Приблизить', zout: 'Отдалить', fit: 'Показать всё', open: 'Открыть в галерее →', close: 'Закрыть',
    notesH: 'Как это разложено', notes: [
      '«По годам»: каждый столбец — двадцать пять лет, миниатюры складываются снизу вверх. Год — дата из галереи: год переписки рукописи, а если известен только период, его середина. Четверти века без миниатюр пропущены, поэтому смотрите на годы под столбцами.',
      '«По цвету»: та же раскладка, что на <a href="../reng/" data-keep-lang>стене цветов</a>, только миниатюры здесь целые. Рядом те, что похожи по цвету; сюжет, школа и время не учитываются.',
      '«По поэмам»: миниатюра стоит в группе той поэмы, к которой написана; внутри группы миниатюры идут по годам. Миниатюры, у которых поэма не указана или не входит в этот список, собраны в последней группе.',
      'Издалека все миниатюры рисуются с одного небольшого листа. При приближении загружается копия каждой миниатюры из галереи, а ещё ближе — большая копия (до 1400 пикселей по длинной стороне), поэтому миниатюра может на мгновение выглядеть размытой.'] },
  en: { doc: 'All the miniatures on one canvas: 780 pictures you can zoom into · Azad Bilik', crumb: '← Gallery', title: 'All the miniatures on one canvas',
    lede: (n) => `The gallery's ${n} miniatures on one canvas. Zoom with the wheel or two fingers, drag to move, press a picture: the closer you get, the sharper it is.`,
    vTime: 'By year', vColour: 'By colour', vPoem: 'By poem', none: 'Other pictures',
    hint: 'The wheel or two fingers zoom, dragging moves, a click opens a picture.', failed: 'The pictures did not load. Try again in a moment.',
    label: 'Canvas of miniatures. Arrow keys step from picture to picture, + and − zoom, 0 shows everything, Enter picks the picture in the middle.',
    zin: 'Zoom in', zout: 'Zoom out', fit: 'Show everything', open: 'Open in the gallery →', close: 'Close',
    notesH: 'How it is laid out', notes: [
      '«By year»: each column is twenty-five years, and the pictures pile up from the bottom. The year is the gallery’s date: the year the manuscript was copied, or the middle of its period when only that is known. Quarter-centuries with no picture are skipped, so read the years under the columns.',
      '«By colour»: the layout of the <a href="../reng/" data-keep-lang>colour wall</a>, only here the pictures are whole. Those alike in colour sit side by side; subject, school and date play no part.',
      '«By poem»: a picture stands in the group of the poem it was painted for; inside a group the pictures run by year. Pictures with no poem given, or of a poem outside this list, are in the last group.',
      'From afar every picture is drawn from one small sheet. As you come closer the gallery’s copy of each picture is loaded, and closer still its large copy (up to 1,400 pixels on the long side), so a picture can look soft for a moment.'] },
};
const t = (k) => T[lang][k];
const VIEWS = [['time', 'vTime'], ['colour', 'vColour'], ['poem', 'vPoem']];
const SPAN = 25, GRID = 39, TALL = 12, PAD = .05, BG = '#14100D', INK = '#F1EBE1', DIM = '#B8AFA2';
const still = matchMedia('(prefers-reduced-motion: reduce)');
const stage = document.getElementById('stage'), canvas = document.getElementById('canvas'), ctx = canvas.getContext('2d');
const card = document.getElementById('card'), said = document.getElementById('said');
let data = null, items = [], labels = [], bounds = null, picked = null, over = null;
let view = VIEWS.some(([v]) => v === params.get('v')) ? params.get('v') : 'time';
let W = 0, H = 0, dpr = 1, fitted = true, dirty = true;
const cam = { x: 0, y: 0, k: 1 };          // the world point at the middle of the stage, and pixels per cell
let fly = null, morph = null;               // running moves of the camera and of the pictures
const sheet = new Image();

// ---- layouts: every picture gets a cell (one unit square); stacks grow upwards from y = 0
function place(o, cx, cy) {
  const r = o.w / o.h, side = 1 - 2 * PAD, w = r < 1 ? side * r : side, h = r < 1 ? side : side / r;
  return { x: cx + (1 - w) / 2, y: cy + (1 - h) / 2, w, h };
}
function layout(v, n) {   // n: how wide the stacks are (by year: in cells; by poem: against the square root of their size)
  const to = new Map(), marks = [];
  const byYear = (p, q) => p.y - q.y || String(p.ms).localeCompare(String(q.ms)) || p.id.localeCompare(q.id);
  const stack = (list, x0, wide) => list.forEach((o, j) => to.set(o, place(o, x0 + j % wide, -1 - Math.floor(j / wide))));
  if (v === 'colour') {
    // the colour wall's grid: its wide one, or its narrow one on an upright screen
    for (const o of items) to.set(o, n ? place(o, o.b % TALL, Math.floor(o.b / TALL)) : place(o, o.a % GRID, Math.floor(o.a / GRID)));
  } else if (v === 'poem') {
    const groups = [...data.poems.map((p) => [p.slug, p.n[LI[lang]]]), [null, t('none')]];
    const known = new Set(data.poems.map((p) => p.slug));   // a picture of any other poem, or of none, goes to the last group
    let x = 0;
    for (const [slug, name] of groups) {
      const list = items.filter((o) => slug ? o.poem === slug : !known.has(o.poem)).sort(byYear);
      if (!list.length) continue;
      const wide = Math.max(2, Math.round(Math.sqrt(list.length) * n));
      stack(list, x, wide);
      marks.push({ x: x + wide / 2, w: wide, text: name, sub: String(list.length) });
      x += wide + 2;
    }
  } else {
    const bins = new Map();
    for (const o of items) { const b = Math.floor(o.y / SPAN) * SPAN; if (!bins.has(b)) bins.set(b, []); bins.get(b).push(o); }
    [...bins].sort(([p], [q]) => p - q).forEach(([b, list], i) => {
      stack(list.sort(byYear), i * (n + 1), n);
      marks.push({ x: i * (n + 1) + n / 2, w: n + .8, text: String(b), sub: String(list.length) });
    });
  }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of to.values()) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
  if (marks.length) y1 += 2.2;   // room for the labels under the stacks
  return { to, marks, box: { x0: x0 - 1.2, y0: y0 - 1, x1: x1 + 1.2, y1: y1 + .6 } };
}
function home() {
  const b = bounds, k = Math.min(W / (b.x1 - b.x0), H / (b.y1 - b.y0));
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, k };
}
// as far out as a little past the whole layout, as far in as a large copy at its full size (1,400 pixels)
const limits = () => { const h = home(); return [h.k * .6, Math.max(h.k * 4, Math.min(W, H) * 2.4, 1560 / dpr)]; };
// Of the widths a layout can take, the one that shows the pictures largest on this stage
function best(v) {
  const tries = v === 'colour' ? [0, 1] : v === 'poem' ? [.45, .6, .8, 1, 1.3, 1.7, 2.2, 3] : [2, 3, 4, 5, 6, 8, 10, 12, 15, 18];
  let top = null;
  for (const n of tries) { const l = layout(v, n), k = Math.min(W / (l.box.x1 - l.box.x0), H / (l.box.y1 - l.box.y0)); if (!top || k > top.k) top = { ...l, k, n }; }
  return top;
}
let shape = null;
function arrange(v, now) {
  const { to, marks, box, n } = best(v);
  shape = n;
  view = v; labels = marks; bounds = box;
  if (now || still.matches) { for (const o of items) o.r = to.get(o); morph = null; }
  else { for (const o of items) { o.from = o.r; o.to = to.get(o); } morph = { t0: performance.now(), ms: 800 }; }
  go(picked ? focus(picked, to.get(picked)) : home(), now);
  fitted = !picked;
}
// ---- camera
function go(to, now) {
  if (now || still.matches) { Object.assign(cam, to); fly = null; } else fly = { from: { ...cam }, to, t0: performance.now(), ms: 650 };
  dirty = true;
}
const ease = (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
function focus(o, r = o.r) {   // the camera that shows one picture large, clear of its card
  const beside = !card.hidden && W > 640 ? card.offsetWidth + 16 : 0, below = !card.hidden && W <= 640 ? card.offsetHeight + 8 : 0;
  const k = Math.min((W - beside) * .86 / r.w, (H - below) * .86 / r.h, limits()[1]);
  return { x: r.x + r.w / 2 + beside / 2 / k, y: r.y + r.h / 2 + below / 2 / k, k };
}
function zoomAt(px, py, f) {
  const [lo, hi] = limits(), k = Math.min(hi, Math.max(lo, cam.k * f));
  const wx = cam.x + (px - W / 2) / cam.k, wy = cam.y + (py - H / 2) / cam.k;
  cam.k = k; cam.x = wx - (px - W / 2) / k; cam.y = wy - (py - H / 2) / k;
  fly = null; fitted = false; dirty = true;
}
function keepIn() {   // the middle of the stage never leaves the layout
  cam.x = Math.min(bounds.x1, Math.max(bounds.x0, cam.x)); cam.y = Math.min(bounds.y1, Math.max(bounds.y0, cam.y));
}
const hit = (px, py) => {
  const wx = cam.x + (px - W / 2) / cam.k, wy = cam.y + (py - H / 2) / cam.k;
  return items.find((o) => wx >= o.r.x && wx <= o.r.x + o.r.w && wy >= o.r.y && wy <= o.r.y + o.r.h) ?? null;
};
// ---- pictures: loaded only when a picture is bigger on screen than what is already at hand
const pics = new Map();   // «t:id» or «l:id» → { img, ok, seen }
let loading = 0, frame = 0;
function better(o, px) {   // px: the picture's longer side on screen, in device pixels
  const thumb = pics.get('t:' + o.id), large = pics.get('l:' + o.id);
  if (thumb) thumb.seen = frame; if (large) large.seen = frame;
  if (px > Math.max(o.w, o.h) * 1.02 && large?.ok) return large.img;
  return thumb?.ok ? thumb.img : null;
}
function fetchSome(wanted) {
  wanted.sort((p, q) => p[2] - q[2]);
  for (const [key, src] of wanted) {
    if (loading >= 6) break;
    if (pics.has(key)) continue;
    const e = { img: new Image(), ok: false, seen: frame }; pics.set(key, e); loading++;
    e.img.decoding = 'async';
    e.img.onload = () => { e.ok = true; loading--; dirty = true; };
    e.img.onerror = () => { loading--; };
    e.img.src = src;
  }
  // forget the pictures not drawn for longest: thumbnails beyond 220, large copies beyond 10
  for (const [kind, max] of [['t', 220], ['l', 10]]) {
    const held = [...pics].filter(([k, e]) => k[0] === kind && e.ok);
    if (held.length > max) held.sort((p, q) => p[1].seen - q[1].seen).slice(0, held.length - max).forEach(([k]) => pics.delete(k));
  }
}
// ---- drawing
function draw(now) {
  if (fly) {
    const u = Math.min(1, (now - fly.t0) / fly.ms), e = ease(u);
    // the scale moves evenly in its logarithm, so that a long way in or out reads as one steady move
    cam.k = Math.exp(Math.log(fly.from.k) + (Math.log(fly.to.k) - Math.log(fly.from.k)) * e);
    cam.x = fly.from.x + (fly.to.x - fly.from.x) * e; cam.y = fly.from.y + (fly.to.y - fly.from.y) * e;
    if (u >= 1) fly = null;
    dirty = true;
  }
  if (morph) {
    const u = Math.min(1, (now - morph.t0) / morph.ms), e = ease(u);
    for (const o of items) o.r = { x: o.from.x + (o.to.x - o.from.x) * e, y: o.from.y + (o.to.y - o.from.y) * e, w: o.from.w + (o.to.w - o.from.w) * e, h: o.from.h + (o.to.h - o.from.h) * e };
    if (u >= 1) morph = null;
    dirty = true;
  }
  if (dirty && data) {
    dirty = false; frame++;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingQuality = 'high';
    const wanted = [], moving = !!(fly || morph);
    for (const o of items) {
      const x = (o.r.x - cam.x) * cam.k + W / 2, y = (o.r.y - cam.y) * cam.k + H / 2, w = o.r.w * cam.k, h = o.r.h * cam.k;
      if (x + w < 0 || y + h < 0 || x > W || y > H) continue;
      const px = Math.max(w, h) * dpr, img = better(o, px);
      if (img) ctx.drawImage(img, x, y, w, h);
      else if (sheet.complete && sheet.naturalWidth) ctx.drawImage(sheet, o.s[0], o.s[1], o.s[2], o.s[3], x, y, w, h);
      else { ctx.fillStyle = '#2A231E'; ctx.fillRect(x, y, w, h); }
      if (!moving) {
        const far = Math.hypot(x + w / 2 - W / 2, y + h / 2 - H / 2);
        if (px > 96 * 1.25 && !pics.has('t:' + o.id)) wanted.push(['t:' + o.id, `../thumbs/${encodeURIComponent(o.id)}.jpg`, far]);
        if (px > Math.max(o.w, o.h) * 1.02 && !pics.has('l:' + o.id)) wanted.push(['l:' + o.id, `../large/${encodeURIComponent(o.id)}.jpg`, far]);
      }
      if (o === picked || o === over) {
        ctx.strokeStyle = o === picked ? '#fff' : 'rgb(255 255 255 / .6)'; ctx.lineWidth = o === picked ? 2 : 1.5;
        ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
      }
    }
    if (wanted.length) fetchSome(wanted);
    // labels under the stacks: only those that fit their stack's width
    const size = Math.max(10, Math.min(14, cam.k * .55));
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (const m of labels) {
      const x = (m.x - cam.x) * cam.k + W / 2, y = (.35 - cam.y) * cam.k + H / 2, room = m.w * cam.k;
      if (x + room / 2 < 0 || x - room / 2 > W || y > H || y < -40) continue;
      ctx.font = `500 ${size}px Inter, system-ui, sans-serif`;
      let text = m.text;
      if (ctx.measureText(text).width > room) { if (view !== 'poem') continue; while (text.length > 2 && ctx.measureText(text + '…').width > room) text = text.slice(0, -1); text += '…'; }
      ctx.fillStyle = INK; ctx.fillText(text, x, y);
      ctx.font = `400 ${size - 1}px Inter, system-ui, sans-serif`;
      if (ctx.measureText(m.sub).width <= room) { ctx.fillStyle = DIM; ctx.fillText(m.sub, x, y + size * 1.35); }
    }
  }
  requestAnimationFrame(draw);
}
function resize() {
  // the stage takes what is left of the screen under the heading
  stage.style.height = `${Math.max(352, innerHeight - (stage.getBoundingClientRect().top + scrollY) - 12)}px`;
  const r = stage.getBoundingClientRect();
  if (!r.width || !r.height) return;
  W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  if (data && fitted && !morph) { if (best(view).n !== shape) arrange(view, true); else Object.assign(cam, home()); }
  dirty = true;
}
new ResizeObserver(resize).observe(stage); addEventListener('resize', resize);

// ---- picking a picture
// The gallery writes a date known only by its century in Azerbaijani («XV əsr»)
const when = (o) => { const m = /^([IVX]+) əsr$/.exec(o.when ?? ''), c = Math.floor(o.y / 100) + 1; return !m || lang === 'az' ? o.when : lang === 'ru' ? `${m[1]} век` : `${c}th century`; };
const meta = (o) => [when(o), o.city?.[lang], o.museum].filter(Boolean).join(' · ');
function showCard() {
  card.hidden = !picked;
  if (!picked) { card.innerHTML = ''; return; }
  const poem = data.poems.find((p) => p.slug === picked.poem);
  card.innerHTML = `<h2>${esc(picked.title)}</h2><p class="meta">${esc(meta(picked))}</p>${poem ? `<p class="meta">${esc(poem.n[LI[lang]])}</p>` : ''}
    <div class="row"><a href="/qalereya/p/${encodeURIComponent(picked.id)}/${lang === 'az' ? '' : `?lang=${lang}`}">${t('open')}</a><button type="button" class="close">${t('close')}</button></div>`;
}
function url() {
  const q = new URLSearchParams(location.search);
  if (view === 'time') q.delete('v'); else q.set('v', view);
  if (picked) q.set('i', picked.id); else q.delete('i');
  history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
}
function pick(o, now) {
  picked = o; showCard(); url();
  if (o) { go(focus(o, o.to && morph ? o.to : o.r), now); fitted = false; say(o); } else { say(null); dirty = true; }
}
function say(o) { said.textContent = o ? `${o.title}${o.when ? ` · ${when(o)}` : ''}` : t('hint'); }
card.addEventListener('click', (e) => { if (e.target.closest('.close')) { pick(null); canvas.focus(); } });

// ---- pointer: one finger or the mouse drags, two fingers pinch, a press without a drag picks
const down = new Map();
const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
let moved = 0, pinch = 0;
canvas.addEventListener('pointerdown', (e) => {
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  down.set(e.pointerId, at(e));
  if (down.size === 1) moved = 0;
  if (down.size === 2) { const [p, q] = [...down.values()]; pinch = Math.hypot(p[0] - q[0], p[1] - q[1]); moved = 99; }
  fly = null;
});
canvas.addEventListener('pointermove', (e) => {
  const was = down.get(e.pointerId);
  if (!was) {
    if (e.pointerType !== 'mouse' || !data) return;
    const o = hit(...at(e));
    if (o !== over) { over = o; dirty = true; if (o) canvas.dataset.over = ''; else delete canvas.dataset.over; if (!picked) say(o); }
    return;
  }
  const now = at(e), dx = now[0] - was[0], dy = now[1] - was[1];
  down.set(e.pointerId, at(e));
  if (down.size === 1) {
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 5) { cam.x -= dx / cam.k; cam.y -= dy / cam.k; keepIn(); fitted = false; dirty = true; canvas.dataset.drag = ''; }
  } else if (down.size === 2) {
    const [p, q] = [...down.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    cam.x -= dx / 2 / cam.k; cam.y -= dy / 2 / cam.k;
    if (pinch) zoomAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, d / pinch);
    pinch = d; keepIn();
  }
});
const up = (e) => {
  if (!down.has(e.pointerId)) return;
  down.delete(e.pointerId); delete canvas.dataset.drag;
  if (e.type === 'pointerup' && !down.size && moved <= 5 && data) { const o = hit(...at(e)); pick(o === picked ? null : o); }
};
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('pointerleave', () => { if (over) { over = null; delete canvas.dataset.over; dirty = true; if (!picked) say(null); } });
canvas.addEventListener('wheel', (e) => {
  if (!data) return;
  e.preventDefault();
  const step = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
  zoomAt(...at(e), Math.exp(-step * (e.ctrlKey ? .01 : .0016))); keepIn();
}, { passive: false });
document.getElementById('tools').addEventListener('click', (e) => {
  const b = e.target.closest('[data-zoom]'); if (!b || !data) return;
  const f = +b.dataset.zoom;
  if (!f) { if (picked) pick(null); go(home()); fitted = true; return; }
  const [lo, hi] = limits(); go({ x: cam.x, y: cam.y, k: Math.min(hi, Math.max(lo, cam.k * f)) }); fitted = false;
});
// ---- keys: the arrows step to the nearest picture that way, or move the view when none is picked
canvas.addEventListener('keydown', (e) => {
  if (!data) return;
  const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (dir) {
    e.preventDefault();
    const from = picked ?? over;
    if (!from) { cam.x += dir[0] * W * .15 / cam.k; cam.y += dir[1] * H * .15 / cam.k; keepIn(); fitted = false; dirty = true; return; }
    const cx = from.r.x + from.r.w / 2, cy = from.r.y + from.r.h / 2;
    let best = null, least = Infinity;
    for (const o of items) {
      if (o === from) continue;
      const dx = o.r.x + o.r.w / 2 - cx, dy = o.r.y + o.r.h / 2 - cy, along = dx * dir[0] + dy * dir[1], across = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
      if (along < .3 || across > along) continue;
      const cost = along + across * 2;
      if (cost < least) { least = cost; best = o; }
    }
    if (best) pick(best);
  } else if (e.key === '+' || e.key === '=') { zoomAt(W / 2, H / 2, 1.5); }
  else if (e.key === '-' || e.key === '_') { zoomAt(W / 2, H / 2, 1 / 1.5); }
  else if (e.key === '0') { if (picked) pick(null); go(home()); fitted = true; }
  else if (e.key === 'Enter' && !picked) { const o = hit(W / 2, H / 2) ?? items.reduce((p, q) => Math.hypot(q.r.x - cam.x, q.r.y - cam.y) < Math.hypot(p.r.x - cam.x, p.r.y - cam.y) ? q : p); pick(o); }
  else if (e.key === 'Escape' && picked) pick(null);
});

document.getElementById('views').onclick = (e) => {
  const b = e.target.closest('[data-v]'); if (!b || !data || b.dataset.v === view) return;
  arrange(b.dataset.v); url(); controls();
};
function controls() {
  document.getElementById('views').innerHTML = VIEWS.map(([v, k]) => `<button type="button" data-v="${v}" aria-pressed="${view === v}">${t(k)}</button>`).join('');
  const [zin, zout, fit] = document.querySelectorAll('#tools button');
  zin.setAttribute('aria-label', t('zin')); zout.setAttribute('aria-label', t('zout')); fit.setAttribute('aria-label', t('fit'));
  zin.title = t('zin'); zout.title = t('zout'); fit.title = t('fit');
  canvas.setAttribute('aria-label', t('label'));
}
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  document.querySelector('.lede').textContent = t('lede')(data ? items.length : 780);
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.getElementById('notes').innerHTML = `<h2>${t('notesH')}</h2>` + t('notes').map((p) => `<p>${p}</p>`).join('');
  document.querySelectorAll('main [data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  controls(); showCard(); say(picked);
  if (data && view === 'poem') { labels = layout('poem', shape).marks; dirty = true; }   // the poems' names are in the page's language
}
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  const q = new URLSearchParams(location.search); if (lang === 'az') q.delete('lang'); else q.set('lang', lang); history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
  applyLang();
}));
applyLang();
resize();
sheet.onload = () => { dirty = true; };
sheet.src = 'sheet.webp';
fetch('items.json').then((r) => r.json()).then((d) => {
  data = d; items = d.items;
  arrange(view, true);
  applyLang(); resize();
  const first = items.find((o) => o.id === params.get('i'));
  if (first) pick(first, true);
}).catch(() => { said.textContent = t('failed'); });
requestAnimationFrame(draw);
})();
