// A close reading of one miniature: the picture stays in view and each step of text moves the camera
// to a part of it. STEPS names the parts as fractions of the image (left, top, right, bottom) and says,
// in three languages, only what can be seen there or what the museum's record gives.
(() => {
const L = ['az', 'ru', 'en'];
let lang = document.documentElement.lang;
if (!L.includes(lang)) lang = 'az';
const ID = 'met-446603', POEM = 'nizami-leyli-va-macnun', SCENE = 'school', CHAPTER = 'nizami-leyli-ve-mecnun-11';
const SOURCE = 'https://www.metmuseum.org/art/collection/search/446603';
const WHOLE = [0, 0, 1, 1];
const STEPS = [
  { at: WHOLE,
    az: ['Leyli və Məcnun məktəbdə', 'Herat, 1524–1525. Nizaminin «Xəmsə»sinin bir əlyazmasından səhifə, rəssamı Şeyxzadə. Rəsmin özü cəmi 19 santimetr hündürlükdədir: təxminən bir əl boyda.'],
    ru: ['Лейли и Меджнун в школе', 'Герат, 1524–1525. Лист из рукописи «Хамсе» Низами, художник Шейхзаде. Сама миниатюра всего 19 сантиметров в высоту: примерно с ладонь.'],
    en: ['Layla and Majnun at school', 'Herat, 1524–25. A page from a manuscript of Nizami’s «Khamsa», painted by Shaikh Zada. The painting itself is only 19 centimetres tall: about the size of a hand.'] },
  { at: [.08, .1, .9, .86],
    az: ['Hekayə', 'Qeysi məktəbə verirlər. Orada başqa qəbilədən olan Leyli də oxuyur. Nizami deyir ki, o biri uşaqlar dərs öyrənirdi, bu ikisi isə bir-birinə baxırdı. Qeysə sonralar Məcnun, yəni «dəli» deyəcəklər.'],
    ru: ['История', 'Кейса отдают в школу. Там же учится Лейли, девочка из другого племени. Низами говорит: другие дети учили уроки, а эти двое смотрели друг на друга. Позже Кейса назовут Меджнуном, «безумным».'],
    en: ['The story', 'Qays is sent to school. Layla, a girl of another tribe, studies there too. Nizami says the other children learned their lessons while these two looked at each other. Later Qays will be called Majnun, «the madman».'] },
  { at: [.42, .43, .78, .57],
    az: ['Müəllim', 'Ağ saqqallı müəllim əlində uzun çubuq tutub. Qarşısında sarı geyimli şagird diz çöküb, açıq kitabı ona tərəf uzadır.'],
    ru: ['Учитель', 'Седобородый учитель держит длинную трость. Перед ним на коленях ученик в жёлтом протягивает раскрытую книгу.'],
    en: ['The teacher', 'The white-bearded teacher holds a long rod. A pupil in yellow kneels before him, holding out an open book.'] },
  { at: [.4, .535, .78, .665],
    az: ['Xalçanın ortasında', 'Ağ örpəkli, başında qızıl tac olan qız əlində uzun bir vərəq tutub. Qarşısında narıncı geyimli, ağ çalmalı oğlan kitab oxuyur. Rəssam adları yazmayıb, amma bu ikisini üz-üzə, düz ortada oturdub: Leyli və Qeys.'],
    ru: ['В середине ковра', 'Девочка в белом покрывале и с золотым венцом держит длинный лист. Напротив мальчик в оранжевом, в белой чалме, читает книгу. Имён художник не написал, но посадил этих двоих лицом к лицу, в самом центре: Лейли и Кейс.'],
    en: ['In the middle of the carpet', 'A girl in a white veil and a gold diadem holds a long sheet of paper. Facing her, a boy in orange with a white turban reads a book. The painter wrote no names, but he seated these two face to face, at the very centre: Layla and Qays.'] },
  { at: [.31, .63, .53, .745],
    az: ['İki nəfər bir kitab üstündə', 'Tünd göy geyimli şagird əyilib əlini yanındakının kitabına uzadır.'],
    ru: ['Двое над одной книгой', 'Ученик в тёмно-синем наклонился и тянется рукой к книге соседа.'],
    en: ['Two over one book', 'A pupil in dark blue leans over and reaches for his neighbour’s book.'] },
  { at: [.56, .69, .85, .845],
    az: ['Dərs hamı üçün deyil', 'Göy çalmalı oğlan qara papaqlı yoldaşının qulağını çəkir. Yanlarındakı yaşıl geyimli şagird isə yazısını yazır.'],
    ru: ['Урок не для всех', 'Мальчик в синей чалме тянет за ухо товарища в чёрной шапке. Рядом ученик в зелёном пишет.'],
    en: ['Not everyone is studying', 'A boy in a blue turban pulls the ear of his friend in the black cap. Beside them a pupil in green goes on writing.'] },
  { at: [.31, .7, .57, .845],
    az: ['Kağız cilalayan', 'Qırmızı geyimli oğlan taxtanın üstündəki vərəqi yaşıl alətlə sürtür. Kağızı yazıdan əvvəl belə hamarlayırdılar ki, qələm ilişməsin.'],
    ru: ['Лощильщик бумаги', 'Мальчик в красном трёт лист на доске зелёным лощилом. Так бумагу выглаживали перед письмом, чтобы перо не цеплялось.'],
    en: ['The paper polisher', 'A boy in red rubs a sheet on a board with a green burnisher. Paper was smoothed this way before writing, so that the pen would not catch.'] },
  { at: [.72, .63, .9, .75],
    az: ['Yuxulayan', 'Sağda bir şagird başını əlinə söykəyib, gözləri yumuludur. O biri əlində təsbeh var.'],
    ru: ['Задремавший', 'Справа ученик подпёр голову рукой, глаза закрыты. В другой руке у него чётки.'],
    en: ['The one who dozed off', 'On the right a pupil rests his head on his hand, eyes closed. In his other hand he holds prayer beads.'] },
  { at: [.09, .64, .34, .86],
    az: ['Həyətdə', 'Su küpünün yanında iki uşaq: narıncı geyimlisi əlini qaldırıb o birini qovur, yaşıl geyimlisi əlləri ilə qorunaraq qaçır.'],
    ru: ['Во дворе', 'У кувшина с водой двое: мальчик в оранжевом замахнулся и гонится за другим, а тот, в зелёном, убегает, закрываясь руками.'],
    en: ['In the courtyard', 'By the water jar, two boys: the one in orange raises his hand and chases the other, who runs off in green, shielding himself with his hands.'] },
  { at: [.2, .1, .88, .56],
    az: ['Damda', 'Damda bir kişi əllərini qulaqlarına aparıb: azan verir. Məktəb məscidin içindədir, müəllimin arxasındakı taxça da mehraba oxşayır.'],
    ru: ['На крыше', 'На крыше человек поднёс руки к ушам: он зовёт на молитву. Школа устроена в мечети, и ниша за спиной учителя похожа на михраб.'],
    en: ['On the roof', 'On the roof a man lifts his hands to his ears: he is calling to prayer. The school is inside a mosque, and the niche behind the teacher looks like a mihrab.'] },
  { at: [.08, .85, .9, .955],
    az: ['Şeir', 'Rəsmin üstündə və altında Nizaminin misraları nəstəliq xətti ilə yazılıb. Muzeyin yazdığına görə, əlyazmanın xəttatları Sultan Məhəmməd Nur və Mahmud Müzəhhibdir.'],
    ru: ['Стихи', 'Над миниатюрой и под ней — строки Низами, написанные насталиком. По данным музея, каллиграфы рукописи — Султан Мухаммад Нур и Махмуд Музаххиб.'],
    en: ['The verses', 'Above and below the picture, Nizami’s lines are written in nastaliq script. The museum names the manuscript’s calligraphers as Sultan Muhammad Nur and Mahmud Muzahib.'] },
  { at: [.09, .56, .62, .745],
    az: ['Beş yüz il', 'Divarın ətəyində boya qopub, döşəmədə qəhvəyi ləkə qalıb. Vərəqin beş yüz yaşı var.'],
    ru: ['Пятьсот лет', 'У основания стены краска осыпалась, на полу осталось бурое пятно. Листу пятьсот лет.'],
    en: ['Five hundred years', 'The paint has flaked at the foot of the wall, and a brown stain is left on the floor. The page is five hundred years old.'] },
  { at: WHOLE, end: true,
    az: ['Yenə uzaqdan', 'Bir vərəqdə dərs, dəcəllik, yuxu, azan və iki uşağın baxışı.'],
    ru: ['Снова издалека', 'На одном листе урок, шалости, сон, призыв на молитву и взгляд двух детей.'],
    en: ['From a distance again', 'One page holds a lesson, mischief, sleep, the call to prayer and the look between two children.'] },
];
const T = {
  az: { doc: 'Leyli və Məcnun məktəbdə: bir miniatürə yaxından baxış · Azad Bilik', crumb: '← Qalereya · Yaxından baxış', hint: 'Aşağı sürüşdürün ↓',
    alt: 'Şeyxzadə, «Leyli və Məcnun məktəbdə», Herat, 1524–1525: məsciddəki məktəbdə müəllim və şagirdlər',
    read: 'Bu fəsli kitabxana.az-da oxu ↗', others: 'Bu səhnənin başqa miniatürləri →', one: 'Miniatür qalereyada →', src: 'Əsli: Metropoliten Muzeyi ↗',
    about1: '«Leyli və Məcnun məktəbdə», Nizami Gəncəvinin «Xəmsə»sinin əlyazmasından 129-cu vərəq. Tarixi 931 h. / 1524–1525, Herat. Kağız üzərində mürəkkəb, boya və qızıl; rəsm 19,1 × 11,4 sm. Nyu-York, Metropoliten İncəsənət Muzeyi, 13.228.7.7, Aleksandr Smit Kokrenin hədiyyəsi, 1913. Şəkil muzeyin açıq kolleksiyasındandır (CC0).',
    about2: 'Mətnlər yalnız rəsmdə görünəni və muzeyin kataloq məlumatını deyir. Leyli və Qeysin hansı fiqurlar olduğu rəsmdə yazılmayıb: bu, kompozisiyadan çıxarılan oxunuşdur.' },
  ru: { doc: 'Лейли и Меджнун в школе: миниатюра вблизи · Azad Bilik', crumb: '← Галерея · Вблизи', hint: 'Листайте вниз ↓',
    alt: 'Шейхзаде, «Лейли и Меджнун в школе», Герат, 1524–1525: учитель и ученики в школе при мечети',
    read: 'Читать эту главу на kitabxana.az ↗', others: 'Другие миниатюры этой сцены →', one: 'Миниатюра в галерее →', src: 'Оригинал: Метрополитен-музей ↗',
    about1: '«Лейли и Меджнун в школе», лист 129 из рукописи «Хамсе» Низами Гянджеви. Датирована 931 г. х. / 1524–1525, Герат. Тушь, краски и золото на бумаге; миниатюра 19,1 × 11,4 см. Нью-Йорк, Метрополитен-музей, 13.228.7.7, дар Александра Смита Кокрана, 1913. Изображение из открытой коллекции музея (CC0).',
    about2: 'Тексты говорят только о том, что видно на миниатюре, и о том, что сообщает каталог музея. Какие фигуры — Лейли и Кейс, на листе не написано: это прочтение по композиции.' },
  en: { doc: 'Layla and Majnun at school: a miniature up close · Azad Bilik', crumb: '← Gallery · Up close', hint: 'Scroll down ↓',
    alt: 'Shaikh Zada, «Layla and Majnun at school», Herat, 1524–25: a teacher and pupils in a school inside a mosque',
    read: 'Read this chapter on kitabxana.az ↗', others: 'Other paintings of this scene →', one: 'The miniature in the gallery →', src: 'The original: The Metropolitan Museum of Art ↗',
    about1: '«Laila and Majnun in School», folio 129 from a manuscript of the «Khamsa» of Nizami Ganjavi. Dated 931 AH / 1524–25, Herat. Ink, opaque watercolour and gold on paper; painting 19.1 × 11.4 cm. New York, The Metropolitan Museum of Art, 13.228.7.7, Gift of Alexander Smith Cochran, 1913. The image is from the museum’s open collection (CC0).',
    about2: 'The texts say only what can be seen in the painting and what the museum’s record gives. Which figures are Layla and Qays is not written on the page: it is a reading of the composition.' },
};
const t = (k) => T[lang][k];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const KX = () => `https://kitabxana.az${lang === 'az' ? '' : '/' + lang}`;
const q = () => lang === 'az' ? '' : `&lang=${lang}`;

const stage = document.getElementById('stage'), cam = document.getElementById('cam'), img = document.getElementById('folio');
const steps = document.getElementById('steps'), count = document.getElementById('count');
const RATIO = 2298 / 3722;
let on = -1;

// The camera: the image is laid out to fit the stage whole, then scaled and moved so the step's part fills it
function frame(i) {
  const sw = stage.clientWidth, sh = stage.clientHeight, pad = Math.min(sw, sh) * .06;
  const h0 = Math.min(sh, sw / RATIO), w0 = h0 * RATIO;
  cam.style.width = w0 + 'px'; cam.style.height = h0 + 'px';
  const [x0, y0, x1, y1] = STEPS[i].at;
  const s = Math.min((sw - 2 * pad) / ((x1 - x0) * w0), (sh - 2 * pad) / ((y1 - y0) * h0));
  cam.style.transform = `translate(${(sw / 2 - (x0 + x1) / 2 * w0 * s).toFixed(1)}px, ${(sh / 2 - (y0 + y1) / 2 * h0 * s).toFixed(1)}px) scale(${s.toFixed(4)})`;
}
function go(i) {
  if (i === on) return;
  on = i;
  [...steps.children].forEach((el, k) => el.toggleAttribute('data-on', k === i));
  count.textContent = `${i + 1} / ${STEPS.length}`;
  frame(i);
}
// The step whose text is nearest the reading line: the middle of the window, or of the strip under the picture on a phone
function pick() {
  const phone = matchMedia('(max-width: 56rem)').matches;
  const line = phone ? stage.clientHeight + (innerHeight - stage.clientHeight) * .45 : innerHeight * .5;
  let best = 0, d = Infinity;
  [...steps.children].forEach((el, k) => {
    const r = el.querySelector('.body').getBoundingClientRect(), c = Math.abs((r.top + r.bottom) / 2 - line);
    if (c < d) { d = c; best = k; }
  });
  go(best);
}
let tick = false;
addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; pick(); }); }, { passive: true });
addEventListener('resize', () => { if (on >= 0) frame(on); pick(); });

