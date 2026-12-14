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
  root.addEventListener('click', function (e) {
    var c = e.target.closest('.pims-mk-card');
    if (!c || e.target.closest('a, button')) return;
    var a = c.querySelector('[data-mk-more], [data-mkd]');
    if (a) a.click();
    else if (c.getAttribute('data-href')) location.href = c.getAttribute('data-href');
  });
