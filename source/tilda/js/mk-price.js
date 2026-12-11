  /* «Приведите свою модель»: квадратики абонемента заполняются по очереди один раз, когда карточка на экране (на планшетах их нет).
     Карточка абонемента (data-pims-modal-open="abnModal") открывает окно абонемента — его делает и ловит блок окна; видео (data-video) — окно видео. */
  var q = root.querySelector('[data-mk-squares]');
  if (q) {
    var on = function () { q.classList.add('pims-mk-price__squares_filled'); };
    if (!('IntersectionObserver' in window)) on();
    else { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { on(); io.disconnect(); } }, { threshold: .6 }); io.observe(q); }
  }
