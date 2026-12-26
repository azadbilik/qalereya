let dark = window.abTheme ? abTheme.dark() : matchMedia('(prefers-color-scheme: dark)').matches;
  addEventListener('themechange', (e) => { dark = e.detail === 'dark'; }); addEventListener('themechange', () => setTimeout(() => { try { drawLegend(); } catch {} }));
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
// The century of a year, or of a span by its middle (1500–1600 is the 16th, not the 15th)
const centuryOf = (a, b = a) => Math.floor(((a + b) / 2 - 1) / 100) + 1;
// One language at a time: ?lang=, else the visitor's last choice on azadbilik.org, else Azerbaijani
const LANGS = ['az', 'ru', 'en'];
let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
function plural(n, one, few, many) { const r = new Intl.PluralRules('ru').select(n); return r === 'one' ? one : r === 'few' ? few : many; }
const T = {
  az: { doc: 'Miniatür emalatxanaları: Təbriz, Herat, Şiraz · Azad Bilik', title: 'Emalatxanalar', sub: 'Nizami və Füzulinin rəsmləri harada çəkilib, 1380–1880', map: 'Xəritə', maps: 'Xəritələr', gallery: 'Qalereya', century: 'Əsr', all: 'Hamısı', allCities: 'Bütün şəhərlər',
    cent: (c) => `${ROMAN[c]} əsr`, cities: (n) => `${n} şəhər`, mss: (n) => `${n} əlyazma`, minis: (n) => `${n} miniatür`, inGallery: (n) => `${n} miniatür qalereyada`,
    legend: 'Dairə: şəhərdə çəkilmiş miniatürlər', close: 'Bağla', loading: 'Yüklənir…', prev: 'Əvvəlki', next: 'Növbəti', openGallery: 'Qalereyada aç',
    patron: 'Hami', painters: 'Rəssamlar', held: 'Saxlanılır', probable: 'ehtimal', probableTitle: 'Atribusiya ehtimaldır', museums: 'muzeylər',
    note: 'Əlyazmanın köçürüldüyü və rəsmlərinin çəkildiyi şəhər, alimlərin atribusiyasına görə. Şəhəri bilinməyən əlyazmalar (məsələn, Walters kolleksiyasının çoxu) xəritədə yoxdur.' },
  ru: { doc: 'Мастерские миниатюры: Тебриз, Герат, Шираз · Azad Bilik', title: 'Мастерские', sub: 'Где иллюстрировали Низами и Физули, 1380–1880', map: 'Карта', maps: 'Карты', gallery: 'Галерея', century: 'Век', all: 'Все', allCities: 'Все города',
    cent: (c) => `${ROMAN[c]} век`, cities: (n) => `${n} ${plural(n, 'город', 'города', 'городов')}`, mss: (n) => `${n} ${plural(n, 'рукопись', 'рукописи', 'рукописей')}`, minis: (n) => `${n} ${plural(n, 'миниатюра', 'миниатюры', 'миниатюр')}`, inGallery: (n) => `${n} ${plural(n, 'миниатюра', 'миниатюры', 'миниатюр')} в галерее`,
    legend: 'Круг: миниатюры, написанные в городе', close: 'Закрыть', loading: 'Загрузка…', prev: 'Предыдущая', next: 'Следующая', openGallery: 'Открыть в галерее',
    patron: 'Заказчик', painters: 'Художники', held: 'Хранится', probable: 'предположительно', probableTitle: 'Атрибуция предположительная', museums: 'музеи',
    note: 'Город, где рукопись переписана и проиллюстрирована, по атрибуции учёных. Рукописей, город которых неизвестен (например, большинства из собрания Уолтерса), на карте нет.' },
  en: { doc: 'Miniature workshops: Tabriz, Herat, Shiraz · Azad Bilik', title: 'Workshops', sub: 'Where Nizami and Fuzuli were painted, 1380–1880', map: 'Map', maps: 'Maps', gallery: 'Gallery', century: 'Century', all: 'All', allCities: 'All cities',
    cent: (c) => `${c}${[, 'st', 'nd', 'rd'][c % 10 * (c % 100 > 3 && c % 100 < 21 ? 0 : 1)] ?? 'th'} century`, cities: (n) => `${n} cit${n === 1 ? 'y' : 'ies'}`, mss: (n) => `${n} manuscript${n === 1 ? '' : 's'}`, minis: (n) => `${n} miniature${n === 1 ? '' : 's'}`, inGallery: (n) => `${n} miniature${n === 1 ? '' : 's'} in the gallery`,
    legend: 'Circle: miniatures painted in the city', close: 'Close', loading: 'Loading…', prev: 'Previous', next: 'Next', openGallery: 'Open in the gallery',
    patron: 'Patron', painters: 'Painters', held: 'Held by', probable: 'probable', probableTitle: 'Attribution uncertain', museums: 'museums',
    note: 'The city where each manuscript was copied and painted, as scholars attribute it. Manuscripts of unknown city (most of the Walters ones) are not on the map.' },
};
const t = (k) => T[lang][k];
let NAMES = { places: {}, dynasties: {} };
const named = (table, en) => en ? ({ az: table[en]?.[0], ru: table[en]?.[1], en })[lang] ?? en : '';
const placeName = (p) => named(NAMES.places, p);
const dynasty = (m) => named(NAMES.dynasties, m.dynasty);
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  drawLegend();
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u; });
}
applyLang();
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  const u = new URL(location.href);
  if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
  history.replaceState(null, '', u);
  applyLang();
  if (!manuscripts.length) return;
  for (const l of map.getStyle().layers)
    if (l.type === 'symbol' && l.layout?.['text-field'])
      map.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', `name:${lang}`], ['get', lang === 'ru' ? 'name' : 'name:latin'], ['get', 'name']]);
  drawHistogram(); render();
});
const when = (m) => m.yearStart ? (m.yearEnd && m.yearEnd !== m.yearStart ? `${m.yearStart}–${m.yearEnd}` : String(m.yearStart)) : '';