function draw() {
  steps.innerHTML = STEPS.map((s, i) => {
    const [h, p] = s[lang];
    const H = i === 0 ? 'h1' : 'h2';
    return `<section class="step"><div class="body">${i === 0 ? `<a class="k" href="/qalereya/${lang === 'az' ? '' : `?lang=${lang}`}">${esc(t('crumb'))}</a>` : ''}<${H}>${esc(h)}</${H}><p>${esc(p)}</p>` +
      (i === 0 ? `<p class="hint">${esc(t('hint'))}</p>` : '') +
      (s.end ? `<p class="links"><a href="${KX()}/works/${CHAPTER}">${esc(t('read'))}</a><a href="/qalereya/?p=${POEM}${q()}#s-${SCENE}">${esc(t('others'))}</a><a href="/qalereya/p/${ID}/">${esc(t('one'))}</a><a href="${SOURCE}" target="_blank" rel="noopener">${esc(t('src'))}</a></p>` : '') +
      `</div></section>`;
  }).join('');
  img.alt = t('alt');
  on = -1; pick();
}
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  draw();
}
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  const u = new URLSearchParams(location.search); if (lang === 'az') u.delete('lang'); else u.set('lang', lang); history.replaceState(null, '', u.size ? `?${u}` : location.pathname);
  applyLang();
}));
applyLang();
// The small copy shows at once; the full scan replaces it when it has arrived, for the close steps
const full = new Image();
full.onload = () => { img.src = full.src; };
full.src = 'folio.webp';
})();
