  /* «Косметологические аппараты в аренду» на «Аренде» (#rent): карточки — готовой разметкой (prerender #hmRent, все 6 аппаратов по порядку каталога),
     вкладки «Все / Почасово / Посуточно» оставляют аппараты нужного формата; на телефоне — 4 карточки и «Показать ещё». Карточку и «Подробнее» (data-dev) ловит окно аппарата.
     Данные аппаратов — из окна аппарата (window.pimsDev, в момент нажатия: окна загружаются позже блоков). Ultraformer MPT есть только в каталоге «Аренды» —
     добавляется в список окна (как на сайте), чтобы «Подробнее» открывало его окно. «Весь прайс» ([data-pr]) — окно прайса, своё у него. */
  var grid = root.querySelector('#hmRent'), more = root.querySelector('#rcMore');
  var MPT = { n: 'Ultraformer MPT', t: 'SMAS-лифтинг нового поколения', m: { day: ['от 35 ₽', 'за линию', 'посуточно — сверить'], hour: ['от 35 ₽', 'за линию'] },
    rows: [['По линиям', [['До 2 000 линий', '40 ₽ за линию'], ['От 2 000 линий', '35 ₽ за линию']], 'Чем больше линий, тем дешевле линия.']] };
  /* список аппаратов окна (с MPT); номер MPT — по названию */
  var devs = function () {
    var D = window.pimsDev, L = D && D.list; if (!L) return null;
    if (!L.some(function (d) { return d.n === MPT.n; })) L.push(MPT);
    return L;
  };
  /* окна подвала выполняются после блоков страницы: MPT — в список окна, как только оно есть (клавиша Enter на карточке открывает окно сразу по data-dev) */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', devs); else devs();
  window.addEventListener('load', devs);
  if (grid) {
    var cards = Array.prototype.slice.call(grid.children);
    /* номер аппарата карточки в каталоге: у карточки InMode data-dev меняет переключатель манипул — запоминаем исходный */
    cards.forEach(function (c) { c.pimsK = +c.getAttribute('data-dev'); });
    var mptCard = cards.filter(function (c) { var t = c.querySelector('.pims-device-card__title'); return t && t.textContent.trim() === MPT.n; })[0];
    var f = 'all', showAll = false, phone = window.matchMedia('(max-width:760px)');
    var fits = function (c) {
      if (f === 'all') return true;
      var L = devs(); if (!L) return true;
      var d = c === mptCard ? MPT : L[c.pimsK]; return !!(d && d.m && d.m[f]);
    };
    var render = function () {
      var a = cards.filter(fits), n = showAll || !phone.matches ? a.length : Math.min(4, a.length);
      cards.forEach(function (c) {
        /* как на сайте: показанные заново карточки — без состояния появления */
        c.classList.remove('pims-reveal', 'pims-reveal_hidden'); c.style.removeProperty('--pims-reveal-delay');
        if (c.parentNode) c.parentNode.removeChild(c);
      });
      a.slice(0, n).forEach(function (c) { grid.appendChild(c); });
      if (more) { more.hidden = n >= a.length; more.textContent = 'Показать ещё ' + (a.length - n); }
      root.querySelectorAll('[data-rc-lead]').forEach(function (p) { p.hidden = p.getAttribute('data-rc-lead') !== f; });
      root.querySelectorAll('#rcF [data-f]').forEach(function (b) { var on = b.getAttribute('data-f') === f; b.classList.toggle('pims-tabs__tab_selected', on); b.setAttribute('aria-selected', on); });
    };
    /* MPT: номер в разметке — как на сайте (после 6 аппаратов окна); при нажатии — фактический номер в списке окна */
    if (mptCard) mptCard.addEventListener('click', function () {
      var L = devs(); if (!L) return;
      var k = L.indexOf(L.filter(function (d) { return d.n === MPT.n; })[0]);
      mptCard.setAttribute('data-dev', k); mptCard.querySelectorAll('[data-dev]').forEach(function (b) { b.setAttribute('data-dev', k); });
    }, true);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('#rcF [data-f]');
      if (b) { f = b.getAttribute('data-f'); showAll = false; render(); }
    });
    if (more) more.addEventListener('click', function () { showAll = true; render(); });
    if (phone.addEventListener) phone.addEventListener('change', render);
    render();

    /* манипулы InMode (data-msw): аппарат карточки — описание из окна аппарата, ссылка «Арендовать» — с его названием */
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-msw]');
      if (!b) return;
      e.stopPropagation();
      var k = +b.getAttribute('data-msw'), c = b.closest('.pims-device-card'), D = window.pimsDev, L = devs(), d = L && L[k];
      c.querySelectorAll('[data-msw]').forEach(function (x) { x.classList.toggle('pims-device-card__hp_selected', x === b); x.setAttribute('aria-pressed', x === b); });
      c.setAttribute('data-dev', k);
      var bt = c.querySelector('button[data-dev]'); if (bt) bt.setAttribute('data-dev', k);
      if (d) c.querySelector('.pims-device-card__text').innerHTML = d.t.replace(/(\S+-\S+)/g, '<span class="nw">$1</span>');
      var a = c.querySelector('[data-rent]'), txt = 'Здравствуйте! Хочу арендовать ' + (d ? d.n : b.textContent.trim()) + '. Подскажите условия.';
      if (a) a.href = D && D.tg ? D.tg(txt) : a.href.split('?')[0] + '?text=' + encodeURIComponent(txt);
    }, true);
  }
