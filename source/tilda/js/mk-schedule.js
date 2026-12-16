  /* «Выберите мастер-класс»: расписание — данные и карточки как на сайте (скрипт страницы «Мастер-классов»). В разметке — готовые карточки (prerender), скрипт их перерисовывает:
     тема (вкладки с числом), «Ближайшие / Прошедшие» (меню из двух пунктов: Esc и щелчок мимо закрывают), «Показать ещё» (телефон — 4 карточки, ноутбук — 6, остальные — 8).
     «Подробнее» — ссылка мастер-класса (#адрес из модуля mkslug; data-mkd, data-mkmo — окно мастер-класса открывает его сразу, его ловит само окно); нажатие на карточку мимо кнопок — как «Подробнее».
     Прошедшие и ближайшие — по настоящей дате: прошедший уходит в «Прошедшие» (без записи, вместо даты «Прошёл»). Ближайших нет совсем — карточка «Новые даты скоро» (шаблон #schSoon), фильтр скрыт.
     Плитка «Ближайший» на обложке (data-mk-next) — первый предстоящий мастер-класс отсюда же: дата, название, картинка, ссылка мастер-класса и data-d / data-m для окна;
     ближайших нет — запасной вид из разметки (название — data-mk-soon, подпись [data-mk-next-soon] вместо [data-mk-next-when]), ссылка к расписанию.
     Разметка карточек — через el(): каждый класс отдельной строкой, чтобы сборщик взял его стили. */
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  var g = $('#schG'), fl = $('#schF'), mb = $('#schMore'), wb = $('#schS'), wm = $('#schSm');
  /* темы на телефоне листаются: правый край ряда гаснет, пока справа есть ещё темы (как у вкладок, pims-tabs_more) — видно, что ряд можно пролистать (Артур, 16 дек.) */
  if (fl) {
    var flMore = function () { fl.classList.toggle('pims-tabs_more', fl.scrollWidth - fl.clientWidth - fl.scrollLeft > 1); };
    fl.addEventListener('scroll', flMore, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(flMore).observe(fl);
    if (window.MutationObserver) new MutationObserver(flMore).observe(fl, { childList: true });
  }
  if (g && fl && mb && wb && wm) {
    var TG = 'https://t.me/marina_pims';
    var tg = function (t) { return TG + '?text=' + encodeURIComponent(t); };
    var attr = function (v) { return (v == null ? '' : String(v)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var el = function (t, cls, at, inner) {
      var s = '<' + t + (cls ? ' class="' + cls + '"' : '');
      for (var k in at || {}) s += ' ' + k + '="' + attr(at[k]) + '"';
      return s + '>' + (t === 'img' ? '' : (inner || '') + '</' + t + '>');
    };
    /* слова через дефис не разрываем */
    var nwh = function (t) { return t.replace(/(\S+-\S+)/g, function (m) { return el('span', 'nw', {}, m); }); };

    /* данные — как на сайте */
    var SPX = {ponomareva: ['Екатерина Пономарёва', 'Косметолог, дерматовенеролог'], kolke: ['Алёна Кольке', 'Пластический хирург, косметолог'], kuzovleva: ['Анна Кузовлева', 'Пластический хирург'], anganova: ['Оюна Анганова', 'Приглашённый спикер'], abaev: ['Заза Абаев', 'Косметолог, челюстно-лицевой хирург'], svyatogor: ['Алексей Святогор', 'Дерматовенеролог, косметолог'], kodyakov: ['Алексей Кодяков', 'Косметолог, хирург'], boyko: ['Наталья Бойко', 'Дерматовенеролог, косметолог']};
    var AV = {kolke: 'media/av2-kolke.jpg', ponomareva: 'media/av2-pono.jpg', kodyakov: 'media/av2-kodyakov.jpg', svyatogor: 'media/av2-svyatogor.jpg', boyko: 'media/av2-boyko.jpg', abaev: 'media/av2-abaev.jpg'};
    var COV = {inmode: ['RF-лифтинг и IPL', 'media/mkc2-inmode.jpg'], vol: ['Монополярный RF', 'media/mkc2-vol.jpg'], smas: ['SMAS-лифтинг', 'media/mkc2-smas.jpg'], inj: ['Препараты', 'media/mkc2-inj.jpg'], thr: ['Нити', 'media/mkc2-thr.jpg'], hand: ['Постановка руки', 'media/mkc2-hand.jpg']};
    /* плитка «Ближайший» на обложке: аппарат без фона */
    var CUT = {inmode: 'media/dv-inmode3.webp', vol: 'media/dv-vol2.webp', smas: 'media/dv-uf3.webp'};
    var CAT = [['all', 'Все'], ['inmode', 'InMode'], ['smas', 'SMAS-лифтинг'], ['vol', 'Volnewmer'], ['inj', 'Инъекции и нити']];
    var MG = ['', 'января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var L = [
      {d: 3, m: 11, w: 'вт', t: 'Morpheus8 + Lumecca', p: 'Игольчатый RF-лифтинг и фотоомоложение', f: 'Теория и практика', sp: 'kolke', cat: 'inmode', cv: 'inmode'},
      {d: 6, m: 11, w: 'пт', t: 'Volnewmer', p: 'Монополярный RF-лифтинг лица и тела', f: 'Теория и практика', sp: 'ponomareva', cat: 'vol', cv: 'vol'},
      {d: 12, m: 11, w: 'чт', t: 'Полимолочная кислота и пилинг Exo-Clarity', p: 'Коллагеностимуляция и пилинг с ПДРН и экзосомами', f: 'Под закупку препарата', sp: 'anganova', cat: 'inj', cv: 'inj'},
      {d: 13, m: 11, w: 'пт', t: 'Ultraformer III и BeeLift', p: 'SMAS-лифтинг лица и тела', f: 'Теория и практика', sp: 'ponomareva', cat: 'smas', cv: 'smas'},
      {d: 17, m: 11, w: 'вт', t: 'Нитевой лифтинг', p: 'Нити Gruzdev Trend и методика Triple face lift', f: 'Теория и практика', sp: 'abaev', cat: 'inj', cv: 'thr'},
      {d: 19, m: 11, w: 'чт', t: 'Постановка руки на Volnewmer', p: 'Индивидуально со спикером, в своём темпе', f: 'Постановка руки', sp: 'kolke', cat: 'vol', cv: 'hand'},
      {d: 23, m: 11, w: 'пн', t: 'Morpheus8 + Lumecca', p: 'Игольчатый RF-лифтинг и фотоомоложение', f: 'Теория и практика', sp: 'ponomareva', cat: 'inmode', cv: 'inmode'},
      {d: 30, m: 11, w: 'пн', t: 'Интенсив по Volnewmer', p: 'Протоколы, практика на моделях и экономика процедуры', f: 'Интенсив', sp: 'kolke', cat: 'vol', cv: 'vol'},
      {d: 4, m: 10, w: 'вс', t: 'Постановка руки на Morpheus8 + Lumecca', p: 'Индивидуально со спикером, в своём темпе', f: 'Постановка руки', sp: 'kuzovleva', cat: 'inmode', cv: 'hand'},
      {d: 6, m: 10, w: 'вт', t: 'Morpheus8 + Lumecca', p: 'Игольчатый RF-лифтинг и фотоомоложение', f: 'Теория и практика', sp: 'kolke', cat: 'inmode', cv: 'inmode'},
      {d: 8, m: 10, w: 'чт', t: 'Volnewmer', p: 'Монополярный RF-лифтинг лица и тела', f: 'Теория и практика', sp: 'ponomareva', cat: 'vol', cv: 'vol'},
      {d: 12, m: 10, w: 'пн', t: 'Juvelook и Lenisna', p: 'Инъекционные коллагеностимуляторы', f: 'Под закупку препарата', sp: 'svyatogor', cat: 'inj', cv: 'inj'},
      {d: 15, m: 10, w: 'чт', t: 'Нити Gruzdev Trend', p: 'Экспертный курс по нитевому лифтингу', f: 'Теория и практика', sp: 'kodyakov', cat: 'inj', cv: 'thr'},
      {d: 22, m: 10, w: 'чт', t: 'Volnewmer', p: 'Монополярный RF-лифтинг лица и тела', f: 'Теория и практика', sp: 'kolke', cat: 'vol', cv: 'vol'},
      {d: 27, m: 10, w: 'вт', t: 'Morpheus8 + Lumecca', p: 'Игольчатый RF-лифтинг и фотоомоложение', f: 'Теория и практика', sp: 'ponomareva', cat: 'inmode', cv: 'inmode'}
    ];
    /* L выше — архив до декабря 2026 (в коде). Всё новое — из каталога Тильды (модуль mkdata): раздел «Мастер-классы», один товар — одна дата.
       Пришёл каталог — архив + каталог, расписание и плитка «Ближайший» перерисовываются; каталог недоступен — только архив («Новые даты скоро»).
       Прошедшие — по настоящей дате (начало сегодняшнего дня); y — год, если не 2026 */
    var ARCH = L, UP = [], TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
    var setList = function (a) {
      L = a; L.forEach(function (x) { x.dt = new Date(x.y || 2026, x.m - 1, x.d); x.past = x.dt < TODAY; });
      UP = L.filter(function (x) { return !x.past; }).sort(function (a, b) { return a.dt - b.dt; });
    };
    setList(ARCH.slice());
    var two = function (n) { return n < 10 ? '0' + n : '' + n; };
    var spk = function (x) { return SPX[x.sp] || [x.spn || x.sp || 'Спикер ПИМС', 'Приглашённый спикер']; };
    var slug = function (x) { return P.mkslug ? P.mkslug(x.t, x.d, x.m) : 'schedule'; };
    var soon = $('#schSoon');

    var st = {c: 'all', s: 'up', all: false}, MQP = window.matchMedia('(max-width:760px)'), MQL = window.matchMedia('(min-width:1001px) and (max-width:1439px)');
    var lim = function () { return MQP.matches ? 4 : MQL.matches ? 6 : 8; };
    var list = function () { return L.filter(function (x) { return (st.s === 'past') === x.past && (st.c === 'all' || x.cat === st.c); }).sort(function (a, b) { return st.s === 'past' ? b.dt - a.dt : a.dt - b.dt; }); };
    var ini = function (n) { return n.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2); };
    var card = function (x) {
      var cv = COV[x.cv] || COV.inmode, s = spk(x), av = AV[x.sp], dm = x.d + ' ' + MG[x.m];
      var tags = x.tag ? el('span', 'pims-chip', {}, x.tag) : (/^Под закупку/.test(x.f) ? el('span', 'pims-chip', { title: 'Участие без оплаты — при закупке у ПИМС, условия в карточке' }, x.f) : '');
      var ac = x.past ? el('a', 'pims-btn pims-btn_size_md pims-btn_color_dark', { href: tg('Здравствуйте! Хочу на следующий мастер-класс «' + x.t + '». Напишите, когда будет дата.'), target: '_blank', rel: 'noopener' }, 'Напомнить о&nbsp;дате')
        : el('a', 'pims-btn pims-btn_size_md pims-btn_color_red', { href: tg('Здравствуйте! Хочу записаться на мастер-класс «' + x.t + '» ' + dm + '.'), target: '_blank', rel: 'noopener' }, 'Записаться') +
          el('a', 'pims-btn pims-btn_size_md pims-btn_color_outline', { href: '#' + slug(x), 'data-mkd': x.d, 'data-mkmo': x.m }, 'Подробнее');
      /* прошедший — вместо даты «Прошёл» */
      var date = x.past ? el('span', 'pims-mk-card__date' + ' ' + 'pims-mk-card__date_past', {}, el('span', 'pims-mk-card__weekday', {}, 'Прошёл'))
        : el('span', 'pims-mk-card__date', {}, el('b', 'pims-mk-card__day', {}, x.d + '.' + two(x.m)) + el('span', 'pims-mk-card__weekday', {}, x.w));
      return el('article', 'pims-mk-card', {},
        el('div', 'pims-mk-card__media', {}, el('img', 'pims-mk-card__photo', { src: x.img || cv[1], alt: x.t, loading: 'lazy' }) + (tags ? el('span', 'pims-mk-card__tags', {}, tags) : '') + date) +
        el('div', 'pims-mk-card__body', {}, el('h3', 'pims-mk-card__title pims-text-h3', {}, nwh(x.t)) + el('p', 'pims-mk-card__text pims-text-card', {}, nwh(x.p)) +
          el('div', 'pims-mk-card__speaker pims-person pims-person_size_sm', {}, el('span', 'pims-person__avatar', {}, av ? el('img', 'pims-person__photo', { src: av, alt: s[0], loading: 'lazy' }) : el('span', 'pims-person__initials', {}, ini(s[0]))) +
            el('span', 'pims-person__text', {}, el('b', 'pims-person__name', {}, s[0]) + el('span', 'pims-person__role', {}, s[1]))) +
          el('div', 'pims-mk-card__actions', {}, ac)));
    };
    var plural = function (n, f) { var a = n % 10, b = n % 100; return f[a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 1 : 2]; };
    var count = function (n) { return n + ' ' + (st.s === 'past' ? plural(n, ['прошедший', 'прошедших', 'прошедших']) : plural(n, ['мастер‑класс', 'мастер‑класса', 'мастер‑классов'])); };
    /* anim — карточки появляются плавно (смена темы или «Ближайшие / Прошедшие») */
    var draw = function (anim) {
      var a = list(), n = st.all ? a.length : Math.min(lim(), a.length), none = st.s === 'up' && !UP.length && !!soon;
      g.innerHTML = none ? soon.innerHTML : a.length ? a.slice(0, n).map(card).join('') : el('p', 'pims-mk-schedule__empty pims-text-body', {}, 'В этом месяце мастер‑классов по&nbsp;теме нет&nbsp;— напишите менеджеру, подскажем ближайшую дату.');
      fl.hidden = none;
      mb.parentNode.hidden = a.length <= n; mb.textContent = 'Показать ещё ' + (a.length - n);
      fl.innerHTML = CAT.map(function (c) {
        var k = L.filter(function (x) { return (st.s === 'past') === x.past && (c[0] === 'all' || x.cat === c[0]); }).length, on = c[0] === st.c;
        return el('button', on ? 'pims-tabs__tab pims-tabs__tab_selected' : 'pims-tabs__tab', { type: 'button', 'aria-pressed': on, 'data-c': c[0] }, c[1] + el('span', 'pims-tabs__count', {}, k));
      }).join('');
      $('#schN').textContent = count(a.length); $('#schSl').textContent = st.s === 'past' ? 'Прошедшие' : 'Ближайшие';
      $$('[data-s]', wm).forEach(function (b) { var on = b.getAttribute('data-s') === st.s; b.classList.toggle('pims-mk-schedule__option_selected', on); b.setAttribute('aria-checked', on); });
      if (anim) { g.classList.remove('pims-mk-schedule__grid_swap'); void g.offsetWidth; g.classList.add('pims-mk-schedule__grid_swap'); }
    };
    fl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.c = b.getAttribute('data-c'); st.all = false; draw(true); });
    /* «Ближайшие ▾»: маленькое меню из двух пунктов; Esc и щелчок мимо закрывают */
    var ww = wb.parentNode, opts = $$('[data-s]', wm);
    var wset = function (o) { wm.hidden = !o; wb.setAttribute('aria-expanded', o); ww.classList.toggle('pims-mk-schedule__when_open', o); if (o) (wm.querySelector('[aria-checked=true]') || opts[0]).focus(); };
    wb.addEventListener('click', function (e) { e.stopPropagation(); wset(wm.hidden); });
    wb.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); wset(true); } });
    wm.addEventListener('keydown', function (e) {
      var i = opts.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); opts[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); opts[opts.length - 1].focus(); }
    });
    ww.addEventListener('focusout', function (e) { if (!wm.hidden && !(e.relatedTarget && ww.contains(e.relatedTarget))) wset(false); });
    wm.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b) return; wset(false); wb.focus(); if (b.getAttribute('data-s') === st.s) return; st.s = b.getAttribute('data-s'); st.all = false; draw(true); });
    document.addEventListener('click', function (e) { if (!wm.hidden && !ww.contains(e.target)) wset(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !wm.hidden) { wset(false); wb.focus(); } });
    mb.addEventListener('click', function () { st.all = true; draw(); });
    [MQP, MQL].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', function () { draw(); }); });
    draw();
    /* нажатие на карточку мимо кнопок — как «Подробнее» */
    root.addEventListener('click', function (e) {
      var c = e.target.closest('.pims-mk-card');
      if (!c || e.target.closest('a, button')) return;
      var a = c.querySelector('[data-mk-more], [data-mkd]');
      if (a) a.click();
    });
    /* обложка: плитка «Ближайший» (компьютер, планшеты) и плашка на видео (телефон) — первый предстоящий мастер-класс: дата, название, картинка;
       data-d и data-m — для окна мастер-класса (его кнопки ловит само окно) */
    var nextTile = function () {
    var nx = UP[0];
    document.querySelectorAll('[data-mk-next]').forEach(function (c) {
      var d = c.querySelector('[data-mk-next-date]'), t = c.querySelector('[data-mk-next-title]'), im = c.querySelector('[data-mk-next-img]');
      var wn = c.querySelector('[data-mk-next-when]'), sn = c.querySelector('[data-mk-next-soon]');
      if (wn) wn.hidden = !nx; if (sn) sn.hidden = !!nx;
      if (!nx) {
        if (t) t.textContent = t.getAttribute('data-mk-soon');
        c.removeAttribute('data-d'); c.removeAttribute('data-m'); c.setAttribute('href', '#schedule');
        return;
      }
      if (d) d.textContent = nx.d + ' ' + MG[nx.m];
      if (t) t.textContent = nx.t;
      if (im) im.src = CUT[nx.cv] || (COV[nx.cv] || COV.inmode)[1];
      c.setAttribute('data-d', nx.d); c.setAttribute('data-m', nx.m); c.setAttribute('href', '#' + slug(nx));
    });
    };
    nextTile();
    if (P.mkData) P.mkData(function (a) { if (!a || !a.length) return; setList(ARCH.concat(a)); draw(); nextTile(); });
    /* обложки по направлениям — из каталога (раздел «Мастер-классы — обложки»); без каталога — из COV */
    if (P.mkCovers) P.mkCovers(function (c) { if (!c) return; for (var k in c) COV[k] = [(COV[k] || ['', ''])[0], c[k][0][1]]; draw(); nextTile(); });
  }
