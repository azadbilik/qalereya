const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// One language at a time: ?lang=, else the visitor's last choice on azadbilik.org, else Azerbaijani
const LANGS = ['az', 'ru', 'en'];
let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
function plural(n, one, few, many) { const r = new Intl.PluralRules('ru').select(n); return r === 'one' ? one : r === 'few' ? few : many; }
const T = {
  az: { doc: 'Nizami və Füzuli miniatürləri: qalereya · Azad Bilik', title: 'Qalereya', lead: 'Nizami və Füzulinin poemalarına beş əsr ərzində çəkilmiş miniatürlər: Təbriz, Herat, Şiraz, İstanbul əlyazmalarından, muzeylərin açıq kolleksiyalarından.',
    workshops: 'Emalatxanaların xəritəsi', upclose: 'Bir miniatürə yaxından baxış', bycolour: 'Miniatürlər rənginə görə', canvas: 'Hamısı bir kətanda', maps: 'Ədəbi xəritələr', art: 'İncəsənət', atlas: 'Atlas', music: 'Musiqi', library: 'Kitabxana', poem: 'Poema', manuscript: 'Əlyazma', allMs: 'Bütün əlyazmalar', century: 'Əsr', allC: 'Bütün əsrlər', school: 'Harada çəkilib', allPl: 'Bütün məktəblər', cities: 'Şəhər', dynasties: 'Sülalə', reset: 'Sıfırla', freeOnly: 'Yalnız sərbəst lisenziya',
    footer: 'Şəkillər muzeylərin açıq kolleksiyalarından və Wikimedia Commons-dandır; ekrana uyğun surətləri burada saxlanılır, əsli mənbədədir. Hər birinin mənbəyi və lisenziyası yanındadır.',
    miniature: 'Miniatür', prev: 'Əvvəlki', next: 'Sonrakı', all: 'Hamısı', other: 'Digər', count: (n) => `${n} miniatür`, empty: 'Heç nə tapılmadı.', noScene: 'Səhnəsi müəyyənləşdirilməyənlər',
    readChapter: 'Fəsli oxu', undated: 'Tarixsiz', cent: (c) => `${ROMAN[c]} əsr`,
    date: 'Tarix', painted: 'Çəkilib', artist: 'Rəssam', ms: 'Əlyazma', medium: 'Material', held: 'Mənbə', credit: 'Kredit', srcTitle: 'Mənbədəki adı', licence: 'Lisenziya', close: 'Bağla',
    loading: 'Yüklənir…', noImage: 'Şəkil yüklənmədi — açıb mənbədə baxın',
    readScene: 'Bu səhnəni kitabxana.az-da oxu', readPoem: 'Poemanı kitabxana.az-da oxu', atSource: 'Mənbədə bax', full: 'Tam ölçüdə', share: 'Linki paylaş', copied: 'Link köçürüldü' },
  ru: { doc: 'Миниатюры к Низами и Физули: галерея · Azad Bilik', title: 'Галерея', lead: 'Пять веков миниатюр к поэмам Низами и Физули — из рукописей, созданных в Тебризе, Герате, Ширазе и Стамбуле, из открытых коллекций музеев.',
    workshops: 'Карта мастерских', upclose: 'Одна миниатюра вблизи', bycolour: 'Миниатюры по цвету', canvas: 'Все на одном полотне', maps: 'Литературные карты', art: 'Искусство', atlas: 'Атлас', music: 'Музыка', library: 'Библиотека', poem: 'Поэма', manuscript: 'Рукопись', allMs: 'Все рукописи', century: 'Век', allC: 'Все века', school: 'Где написана', allPl: 'Все школы', cities: 'Город', dynasties: 'Династия', reset: 'Сбросить', freeOnly: 'Только свободная лицензия',
    footer: 'Изображения — из открытых коллекций музеев и Викисклада; копии для экрана хранятся здесь, оригиналы — у источника. У каждого указаны источник и лицензия.',
    miniature: 'Миниатюра', prev: 'Предыдущая', next: 'Следующая', all: 'Все', other: 'Другое', count: (n) => `${n} ${plural(n, 'миниатюра', 'миниатюры', 'миниатюр')}`, empty: 'Ничего не найдено.', noScene: 'Сцена не определена',
    readChapter: 'Читать главу', undated: 'Без даты', cent: (c) => `${ROMAN[c]} век`,
    date: 'Дата', painted: 'Создана', artist: 'Художник', ms: 'Рукопись', medium: 'Материал', held: 'Собрание', credit: 'Авторство', srcTitle: 'Название в источнике', licence: 'Лицензия', close: 'Закрыть',
    loading: 'Загрузка…', noImage: 'Изображение не загрузилось — откройте, чтобы посмотреть в источнике',
    readScene: 'Читать эту сцену на kitabxana.az', readPoem: 'Читать поэму на kitabxana.az', atSource: 'В источнике', full: 'Полный размер', share: 'Поделиться', copied: 'Ссылка скопирована' },
  en: { doc: 'Miniatures of Nizami and Fuzuli: a gallery · Azad Bilik', title: 'Gallery', lead: 'Five centuries of miniatures painted for the poems of Nizami and Fuzuli, from manuscripts made in Tabriz, Herat, Shiraz and Istanbul, out of museums\' open collections.',
    workshops: 'Map of the workshops', upclose: 'One miniature up close', bycolour: 'Miniatures by colour', canvas: 'All on one canvas', maps: 'Literary maps', art: 'Art', atlas: 'Atlas', music: 'Music', library: 'Library', poem: 'Poem', manuscript: 'Manuscript', allMs: 'All manuscripts', century: 'Century', allC: 'All centuries', school: 'Where painted', allPl: 'All schools', cities: 'City', dynasties: 'Dynasty', reset: 'Clear filters', freeOnly: 'Free to reuse only',
    footer: 'The pictures come from museums\' open collections and Wikimedia Commons; screen-sized copies are kept here, the originals at the source. Each comes with its source and licence.',
    miniature: 'Miniature', prev: 'Previous', next: 'Next', all: 'All', other: 'Other', count: (n) => `${n} miniature${n === 1 ? '' : 's'}`, empty: 'Nothing matches.', noScene: 'Scene not identified',
    readChapter: 'Read the chapter', undated: 'Undated', cent: (c) => `${c}${[, 'st', 'nd', 'rd'][c % 10 * (c % 100 > 3 && c % 100 < 21 ? 0 : 1)] ?? 'th'} century`,
    date: 'Date', painted: 'Painted in', artist: 'Artist', ms: 'Manuscript', medium: 'Medium', held: 'Held by', credit: 'Credit', srcTitle: 'Title at the source', licence: 'Licence', close: 'Close',
    loading: 'Loading…', noImage: 'The picture didn’t load — open it to see it at the source',
    readScene: 'Read this passage on kitabxana.az', readPoem: 'Read the poem on kitabxana.az', atSource: 'At the source', full: 'Full size', share: 'Share', copied: 'Link copied' },
};
const t = (k) => T[lang][k];
const KX = () => `https://kitabxana.az${lang === 'az' ? '' : '/' + lang}`;
const tr = (o) => o?.[lang] || o?.az || '';
const whenOf = (x) => x.wc ? t('cent')(x.wc) : x.when;
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u; });
  document.getElementById('kx').href = KX();
}
applyLang();
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  applyLang();
  if (!data) return;
  drawPoems(); drawFilters(); render(true);
  if (dlg.open && view[at]) show(view[at].id);
});
const OTHER = '_';
const POETS = { nizami: { az: 'Nizami', ru: 'Низами', en: 'Nizami' }, fuzuli: { az: 'Füzuli', ru: 'Физули', en: 'Fuzuli' } };
let data, view = [], at = -1;
const state = { poem: null, ms: '', c: '', pl: '', free: false };

