  /* «Как проходят мастер-классы»: видео в плитках идут без звука по кругу, как на сайте (VISV);
     при «уменьшить движение» — стоят на первом кадре */
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('video[data-pims-video]').forEach(function (v) {
    if (still) { v.removeAttribute('autoplay'); v.pause(); return; }
    v.muted = true;
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });
