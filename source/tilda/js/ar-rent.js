  /* «Косметологические аппараты в аренду» на «Аренде» (#rent): карточки — из каталога Тильды (раздел «Аренда аппаратов», модуль devdata);
     пока каталог грузится или если он недоступен — готовая разметка (prerender #hmRent, аппараты на день сборки).
     Вкладки «Все / Почасово / Посуточно» оставляют аппараты нужного формата (аренда на срок «В вашей клинике» — посуточная); на телефоне — 4 карточки и «Показать ещё».
     Карточку и «Подробнее» (data-dev) ловит окно аппарата; номер аппарата окна — по названию (data-dev-n), в момент нажатия. «Весь прайс» ([data-pr]) — окно прайса. */
  var grid = root.querySelector('#hmRent'), more = root.querySelector('#rcMore');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.children), info = {};
    /* форматы карточки готовой разметки — по подписям цен */
    var fmts = function (c) {
      var r = {}; c.querySelectorAll('.pims-kv__label').forEach(function (l) { var t = l.textContent; if (/Почасово/.test(t)) r.hour = 1; if (/Посуточно|клиник/.test(t)) r.day = 1; }); return r;
    };
    var f = 'all', showAll = false, phone = window.matchMedia('(max-width:760px)');
    var fits = function (c) { return f === 'all' || !!(info[c.pimsId] || {})[f]; };
    var render = function () {
      var a = cards.filter(fits), n = showAll || !phone.matches ? a.length : Math.min(4, a.length);
      cards.forEach(function (c) {
        /* показанные заново карточки — без состояния появления */
        c.classList.remove('pims-reveal', 'pims-reveal_hidden'); c.style.removeProperty('--pims-reveal-delay');
        if (c.parentNode) c.parentNode.removeChild(c);
      });
      a.slice(0, n).forEach(function (c) { grid.appendChild(c); });
      if (more) { more.hidden = n >= a.length; more.textContent = 'Показать ещё ' + (a.length - n); }
      root.querySelectorAll('[data-rc-lead]').forEach(function (p) { p.hidden = p.getAttribute('data-rc-lead') !== f; });
      root.querySelectorAll('#rcF [data-f]').forEach(function (b) { var on = b.getAttribute('data-f') === f; b.classList.toggle('pims-tabs__tab_selected', on); b.setAttribute('aria-selected', on); });
    };
    var setCards = function (list) { cards.forEach(function (c) { if (c.parentNode) c.parentNode.removeChild(c); }); cards = list; cards.forEach(function (c, i) { c.pimsId = i; if (!info[i]) info[i] = fmts(c); }); render(); };
    setCards(cards);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('#rcF [data-f]');
      if (b) { f = b.getAttribute('data-f'); showAll = false; render(); }
    });
    if (more) more.addEventListener('click', function () { showAll = true; render(); });
    if (phone.addEventListener) phone.addEventListener('change', render);

    /* каталог Тильды: карточки заново, в порядке каталога */
    var a0 = cards[0] && cards[0].querySelector('[data-rent]'), tgBase = a0 ? a0.href.split('?')[0] : 'https://t.me/';
    P.devFix(grid);
    P.devData(function (list) {
      if (!list) return;
      info = {};
      var box = document.createElement('div');
      setCards(list.map(function (x, i) {
        box.innerHTML = P.devCard(x, tgBase); var c = box.firstChild;
        info[i] = { hour: !!x.f.hour, day: !!(x.f.day || x.f.clinic) }; return c;
      }));
    });

    /* манипулы InMode (data-msw): аппарат карточки — описание из окна аппарата, ссылка «Арендовать» — с его названием */
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-msw]');
      if (!b) return;
      e.stopPropagation();
      var c = b.closest('.pims-device-card'), D = window.pimsDev, nm = b.getAttribute('data-dev-n') || b.textContent.trim();
      var k = P.devIdx(nm); if (k < 0) k = +b.getAttribute('data-msw');
      var d = D && D.list && D.list[k];
      c.querySelectorAll('[data-msw]').forEach(function (x) { x.classList.toggle('pims-device-card__hp_selected', x === b); x.setAttribute('aria-pressed', x === b); });
      c.setAttribute('data-dev', k); c.setAttribute('data-dev-n', nm);
      var bt = c.querySelector('button[data-dev]'); if (bt) { bt.setAttribute('data-dev', k); bt.setAttribute('data-dev-n', nm); }
      if (d) c.querySelector('.pims-device-card__text').innerHTML = d.t.replace(/(\S+-\S+)/g, '<span class="nw">$1</span>');
      var a = c.querySelector('[data-rent]'), txt = 'Здравствуйте! Хочу арендовать ' + (d ? d.n : nm) + '. Подскажите условия.';
      if (a) a.href = D && D.tg ? D.tg(txt) : a.href.split('?')[0] + '?text=' + encodeURIComponent(txt);
    }, true);
  }