let manuscripts = [], items = [], century = null, place = null;

const map = new maplibregl.Map({
  container: 'map',
  style: `https://tiles.openfreemap.org/styles/${dark ? 'dark' : 'positron'}`,
  bounds: [[40, 25], [75, 43]], minZoom: 2, maxZoom: 10,
  attributionControl: { compact: true, customAttribution: `<a href="https://www.wikidata.org">Wikidata</a> · ${t('museums')}` },
});
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 10 });
const phone = () => matchMedia('(max-width: 48rem)').matches;
const pad = () => phone() ? { top: 16, right: 16, left: 16, bottom: document.querySelector('.panel').offsetHeight + 16 } : { top: 32, right: 48, bottom: 32, left: 25 * 16 + 48 };
map.once('load', () => {
  map.fitBounds([[40, 25], [75, 43]], { padding: pad(), duration: 0 });
  document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
});
map.on('style.load', () => {
  for (const l of map.getStyle().layers) {
    if (l.type === 'background') map.setPaintProperty(l.id, 'background-color', css('--land'));
    if (l.type === 'fill' && /water|ocean|lake/.test(l.id)) map.setPaintProperty(l.id, 'fill-color', css('--water'));
    if (l.type === 'symbol' && l.layout?.['text-field'])
      map.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', `name:${lang}`], ['get', lang === 'ru' ? 'name' : 'name:latin'], ['get', 'name']]);
  }
});

