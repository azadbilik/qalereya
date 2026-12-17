// The network is the hub's shared graph view (azadbilik.org/shared/graph.js: sigma.js over graphology, ForceAtlas2)
import { createGraph } from '/shared/graph.js';
(() => {
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LANGS = ['az', 'ru', 'en'];
let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
const plural = (n, one, few, many) => { const r = new Intl.PluralRules('ru').select(n); return r === 'one' ? one : r === 'few' ? few : many; };

const T = {
  az: { doc: 'Miniatür rəssamları şəbəkəsi: Nizami və Füzuli · Azad Bilik', title: 'Rəssamlar şəbəkəsi', sub: 'Kim kiminlə, kimin üçün və harada çəkib', maps: 'Xəritələr', gallery: 'Qalereya', workshops: 'Emalatxanalar',
    lede: (s) => `Nizami və Füzulinin əlyazmalarının ${s.manuscripts} qeydindən yalnız ${s.inGraph}-də rəssamın və ya hami adı bəllidir: onlar bu şəbəkədədir (${s.painters} rəssam). İkinci görünüşdə isə şəhəri bilinən ${s.withCity} miniatürdən hansı səhnələrin bir neçə şəhərdə çəkildiyi göstərilir.`,
    vPeople: 'Rəssamlar və hamilər', vScenes: 'Gəzən səhnələr',
    lPainter: 'Rəssam', lMs: 'Əlyazma', lPlace: 'Şəhər', lDyn: 'Sülalə', lPatron: 'Hami', lScene: 'Səhnə',
    hintPeople: 'Düyünə toxunun və ya üstünə gəlin; sürükləyə bilərsiniz, təkərlə və ya iki barmaqla yaxınlaşdırın. Kvadrat əlyazmadır, romb şəhər, üçbucaq hami. Qırıq xətt: ehtimal olunan atribusiya.',
    hintScenes: 'Şəhər düyünləri sol-sağ əsrə görə düzülməyib, yalnız bağlıdır. Xəttin qalınlığı: şəhərdə həmin səhnənin miniatürlərinin sayı.',
    pick: 'Düyün seçin: rəssam, əlyazma, hami, şəhər və ya səhnə.',
    year: 'İl', place: 'Yer', patron: 'Hami', painters: 'Rəssamlar', held: 'Saxlanılır', pics: 'Miniatür', conf: 'Əminlik', ms: 'Əlyazmalar', peers: 'Birlikdə', poem: 'Poema', cities: 'Şəhərlər', scenes: 'Səhnələr',
    openG: 'Qalereyada aç', openP: 'Poemanın miniatürləri', probable: 'ehtimal', n: (k) => `${k} miniatür`, nm: (k) => `${k} əlyazma`, nc: (k) => `${k} şəhər`, ns: (k) => `${k} səhnə`,
    pairsH: 'Birlikdə işləyənlər', pairsNote: 'Eyni əlyazmanın kataloq qeydində adı çəkilən rəssamlar. Bu, eyni vərəqdə işləmələri demək deyil.',
    travH: 'Səhnələrin yolu', travNote: 'Şəhərləri həmin səhnənin ən qədim əlyazmasının ilinə görə düzülüb; hər şəhər üçün ən erkən il yazılıb. Yalnız iki və ya daha çox şəhərdə çəkilmiş səhnələr.',
    more: (k) => `Hamısını göstər (${k})`, less: 'Azalt',
    methodH: 'Necə qurulub',
    method: (s) => `<ul><li><b>Rəssamlar, hamilər, şəhərlər:</b> <code>data/manuscripts.json</code>-dan, əl ilə aparılan kataloqdan; hər qeyddə mənbə və əminlik var. ${s.manuscripts} əlyazma və əşyadan yalnız rəssamı və ya hamisi göstərilənlər daxil edilib. Şəhər bilinmirsə (Mogol əlyazması), sülalə göstərilir.</li>
<li><b>Bir adam:</b> «Bihzad (attributed)» və «Bihzad (ascribed)» bir rəssamdır, xətt qırıqdır. «Mirak» və «Aqa Mirak» ayrı saxlanılıb: eyni adam olub-olmaması yoxlanmayıb.</li>
<li><b>Birlikdə işləmə</b> yalnız eyni əlyazmanın qeydindən çıxarılıb; vərəq səviyyəsində atribusiya yoxdur. Rəssam adı qeyd edilməyən əlyazmalar çoxdur, ona görə şəbəkə rəssamların tam şəbəkəsi yox, qeydlərin göstərdiyi hissədir.</li>
<li><b>Gəzən səhnələr:</b> səhnə kataloqundan (<code>data/tags</code>) və əlyazmanın şəhərindən. ${s.pictures} miniatürdən ${s.withCity}-nin şəhəri bilinir; qalanları göstərilmir. İl əlyazmanın başlanğıc ilidir.</li></ul>`,
    foot: (d) => `Məlumat: qalereya, ${d}. Fayl: <a href="../data/network.json">network.json</a>. Miniatürlər muzeylərin açıq kolleksiyalarındandır. Kataloq CC0.` },
  ru: { doc: 'Сеть художников миниатюры: Низами и Физули · Azad Bilik', title: 'Сеть художников', sub: 'Кто с кем, для кого и где писал', maps: 'Карты', gallery: 'Галерея', workshops: 'Мастерские',
    lede: (s) => `Из ${s.manuscripts} записей о рукописях Низами и Физули художник или заказчик назван лишь в ${s.inGraph}: они и образуют сеть (${s.painters} ${plural(s.painters, 'художник', 'художника', 'художников')}). Второй вид показывает, какие сцены писали в нескольких городах, по ${s.withCity} миниатюрам с известным городом.`,
    vPeople: 'Художники и заказчики', vScenes: 'Путешествующие сцены',
    lPainter: 'Художник', lMs: 'Рукопись', lPlace: 'Город', lDyn: 'Династия', lPatron: 'Заказчик', lScene: 'Сцена',
    hintPeople: 'Наведите на узел или нажмите; узлы можно двигать, колесо или два пальца — масштаб. Квадрат — рукопись, ромб — город, треугольник — заказчик. Пунктир: предположительная атрибуция.',
    hintScenes: 'Города на экране не упорядочены по времени, они только связаны. Толщина линии: число миниатюр этой сцены в городе.',
    pick: 'Выберите узел: художника, рукопись, заказчика, город или сцену.',
    year: 'Год', place: 'Место', patron: 'Заказчик', painters: 'Художники', held: 'Хранится', pics: 'Миниатюр', conf: 'Достоверность', ms: 'Рукописи', peers: 'Вместе с', poem: 'Поэма', cities: 'Города', scenes: 'Сцены',
    openG: 'Открыть в галерее', openP: 'Миниатюры поэмы', probable: 'предположительно', n: (k) => `${k} ${plural(k, 'миниатюра', 'миниатюры', 'миниатюр')}`, nm: (k) => `${k} ${plural(k, 'рукопись', 'рукописи', 'рукописей')}`, nc: (k) => `${k} ${plural(k, 'город', 'города', 'городов')}`, ns: (k) => `${k} ${plural(k, 'сцена', 'сцены', 'сцен')}`,
    pairsH: 'Кто работал вместе', pairsNote: 'Художники, названные в каталожной записи одной и той же рукописи. Это не значит, что они работали над одним листом.',
    pairsOne: (a, b) => `${a} и ${b}`,
    travH: 'Путь сцен', travNote: 'Города расставлены по году самой ранней рукописи с этой сценой; для каждого города указан самый ранний год. Только сцены, написанные минимум в двух городах.',
    more: (k) => `Показать все (${k})`, less: 'Свернуть',
    methodH: 'Как построено',
    method: (s) => `<ul><li><b>Художники, заказчики, города:</b> из <code>data/manuscripts.json</code>, каталога, который ведётся вручную; у каждой записи есть источники и степень достоверности. Из ${s.manuscripts} рукописей и предметов включены те, где назван художник или заказчик. Если города нет (могольская рукопись), указана династия.</li>
<li><b>Один человек:</b> «Bihzad (attributed)» и «Bihzad (ascribed)» — один художник, линия пунктирная. «Mirak» и «Aqa Mirak» оставлены раздельно: тождество не проверено.</li>
<li><b>Работа вместе</b> выведена только из записи одной рукописи; атрибуции по листам нет. У многих рукописей художник не назван, поэтому сеть показывает не всех художников, а то, что есть в записях.</li>
<li><b>Путешествующие сцены:</b> из каталога сцен (<code>data/tags</code>) и города рукописи. Город известен у ${s.withCity} из ${s.pictures} миниатюр, остальные не показаны. Год — начало датировки рукописи.</li></ul>`,
    foot: (d) => `Данные: галерея, ${d}. Файл: <a href="../data/network.json">network.json</a>. Миниатюры — из открытых коллекций музеев. Каталог CC0.` },
  en: { doc: 'Miniature painters: a network · Azad Bilik', title: 'Painters’ network', sub: 'Who painted with whom, for whom and where', maps: 'Maps', gallery: 'Gallery', workshops: 'Workshops',
    lede: (s) => `Of the ${s.manuscripts} catalogue entries for manuscripts of Nizami and Fuzuli, only ${s.inGraph} name a painter or a patron; they make up this network (${s.painters} painters). The second view shows, from the ${s.withCity} miniatures whose city is known, which scenes were painted in several cities.`,
    vPeople: 'Painters and patrons', vScenes: 'Scenes that travelled',
    lPainter: 'Painter', lMs: 'Manuscript', lPlace: 'City', lDyn: 'Dynasty', lPatron: 'Patron', lScene: 'Scene',
    hintPeople: 'Hover or tap a node; nodes can be dragged, wheel or pinch to zoom. A square is a manuscript, a diamond a city, a triangle a patron. Dashed line: probable attribution.',
    hintScenes: 'Cities are not placed by time on screen, only linked. Line width: the number of miniatures of the scene in the city.',
    pick: 'Pick a node: a painter, manuscript, patron, city or scene.',
    year: 'Year', place: 'Place', patron: 'Patron', painters: 'Painters', held: 'Held by', pics: 'Miniatures', conf: 'Confidence', ms: 'Manuscripts', peers: 'Together with', poem: 'Poem', cities: 'Cities', scenes: 'Scenes',
    openG: 'Open in the gallery', openP: 'The poem’s miniatures', probable: 'probable', n: (k) => `${k} miniature${k === 1 ? '' : 's'}`, nm: (k) => `${k} manuscript${k === 1 ? '' : 's'}`, nc: (k) => `${k} cit${k === 1 ? 'y' : 'ies'}`, ns: (k) => `${k} scene${k === 1 ? '' : 's'}`,
    pairsH: 'Who worked together', pairsNote: 'Painters named in the catalogue entry of the same manuscript. That does not mean they painted the same folio.',
    pairsOne: (a, b) => `${a} and ${b}`,
    travH: 'The scenes’ routes', travNote: 'Cities in the order of the year of their earliest manuscript with the scene, each with that year. Only scenes painted in two or more cities.',
    more: (k) => `Show all (${k})`, less: 'Show fewer',
    methodH: 'How it is built',
    method: (s) => `<ul><li><b>Painters, patrons, cities:</b> from <code>data/manuscripts.json</code>, a catalogue kept by hand; each entry carries sources and a confidence. Of ${s.manuscripts} manuscripts and objects, those naming a painter or a patron are included. Where there is no city (a Mughal manuscript), the dynasty stands in.</li>
<li><b>One person:</b> “Bihzad (attributed)” and “Bihzad (ascribed)” are one painter, the line dashed. “Mirak” and “Aqa Mirak” are kept apart: whether they are one person has not been checked.</li>
<li><b>Working together</b> is inferred only from one manuscript's entry; there is no folio-level attribution. Most manuscripts name no painter, so the network is what the entries say, not all the painters.</li>
<li><b>Scenes that travelled:</b> from the scene catalogue (<code>data/tags</code>) and the manuscript's city. ${s.withCity} of ${s.pictures} miniatures have a known city; the rest are left out. The year is the start of the manuscript's dating.</li></ul>`,
    foot: (d) => `Data: the gallery, ${d}. File: <a href="../data/network.json">network.json</a>. Miniatures are from museums' open collections. Catalogue CC0.` },
};
const t = (k) => T[lang][k];
let net = null, view = 'people', sel = null, all = false, G = null, gv = null, cur = null;
const stage = document.getElementById('net'), info = document.getElementById('info');
const place = (n) => { const x = net.names.places[n] ?? net.names.dynasties[n]; return x ? ({ az: x[0], ru: x[1], en: n })[lang] : n; };
const dyn = (n) => { const x = net.names.dynasties[n]; return x ? ({ az: x[0], ru: x[1], en: n })[lang] : n; };
const nodeLabel = (n) => n.type === 'place' ? place(n.label) : n.type === 'scene' ? (n.s[lang] || n.s.az) : n.label;
const KIND = { painter: ['lPainter', 'circle'], ms: ['lMs', 'sq hol'], place: ['lPlace', 'dia'], patron: ['lPatron', 'tri'], scene: ['lScene', 'circle'] };
const SHAPE = { ms: 'square', place: 'diamond', patron: 'triangle' };
const COL = { painter: 'var(--accent)', ms: 'var(--ms)', place: 'var(--second)', patron: 'var(--third)', scene: 'var(--accent)' };

// Two graphs from the same data
function graph() {
  if (view === 'people') {
    const nodes = net.nodes.map((n) => ({ ...n })), by = new Map(nodes.map((n) => [n.id, n]));
    const links = net.links.map((l) => ({ ...l, source: by.get(l.source), target: by.get(l.target) }));
    for (const n of nodes) n.deg = links.filter((l) => l.source === n || l.target === n).length;
    return { nodes, links };
  }
  const nodes = [], links = [], cities = new Map();
  for (const s of net.scenes) {
    const sn = { id: s.id, type: 'scene', label: s[lang] || s.az, s, deg: s.cities.length };
    nodes.push(sn);
    for (const c of s.cities) {
      if (!cities.has(c.city)) { const cn = { id: `w:${c.city}`, type: 'place', label: c.city, deg: 0, city: true }; cities.set(c.city, cn); nodes.push(cn); }
      cities.get(c.city).deg++;
      links.push({ source: sn, target: cities.get(c.city), kind: 'scene', n: c.n, year: c.year });
    }
  }
  return { nodes, links };
}

// One graph per view: built when the view is first drawn, rebuilt only when the view changes (a language switch relabels)
function draw() {
  if (!net) return;
  if (G && gv === view) { G.setStrings(); G.relabel(); describe(cur); return; }
  G?.destroy(); sel = null;
  const g = cur = graph(); gv = view;
  const maxN = Math.max(2, ...g.links.map((l) => l.n || 1));
  // radius in px: painters, patrons and cities by their ties, a manuscript by its miniatures, a scene by its cities
  const R = (n) => n.type === 'scene' ? 3.5 + Math.sqrt(n.deg) * 1.6 : n.type === 'ms' ? 4.5 + Math.min(4.5, Math.sqrt(n.n || 1) * 0.9) : 5.5 + Math.sqrt(n.deg) * 1.7;
  G = createGraph(stage, {
    nodes: g.nodes, edges: g.links.map((l, i) => ({ ...l, id: `l${i}`, source: l.source.id, target: l.target.id })),
    layout: 'force', toggle: false, edgeClick: false, arrows: false, curve: 0.08,
    label: nodeLabel, color: (n) => COL[n.type], size: R, shape: (n) => SHAPE[n.type], hollow: (n) => n.type === 'ms',
    // painters, patrons and cities are always named; a manuscript on focus; a scene when there is room
    labelRank: (n) => n.type === 'ms' ? -1 : n.type === 'scene' ? n.deg : 100 + n.deg,
    dashed: (l) => !!l.probable, edgeColor: () => 'var(--muted)', edgeAlpha: 0.6,
    edgeWidth: (l) => view === 'scenes' ? 0.8 + 2.6 * Math.sqrt(((l.n || 1) - 1) / (maxN - 1)) : 1.3,
    fa2: view === 'scenes' ? { scalingRatio: 14 } : {},
    searchText: (n) => [n.label, n.title, n.full, n.s?.az, n.s?.ru, n.s?.en, n.type === 'place' ? n.label : ''].filter(Boolean).join(' '),
    tooltip: (n) => `<div class="tt"><b>${esc(nodeLabel(n))}</b><span>${esc(t(KIND[n.type][0]))}${n.year ? ` · ${n.year}` : ''}</span></div>`,
    panel: info,
    onSelect: (f) => { sel = f?.type === 'node' ? f.id : null; describe(g); },
  });
  describe(g);
}

const gal = (m) => `../?ms=${encodeURIComponent(m)}${lang === 'az' ? '' : `&lang=${lang}`}`;
const dl = (rows) => `<dl>${rows.filter((r) => r[1]).map(([k, v]) => `<dt>${esc(t(k))}</dt><dd>${v}</dd>`).join('')}</dl>`;
function describe(g) {
  const n = g.nodes.find((x) => x.id === sel);
  if (!n) { info.innerHTML = `<p class="empty">${esc(t('pick'))}</p>`; return; }
  const link = (x) => g.links.filter((l) => l.source === n || l.target === n).map((l) => ({ o: l.source === n ? l.target : l.source, l }));
  const head = `<div class="k">${esc(t(KIND[n.type][0]))}</div><h3>${esc(nodeLabel(n))}</h3>`;
  const msLine = (m) => `<a href="${gal(m.ms)}">${esc(m.title || m.label)}</a> <span class="muted">(${m.year ?? '?'}${m.place ? ', ' + esc(place(m.place)) : ''})</span>`;
  if (n.type === 'painter') {
    const ms = link().map(({ o, l }) => ({ ...o, probable: l.probable })).sort((a, b) => a.year - b.year);
    const peers = [...new Set(net.together.filter((p) => p.a === n.label || p.b === n.label).map((p) => (p.a === n.label ? p.b : p.a)))];
    info.innerHTML = head + dl([['ms', `<ul>${ms.map((m) => `<li>${msLine(m)}${m.probable ? ` <em>(${esc(t('probable'))})</em>` : ''}</li>`).join('')}</ul>`], ['peers', peers.map(esc).join(', ')]]);
  } else if (n.type === 'ms') {
    const rel = link();
    info.innerHTML = head + `<div class="muted">${esc(n.title)}</div>` + dl([
      ['year', `${n.year}${n.yearEnd && n.yearEnd !== n.year ? '–' + n.yearEnd : ''}`],
      ['place', [n.place && esc(place(n.place)), n.dynasty && esc(dyn(n.dynasty))].filter(Boolean).join(', ')],
      ['patron', esc(rel.filter((r) => r.o.type === 'patron').map((r) => r.o.full).join(', '))],
      ['painters', esc(rel.filter((r) => r.o.type === 'painter').map((r) => r.o.label + (r.l.probable ? ` (${t('probable')})` : '')).join(', '))],
      ['held', esc(n.holding)], ['pics', n.n ? esc(t('n')(n.n)) : ''], ['conf', esc(n.confidence)]]) + (n.n ? `<a class="go" href="${gal(n.ms)}">${esc(t('openG'))} →</a>` : '');
  } else if (n.type === 'place' || n.type === 'patron') {
    if (view === 'scenes') {
      const rel = link().map(({ o, l }) => ({ s: o.s, l })).sort((a, b) => b.l.n - a.l.n);
      info.innerHTML = head + dl([['scenes', `<ul>${rel.slice(0, 12).map(({ s, l }) => `<li>${esc(s[lang] || s.az)} <span class="muted">(${esc(t('n')(l.n))}, ${l.year})</span></li>`).join('')}</ul>${rel.length > 12 ? `<span class="muted">+ ${rel.length - 12}</span>` : ''}`]]);
    } else {
      const ms = link().map(({ o }) => o).sort((a, b) => a.year - b.year);
      info.innerHTML = head + dl([['ms', `<ul>${ms.map((m) => `<li>${msLine(m)}</li>`).join('')}</ul>`]]);
    }
  } else {
    const s = n.s;
    info.innerHTML = head + dl([['poem', esc(s.poemName[lang] || s.poemName.az)],
      ['cities', `<ul>${s.cities.map((c) => `<li>${esc(place(c.city))} <span class="muted">(${c.year}, ${esc(t('n')(c.n))})</span></li>`).join('')}</ul>`]])
      + `<a class="go" href="../?p=${encodeURIComponent(s.poem)}${lang === 'az' ? '' : `&lang=${lang}`}">${esc(t('openP'))} →</a>`;
  }
}

function legend() {
  const kinds = view === 'people' ? ['painter', 'ms', 'patron', 'place'] : ['scene', 'place'];
  document.getElementById('legend').innerHTML = kinds.map((k) => `<span><i class="${KIND[k][1]}" style="--c:${COL[k]}"></i>${esc(t(KIND[k][0]))}</span>`).join('');
}
function lists() {
  document.getElementById('s-people').hidden = view !== 'people';
  document.getElementById('s-scenes').hidden = view !== 'scenes';
  // One line per manuscript that names two or more painters
  const byMs = new Map();
  for (const l of net.links) if (l.kind === 'painted') byMs.set(l.target, [...(byMs.get(l.target) ?? []), l.source]);
  document.getElementById('pairs').innerHTML = [...byMs].filter(([, ps]) => ps.length >= 2).map(([m, ps]) => {
    const mn = net.nodes.find((n) => n.id === m), names = ps.map((id) => net.nodes.find((n) => n.id === id).label);
    return `<li><a href="${gal(mn.ms)}">${esc(mn.label)}</a> <span class="ms">(${mn.year}${mn.place ? ', ' + esc(place(mn.place)) : ''})</span><br>${names.map(esc).join(', ')}</li>`;
  }).join('');
  const rows = all ? net.scenes : net.scenes.slice(0, 12);
  document.getElementById('travels').innerHTML = rows.map((s) => `<li><span class="nm">${esc(s[lang] || s.az)}</span> <span class="poem">· ${esc(s.poemName[lang] || s.poemName.az)} · ${esc(t('nc')(s.cities.length))}</span>
    <div class="chain">${s.cities.map((c) => `<span>${esc(place(c.city))} <small>${c.year}</small></span>`).join('<span class="arr" aria-hidden="true">→</span>')}</div></li>`).join('');
  const more = document.getElementById('more');
  more.hidden = net.scenes.length <= 12;
  more.textContent = all ? t('less') : t('more')(net.scenes.length);
}
document.getElementById('more').onclick = () => { all = !all; lists(); };

function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((e) => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  if (!net) return;
  document.getElementById('lede').textContent = t('lede')(net.stats);
  document.getElementById('hint').textContent = t(view === 'people' ? 'hintPeople' : 'hintScenes');
  document.getElementById('method').innerHTML = t('method')(net.stats);
  document.getElementById('foot').innerHTML = t('foot')(net.built);
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
  legend(); lists(); draw();
}
document.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => {
  view = b.dataset.view; sel = null;
  const u = new URL(location.href); if (view === 'people') u.searchParams.delete('view'); else u.searchParams.set('view', view); history.replaceState(null, '', u);
  applyLang();
});
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  const u = new URL(location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); history.replaceState(null, '', u);
  applyLang();
});
if (new URLSearchParams(location.search).get('view') === 'scenes') view = 'scenes';
applyLang();
document.fonts?.ready.then(() => G?.relabel());
fetch('../data/network.json').then((r) => r.json()).then((d) => { net = d; applyLang(); });
})();
