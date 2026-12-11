  /* «Арендуйте аппарат»: карточки — готовой разметкой (prerender #hmRent), лента — модуль ribbon; карточку и «Подробнее» (data-dev) ловит окно аппарата.
     Манипулы InMode (data-msw) переключают аппарат карточки: описание — из окна аппарата (window.pimsDev, в момент нажатия), ссылка «Арендовать» — с его названием */
  var track = root.querySelector('#hmRent');
  if (track) track.addEventListener('click', function (e) {
    var b = e.target.closest('[data-msw]');
    if (!b) return;
    e.stopPropagation();
    var k = +b.getAttribute('data-msw'), c = b.closest('.pims-device-card'), D = window.pimsDev, d = D && D.list && D.list[k];
    c.querySelectorAll('[data-msw]').forEach(function (x) { x.classList.toggle('pims-device-card__hp_selected', x === b); x.setAttribute('aria-pressed', x === b); });
    c.setAttribute('data-dev', k);
    var more = c.querySelector('button[data-dev]'); if (more) more.setAttribute('data-dev', k);
    if (d) c.querySelector('.pims-device-card__text').innerHTML = d.t.replace(/(\S+-\S+)/g, '<span class="nw">$1</span>');
    var a = c.querySelector('[data-rent]'), txt = 'Здравствуйте! Хочу арендовать ' + (d ? d.n : b.textContent.trim()) + '. Подскажите условия.';
    if (a) a.href = D && D.tg ? D.tg(txt) : a.href.split('?')[0] + '?text=' + encodeURIComponent(txt);
  }, true);
