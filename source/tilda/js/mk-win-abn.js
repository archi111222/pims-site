  /* окно «Абонемент» (#abnModal) страницы «Мастер-классы»: разметка — как на сайте (в ней «Заказать звонок» — [data-call], его ловит окно звонка).
     Открывается кнопкой [data-pims-modal-open="abnModal"] из любого блока (карточка абонемента в «Стоимости») — открывает её модуль modal.
     Перед открытием окно закрывает другие открытые окна и меню: щелчок ловится на погружении, раньше, чем модуль modal откроет окно.
     Другим блокам — window.pimsAbn = { open() }. */
  var M = root.querySelector('#abnModal');
  if (M && !window.pimsAbn) {
    /* блок — из обёртки записи в body, как на сайте: на странице с наплывом обёртки блоков получают свой слой (z-index), и окно оказалось бы под шапкой; в редакторе — на месте */
    var all = document.getElementById('allrecords');
    if (!(all && all.getAttribute('data-tilda-mode') === 'edit')) document.body.appendChild(root);
    var others = function () { document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); }); };
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-pims-modal-open="abnModal"]')) others(); }, true);
    window.pimsAbn = { open: function () { others(); P.modal.open(M); } };
  }