map.on('load', async () => {
  const [cat, gallery] = await Promise.all([fetch('../data/manuscripts.json').then((r) => r.json()), fetch('../data/gallery.json').then((r) => r.json())]);
  items = gallery.items;
  NAMES = gallery.names ?? NAMES;
  const count = new Map();
  for (const x of items) if (x.ms) count.set(x.ms, (count.get(x.ms) ?? 0) + 1);
  // A workshop needs a city and a date; prints, carpets and later collectors' albums are left out
  manuscripts = cat.manuscripts
    .filter((m) => m.lat != null && m.yearStart && (!m.kind || m.kind === 'lithograph') && count.get(m.id))
    .map((m) => ({ ...m, n: count.get(m.id), century: centuryOf(m.yearStart, m.yearEnd ?? m.yearStart) }));
  map.addSource('places', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'places', type: 'circle', source: 'places', paint: {
    'circle-radius': ['interpolate', ['linear'], ['sqrt', ['get', 'n']], 1, 5, 6, 14, 12, 28],
    'circle-color': css('--accent'),
    'circle-opacity': ['case', ['get', 'dim'], .25, .8],
    'circle-stroke-color': css('--paper'), 'circle-stroke-width': ['case', ['get', 'sel'], 2.5, 1],
  } });
  map.on('mousemove', 'places', (e) => {
    map.getCanvas().style.cursor = 'pointer';
    const p = e.features[0].properties;
    tip.setLngLat(e.features[0].geometry.coordinates).setHTML(`<strong>${esc(p.name)}</strong> · ${t('minis')(p.n)}`).addTo(map);
  });
  map.on('mouseleave', 'places', () => { map.getCanvas().style.cursor = ''; tip.remove(); });
  map.on('click', 'places', (e) => select(e.features[0].properties.id));
  map.on('click', (e) => { if (!map.queryRenderedFeatures(e.point, { layers: ['places'] }).length && place) select(null); });
  drawHistogram();
  render();
});

function visible() { return manuscripts.filter((m) => century == null || m.century === century); }
function groups() {
  const g = new Map();
  for (const m of visible()) {
    if (!g.has(m.place)) g.set(m.place, { id: m.place, name: placeName(m.place), lng: m.lng, lat: m.lat, manuscripts: [], n: 0 });
    const x = g.get(m.place); x.manuscripts.push(m); x.n += m.n;
  }
  return [...g.values()].sort((a, b) => b.n - a.n);
}

function render() {
  const gs = groups();
  if (place && !gs.some((g) => g.id === place)) place = null;
  map.getSource('places').setData({ type: 'FeatureCollection', features: gs.map((g) => ({
    type: 'Feature', geometry: { type: 'Point', coordinates: [g.lng, g.lat] },
    properties: { id: g.id, name: g.name, n: g.n, sel: g.id === place, dim: place != null && g.id !== place },
  })) });
  const el = document.getElementById('list');
  const sel = gs.find((g) => g.id === place);
  document.getElementById('all').hidden = century == null;
  if (sel) {
    el.innerHTML = `<button type="button" class="back" id="back">← ${t('allCities')}</button>
      <h2>${esc(sel.name)} <small>${t('mss')(sel.manuscripts.length)} · ${t('minis')(sel.n)}</small></h2>
      ${sel.manuscripts.sort((a, b) => a.yearStart - b.yearStart).map(card).join('')}`;
    document.getElementById('back').onclick = () => select(null);
    // A thumbnail opens the viewer on its manuscript's paintings, all of them, not only the eight shown
    el.querySelectorAll('[data-pic]').forEach((b) => b.onclick = () => {
      const all = items.filter((x) => x.ms === b.dataset.ms).sort((a, c) => (a.year ?? 0) - (c.year ?? 0));
      openPic(all, all.findIndex((x) => x.id === b.dataset.pic));
    });
    return;
  }
  const total = gs.reduce((s, g) => s + g.n, 0);
  el.innerHTML = `<h2>${century ? t('cent')(century) : t('allCities')} <small>${t('cities')(gs.length)} · ${t('minis')(total)}</small></h2>
    <ol class="places">${gs.map((g) => `<li><button type="button" data-id="${esc(g.id)}"><span class="name">${esc(g.name)}</span><span class="num">${g.n}</span>
      <span class="meta">${esc(g.manuscripts.sort((a, b) => b.n - a.n).slice(0, 2).map((m) => `${dynasty(m) ? dynasty(m) + ', ' : ''}${when(m)}`).join(' · '))}${g.manuscripts.length > 2 ? '…' : ''}</span></button></li>`).join('')}</ol>
    <p class="note">${t('note')}</p>`;
  el.querySelectorAll('button[data-id]').forEach((b) => b.onclick = () => select(b.dataset.id));
}

