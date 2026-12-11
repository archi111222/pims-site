  /* «Ближайшие мастер-классы»: карточки — готовой разметкой (prerender #mkp), лента — модуль ribbon.
     Нажатие на карточку мимо кнопок — как «Подробнее» (data-mk-more; data-href — адрес той же страницы расписания) */
  root.addEventListener('click', function (e) {
    var c = e.target.closest('.pims-mk-card');
    if (!c || e.target.closest('a, button')) return;
    var a = c.querySelector('[data-mk-more], [data-mkd]');
    if (a) a.click();
    else if (c.getAttribute('data-href')) location.href = c.getAttribute('data-href');
  });
