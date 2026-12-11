  /* окно видео (#vidModal): открывается по [data-video] из любого блока; data-src — ролик (видео лежат на GitHub Pages), data-vert — вертикальный кадр.
     Без data-src — подпись из data-video (или подпись окна по умолчанию): «видео ждём». Закрытие окна ставит ролик на паузу (модуль modal) */
  var M = root.querySelector('#vidModal');
  if (M && !P.videoWin) {
    P.videoWin = M;
    var frame = M.querySelector('[data-vid-frame]'), wait = M.querySelector('[data-vid-wait]'), def = wait.textContent;
    document.addEventListener('click', function (e) {
      var v = e.target.closest && e.target.closest('[data-video]');
      if (!v) return;
      e.preventDefault();
      var old = frame.querySelector('video'); if (old) old.remove();
      M.classList.toggle('pims-video-window_vert', v.hasAttribute('data-vert'));
      wait.textContent = v.getAttribute('data-video') || def;
      var src = v.getAttribute('data-src'); wait.hidden = !!src;
      if (src) {
        var vd = document.createElement('video');
        vd.className = 'pims-video-window__video';
        vd.src = src; vd.controls = true; vd.autoplay = true; vd.playsInline = true;
        frame.insertBefore(vd, frame.firstChild);
      }
      document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); });
      P.modal.open(M);
    });
  }
