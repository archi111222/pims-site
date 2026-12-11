  /* «Реквизиты»: «Скопировать реквизиты» кладёт в буфер строки «Название: значение» (подписи кнопки — в разметке: «Скопировать» / «Скопировано»), как на сайте */
  var b = root.querySelector('[data-rq-copy]');
  if (b) {
    var lb = b.querySelector('[data-rq-label]'), dn = b.querySelector('[data-rq-done]');
    b.addEventListener('click', function () {
      var t = Array.prototype.map.call(root.querySelectorAll('[data-rq-item]'), function (d) {
        var dd = d.querySelector('dd').cloneNode(true);
        dd.querySelectorAll('[data-pm]').forEach(function (x) { x.remove(); });
        return d.querySelector('dt').textContent + ': ' + dd.textContent.trim();
      }).join('\n');
      var done = function () { lb.hidden = true; dn.hidden = false; setTimeout(function () { lb.hidden = false; dn.hidden = true; }, 1800); };
      var fb = function () { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); done(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb();
    });
  }