// A manuscript: when, for whom, by whom, where it is now, and its paintings in the gallery
function card(m) {
  const own = items.filter((x) => x.ms === m.id).sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
  const q = lang === 'az' ? '' : `lang=${lang}`;
  const href = m.single ? `../${q ? '?' + q : ''}#${encodeURIComponent(own[0]?.id ?? '')}` : `../?ms=${encodeURIComponent(own.find((x) => x.manuscript)?.manuscript ?? m.label)}${q ? '&' + q : ''}`;
  const rows = [[t('patron'), m.patron], [t('painters'), m.painters?.join(', ')], [t('held'), m.holding]].filter(([, v]) => v);
  return `<section class="ms"><h3>${esc(m.title || m.label)}</h3>
    <p class="when">${esc([when(m), dynasty(m)].filter(Boolean).join(' · '))}${m.confidence !== 'high' ? ` · <span title="${t('probableTitle')}">${t('probable')}</span>` : ''}</p>
    ${rows.length ? `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
    <div class="thumbs">${own.slice(0, 8).map((x) => `<button type="button" data-ms="${esc(m.id)}" data-pic="${esc(x.id)}" title="${esc(x.title)}"><img src="${esc(src(x.thumb))}"${x.w ? ` width="${x.w}" height="${x.h}"` : ''} alt="${esc(x.title)}" loading="lazy" referrerpolicy="no-referrer" onload="this.classList.add('ok')" onerror="this.parentElement.remove()"></button>`).join('')}</div>
    <a class="go" href="${href}">${t('inGallery')(own.length)} →</a></section>`;
}

const src = (u) => /^(thumbs|large)\//.test(u) ? '../' + u : u;

// A miniature opens in the hub's viewer (/shared/viewer.js), the rest of its manuscript beside it
function openPic(list, i) {
  const q = lang === 'az' ? '' : `?lang=${lang}`;
  AzadViewer.open(list, i, {
    src: (x) => src(x.thumb), full: (x) => x.large && src(x.large), fallback: (x) => x.image, alt: (x) => x.title,
    labels: { close: t('close'), prev: t('prev'), next: t('next'), loading: t('loading') },
    info: (x) => `<h2>${esc(x.title)}</h2>
      <p class="m">${[x.when ?? x.date, x.manuscript, x.museum].filter(Boolean).map(esc).join('<br>')}</p>
      <p><a href="../${q}#${encodeURIComponent(x.id)}">${t('openGallery')} →</a></p>`,
  });
}

// Circle sizes as the map draws them (radius by the square root of the count)
function drawLegend() {
  const r = (n) => { const q = Math.sqrt(n); return q <= 6 ? 5 + (q - 1) / 5 * 9 : 14 + (q - 6) / 6 * 14; };
  document.getElementById('legend').innerHTML = `<span>${t('legend')}</span><div class="sizes">${[5, 25, 100].map((n) => `<span><i style="width:${2 * r(n)}px;height:${2 * r(n)}px"></i>${n}</span>`).join('')}</div>`;
}

function select(id) {
  place = id;
  render();
  const g = groups().find((x) => x.id === id);
  if (g) map.easeTo({ center: [g.lng, g.lat], zoom: Math.max(map.getZoom(), 5), padding: pad(), duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600 });
  document.getElementById('list').scrollTop = 0;
}

function drawHistogram() {
  const cs = manuscripts.map((m) => m.century);
  const range = Array.from({ length: Math.max(...cs) - Math.min(...cs) + 1 }, (_, i) => Math.min(...cs) + i);
  const count = (c) => manuscripts.filter((m) => m.century === c).reduce((s, m) => s + m.n, 0);
  const max = Math.max(...range.map(count));
  const hist = document.getElementById('hist');
  hist.innerHTML = range.map((c) => `<button type="button" data-c="${c}" aria-pressed="${century === c}" aria-label="${t('cent')(c)}: ${count(c)}" title="${t('cent')(c)} · ${count(c)}"><span class="bar" style="height:${Math.sqrt(count(c) / max) * 100}%"></span></button>`).join('');
  document.getElementById('axis').innerHTML = range.map((c) => `<span>${ROMAN[c]}</span>`).join('');
  hist.querySelectorAll('button').forEach((b) => b.onclick = () => { const c = +b.dataset.c; century = century === c ? null : c; place = null; drawHistogram(); render(); });
}
document.getElementById('all').onclick = () => { century = null; drawHistogram(); render(); };
