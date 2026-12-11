  /* обложка главной: мягкий свет за курсором */
  var h = root.querySelector('#hm');
  if (h && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var tx = 70, ty = 30, x = 70, y = 30, run = false;
    var step = function () {
      x += (tx - x) * .08; y += (ty - y) * .08;
      h.style.setProperty('--pims-home-hero-mx', x.toFixed(2) + '%'); h.style.setProperty('--pims-home-hero-my', y.toFixed(2) + '%');
      if (Math.abs(tx - x) > .1 || Math.abs(ty - y) > .1) requestAnimationFrame(step); else run = false;
    };
    h.addEventListener('pointermove', function (e) {
      var r = h.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100;
      if (!run) { run = true; requestAnimationFrame(step); }
    });
  }
