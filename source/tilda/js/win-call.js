  /* окно «Заказать звонок»: открывается из любого блока по [data-call] (в момент нажатия) — без подставленного текста;
     window.pimsCall.open({ text, title }) — с подставленным текстом (виден над полями и уходит в заявке скрытым полем «Ответы квиза») и своим заголовком (необязательно), как на сайте.
     Отправка — библиотекой форм Тильды (получатели проекта); своя проверка полей — модуль form; после отправки — «Заявка отправлена» в окне (callback, без всплывающего окна Тильды) */
  var M = root.querySelector('#cbModal'), form = M && M.querySelector('#cbForm'), done = M && M.querySelector('.pims-photo-modal__done');
  if (M && form && !P.callWin) {
    P.callWin = M;
    var tt = M.querySelector('#cbTitle'), T0 = tt.innerHTML, box = M.querySelector('[data-cb-choice]'), inp = M.querySelector('[data-cb-choice-input]');
    var showDone = function () { form.hidden = true; done.hidden = false; var h = done.querySelector('[data-cb-done-title]'); if (h) h.focus(); };
    window.pimsCallDone = function () { showDone(); };
    window.pimsCall = {
      open: function (o) {
        o = o || {}; var t = o.text || '';
        document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); });
        form.hidden = false; done.hidden = true; if (window.pimsForm) window.pimsForm.clear(form);
        box.textContent = t; box.hidden = !t; inp.value = t;
        if (o.title) tt.textContent = o.title; else tt.innerHTML = T0;
        P.modal.open(M);
        setTimeout(function () { var i = form.querySelector('.pims-field__input'); if (i) i.focus(); }, 60);
      }
    };
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('[data-call]');
      if (!c) return;
      e.preventDefault();
      window.pimsCall.open();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      if (typeof window.t_forms__initBtnClick === 'function') window.t_forms__initBtnClick({ target: btn, srcElement: btn, preventDefault: function () {} });
      else showDone();   /* вне Тильды (локальная проверка) — сразу «Спасибо» */
    });
  }
  /* маска телефона: +7 (___) ___-__-__ */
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
