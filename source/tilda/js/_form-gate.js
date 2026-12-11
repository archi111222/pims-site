// Общая часть блоков с формами (сборщик добавляет её сам, если у блока есть "forms").
// Библиотека форм Тильды ловит нажатие на .t-submit раньше события отправки и шлёт форму без нашей проверки.
// Поэтому нажатие на кнопку наших форм уводим в обычную отправку: её сначала проверяет модуль form,
// а уже потом обработчик формы в блоке передаёт данные библиотеке (t_forms__initBtnClick).
if (!P.tildaGate) {
  P.tildaGate = 1;
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pims-form] .t-submit');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var f = b.closest('form');
    if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  }, true);
}
