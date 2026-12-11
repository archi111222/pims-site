  /* «Обучение индивидуально или в вашей клинике»: вкладка переключает описание и фото (выбранную вкладку отмечает модуль tabs);
     описания стоят в одной ячейке — высота карточки по самому длинному. Подсказки «i» — модуль hint. */
  var fx = root.querySelector('#mqFx');
  if (fx) fx.addEventListener('click', function (e) {
    var t = e.target.closest('[role=tab][data-fx]'); if (!t) return;
    var k = t.getAttribute('data-fx');
    fx.querySelectorAll('[data-fx-pane]').forEach(function (x) { x.classList.toggle('pims-mk-formats__pane_off', x.getAttribute('data-fx-pane') !== k); });
    fx.querySelectorAll('[data-fx-photo]').forEach(function (x) { x.classList.toggle('pims-mk-formats__photo_on', x.getAttribute('data-fx-photo') === k); });
  });
