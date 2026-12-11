  /* «Поддержка и практика после мастер-класса»: пузырь сообщения в чате — по ширине самой длинной строки, без пустоты справа у перенесённого текста (как на сайте).
     Ссылка «Узнать об УЗИ» ([data-dawei]) — окно DAWEI на странице подвала ловит её само. */
  var bs = Array.prototype.slice.call(root.querySelectorAll('.pims-mk-after__bubble'));
  if (bs.length) {
    var fit = function () {
      bs.forEach(function (b) { b.style.removeProperty('--pims-mk-after-bubble-w'); });
      bs.forEach(function (b) {
        var r = document.createRange(), mn = Infinity, mx = 0;
        r.selectNodeContents(b);
        Array.prototype.forEach.call(r.getClientRects(), function (x) { if (x.width > 0) { mn = Math.min(mn, x.left); mx = Math.max(mx, x.right); } });
        if (mx > mn) { var c = getComputedStyle(b); b.style.setProperty('--pims-mk-after-bubble-w', Math.ceil(mx - mn + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)) + 1 + 'px'); }
      });
    };
    var t;
    fit();
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 100); });
    window.addEventListener('load', fit);
    if (document.fonts) document.fonts.ready.then(fit);
  }