const params = new URLSearchParams(location.search);
state.poem = params.get('p'); state.ms = params.get('ms') ?? ''; state.c = params.get('c') ?? ''; state.pl = params.get('pl') ?? ''; state.free = params.get('free') === '1';

fetch('data/gallery.json').then((r) => r.json()).then((d) => {
  data = d;
  data.byId = new Map(d.items.map((x) => [x.id, x]));
  data.poemOf = new Map(d.poems.map((p) => [p.slug, p]));
  drawPoems(); drawFilters(); render();
  const open = decodeURIComponent(location.hash.slice(1));
  if (open && data.byId.has(open)) show(open);
  // a scene named in the link (#s-<scene>, from the site's search): scrolled to
  else if (open.startsWith('s-')) requestAnimationFrame(() => document.getElementById(open)?.scrollIntoView({ block: 'start' }));
});

// "Other": pictures of no poem, or of a poem with too few to have its own tab
const isOther = (x) => !x.poem || !data.poemOf.has(x.poem);
function drawPoems() {
  const other = data.items.filter(isOther).length;
  const btn = (slug, label, n) => `<button type="button" data-p="${slug ?? ''}" aria-pressed="${(state.poem ?? '') === (slug ?? '')}">${label}<small>${n}</small></button>`;
  // Poems under their poet, so two «Leyli və Məcnun» read apart without a prefix
  const groups = [];
  for (const p of data.poems) {
    const a = p.slug.split('-')[0];
    (groups.find((g) => g.a === a) ?? groups[groups.push({ a, poems: [] }) - 1]).poems.push(p);
  }
  document.getElementById('poems').innerHTML = btn(null, t('all'), data.items.length)
    + groups.map((g) => `<span class="poet">${esc(tr(POETS[g.a]) || g.a)}</span>`
      + g.poems.map((p) => btn(p.slug, esc(tr(p).replace(/^[^:]+:\s*/, (m) => tr(POETS[g.a]) && m.startsWith(tr(POETS[g.a])) ? '' : m)), p.count)).join('')).join('')
    + (other ? `<span class="poet" aria-hidden="true"></span>` + btn(OTHER, t('other'), other) : '');
  document.querySelectorAll('#poems button').forEach((b) => b.onclick = () => {
    state.poem = b.dataset.p || null;
    document.querySelectorAll('#poems button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    drawFilters(); render(true);
  });
  const row = document.getElementById('poems');
  const edge = () => row.classList.toggle('end', row.scrollLeft + row.clientWidth >= row.scrollWidth - 4);
  row.onscroll = edge; edge();
  // The chosen poem's tab in view, on a phone where the row scrolls
  // (sideways only: scrollIntoView would also scroll the page down to the bar on a short screen)
  const on = row.querySelector('[aria-pressed="true"]');
  if (on && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - 24);
}

function inPoem(x) { return state.poem == null || (state.poem === OTHER ? isOther(x) : x.poem === state.poem); }

// The filters narrow one another: each list counts the pictures the other filters leave
const FACETS = {
  ms: (x) => x.manuscript ? [x.manuscript] : [],
  c: (x) => x.century ? [String(x.century)] : [],
  // Where it was painted: a city, or the dynasty whose workshop it was (a picture can match both)
  pl: (x) => [x.place?.city && `c:${x.place.city.en}`, x.place?.dynasty && `d:${x.place.dynasty.en}`].filter(Boolean),
};
const passes = (x, skip) => inPoem(x) && (!state.free || x.free)
  && Object.keys(FACETS).every((f) => f === skip || !state[f] || FACETS[f](x).includes(state[f]));
function tally(f) {
  const n = {};
  for (const x of data.items) if (passes(x, f)) for (const v of FACETS[f](x)) n[v] = (n[v] ?? 0) + 1;
  return n;
}
const opt = (v, label, n, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(label)} (${n})</option>`;
function drawFilters() {
  // Drop a choice the current poem doesn't have, before counting the rest against it
  for (const f of Object.keys(FACETS)) if (state[f] && !data.items.some((x) => inPoem(x) && FACETS[f](x).includes(state[f]))) state[f] = '';
  const sel = (id, html, any) => { const s = document.getElementById(id); s.innerHTML = html; s.hidden = !any; s.onchange = () => { state[id] = s.value; drawFilters(); render(true); }; };

  const ms = Object.entries(tally('ms')).sort((a, b) => b[1] - a[1]);
  sel('ms', `<option value="">${t('allMs')}</option>` + ms.map(([m, n]) => opt(m, m, n, state.ms)).join(''), ms.length);

  const cs = Object.entries(tally('c')).sort((a, b) => a[0] - b[0]);
  sel('c', `<option value="">${t('allC')}</option>` + cs.map(([c, n]) => opt(c, t('cent')(+c), n, state.c)).join(''), cs.length > 1 || state.c);

  // Cities and dynasties, each by number of pictures; labels in the reader's language
  const names = {};
  for (const x of data.items) { if (x.place?.city) names[`c:${x.place.city.en}`] = x.place.city; if (x.place?.dynasty) names[`d:${x.place.dynasty.en}`] = x.place.dynasty; }
  const pl = Object.entries(tally('pl')).sort((a, b) => b[1] - a[1]);
  const group = (k, label) => { const o = pl.filter(([v]) => v.startsWith(k)); return o.length ? `<optgroup label="${esc(label)}">${o.map(([v, n]) => opt(v, tr(names[v]), n, state.pl)).join('')}</optgroup>` : ''; };
  sel('pl', `<option value="">${t('allPl')}</option>` + group('c:', t('cities')) + group('d:', t('dynasties')), pl.length);

  const free = document.getElementById('free');
  // Only worth offering when some images are under a restrictive licence
  free.closest('label').hidden = data.items.every((x) => x.free);
  free.checked = state.free;
  free.onchange = () => { state.free = free.checked; drawFilters(); render(true); };

  const reset = document.getElementById('reset');
  const active = [state.ms, state.c, state.pl, state.free].filter(Boolean).length;
  reset.hidden = !active;
  reset.textContent = `${t('reset')} (${active})`;
  reset.onclick = clearFilters;
}
function clearFilters() {
  state.ms = state.c = state.pl = ''; state.free = false;
  drawFilters(); render(true);
}

function keepUrl() {
  const p = new URLSearchParams();
  if (state.poem) p.set('p', state.poem);
  if (state.ms) p.set('ms', state.ms);
  if (state.c) p.set('c', state.c);
  if (state.pl) p.set('pl', state.pl);
  if (state.free) p.set('free', '1');
  if (lang !== 'az') p.set('lang', lang);
  const q = p.toString();
  history.replaceState(null, '', (q ? `?${q}` : location.pathname) + location.hash);
}

function render(fromUser) {
  if (fromUser) keepUrl();
  const items = data.items.filter((x) => passes(x));
  const poem = data.poemOf.get(state.poem);
  const el = document.getElementById('content');
  document.getElementById('count').textContent = `${t('count')(items.length)}${poem ? ` · ${tr(poem)}` : ''}`;
  if (!items.length) {
    el.innerHTML = `<p class="empty">${t('empty')} <button type="button" class="link" id="empty-reset">${t('reset')}</button></p>`;
    document.getElementById('empty-reset').onclick = clearFilters;
    view = []; return;
  }

  // A poem with a scene catalogue reads in story order, scene by scene, each linked to its chapter
  const scenes = poem?.scenes?.filter((s) => items.some((x) => x.scene === s.id)) ?? [];
  if (scenes.length) {
    const rest = items.filter((x) => !x.scene || !scenes.some((s) => s.id === x.scene));
    view = [...scenes.flatMap((s) => items.filter((x) => x.scene === s.id)), ...rest];
    el.innerHTML = scenes.map((s) => section(tr(s), s.chapters[0], items.filter((x) => x.scene === s.id), s.id)).join('')
      + (rest.length ? section(t('noScene'), null, rest) : '');
  } else {
    view = items;
    el.innerHTML = `<div class="grid">${items.map(card).join('')}</div>`;
  }
  wire(el);
}

function section(name, chapter, items, id) {
  return `<section class="scene"${id ? ` id="s-${esc(id)}"` : ''}><div class="scene-head"><h2>${esc(name)}</h2>${chapter ? `<a href="${KX()}/works/${chapter}">${t('readChapter')} ↗</a>` : ''}</div>
    <div class="strip">${items.map((x) => card(x, true)).join('')}</div></section>`;
}

// A picture's name in the reader's language: its scene where the catalogue knows it, else the title at the source
const sceneOf = (x) => data.poemOf.get(x.poem)?.scenes?.find((s) => s.id === x.scene);
const nameOf = (x) => { const sc = sceneOf(x); return sc ? tr(sc) : x.title; };
// In a scene the heading already says what is painted: the caption says where and when
function card(x, inScene) {
  const head = inScene ? (whenOf(x) ?? t('undated')) : nameOf(x);
  const meta = inScene ? x.manuscript : [whenOf(x) ?? x.date, x.manuscript ?? x.museum].filter(Boolean).join(' · ');
  return `<button type="button" class="card" data-id="${esc(x.id)}" title="${esc(x.title)}"><div class="frame"><img src="${esc(x.thumb)}"${x.w ? ` width="${x.w}" height="${x.h}"` : ''} alt="${esc(x.title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>
    <p class="t">${esc(head)}</p><p class="m">${esc(meta ?? '')}</p></button>`;
}

function wire(el) {
  el.querySelectorAll('.card').forEach((b) => {
    b.onclick = () => show(b.dataset.id);
    const img = b.querySelector('img');
    const ok = () => { img.classList.add('ok'); img.parentElement.classList.add('ok'); };
    if (img.complete && img.naturalWidth) { ok(); return; }
    img.onload = ok;
    // A picture that fails to arrive keeps its place: once more (a busy moment), then our larger
    // copy, then the museum's own file; failing all three, the frame says so and still opens
    const x = data.byId.get(b.dataset.id);
    const tries = [`${x.thumb}?r=1`, x.large, x.image].filter(Boolean);
    img.onerror = () => {
      if (!b.isConnected) return;
      const next = tries.shift();
      if (next) { img.src = next; return; }
      img.onerror = null;
      img.parentElement.classList.add('ok', 'failed');
      img.parentElement.dataset.msg = t('noImage');
    };
  });
}

// The viewer: the whole picture, what it shows, where it is kept, and the passage it illustrates
const dlg = document.getElementById('viewer');
function show(id) {
  at = view.findIndex((x) => x.id === id);
  if (at < 0) { view = [data.byId.get(id)]; at = 0; }
  const x = view[at];
  const img = document.getElementById('v-img');
  img.src = x.thumb; img.alt = x.title;
  // The thumbnail at once, softened, while the full image loads; then the full image
  const stage = img.parentElement;
  stage.classList.add('busy');
  // A screen-sized copy (x.large: ours, or the host's own size) rather than the museum's
  // original, which can run to several MB; the original if that copy fails
  const full = new Image(); full.referrerPolicy = 'no-referrer';
  full.onload = () => { if (view[at] === x) { img.src = full.src; stage.classList.remove('busy'); } };
  full.onerror = () => {
    if (view[at] !== x) return;
    if (x.large && full.src !== x.image) full.src = x.image; else stage.classList.remove('busy');
  };
  full.src = x.large ?? x.image;
  const poem = data.poemOf.get(x.poem);
  const scene = poem?.scenes?.find((s) => s.id === x.scene);
  const read = x.chapter ? `${KX()}/works/${x.chapter}` : scene?.chapters?.[0] ? `${KX()}/works/${scene.chapters[0]}` : x.poem ? `${KX()}/collections/${x.poem}` : null;
  // No painter named when the source only says "1386-88 Baghdad artist", "unknown" and the like
  const artists = x.artists && !/^(unknown|anonymous|unidentified)/i.test(x.artists) && !/^\d|\b(artist|painter)s?$/i.test(x.artists.trim()) ? x.artists : null;
  const rows = [[t('date'), esc(x.date)], [t('artist'), esc(artists)], [t('ms'), esc(x.manuscript)], [t('medium'), esc(x.medium)], [t('held'), esc(x.museum)], [t('credit'), esc(x.credit)]].filter(([, v]) => v);
  // Where it was painted, linking to the workshops map
  if (scene && x.title) rows.push([t('srcTitle'), esc(x.title)]);
  if (x.place) rows.splice(1, 0, [t('painted'), `<a href="emalatxana/${lang === 'az' ? '' : '?lang=' + lang}">${esc(tr(x.place.city))}</a>${x.place.dynasty ? ` · ${esc(tr(x.place.dynasty))}` : ''}`]);
  document.getElementById('v-info').innerHTML = `
    <button type="button" class="close" id="v-close" autofocus>${t('close')} ✕</button>
    <div><h2>${esc(nameOf(x))}</h2>${poem ? `<p class="scene-name">${esc(tr(poem))}</p>` : ''}</div>
    <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}
      <dt>${t('licence')}</dt><dd><span class="badge${x.free ? '' : ' nc'}">${esc(x.license)}</span></dd></dl>
    <div class="links">
      ${read ? `<a href="${read}">${x.chapter || scene ? t('readScene') : t('readPoem')} →</a>` : ''}
      <a href="${esc(x.source)}" target="_blank" rel="noopener">${t('atSource')} ↗</a>
      <a href="${esc(x.image)}" target="_blank" rel="noopener">${t('full')} ↗</a>
      <button type="button" id="v-share">${t('share')}</button>
    </div>
    <p class="pos">${at + 1} / ${view.length}</p>`;
  document.getElementById('v-close').onclick = () => dlg.close();
  // The picture's own page (p/<id>/, built by scripts/build.mjs), whose link preview shows this picture
  document.getElementById('v-share').onclick = async (e) => {
    const url = new URL(`p/${encodeURIComponent(x.id)}/${lang === 'az' ? '' : '?lang=' + lang}`, new URL('.', location.href)).href;
    if (navigator.share) { try { await navigator.share({ title: x.title, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(url); e.target.textContent = t('copied'); } catch { prompt(t('share'), url); }
  };
  document.getElementById('v-prev').disabled = at <= 0;
  document.getElementById('v-next').disabled = at >= view.length - 1;
  if (!dlg.open) dlg.showModal();
  history.replaceState(null, '', `${location.search || location.pathname}#${encodeURIComponent(x.id)}`);
}
document.getElementById('v-prev').onclick = () => at > 0 && show(view[at - 1].id);
document.getElementById('v-next').onclick = () => at < view.length - 1 && show(view[at + 1].id);
dlg.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' && at > 0) show(view[at - 1].id);
  if (e.key === 'ArrowRight' && at < view.length - 1) show(view[at + 1].id);
});
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => history.replaceState(null, '', location.search || location.pathname));
