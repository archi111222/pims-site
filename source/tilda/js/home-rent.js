  /* «Арендуйте аппарат»: карточки — первые три аппарата каталога Тильды (раздел «Аренда аппаратов», модуль devdata); пока каталог грузится или если он
     недоступен — готовая разметка (prerender #hmRent). «Все аппараты и цены» остаётся последней. Лента — модуль ribbon; карточку и «Подробнее» (data-dev) ловит окно аппарата,
     номер аппарата окна — по названию (data-dev-n), в момент нажатия. Манипулы InMode (data-msw) переключают аппарат карточки: описание — из окна аппарата,
     ссылка «Арендовать» — с его названием. */
  var track = root.querySelector('#hmRent');
  if (track) {
    var a0 = track.querySelector('[data-rent]'), tgBase = a0 ? a0.href.split('?')[0] : 'https://t.me/';
    P.devFix(track);
    P.devData(function (list) {
      if (!list) return;
      track.querySelectorAll('.pims-device-card').forEach(function (c) { (c.closest('.pims-ribbon__item') || c).remove(); });
      track.insertAdjacentHTML('afterbegin', list.slice(0, 3).map(function (x) { return '<div class="pims-ribbon__item">' + P.devCard(x, tgBase) + '</div>'; }).join(''));
      var rb = root.querySelector('[data-pims-ribbon]'); if (rb) rb.dispatchEvent(new Event('pims-ribbon-change'));
    });
    track.addEventListener('click', function (e) {
      var b = e.target.closest('[data-msw]');
      if (!b) return;
      e.stopPropagation();
      var c = b.closest('.pims-device-card'), D = window.pimsDev, nm = b.getAttribute('data-dev-n') || b.textContent.trim();
      var k = P.devIdx(nm); if (k < 0) k = +b.getAttribute('data-msw');
      var d = D && D.list && D.list[k];
      c.querySelectorAll('[data-msw]').forEach(function (x) { x.classList.toggle('pims-device-card__hp_selected', x === b); x.setAttribute('aria-pressed', x === b); });
      c.setAttribute('data-dev', k); c.setAttribute('data-dev-n', nm);
      var more = c.querySelector('button[data-dev]'); if (more) { more.setAttribute('data-dev', k); more.setAttribute('data-dev-n', nm); }
      if (d) c.querySelector('.pims-device-card__text').innerHTML = d.t.replace(/(\S+-\S+)/g, '<span class="nw">$1</span>');
      var a = c.querySelector('[data-rent]'), txt = 'Здравствуйте! Хочу арендовать ' + (d ? d.n : nm) + '. Подскажите условия.';
      if (a) a.href = D && D.tg ? D.tg(txt) : a.href.split('?')[0] + '?text=' + encodeURIComponent(txt);
    }, true);
  }
