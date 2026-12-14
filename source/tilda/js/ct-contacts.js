  /* «Контакты»: Марина (Telegram, WhatsApp и MAX — пока без номера, как на сайте) и форма «Перезвоним и ответим на вопросы».
     Отправка — библиотекой форм Тильды (заявки — в «Заявки» Тильды); своя проверка полей — модуль form; после отправки — «Заявка отправлена» и «Написать в Telegram» на месте формы
     с фокусом на заголовке (callback, без всплывающего окна Тильды), как на сайте. */
  root.addEventListener('click', function (e) { if (e.target.closest('[data-wa],[data-max]')) e.preventDefault(); });
  var form = root.querySelector('[data-ct-form]'), ok = root.querySelector('[data-ct-done]');
  if (form && ok) {
    var done = function () { form.hidden = true; ok.hidden = false; var t = ok.querySelector('[data-ct-done-title]'); if (t) t.focus(); };
    window.pimsCtDone = function () { done(); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      if (typeof window.t_forms__initBtnClick === 'function') window.t_forms__initBtnClick({ target: btn, srcElement: btn, preventDefault: function () {} });
      else done();   /* вне Тильды (локальная проверка) — сразу «Спасибо» */
    });
  }
  /* маска телефона: +7 (___) ___-__-__ — та же, что в окне звонка (кто первый на странице, тот и подключает) */
  if (!P.mask) {
    P.mask = function (v) {
      var d = v.replace(/\D/g, ''); if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
      var r = '+7'; if (d.length > 1) r += ' (' + d.slice(1, 4); if (d.length >= 4) r += ')'; if (d.length > 4) r += ' ' + d.slice(4, 7);
      if (d.length > 7) r += '-' + d.slice(7, 9); if (d.length > 9) r += '-' + d.slice(9, 11); return r;
    };
    document.addEventListener('input', function (e) { var i = e.target; if (!i.matches || !i.matches('input[type="tel"]')) return; var f = P.mask(i.value); i.value = f.length < 3 ? '+7 ' : f; });
    document.addEventListener('focusin', function (e) { var i = e.target; if (i.matches && i.matches('input[type="tel"]') && !i.value) i.value = '+7 '; });
  }
  root.querySelectorAll('input[type="tel"]').forEach(function (i) { i.placeholder = '+7 (___) ___-__-__'; i.setAttribute('maxlength', '18'); });
