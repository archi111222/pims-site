  /* «Мастер-классы и аренда в одном пространстве» */
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* видео в карточке «Учитесь» идёт без звука по кругу, как на сайте (VISV); при «уменьшить движение» — стоит; по нажатию — окно видео ([data-video]) */
  root.querySelectorAll('video[data-pims-video]').forEach(function (v) {
    if (still) { v.removeAttribute('autoplay'); v.pause(); return; }
    v.muted = true;
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });
  /* слайдер аппаратов в карточке «Арендуйте»: слайды — готовой разметкой; имя и описание аппарата при листании — из окна аппарата
     (window.pimsDev, берётся в момент листания: окна загружаются позже блоков); нажатие на слайд или «Подробнее» — окно аппарата */
  var dev = function (k) { var D = window.pimsDev; return D && D.list ? D.list[k] : null; };
  var openDev = function (k) { var D = window.pimsDev; if (D && D.open) D.open(k); };
  root.querySelectorAll('[data-way-slider]').forEach(function (box) {
    var ids = box.getAttribute('data-way-slider').split(',').map(Number), n = ids.length, cur = 0;
    var tr = box.querySelector('.pims-way__slides'), nm = box.querySelector('.pims-way__name'), ds = box.querySelector('.pims-way__desc');
    var prev = box.querySelector('[data-d="-1"]'), next = box.querySelector('[data-d="1"]');
    if (!tr || !nm || !ds) return;
    var show = function () {
      var d = dev(ids[cur]), im = tr.children[cur] && tr.children[cur].querySelector('img');
      nm.textContent = d ? d.n : (im ? im.alt : '');
      ds.textContent = d ? d.t : '';
      if (prev) prev.disabled = cur === 0;
      if (next) next.disabled = cur === n - 1;
    };
    var go = function (i) { cur = Math.max(0, Math.min(n - 1, i)); tr.scrollTo({ left: cur * tr.clientWidth, behavior: 'smooth' }); show(); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-d]'); if (b) { go(cur + +b.getAttribute('data-d')); return; }
      var s = e.target.closest('[data-dvk]'); if (s) { openDev(+s.getAttribute('data-dvk')); return; }
      if (e.target.closest('[data-way-open]')) openDev(ids[cur]);
    });
    tr.addEventListener('scroll', function () { var i = Math.round(tr.scrollLeft / tr.clientWidth); if (i !== cur) { cur = i; show(); } }, { passive: true });
  });
  /* карточки наезжают друг на друга (от 1440): нижняя уменьшается и темнеет; отступ сверху — по высоте шапки (--pims-header-live ставит шапка) */
  var cards = root.querySelectorAll('#path .pims-way__card');
  if (cards.length) {
    var mq = window.matchMedia('(min-width:1440px)');
    var upd = function () {
      cards.forEach(function (c, k) {
        var nx = cards[k + 1];
        if (!mq.matches || !nx || still) { c.style.transform = ''; c.style.setProperty('--pims-way-dim', '0'); return; }
        var h = c.getBoundingClientRect().height, d = nx.getBoundingClientRect().top - c.getBoundingClientRect().top, p = Math.min(1, Math.max(0, 1 - d / h));
        c.style.transform = 'scale(' + (1 - .05 * p) + ')'; c.style.setProperty('--pims-way-dim', (.28 * p).toFixed(3));
      });
    };
    upd();
    window.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', upd);
  }
