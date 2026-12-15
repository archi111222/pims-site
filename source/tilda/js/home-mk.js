  /* «Ближайшие мастер-классы»: карточки — готовой разметкой (prerender #mkp, на день сборки), лента — модуль ribbon.
     Прошедшие — по настоящей дате: карточка с data-mk-date раньше сегодняшнего дня уходит; ближайших не осталось — карточка «Новые даты скоро» из шаблона #mkpSoon.
     «Подробнее» — ссылка мастер-класса (/master-klassy#адрес, окно откроется там сразу). Нажатие на карточку мимо кнопок — как «Подробнее» (data-mk-more) */
  var mkp = root.querySelector('#mkp'), soon = root.querySelector('#mkpSoon');
  if (mkp) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var gone = 0;
    mkp.querySelectorAll('[data-mk-date]').forEach(function (it) {
      var p = it.getAttribute('data-mk-date').split('-');
      if (new Date(+p[0], +p[1] - 1, +p[2]) < today) { it.remove(); gone++; }
    });
    if (gone && !mkp.querySelector('[data-mk-date]') && !mkp.querySelector('[data-mk-soon]') && soon) mkp.insertAdjacentHTML('afterbegin', soon.innerHTML);
    if (gone) { var rb = root.querySelector('[data-pims-ribbon]'); if (rb) rb.dispatchEvent(new Event('pims-ribbon-change')); }
  }
  /* даты из каталога Тильды (модуль mkdata, раздел «Мастер-классы»): три ближайших — карточками вместо «Новые даты скоро» и вместо вшитых при сборке.
     Каталог недоступен или ближайших нет — остаётся то, что в разметке. Разметка карточек — через el(): каждый класс отдельной строкой, чтобы сборщик взял его стили */
  if (mkp && P.mkData) P.mkData(function (a) { P.mkCovers(function (cov) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var up = (a || []).filter(function (x) { return new Date(x.y, x.m - 1, x.d) >= today; }).sort(function (x, y) { return new Date(x.y, x.m - 1, x.d) - new Date(y.y, y.m - 1, y.d); }).slice(0, 3);
    if (!up.length) return;
    var attr = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var el = function (t, cls, at, inner) {
      var h = '<' + t + (cls ? ' class="' + cls + '"' : '');
      for (var k in at || {}) h += ' ' + k + '="' + attr(at[k]) + '"';
      return h + '>' + (t === 'img' ? '' : (inner || '') + '</' + t + '>');
    };
    var nwh = function (t) { return attr(t).replace(/(\S+-\S+)/g, function (m) { return el('span', 'nw', {}, m); }); };
    var SPN = {ponomareva: ['Екатерина Пономарёва', 'Косметолог, дерматовенеролог'], kolke: ['Алёна Кольке', 'Пластический хирург, косметолог'], kuzovleva: ['Анна Кузовлева', 'Пластический хирург'], anganova: ['Оюна Анганова', 'Приглашённый спикер'], abaev: ['Заза Абаев', 'Косметолог, челюстно-лицевой хирург'], svyatogor: ['Алексей Святогор', 'Дерматовенеролог, косметолог'], kodyakov: ['Алексей Кодяков', 'Косметолог, хирург'], boyko: ['Наталья Бойко', 'Дерматовенеролог, косметолог']};
    var AV = {kolke: 'media/av2-kolke.jpg', ponomareva: 'media/av2-pono.jpg', kodyakov: 'media/av2-kodyakov.jpg', svyatogor: 'media/av2-svyatogor.jpg', boyko: 'media/av2-boyko.jpg', abaev: 'media/av2-abaev.jpg'};
    var CV = {inmode: 'media/mkc2-inmode.jpg', vol: 'media/mkc2-vol.jpg', smas: 'media/mkc2-smas.jpg', inj: 'media/mkc2-inj.jpg', thr: 'media/mkc2-thr.jpg', hand: 'media/mkc2-hand.jpg'};
    if (cov) for (var ck in cov) CV[ck] = cov[ck][0][1];   /* обложки по направлениям — из каталога */
    var MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var two = function (n) { return n < 10 ? '0' + n : '' + n; };
    var tg = function (t) { return 'https://t.me/marina_pims?text=' + encodeURIComponent(t); };
    var card = function (x) {
      var sp = SPN[x.sp] || [x.spn || 'Спикер ПИМС', 'Приглашённый спикер'], av = AV[x.sp];
      var ini = sp[0].split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2);
      var tag = x.tag ? el('span', 'pims-mk-card__tags', {}, el('span', 'pims-chip', {}, attr(x.tag))) : '';
      return el('div', 'pims-ribbon__item', { 'data-mk-date': x.y + '-' + x.m + '-' + x.d }, el('article', 'pims-mk-card', {},
        el('div', 'pims-mk-card__media', {}, el('img', 'pims-mk-card__photo', { src: x.img || CV[x.cv] || CV.inmode, alt: x.t, loading: 'lazy' }) + tag +
          el('span', 'pims-mk-card__date', {}, el('b', 'pims-mk-card__day', {}, x.d + '.' + two(x.m)) + el('span', 'pims-mk-card__weekday', {}, x.w))) +
        el('div', 'pims-mk-card__body', {}, el('h3', 'pims-mk-card__title pims-text-h3', {}, nwh(x.t)) + el('p', 'pims-mk-card__text pims-text-card', {}, nwh(x.p)) +
          el('div', 'pims-mk-card__speaker pims-person pims-person_size_sm', {}, el('span', 'pims-person__avatar', {}, av ? el('img', 'pims-person__photo', { src: av, alt: sp[0], loading: 'lazy' }) : el('span', 'pims-person__initials', {}, ini)) +
            el('span', 'pims-person__text', {}, el('b', 'pims-person__name', {}, attr(sp[0])) + el('span', 'pims-person__role', {}, attr(sp[1])))) +
          el('div', 'pims-mk-card__actions', {}, el('a', 'pims-btn pims-btn_size_md pims-btn_color_red', { href: tg('Здравствуйте! Хочу записаться на мастер-класс ' + x.d + ' ' + MG[x.m - 1] + ' — ' + x.t + '.'), target: '_blank', rel: 'noopener' }, 'Записаться') +
            el('a', 'pims-btn pims-btn_size_md pims-btn_color_outline', { href: '/master-klassy#' + (P.mkslug ? P.mkslug(x.t, x.d, x.m) : 'schedule'), 'data-mk-more': '' }, 'Подробнее')))));
    };
    /* старые карточки (вшитые и «Новые даты скоро») — долой, «Всё расписание» остаётся последней */
    mkp.querySelectorAll('[data-mk-date], [data-mk-soon]').forEach(function (it) { (it.closest('.pims-ribbon__item') || it).remove(); });
    mkp.insertAdjacentHTML('afterbegin', up.map(card).join(''));
    var rb = root.querySelector('[data-pims-ribbon]'); if (rb) rb.dispatchEvent(new Event('pims-ribbon-change'));
  }); });
  root.addEventListener('click', function (e) {
    var c = e.target.closest('.pims-mk-card');
    if (!c || e.target.closest('a, button')) return;
    var a = c.querySelector('[data-mk-more], [data-mkd]');
    if (a) a.click();
    else if (c.getAttribute('data-href')) location.href = c.getAttribute('data-href');
  });
