  /* окно мастер-класса (#mkModal) страницы «Мастер-классы»: галерея, метки, название, вкладки «Программа», «Стоимость», «Как проходит», «Как записаться», панель менеджера.
     На сайте окно строит скрипт страницы; здесь каркас окна — разметка блока, содержимое рисует этот скрипт. Данные (MK, TYPES, GAL) и тексты — как в скрипте страницы сайта.
     Открывается из любого блока: [data-mkd="<число>"][data-mkmo="<номер месяца>"] — «Подробнее» в карточке расписания (и щелчок по самой карточке .pims-mk-card);
     [data-mk-next] — плитка «Ближайший» на обложке (data-d, data-m; без них — ближайший мастер-класс). «Внести предоплату» — [data-call], его ловит окно звонка.
     Другим блокам — window.pimsMK = { list, up, past, open(i), openDate(d, m), tg(x), remind(x) }.
     Ссылка мастер-класса — /master-klassy#<pimsUI.mkslug(t, день, месяц)>: окно открывается сразу; открытое окно ставит свою ссылку в адрес, закрытое — убирает. «Поделиться» — [data-mk-share].
     Разметка, которую рисует скрипт, собирается через el(): каждый класс — отдельной строкой, чтобы сборщик взял его стили в блок. Пометки прототипа (.pm) на сайт не идут. */
  var M = root.querySelector('#mkModal');
  if (M && !window.pimsMK) {
    /* блок — из обёртки записи в body, как на сайте: на странице с наплывом обёртки блоков получают свой слой (z-index), и окно оказалось бы под шапкой; в редакторе — на месте */
    var all = document.getElementById('allrecords');
    if (!(all && all.getAttribute('data-tilda-mode') === 'edit')) document.body.appendChild(root);
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var TG = 'https://t.me/marina_pims';
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var attr = function (v) { return (v == null ? '' : String(v)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var el = function (t, cls, at, inner) {
      var s = '<' + t + (cls ? ' class="' + cls + '"' : '');
      for (var k in at || {}) s += ' ' + k + (at[k] === true ? '' : '="' + attr(at[k]) + '"');
      return s + '>' + (t === 'img' ? '' : (inner || '') + '</' + t + '>');
    };
    /* значки сайта — внутрь svg (в Тильде нет общего спрайта), как делает сборщик со значками разметки */
    var ICO = {
      'chev-l': ['7.6 5.1 7.8 13.8', '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m14.5 6-6 6 6 6"/>'],
      'chev-r': ['8.6 5.1 7.8 13.8', '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/>'],
      cert: ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 9h10M7 12.5h6"/><circle cx="16.5" cy="17.5" r="2.5"/><path d="m15.3 19.6-.8 2.9 2-1 2 1-.8-2.9"/></g>'],
      tg: ['0 0 24 24', '<path fill="currentColor" d="M21.5 4.3 2.9 11.4c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.4 4.8 3.5c.6.4 1.4.1 1.6-.6l3-15.6c.2-.9-.7-1.6-1.5-1.3zm-4 4.1-7.7 6.9-.3 3-1.3-4 9-6.2c.3-.2.6.1.3.3z"/>'],
      phone: ['0 0 24 24', '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M6.6 3.5h3l1.6 4.4-2 1.3a11.5 11.5 0 0 0 5.6 5.6l1.3-2 4.4 1.6v3a2 2 0 0 1-2.1 2A16.6 16.6 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1z"/>']
    };
    var ico = function (n, cls) { return el('svg', cls, { 'aria-hidden': 'true', viewBox: ICO[n][0] }, ICO[n][1]); };

    /* данные — как в скрипте страницы сайта; прошедший — по настоящей дате */
var TYPES={
  inmode:{grp:"InMode",forw:"Для врачей, которые хотят начать работать на InMode или уже работают, но не уверены в параметрах. Уходите с поставленной рукой и протоколами, которые можно применять на следующий день.",
    learn:["как подбирать глубину и энергию под тип кожи и зону","как сочетать Morpheus8 и Lumecca и в каком порядке","как подготовить пациента и вести его после процедуры","что делать, если реакция пошла не по плану"],
    model:[["Lumecca","7 500 ₽"],["Morpheus8, лицо","23 000 ₽"],["Morpheus8, тело","26 000 ₽"]],nomodel:"10 000 ₽"},
  volint:{grp:"Volnewmer",forw:"Новый аппарат монополярного RF-лифтинга в парке ПИМС. Покажем, как начать работать на Volnewmer через аренду — без покупки аппарата. Интенсив — несколько встреч: теория, практика и индивидуальная постановка руки.",
    learn:["возможности аппарата и протоколы","результаты пациентов","экономику процедуры"],
    model:[["Работа спикера","5 000 ₽"],["Импульс, не менее 200","95 ₽"],["Электрод","800 ₽"]],nomodel:"10 000 ₽"},
  vol:{grp:"Volnewmer",forw:"Монополярный RF-лифтинг лица и тела на новом аппарате в парке ПИМС — от показаний и подбора пациента до работы на своей модели.",sample:true,
    learn:["показания, противопоказания и подбор пациента","протоколы для лица и тела","подбор импульсов и электродов","ведение пациента после процедуры"],
    model:[["Работа спикера","5 000 ₽"],["Импульс, не менее 200","95 ₽"],["Электрод","800 ₽"]],nomodel:"10 000 ₽"},
  smas:{grp:"SMAS",forw:"SMAS-лифтинг лица и тела на трёх аппаратах: Ultraformer III, Ultraformer MPT и BeeLift. Разберём, чем они отличаются и какой выбрать под задачу.",sample:true,
    learn:["показания, противопоказания и подбор пациента","насадки и глубина под зону","чем отличаются Ultraformer III, MPT и BeeLift","ведение пациента после процедуры"],
    model:[["Ultraformer III","5 000 ₽ + 25 ₽ за линию"],["Ultraformer MPT","5 000 ₽ + 40 ₽ за линию"],["BeeLift","5 000 ₽ + 14 ₽ за линию"]],nomodel:"10 000 ₽"},
  inj:{grp:"Инъекции",pre:true,forw:"Мастер-класс по препаратам: протоколы, сочетания и практика на моделях. Проходит под закупку препарата.",sample:true,
    learn:["показания и подбор пациента","техники введения","сочетание с аппаратными процедурами","ведение пациента после процедуры"],buy:"Под закупку препарата"},
  thr:{grp:"Нити",forw:"Нитевой лифтинг на нитях Gruzdev Trend и методика Triple face lift. Для врача участие — при закупке двух упаковок нитей GT.",sample:true,
    rows:[["Для врача","0 ₽<small>при закупке нитей</small>","Условие участия — закупка двух упаковок нитей Gruzdev Trend (GT)."],["Модель","нити GT + 6 000 ₽","Себестоимость нитей GT и 6 000 ₽ за расходники."],["Показательная модель","нити GT + 21 000 ₽","Себестоимость нитей GT, 6 000 ₽ за расходники и 15 000 ₽."],["Triple face lift для модели","170 000 ₽","Методика Triple face lift."]],
    learn:["выбор нитей под задачу","разметка и техника установки","сочетание с SMAS и RF","ведение пациента после процедуры"],buy:"При покупке двух упаковок нитей Gruzdev Trend обучение — в подарок"},
  ind:{grp:"Volnewmer",forw:"Один на один со спикером и вашей моделью — в спокойном темпе, без группы.",sample:true,
    learn:["разбор ваших задач и пациентов","подбор параметров под вашу модель","техника работы на всех зонах"],solo:"10 000 ₽ + 95 ₽ за импульс"}
};
var MK=[
  {d:3,m:"ноя",w:"вт",t:"Morpheus8 + Lumecca",p:"Игольчатый RF-лифтинг и фотоомоложение",f:"Теория и практика",sp:["kolke"],type:"inmode",cat:"inmode"},
  {d:6,m:"ноя",w:"пт",t:"Volnewmer",p:"Монополярный RF-лифтинг лица и тела",f:"Теория и практика",tag:"Новинка",sp:["ponomareva"],type:"vol",cat:"vol"},
  {d:12,m:"ноя",w:"чт",t:"Полимолочная кислота и пилинг Exo-Clarity",p:"Коллагеностимуляция и пилинг с ПДРН и экзосомами",f:"Под закупку препарата",n:"Полимолочная кислота и пилинг Exo-Clarity System",sp:["anganova"],type:"inj",cat:"inj"},
  {d:13,m:"ноя",w:"пт",t:"Ultraformer III и BeeLift",p:"SMAS-лифтинг лица и тела",f:"Теория и практика",n:"SMAS-лифтинг: Ultraformer III и BeeLift",sp:["ponomareva"],type:"smas",cat:"smas"},
  {d:17,m:"ноя",w:"вт",t:"Нитевой лифтинг",p:"Нити Gruzdev Trend и методика Triple face lift",f:"Под закупку нитей",n:"Нитевой лифтинг: нити Gruzdev Trend и Triple face lift",sp:["abaev"],type:"thr",cat:"inj"},
  {d:19,m:"ноя",w:"чт",t:"Постановка руки на Volnewmer",p:"Индивидуальная постановка руки со спикером",f:"Постановка руки",tag:"Новинка",n:"Индивидуальная постановка руки: Volnewmer",ps:"Монополярный RF-лифтинг — один на один со спикером",sp:["kolke"],type:"ind",cat:"vol"},
  {d:23,m:"ноя",w:"пн",t:"Morpheus8 + Lumecca",p:"Игольчатый RF-лифтинг и фотоомоложение",f:"Теория и практика",sp:["ponomareva"],type:"inmode",cat:"inmode"},
  {d:30,m:"ноя",w:"пн",t:"Интенсив по Volnewmer",p:"Интенсив: протоколы, практика и экономика процедуры",f:"Интенсив",tag:"Новинка",n:"Интенсив по Volnewmer",ps:"Протоколы, практика на моделях и экономика процедуры",sp:["kolke"],type:"volint",cat:"vol"},
  {d:4,m:"окт",w:"вс",t:"Постановка руки на Morpheus8 + Lumecca",p:"Индивидуальная постановка руки со спикером",f:"Постановка руки",n:"Индивидуальная постановка руки: Morpheus8 + Lumecca",ps:"Игольчатый RF-лифтинг и фотоомоложение — один на один со спикером",sp:["kuzovleva"],type:"indm",cat:"inmode"},
  {d:6,m:"окт",w:"вт",t:"Morpheus8 + Lumecca",p:"Игольчатый RF-лифтинг и фотоомоложение",f:"Теория и практика",sp:["kolke"],type:"inmode",cat:"inmode"},
  {d:8,m:"окт",w:"чт",t:"Volnewmer",p:"Монополярный RF-лифтинг лица и тела",f:"Теория и практика",sp:["ponomareva"],type:"vol",cat:"vol"},
  {d:12,m:"окт",w:"пн",t:"Juvelook и Lenisna",p:"Инъекционные коллагеностимуляторы",f:"Под закупку препарата",sp:["svyatogor"],type:"inj",cat:"inj"},
  {d:15,m:"окт",w:"чт",t:"Нити Gruzdev Trend",p:"Экспертный курс по нитевому лифтингу",f:"Под закупку нитей",n:"Экспертный курс по нитям Gruzdev Trend",sp:["kodyakov"],type:"gt",cat:"inj"},
  {d:22,m:"окт",w:"чт",t:"Volnewmer",p:"Монополярный RF-лифтинг лица и тела",f:"Теория и практика",sp:["kolke"],type:"vol",cat:"vol"},
  {d:27,m:"окт",w:"вт",t:"Morpheus8 + Lumecca",p:"Игольчатый RF-лифтинг и фотоомоложение",f:"Теория и практика",sp:["ponomareva"],type:"inmode",cat:"inmode"}
];
var MN={"янв":"1","фев":"2","мар":"3","апр":"4","май":"5","июн":"6","июл":"7","авг":"8","сен":"9","окт":"10","ноя":"11","дек":"12"},WD={"пн":"понедельник","вт":"вторник","ср":"среда","чт":"четверг","пт":"пятница","сб":"суббота","вс":"воскресенье"};
var MF={"янв":"января","фев":"февраля","мар":"марта","апр":"апреля","май":"мая","июн":"июня","июл":"июля","авг":"августа","сен":"сентября","окт":"октября","ноя":"ноября","дек":"декабря"};
TYPES.indm=Object.assign({},TYPES.ind,{grp:"InMode",solo:"по запросу"});
TYPES.gt=Object.assign({},TYPES.thr,{forw:"Экспертный курс по нитям Gruzdev Trend. Проходит под закупку.",rows:null});
/* прошедшие — по настоящей дате (начало сегодняшнего дня), как в расписании (mk-schedule) и на сайте */
var TODAY=new Date();TODAY.setHours(0,0,0,0);
/* MK выше — архив до декабря 2026 (в коде); всё новое — из каталога Тильды (модуль mkdata, раздел «Мастер-классы»): пришёл каталог — архив + каталог */
var ARCH=MK,UP=[],PAST=[];
var setList=function(a){MK=a;MK.forEach(function(x,i){x.i=i;x.dt=new Date(x.y||2026,+MN[x.m]-1,x.d);x.past=x.dt<TODAY});
  UP=MK.filter(function(x){return !x.past}).sort(function(a,b){return a.dt-b.dt});
  PAST=MK.filter(function(x){return x.past}).sort(function(a,b){return b.dt-a.dt})};
setList(ARCH.slice());
    /* фото окна по типу мастер-класса: [—, подпись, файл] */
var GAL={inmode:[["","Практика на Morpheus8","media/mkc2-inmode.jpg"],["","Теория со спикером","media/bt-theory.jpg"],["","Группа врачей","media/gl-group2.jpg"]],
 vol:[["","Практика на Volnewmer","media/mkc2-vol.jpg"],["","Теория со спикером","media/bt-theory.jpg"],["","Практика на модели","media/bt-practice2.jpg"],["","Практика на модели","media/st-learn.jpg"]],
 smas:[["","SMAS-лифтинг","media/mkc2-smas.jpg"],["","Теория со спикером","media/bt-theory.jpg"]],
 inj:[["","Препараты","media/mkc2-inj.jpg"],["","Теория со спикером","media/bt-theory.jpg"]],
 thr:[["","Нитевой лифтинг","media/mkc2-thr.jpg"],["","Теория со спикером","media/bt-theory.jpg"]],
 hand:[["","Постановка руки","media/mkc2-hand.jpg"],["","Практика на модели","media/mk-model.jpg"]]};
GAL.volint=GAL.vol;GAL.ind=GAL.vol;GAL.indm=GAL.inmode;GAL.gt=GAL.thr;
    var WDS = { 'пн': 'пн', 'вт': 'вт', 'ср': 'ср', 'чт': 'чт', 'пт': 'пт', 'сб': 'сб', 'вс': 'вс' };
    var NM = { 1: 'янв', 2: 'фев', 3: 'мар', 4: 'апр', 5: 'май', 6: 'июн', 7: 'июл', 8: 'авг', 9: 'сен', 10: 'окт', 11: 'ноя', 12: 'дек' };
    var tgText = function (x) { return TG + '?text=' + encodeURIComponent('Здравствуйте! Хочу записаться на мастер-класс «' + (x.n || x.t) + '» ' + x.d + ' ' + MF[x.m] + '.'); };
    var remText = function (x) { return TG + '?text=' + encodeURIComponent('Здравствуйте! Хочу на следующий мастер-класс «' + (x.n || x.t) + '». Напишите, пожалуйста, когда будет дата.'); };

    /* галерея */
    var MEDIA = GAL.inmode, mI = 0, gal = $('#mkL', M);
    var mediaGo = function (i) {
      mI = (i + MEDIA.length) % MEDIA.length; var m = MEDIA[mI], im = $('.pims-item-window__photo', gal);
      im.src = m[2]; im.alt = m[1]; $('.pims-item-window__caption', gal).textContent = m[1]; $('.pims-item-window__count', gal).textContent = (mI + 1) + ' / ' + MEDIA.length;
      $$('.pims-item-window__thumb', gal).forEach(function (b, k) { var on = k === mI; b.classList.toggle('pims-item-window__thumb_on', on); b.setAttribute('aria-pressed', on); });
    };
    var arrow = function (d) { return el('button', 'pims-btn pims-btn_shape_round pims-btn_color_soft', { type: 'button', 'data-m': d, 'data-pims-gallery-step': d, 'aria-label': d < 0 ? 'Предыдущее фото' : 'Следующее фото' }, ico(d < 0 ? 'chev-l' : 'chev-r', 'pims-icon pims-btn__icon')); };

    /* куски окна */
    var chip = function (cls, t) { return el('span', cls, {}, t); };
    var tags = function (x) { return chip('pims-chip pims-chip_color_dark', x.f) + (x.tag ? chip('pims-chip pims-chip_color_lime', x.tag) : ''); };
    var kv = function (r) { return el('div', 'pims-kv', {}, el('span', 'pims-kv__label', {}, r[0]) + el('b', 'pims-kv__value', {}, r[1])); };
    var kvrow = function (name, price, text, extra) {
      return el('div', 'pims-item-window__price', {}, el('div', 'pims-kv', {}, el('span', 'pims-kv__label pims-item-window__price-name', {}, name) + el('b', 'pims-kv__value', {}, price)) +
        (text ? el('p', 'pims-item-window__text pims-text-card', {}, text) : '') + (extra || ''));
    };
    var sec = function (h, c) { return el('div', 'pims-item-window__sec', {}, el('h3', 'pims-item-window__sec-title pims-text-eyebrow', {}, h) + c); };
    var li = function (t) { return el('li', 'pims-item-window__item', {}, t); };
    var result = function (i, t, s) {
      return el('div', 'pims-item-window__result', {}, el('span', 'pims-item-window__result-icon', {}, ico(i, 'pims-icon')) +
        el('span', 0, {}, el('b', 'pims-item-window__result-title', {}, t) + el('span', 'pims-item-window__result-text pims-text-card', {}, s)));
    };
    var DAY = [['10:00–13:00', 'Теория&nbsp;— все врачи вместе со&nbsp;спикером: технология, показания и&nbsp;противопоказания, параметры, разбор случаев.'], ['13:00', 'Кофе и&nbsp;лёгкий обед.'],
      ['13:30–21:00', 'Практика. У&nbsp;каждого врача свой час и&nbsp;своя модель, спикер рядом и&nbsp;подсказывает параметры и&nbsp;технику. Врачи без модели смотрят и&nbsp;задают вопросы.']];

    var others = function () { document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); }); };
    var last = [-1, 0];
    var openMK = function (i) {
      var x = MK[i]; if (!x) return;
      if (last[0] === i && !M.hidden && Date.now() - last[1] < 400) return;   /* одно нажатие — одно открытие (если карточку «нажал» и другой скрипт) */
      last = [i, Date.now()];
      var T = TYPES[x.type] || TYPES.inmode;
      var gl = GAL[x.cv] || GAL[x.type] || GAL.inmode;   /* галерея — по обложке (направлению), иначе по типу */
      MEDIA = x.img ? [['', x.n || x.t, x.img]].concat(gl) : gl;
      var one = MEDIA.length < 2 ? { hidden: true } : {};
      gal.innerHTML = el('div', 'pims-item-window__main', {}, el('img', 'pims-item-window__photo', { alt: null, 'data-pims-gallery-photo': true }) + el('span', 'pims-chip pims-item-window__caption') +
        el('div', 'pims-item-window__nav', one, el('span', 'pims-chip pims-item-window__count') + arrow(-1) + arrow(1)) +
        el('div', 'pims-item-window__thumbs', one, MEDIA.map(function (m, k) {
          return el('button', 'pims-item-window__thumb', { type: 'button', 'data-mi': k, 'data-pims-gallery-thumb': true, 'aria-label': m[1] }, el('img', 'pims-item-window__thumb-img', { src: m[2], alt: null }));
        }).join('')));
      mediaGo(0);
      $('#mkHd', M).innerHTML = el('div', 'pims-item-window__tags', {}, (x.past ? chip('pims-chip pims-chip_color_grey', 'Прошёл') : '') + tags(x)) +
        el('h2', 'pims-item-window__title pims-text-h3-lg', { id: 'mkTitle' }, esc(x.n || x.t)) +
        el('p', 'pims-item-window__lead pims-text-body', {}, x.lead || (T.pre ? x.p + '. ' + T.forw : T.forw)) +
        el('p', 'pims-item-window__date', {}, x.d + '&nbsp;' + MF[x.m] + ', ' + WDS[x.w] + ' · ' + esc(x.time || '10:00'));
      var pr;
      if (T.model) pr = kvrow('С&nbsp;вашей моделью', '0&nbsp;₽', 'Модель платит только за&nbsp;свою процедуру:', el('div', 'pims-item-window__subprices', {}, T.model.map(kv).join(''))) +
        kvrow('Без модели', T.nomodel, 'Слушаете теорию и&nbsp;смотрите, как коллеги работают со&nbsp;своими моделями.');
      else if (T.rows) pr = T.rows.map(function (r) { return kvrow(r[0], r[1], r[2] || ''); }).join('');
      else if (T.solo) pr = kvrow('Постановка руки', T.solo, 'Один на&nbsp;один со&nbsp;спикером и&nbsp;вашей моделью.');
      else pr = kvrow(x.f || 'Под закупку', '0&nbsp;₽', 'Участие без оплаты&nbsp;— при закупке ' + (/нит/.test(x.f) ? 'нитей' : 'препарата') + ' у&nbsp;ПИМС. ' + (/Под закупку/.test(T.buy) ? 'Объём закупки подскажет менеджер.' : T.buy + '.'));
      var prepay = x.past ? '' : kvrow('Предоплата при записи', '5&nbsp;000&nbsp;₽', 'Вносит врач, а&nbsp;не&nbsp;модель,&nbsp;— она бронирует за&nbsp;вами место на&nbsp;мастер‑классе. На&nbsp;следующий день менеджер свяжется и&nbsp;уточнит детали.',
        el('div', 'pims-item-window__prepay', {}, el('button', 'pims-btn pims-btn_size_md pims-btn_color_outline', { type: 'button', 'data-call': true }, 'Внести предоплату')));
      var note = T.model ? el('p', 'pims-item-window__note pims-text-card', {}, 'Модель&nbsp;— ваш пациент или знакомый: на&nbsp;нём вы делаете процедуру под&nbsp;контролем спикера. У&nbsp;каждого врача на&nbsp;практике свой час и&nbsp;своя модель.') : '';
      var dayH = T.solo ? el('p', 'pims-item-window__text pims-text-body', {}, 'Время согласуете с&nbsp;менеджером. Спикер работает только с&nbsp;вами и&nbsp;вашей моделью&nbsp;— без группы, в&nbsp;спокойном темпе.') :
        el('ol', 'pims-item-window__timeline', {}, DAY.map(function (r) { return el('li', 'pims-item-window__step', {}, el('b', 'pims-item-window__time', {}, r[0]) + el('span', 'pims-text-card', {}, r[1])); }).join(''));
      var resH = el('div', 'pims-item-window__results', {}, result('cert', 'Сертификат ПИМС', 'о&nbsp;прохождении мастер‑класса') + result('tg', 'Чат&nbsp;со&nbsp;спикерами', 'вопросы спикерам после&nbsp;обучения'));
      var progH = sec('Что разберём', el('ul', 'pims-item-window__list pims-text-body', {}, T.learn.map(function (t) { return el('li', 'pims-item-window__item pims-item-window__item_dash', {}, t); }).join(''))) + sec('Что получите', resH);
      var stepsH = el('ol', 'pims-item-window__steps pims-text-body', {}, li('Напишите менеджеру, на&nbsp;какой мастер‑класс и&nbsp;дату хотите.') +
        li('Скажите, придёте&nbsp;ли с&nbsp;моделью и&nbsp;на&nbsp;какую процедуру,&nbsp;— менеджер подберёт вам час на&nbsp;практике. Модель приходит к&nbsp;своему времени.') +
        li('Внесите предоплату 5&nbsp;000&nbsp;₽&nbsp;— она забронирует за&nbsp;вами место. На&nbsp;следующий день менеджер свяжется и&nbsp;уточнит детали.'));
      var TB = [['prog', 'Программа', progH], ['price', 'Стоимость', el('div', 'pims-item-window__prices', {}, pr + prepay) + note],
        ['day', 'Как проходит', sec(T.solo ? 'Как проходит' : 'Расписание дня', dayH) + sec('Что взять с&nbsp;собой', el('p', 'pims-item-window__text pims-text-body', {}, 'Медицинский костюм и&nbsp;сменную обувь.'))],
        ['rec', 'Как записаться', stepsH]];
      $('#mkBd', M).innerHTML = el('div', 'pims-tabs pims-tabs_track pims-item-window__tablist', { role: 'tablist', 'aria-label': 'О мастер-классе', 'data-pims-tabs': true }, TB.map(function (t, k) {
        return el('button', k === 0 ? 'pims-tabs__tab pims-tabs__tab_selected' : 'pims-tabs__tab', { type: 'button', role: 'tab', 'aria-selected': String(k === 0), 'data-t': t[0] }, t[1]);
      }).join('')) + TB.map(function (t, k) { return el('div', 'pims-item-window__pane', k === 0 ? { role: 'tabpanel', 'data-p': t[0] } : { role: 'tabpanel', 'data-p': t[0], hidden: true }, t[2]); }).join('');
      $('#mkAct', M).innerHTML = el('div', 'pims-person pims-item-window__manager', {}, el('span', 'pims-person__avatar', {}, el('img', 'pims-person__photo', { src: 'media/av-marina.jpg', alt: null })) +
          el('span', 'pims-person__text', {}, el('b', 'pims-person__name', {}, 'Марина, менеджер ПИМС') + el('span', 'pims-person__role', {}, x.past ? 'напомнит, когда тема снова будет в&nbsp;расписании' : 'запишет вас на&nbsp;мастер‑класс'))) +
        el('div', 'pims-item-window__actions', {}, (x.past ? el('a', 'pims-btn pims-btn_color_red pims-item-window__main-btn', { href: remText(x), target: '_blank', rel: 'noopener' }, 'Напомнить о&nbsp;следующей дате') :
          el('a', 'pims-btn pims-btn_color_red pims-item-window__main-btn', { href: tgText(x), target: '_blank', rel: 'noopener' }, ico('tg', 'pims-icon pims-btn__icon') + 'Записаться')) +
          el('a', 'pims-btn pims-btn_color_ghost pims-item-window__call', { href: 'tel:+79811707828' }, ico('phone', 'pims-icon pims-btn__icon') + el('span', 'pims-item-window__call-label', {}, 'Позвонить')) +
          (!x.past ? el('button', 'pims-btn pims-btn_color_ghost pims-item-window__bar-prepay', { type: 'button', 'data-call': true }, 'Внести предоплату') : ''));
      P.run(M);   /* вкладки построены заново: затухание у края ряда (модуль tabs); галерея — пролистывание и свайп (gallery, --pims-gallery-time:, --pims-easing:) */
      others(); P.modal.open(M);
      $('.pims-item-window__body', M).scrollTop = 0;
      cur = x; var sh = $('[data-mk-share-done]', M); if (sh) sh.hidden = true; setUrl(slugOf(x));
    };
    /* ссылка мастер-класса (модуль mkslug): страница с #адресом — окно этого мастер-класса открывается сразу (и при смене адреса);
       открыли окно — адрес страницы становится ссылкой мастер-класса, закрыли — без #. Адрес — из короткого названия t и даты, как на сайте */
    var cur = null;
    var slugOf = function (x) { return P.mkslug(x.t, x.d, +MN[x.m]); };
    var bySlug = function (h) {
      h = String(h || '').replace(/^#/, ''); try { h = decodeURIComponent(h); } catch (e) {}
      var dm = P.mkslugDate(h); if (!dm) return null;
      var a = MK.filter(function (x) { return slugOf(x) === h; }); if (a.length) return a[0];
      a = MK.filter(function (x) { return x.d === dm[0] && +MN[x.m] === dm[1]; }); return a.length === 1 ? a[0] : null;   /* название поменяли — старая ссылка находит мастер-класс по дате */
    };
    var setUrl = function (h) { if (history.replaceState) history.replaceState(history.state, '', location.pathname + location.search + (h ? '#' + h : '')); };
    var fromHash = function () { var x = bySlug(location.hash); if (x && !(cur === x && !M.hidden)) openMK(x.i); };
    new MutationObserver(function () { if (M.hidden && bySlug(location.hash)) setUrl(''); }).observe(M, { attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('hashchange', fromHash);
    /* «Поделиться»: на телефоне — системное меню «Отправить», на компьютере — ссылка в буфер и «Ссылка скопирована» (текст — в разметке окна) */
    M.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mk-share]'); if (!b || !cur) return;
      var url = location.origin + location.pathname + location.search + '#' + slugOf(cur), s = $('[data-mk-share-done]', M);
      if (navigator.share && window.matchMedia('(pointer:coarse)').matches) { navigator.share({ title: cur.n || cur.t, url: url }).catch(function () {}); return; }
      var done = function () { if (!s) return; s.hidden = false; clearTimeout(M.pimsShareT); M.pimsShareT = setTimeout(function () { s.hidden = true; }, 2000); };
      var fb = function () { var a = document.createElement('textarea'); a.value = url; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0;pointer-events:none'; M.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (x) {} a.remove(); b.focus(); done(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fb); else fb();
    });
    var openDate = function (d, m) { var x = MK.filter(function (y) { return y.d === d && y.m === NM[m]; })[0]; if (x) openMK(x.i); };

    gal.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) { mediaGo(mI + +b.dataset.m); return; } var t = e.target.closest('[data-mi]'); if (t) mediaGo(+t.dataset.mi); });
    $('#mkBd', M).addEventListener('click', function (e) {
      var b = e.target.closest('[data-pims-tabs] [role=tab]'); if (!b) return;
      $$('[role=tab]', b.parentNode).forEach(function (x) { var on = x === b; x.classList.toggle('pims-tabs__tab_selected', on); x.setAttribute('aria-selected', on); });
      $$('.pims-item-window__pane', M).forEach(function (p) { p.hidden = p.dataset.p !== b.dataset.t; });
    });
    /* кнопки окна в любом блоке; ловим на погружении — плитка обложки (ссылка на #schedule) не уводит к расписанию */
    document.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      var b = e.target.closest('[data-mkd]');
      if (b) { e.preventDefault(); openDate(+b.dataset.mkd, +b.dataset.mkmo); return; }
      var n = e.target.closest('[data-mk-next]');
      if (n) {   /* ближайших нет — плитка ведёт к расписанию («Новые даты скоро») обычной ссылкой */
        if (n.dataset.d && n.dataset.m) { e.preventDefault(); openDate(+n.dataset.d, +n.dataset.m); } else if (UP[0]) { e.preventDefault(); openMK(UP[0].i); }
        return;
      }
      /* щелчок по карточке расписания (не по ссылке и не по кнопке) — как «Подробнее» */
      var c = e.target.closest('.pims-mk-card');
      if (c && !e.target.closest('a, button')) { var k = c.querySelector('[data-mkd]'); if (k) openDate(+k.dataset.mkd, +k.dataset.mkmo); }
    }, true);
    var api = window.pimsMK = { list: MK, up: UP, past: PAST, open: openMK, openDate: openDate, tg: tgText, remind: remText };
    var edit = all && all.getAttribute('data-tilda-mode') === 'edit';   /* в редакторе окно по адресу не открываем */
    if (!edit) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromHash); else fromHash(); }
    /* каталог: новые даты — в окно; ссылка мастер-класса из каталога открывается, как только он пришёл */
    /* фото окна по направлениям — из каталога (раздел «Мастер-классы — обложки»); без каталога — из GAL */
    if (P.mkCovers) P.mkCovers(function (c) { if (!c) return; for (var k in c) GAL[k] = c[k].map(function (g) { return ['', g[0], g[1]]; }); GAL.volint = GAL.vol; GAL.ind = GAL.vol; GAL.indm = GAL.inmode; GAL.gt = GAL.thr; });
    if (P.mkData) P.mkData(function (a) {
      if (!a || !a.length) return;
      setList(ARCH.concat(a.map(function (x) { return Object.assign({}, x, { m: NM[x.m], sp: [x.sp] }); })));
      api.list = MK; api.up = UP; api.past = PAST;
      if (!edit && M.hidden) fromHash();
    });
  }
