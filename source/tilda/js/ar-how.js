  /* «Как проходит аренда»: вкладки «Почасово» / «Посуточно» показывают свои фото, шаги и кнопку (всё в разметке, data-hw-pane), как на сайте */
  var T = root.querySelector('#hwT');
  if (T) T.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hw]'); if (!b) return;
    var f = b.getAttribute('data-hw');
    T.querySelectorAll('[data-hw]').forEach(function (x) { var on = x === b; x.classList.toggle('pims-tabs__tab_selected', on); x.setAttribute('aria-selected', on); });
    root.querySelectorAll('[data-hw-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-hw-pane') !== f; });
  });
