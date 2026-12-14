  /* окно DAWEI (#dwModal): фото галереи — в разметке (data-dw-src, data-dw-fit), скрипт переключает; открывается по [data-dawei] из любого блока (и с клавиатуры) */
  /* фото листаются плавно и свайпом — модуль gallery (токены --pims-gallery-time:, --pims-easing:); модели — лента pims-ribbon на телефоне */
  var M = root.querySelector('#dwModal');
  if (M && !P.daweiWin) {
    P.daweiWin = M;
    var th = Array.prototype.slice.call(M.querySelectorAll('.pims-dawei__thumb')), gi = 0, main = M.querySelector('.pims-dawei__main'), im = M.querySelector('[data-dw-photo]');
    var go = function (i) {
      gi = (i + th.length) % th.length;
      var b = th[gi];
      im.src = b.getAttribute('data-dw-src'); im.alt = b.getAttribute('aria-label');
      main.classList.toggle('pims-dawei__main_contain', b.getAttribute('data-dw-fit') === 'c');
      M.querySelector('[data-dw-caption]').textContent = b.getAttribute('aria-label');
      M.querySelector('[data-dw-count]').textContent = (gi + 1) + ' / ' + th.length;
      th.forEach(function (x, k) { x.classList.toggle('pims-dawei__thumb_on', k === gi); x.setAttribute('aria-pressed', k === gi); });
    };
    M.addEventListener('click', function (e) {
      var s = e.target.closest('[data-dw-step]'); if (s) { go(gi + +s.getAttribute('data-dw-step')); return; }
      var t = e.target.closest('.pims-dawei__thumb'); if (t) go(th.indexOf(t));
    });
    var openWin = function () {
      document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); });
      go(0); P.modal.open(M); M.querySelector('.pims-dawei__body').scrollTop = 0;
    };
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-dawei]')) { e.preventDefault(); openWin(); } });
    document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-dawei]')) { e.preventDefault(); openWin(); } });
  }
