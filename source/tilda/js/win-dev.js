  /* окно аппарата (#devModal): данные аппаратов, галерея с фото «до и после», вкладки «Цены», «Заработок» (пример дня), «Насадки», «Задачи и зоны».
     Открывается по [data-dev="<номер>"] из любого блока; другим блокам — window.pimsDev = { list, open(k), tg(text) } (договор блоков).
     Разметка, которую рисует скрипт, собирается через el(): каждый класс — отдельной строкой, чтобы сборщик взял его стили в блок.
     Пометки прототипа (.pm, «сверить») на сайт не идут. Данные и тексты — как в скрипте главной (source/design/glavnaya.src.html). */
  /* фото листаются плавно и свайпом — модуль gallery (токены --pims-gallery-time:, --pims-easing:); вкладки — дорожка _track с затуханием у края (модуль tabs) */
  var M = root.querySelector('#devModal');
  if (M && !window.pimsDev) {
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var TG = 'https://t.me/marina_pims';
    var tg = function (t) { return TG + '?text=' + encodeURIComponent(t); };
    var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    var attr = function (v) { return (v == null ? '' : String(v)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var el = function (t, cls, at, inner) {
      var s = '<' + t + (cls ? ' class="' + cls + '"' : '');
      for (var k in at || {}) s += ' ' + k + '="' + attr(at[k]) + '"';
      return s + '>' + (t === 'img' ? '' : (inner || '') + '</' + t + '>');
    };
    /* типограф, как на сайте: неразрывный пробел после коротких слов, перед тире, в числах */
    var NB = ' ';
    var SHORT = 'и|а|в|во|с|со|к|ко|о|об|у|на|по|за|до|от|из|не|ни|но|без|для|над|под|при|про|или|как|что|чем|это|мы|вы|их|её|его|же|то|И|А|В|С|К|О|У|На|По|За|До|От|Из|Не|Но|Без|Для|При|Про|Как|Что|Это|Мы|Вы';
    var reShort = new RegExp('(^|[\\s(«"„])(' + SHORT + ') ', 'g');
    var typoText = function (t) {
      var prev; do { prev = t; t = t.replace(reShort, function (m, a, b) { return a + b + NB; }); } while (t !== prev);
      t = t.replace(/ —/g, NB + '—');
      t = t.replace(/(\d) (\d{3})/g, '$1' + NB + '$2');
      t = t.replace(/(\d) (₽|%|мм|мин|ч\b|импульс|линию|линий|месяца|мастер|недели|часов|часа|пациент|октября|ноября|декабря|января|февраля|марта|апреля|мая|июня|июля|августа|сентября)/g, '$1' + NB + '$2');
      return t.replace(/(№|от|до) (\d)/g, '$1' + NB + '$2');
    };
    /* и второй проход сайта: цифры с пробелами не переносим — «7 500 ₽», «от 14 000», «2,3 млн ₽», «до 2 лет» */
    var R1 = /(\d) (?=\d{3}(?!\d))/g, R2 = /(\d) (?=(₽|%|млн|тыс|мес|лет|мин|руб))/g, R3 = /(^|[\s(«])(от|до|за|по|на|и|в|с|к|о|у) (?=\S)/gi;
    var nums = function (u) { var v; do { v = u; u = u.replace(R1, '$1' + NB); } while (u !== v); return u.replace(R2, '$1' + NB).replace(R3, '$1$2' + NB); };
    var typo = function (r) {
      var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { var p = n.parentNode && n.parentNode.nodeName; if (p === 'SCRIPT' || p === 'STYLE' || !n.nodeValue.trim()) continue; var t = nums(typoText(n.nodeValue)); if (t !== n.nodeValue) n.nodeValue = t; }
    };

    /* данные: аппараты — прайс ПИМС от 21.09.2026 */
var F={day:"Посуточно в вашей клинике",hour:"Почасово"},FT={day:"Хочу арендовать %s посуточно в клинику.",hour:"Хочу забронировать %s почасово."};
var DEVS=[
  {n:"Morpheus8",sub:"Манипула платформы InMode",t:"Игольчатый RF-лифтинг лица и тела",chips:["InMode"],m:{day:["от 30 000 ₽","в сутки","цену по манипуле сверить"],hour:["7 500 ₽","в час"]},calcs:["m8"],
    rows:[["Посуточно, 1 манипула",[["Понедельник и вторник","30 000 ₽"],["Среда — воскресенье","35 000 ₽"]]],["Посуточно, 2 манипулы",[["Понедельник и вторник","40 000 ₽"],["Среда — воскресенье","45 000 ₽"]]],["Скидки на посуточную",[["От 2 аренд в месяц","30 000 / 40 000 ₽"],["От 4 аренд в месяц","30 000 / 35 000 ₽"]]],["Почасово",[["Час","7 500 ₽"],["Абонемент на 5 часов","32 500 ₽"],["Абонемент на 10 часов","55 000 ₽"]],"Абонемент оплачивается сразу и действует 2 месяца с даты покупки."]],
    hp:[["Morpheus8","Игольчатый RF-лифтинг лица и тела"],["Forma V","RF-подтяжка"]],
    tips:[["Лицо, Prime, Resurfacing","11 000 ₽"],["Тело","15 000 ₽"],["Forma V","12 500 ₽"]]},
  {n:"Lumecca",sub:"Манипула платформы InMode",t:"IPL-фотоомоложение: сосуды и пигмент",chips:["InMode"],m:{day:["от 30 000 ₽","в сутки","цену по манипуле сверить"],hour:["7 500 ₽","в час"]},calcs:["lum"],
    rows:[["Посуточно, 1 манипула",[["Понедельник и вторник","30 000 ₽"],["Среда — воскресенье","35 000 ₽"]]],["Посуточно, 2 манипулы",[["Понедельник и вторник","40 000 ₽"],["Среда — воскресенье","45 000 ₽"]]],["Скидки на посуточную",[["От 2 аренд в месяц","30 000 / 40 000 ₽"],["От 4 аренд в месяц","30 000 / 35 000 ₽"]]],["Почасово",[["Час","7 500 ₽"],["Абонемент на 5 часов","32 500 ₽"],["Абонемент на 10 часов","55 000 ₽"]],"Абонемент оплачивается сразу и действует 2 месяца с даты покупки."]],
    hp:[["Lumecca","Фотоомоложение, сосуды и пигмент"]]},
  {n:"Ultraformer III",t:"SMAS-лифтинг лица и тела",m:{day:["от 18 ₽","за линию","посуточно — сверить"],hour:["от 18 ₽","за линию"]},calcs:["uf"],
    rows:[["По линиям",[["До 1 000 линий","25 ₽ за линию"],["1 000–2 000 линий","21 ₽ за линию"],["От 2 000 линий","18 ₽ за линию"]],"Чем больше линий, тем дешевле линия."]]},
  {n:"Volnewmer",t:"Монополярный RF-лифтинг лица и тела",badge:"Новинка",m:{hour:["от 85 ₽","за импульс","формат сверить"]},vid:1,earn:{k:"остаётся вам при&nbsp;2&nbsp;пациентах",b:"от&nbsp;50&nbsp;900&nbsp;₽",li:[["Выручка с&nbsp;1&nbsp;пациента, в&nbsp;среднем","75&nbsp;000&nbsp;₽"],["Аренда","от&nbsp;85&nbsp;₽ за&nbsp;импульс"]]},
    rows:[["По импульсам",[["До 1 500 импульсов","95 ₽ за импульс"],["1 500–2 000 импульсов","90 ₽ за импульс"],["От 2 000 импульсов","85 ₽ за импульс"]],"Платите только за импульсы."],["Расходники",[["Электрод для пациента","800 ₽"],["Гель, 100 мл","2 500 ₽"]]]]},
  {n:"BeeLift",t:"SMAS-лифтинг",m:{day:["от 14 000 ₽","в сутки"],hour:["14 ₽","за линию"]},earn:{k:"прибыль с&nbsp;1&nbsp;пациента, в&nbsp;среднем",b:"от&nbsp;30&nbsp;000&nbsp;₽",li:[["Аренда","14&nbsp;₽ за&nbsp;линию"]]},
    rows:[["Посуточно",[["Сутки","от 14 000 ₽"]],"Привезём и установим в вашей клинике.","сутки — сверить с ПИМС"],["По линиям",[["Линия","14 ₽"]]]]},
  {n:"Heleo 4",t:"Фотодинамическая терапия",m:{day:["35 000 ₽","за 2 недели"]},long:1,earn:{k:"остаётся вам за&nbsp;месяц при&nbsp;1&nbsp;пациенте в&nbsp;день",b:"60&nbsp;000&nbsp;₽",li:[["Процедура без&nbsp;косметики, в&nbsp;среднем","4&nbsp;000&nbsp;₽"],["Аренда на&nbsp;месяц","60&nbsp;000&nbsp;₽"]]},
    rows:[["В вашей клинике",[["2 недели","35 000 ₽"],["Месяц","60 000 ₽"]]]]}
];
    /* фото окна: файл, подпись, вид (c — аппарат целиком на цвете фото, b — «до и после» целиком на белом), цвет фона */
var DMED={"Morpheus8":[["media/dm-m8-1.jpg","","c","#f4cccf"],["media/dm-m8-2.jpg"],["media/dm-m8-3.jpg","","c","#ffffff"],["media/dm-m8-4.jpg","","c","#f8cbce"],["media/dm-m8-5.jpg","","c","#f4c9cc"],["media/rc-m8.jpg"],["media/dm-m8-6.jpg","","b"],["media/dm-m8-7.jpg","","b"],["media/dm-m8-8.jpg","","b"],["media/dm-m8-9.jpg","","b"]],"Lumecca":[["media/dm-lum-1.jpg","","c","#f1c6c8"],["media/dm-lum-2.jpg","","c","#f3c9cc"],["media/dm-lum-3.jpg","","c","#f1c6c9"],["media/rc-lum.jpg"],["media/dm-lum-4.jpg","","b"],["media/dm-lum-5.jpg","","b"],["media/dm-lum-6.jpg","","b"],["media/dm-lum-7.jpg","","b"]],"Ultraformer III":[["media/sl-uf3.jpg","","c","#f7d2df"],["media/mkc-smas.jpg"],["media/rc-uf3.jpg"],["media/dm-uf3-1.jpg","","b"],["media/dm-uf3-2.jpg","","b"],["media/dm-uf3-3.jpg","","b"],["media/dm-uf3-4.jpg","","b"],["media/dm-uf3-5.jpg","","b"]],"Volnewmer":[["media/dm-vol-1.jpg","","c","#f4dada"],["media/dm-vol-2.jpg"],["media/dm-vol-3.jpg"],["media/dm-vol-4.jpg"],["media/dm-vol-5.jpg"]],"BeeLift":[["media/dm-bee-1.jpg","","c","#edcfd1"],["media/dm-bee-2.jpg"],["media/dm-bee-3.jpg"],["media/dm-bee-4.jpg","","c","#e9d0d2"],["media/dm-bee-5.jpg"],["media/dm-bee-6.jpg"]],"Heleo 4":[["media/sl-heleo.jpg","","c","#f0c9cc"],["media/dv-heleo.jpg","","c","#e9e9e9"],["media/dm-hel-1.jpg"],["media/dm-hel-2.jpg"]],"Ultraformer MPT":[["media/dv-ufmpt.jpg","","c","#f3f3f3"],["media/dm-mpt-1.jpg","","c","#f2dfe1"]]};
    /* описания аппаратов — черновик 17 ноября (посты ПИМС и сайты производителей) */
var DDESC={
 "Morpheus8":"Платформа InMode с несколькими манипулами — одна аренда закрывает несколько процедур. Morpheus8 — игольчатый RF-лифтинг: микроиглы с радиочастотой уплотняют кожу, подтягивают овал, шею и тело.",
 "Lumecca":"IPL-фотоомоложение на платформе InMode: мощный свет убирает пигмент и сосудистые звёздочки, выравнивает тон кожи. Видимый результат — уже после первых процедур.",
 "Ultraformer III":"HIFU-аппарат для SMAS-лифтинга без операции: сфокусированный ультразвук прогревает глубокие слои и запускает выработку коллагена. Работает на лице и теле, эффект держится до 2 лет.",
 "Ultraformer MPT":"Новое поколение Ultraformer с технологией Micro-Pulsed: в режиме MP энергия подаётся в 2,5 раза быстрее, процедура идёт короче. 10 картриджей для лица и тела — от 1,5 до 13 мм.",
 "Volnewmer":"Монополярный RF-лифтинг от Classys, одобрен FDA. Радиочастота прогревает глубокие слои дермы, а водяное охлаждение защищает поверхность кожи. Для каждой зоны — своя насадка.",
 "BeeLift":"Российский HIFU-аппарат для SMAS-лифтинга лица, шеи и тела: работает на глубине 1,5, 3 и 4,5 мм. Без реабилитации, без ограничений по фототипу и сезону, легко совмещается с другими методиками.",
 "Heleo 4":"LED-аппарат для фотодинамической терапии: свет активирует фотосенсибилизирующий гель. Синий спектр — против воспалений и акне, красный — anti-age, жёлтый — лимфодренаж и восстановление."};
var DZN={
 "Morpheus8":[["Задачи",["Снижение плотности и тонуса кожи","Нечёткий овал, второй подбородок","Постакне и рубцы","Расширенные поры","Растяжки и дряблость на теле"]],["Зоны",["Лицо и шея","Зона декольте","Живот, бёдра, руки"]]],
 "Lumecca":[["Задачи",["Пигментные пятна и веснушки","Сосудистые звёздочки и купероз","Неровный тон и тусклость кожи","Фотостарение"]],["Зоны",["Лицо","Шея и декольте","Кисти рук"]]],
 "Ultraformer III":[["Задачи",["SMAS-лифтинг без операции","Птоз мягких тканей, «брыли»","Второй подбородок","Уплотнение кожи тела"]],["Зоны",["Лицо и шея","Зона вокруг глаз","Живот, бёдра, руки"]]],
 "Ultraformer MPT":[["Задачи",["SMAS-лифтинг с более короткой процедурой","Птоз и потеря овала","Локальные жировые отложения","Доставка сывороток бустерной манипулой"]],["Зоны",["Лицо и шея","Тело — картриджи до 13 мм"]]],
 "Volnewmer":[["Задачи",["Лифтинг и уплотнение кожи","Морщины и потеря тонуса","Нависание век","Дряблость кожи тела"]],["Зоны",["Лицо и подбородок","Веки","Шея","Тело"]]],
 "BeeLift":[["Задачи",["SMAS-лифтинг без реабилитации","Птоз и нечёткий овал","Тонус и плотность кожи"]],["Зоны",["Лицо","Шея","Тело"]]],
 "Heleo 4":[["Задачи",["Воспаления и акне","Anti-age и выработка коллагена","Лимфодренаж и отёки","Восстановление после инвазивных процедур"]],["Зоны",["Лицо","Шея и декольте","Чувствительная кожа"]]]};
var DBUY={"BeeLift":["2,3 млн ₽","Сразу, в рассрочку на 12 месяцев — около 210 000 ₽ в месяц — или в лизинг. Перед покупкой — неделя тест-драйва в вашей клинике."]};
    /* пример дня (вкладка «Заработок») */
var CALC={
  lum:{n:"Lumecca",p:15000,pt:10,fix:[["Аренда InMode, ср–вс",35000],["УЗИ-гель",1000]],per:null,pn:"В примере ПИМС — 15 000 ₽"},
  m8:{n:"Morpheus8",p:45000,pt:5,fix:[["Аренда InMode, ср–вс",35000]],per:["Насадка, на пациента",11000],pn:"Пример — подставьте свою цену",q:"цена процедуры и насадка на пациента — сверить"},
  uf:{n:"Ultraformer III",p:60000,pt:4,fix:[],per:["1 000 линий × 25 ₽, на пациента",25000],pn:"В материалах ПИМС — 60–70 тыс. ₽",q:"посуточно — только линии? сверить"}
};

    /* пример дня: выручка, расход и что остаётся за день */
    var plP = function (n) { return n % 10 === 1 && n % 100 !== 11 ? 'пациент' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'пациента' : 'пациентов'); };
    var ex = function (k) {
      var c = CALC[k], rev = c.pt * c.p, cost = c.fix.reduce(function (a, f) { return a + f[1]; }, 0) + (c.per ? c.per[1] * c.pt : 0);
      return { rev: rev, cost: cost, net: rev - cost, l1: c.pt + ' ' + plP(c.pt) + ' × ' + fmt(c.p) + ' ₽', l2: c.per ? (c.fix.length ? 'Аренда и насадки' : 'Линии, 1 000 на пациента') : 'Аренда и УЗИ-гель' };
    };

    /* галерея: фото аппарата целиком — на цвете фото, «до и после» — целиком на белом */
    var gal = $('#dvL', M), media = [], mi = 0;
    var chev = function (d) { return el('svg', 'pims-icon pims-btn__icon', { viewBox: d < 0 ? '7.5 4 8 16' : '8.5 4 8 16', 'aria-hidden': 'true' }, el('path', 0, { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: d < 0 ? 'm14.5 6-6 6 6 6' : 'm9.5 6 6 6-6 6' })); };
    var arrow = function (d) { return el('button', 'pims-btn pims-btn_shape_round pims-btn_color_soft', { type: 'button', 'data-m': d, 'data-pims-gallery-step': d, 'aria-label': d < 0 ? 'Предыдущее фото' : 'Следующее фото' }, chev(d)); };
    var go = function (i) {
      if (!media.length) return;
      mi = (i + media.length) % media.length;
      var m = media[mi], main = $('.pims-item-window__main', gal), im = $('.pims-item-window__photo', gal);
      main.classList.toggle('pims-item-window__main_contain', m[2] === 'c' || m[2] === 'b');
      if (m[2] === 'c') main.style.setProperty('--pims-item-window-photo-bg', m[3]); else main.style.removeProperty('--pims-item-window-photo-bg');
      im.src = m[0]; im.alt = m[1] || (cur >= 0 ? DEVS[cur].n : '');   /* подписи фото убраны (Артур, 16 дек.) — alt по названию аппарата; блок у предела 80 КБ */ $('.pims-item-window__count', gal).textContent = (mi + 1) + ' / ' + media.length;
      var ths = $$('.pims-item-window__thumb', gal);
      ths.forEach(function (b, k) { var on = k === mi; b.classList.toggle('pims-item-window__thumb_on', on); b.setAttribute('aria-pressed', on); });
      var t = ths[mi];
      if (t && t.parentNode.scrollWidth > t.parentNode.clientWidth) t.parentNode.scrollTo({ left: t.offsetLeft - t.parentNode.clientWidth / 2 + t.offsetWidth / 2, behavior: 'smooth' });
    };
    var kv = function (x) { return el('div', 'pims-kv', {}, el('span', 'pims-kv__label', {}, x[0]) + el('b', 'pims-kv__value', {}, x[1])); };
    var sec = function (t, body) { return el('div', 'pims-item-window__sec', {}, el('h3', 'pims-item-window__sec-title pims-text-eyebrow', {}, t) + body); };
    var sub = function (rows) { return el('div', 'pims-item-window__subprices', {}, rows.map(kv).join('')); };
    var calcCard = function (name, label, net, rows, month) {
      var c = document.createElement('div'); c.innerHTML = $('[data-dv-calc-tpl]', M).innerHTML;
      $('[data-c-name]', c).textContent = name; if (label) $('[data-c-label]', c).innerHTML = label; $('[data-c-net]', c).innerHTML = net; $('[data-c-rows]', c).innerHTML = rows.map(kv).join('');
      if (month) $('[data-c-month-v]', c).innerHTML = month; else $('[data-c-month]', c).remove();
      return c.innerHTML;
    };
    var tab = function (t) {
      $$('[data-dv-tabs] [data-t]', M).forEach(function (x) { var on = x.dataset.t === t; x.classList.toggle('pims-tabs__tab_selected', on); x.setAttribute('aria-selected', on); });
      $$('#dvBd .pims-item-window__pane', M).forEach(function (p) { p.hidden = p.dataset.p !== t; });
    };
    var others = function () { document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); }); };
    var openDev = function (k) {
      var d = DEVS[k]; if (!d) return; cur = k;
      media = DMED[d.n] || [['media/rc-m8.jpg', d.n, '', '']]; mi = 0;
      var one = media.length < 2 ? { hidden: '' } : {};
      gal.innerHTML = el('div', 'pims-item-window__main', {},
        el('img', 'pims-item-window__photo', { alt: null, 'data-pims-gallery-photo': true }) +
        el('div', 'pims-item-window__nav', one, el('span', 'pims-item-window__count') + arrow(-1) + arrow(1)) +
        el('div', 'pims-item-window__thumbs', one, media.map(function (m, i) {
          return el('button', 'pims-item-window__thumb', { type: 'button', 'data-mi': i, 'data-pims-gallery-thumb': true, 'aria-label': m[1] || 'Фото ' + (i + 1) }, el('img', 'pims-item-window__thumb-img', { src: m[0], alt: null, loading: 'lazy' }));
        }).join('')));
      go(0);
      /* над названием — только метка «Новинка»; «Почасово / Посуточно» и строку цен убрали: цены — в карточке и во вкладке «Цены» (Артур, 16 дек.) */
      $('[data-dv-tags]', M).innerHTML = d.badge ? el('span', 'pims-chip pims-chip_color_lime', {}, d.badge) : '';
      $('[data-dv-title]', M).textContent = d.n;
      var sb = $('[data-dv-sub]', M); sb.hidden = !d.sub; sb.innerHTML = d.sub || '';
      $('[data-dv-desc]', M).innerHTML = DDESC[d.n] || d.t + '.';
      var own = $('[data-dv-own]', M); own.hidden = !DBUY[d.n];
      if (DBUY[d.n]) { $('[data-dv-own-price]', own).textContent = DBUY[d.n][0]; $('[data-dv-own-text]', own).textContent = DBUY[d.n][1]; }
      var pr = $('[data-dv-prices]', M);
      pr.innerHTML = d.rows.map(function (r) { return sec(r[0], sub(r[1]) + (r[2] ? el('p', 'pims-item-window__note pims-text-card', {}, r[2]) : '')); }).join('') +
        (d.tips ? sec(pr.dataset.tipsTitle, sub(d.tips)) : '');
      /* данных нет — вкладка скрыта целиком, без «ждём» (как на сайте, приёмка 14 дек., п. 1.7) */
      var cl = $('[data-dv-calcs]', M), kind = d.calcs ? 'calc' : (d.earn ? 'earn' : ''); $('[data-dv-tabs] [data-t=earn]', M).hidden = !d.calcs && !d.earn && !d.vid;
      cl.innerHTML = d.calcs ? d.calcs.map(function (c) { var e = ex(c); return calcCard(CALC[c].n, '', fmt(e.net) + '&nbsp;₽', [[e.l1, fmt(e.rev) + '&nbsp;₽'], [e.l2, '−' + fmt(e.cost) + '&nbsp;₽']], '≈&nbsp;' + fmt(e.net * 2) + '&nbsp;₽'); }).join('') :
        (d.earn ? calcCard(d.n, d.earn.k, d.earn.b, d.earn.li, '') : '');
      cl.hidden = !cl.innerHTML; $('[data-dv-vid]', M).hidden = !d.vid;
      $$('[data-dv-note]', M).forEach(function (n) { n.hidden = n.dataset.dvNote !== kind; });
      $('[data-dv-hp-tab]', M).hidden = !d.hp;
      $('[data-dv-hps]', M).innerHTML = (d.hp || []).map(function (h) { return el('div', 'pims-item-window__hp', {}, el('b', 'pims-item-window__hp-name', {}, h[0]) + el('span', 'pims-item-window__hp-text pims-text-card', {}, h[1])); }).join('');
      var z = DZN[d.n];
      $('[data-dv-zones]', M).innerHTML = z ? z.map(function (g) { return sec(g[0], el('ul', 'pims-item-window__list pims-text-body', {}, g[1].map(function (x) { return el('li', 'pims-item-window__item pims-item-window__item_dash', {}, x); }).join(''))); }).join('') : '';
      $('[data-dv-zone-note]', M).hidden = !z; $('[data-dv-tabs] [data-t=zone]', M).hidden = !z;
      tab('price');
      var md = d.m.day ? 'day' : 'hour', rent = $('[data-dv-rent]', M);
      rent.href = tg('Здравствуйте! ' + FT[md].replace('%s', d.n)); $('[data-dv-rent-day]', rent).hidden = md !== 'day'; $('[data-dv-rent-hour]', rent).hidden = md === 'day';
      var buy = $('[data-dv-buy]', M); buy.hidden = !DBUY[d.n];
      if (DBUY[d.n]) { buy.href = tg('Здравствуйте! Хочу купить ' + d.n + '. Расскажите об условиях покупки и рассрочки.'); $('[data-dv-buy-name]', buy).textContent = d.n; }
      typo(M);
      others(); P.modal.open(M); $('.pims-item-window__body', M).scrollTop = 0;
      cur = k; var sd = $('[data-dv-share-done]', M); if (sd) sd.hidden = true; setUrl(slug(k));
    };
    /* «Поделиться» (Артур, 16 дек.): ссылка — страница + #имя-аппарата; по ней окно открывается сразу; открытое окно ставит её в адрес, закрытое — убирает.
       На телефоне — системное меню «Отправить», на компьютере — ссылка в буфер и «Ссылка скопирована» (как в окне мастер-класса) */
    /* «Поделиться» (Артур, 16 дек.): ссылка — страница + #имя-аппарата; по ней окно открывается сразу; открытое окно ставит её в адрес, закрытое — убирает.
       На телефоне — системное меню «Отправить», на компьютере — ссылка в буфер и «Ссылка скопирована» (как в окне мастер-класса) */
    var cur=-1,slug=function(k){return DEVS[k].n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'a'+k};
    var byHash=function(){for(var k=0;k<DEVS.length;k++)if(DEVS[k]&&'#'+slug(k)===location.hash)return k;return -1};
    var setUrl=function(h){history.replaceState(history.state,'',location.pathname+location.search+(h?'#'+h:''))};
    new MutationObserver(function(){if(M.hidden&&byHash()>=0)setUrl('')}).observe(M,{attributes:true});
    /* «Ссылка скопирована» — только если ссылка правда в буфере; буфер не дали — запасной способ, как в окне мастер-класса (проверка 16 дек.) */
    M.addEventListener('click',function(e){
      if(!e.target.closest('[data-dv-share]'))return;
      var u=location.href.split('#')[0]+'#'+slug(cur),s=$('[data-dv-share-done]',M);
      if(navigator.share&&matchMedia('(pointer:coarse)').matches)return navigator.share({title:DEVS[cur].n,url:u}).catch(function(){});
      var ok=function(){s.hidden=false;setTimeout(function(){s.hidden=true},2000)};
      var fb=function(){var a=document.createElement('textarea');a.value=u;M.appendChild(a);a.select();try{if(document.execCommand('copy'))ok()}catch(x){}a.remove()};
      if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,fb);else fb();
    });
    var fromHash=function(){var k=byHash();if(k>=0&&M.hidden)openDev(k)};
    window.addEventListener('hashchange',fromHash);
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fromHash);else fromHash();
    $('#dvBd', M).addEventListener('click', function (e) { var b = e.target.closest('[data-dv-tabs] [data-t]'); if (b) tab(b.dataset.t); });
    gal.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) { go(mi + +b.dataset.m); return; } var t = e.target.closest('[data-mi]'); if (t) go(+t.dataset.mi); });
    /* кнопки аппарата в любом блоке; ссылки внутри карточки («Арендовать»), переключатель манипул и слайдер «В одном пространстве» — не открывают */
    document.addEventListener('click', function (e) {
      if (!e.target.closest || e.target.closest('a, [data-msw]')) return;
      var b = e.target.closest('[data-dev]'); if (!b || b.closest('[data-way-slider]')) return;
      openDev(+b.dataset.dev);
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target; if (!t.matches || !t.matches('[data-dev]:not(a):not(button)')) return;
      if (e.key === 'Enter' || (e.key === ' ' && t.matches('[role=button]'))) { e.preventDefault(); openDev(+t.dataset.dev); }
    });
    window.pimsDev = { list: DEVS, open: openDev, tg: tg };
  }
