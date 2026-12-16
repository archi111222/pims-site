  /* «О ПИМС» есть только на главной — здесь же поведение всей главной: появление блоков при прокрутке, плавная прокрутка колесом мыши, наплыв блоков.
     В Тильде каждая секция обёрнута в div.t-rec (#allrecords > .t-rec, общие блоки — блоками-ссылками, тоже .t-rec): прилипают и наезжают обёртки.
     В редакторе Тильды — без эффектов, всё видно сразу. Видео ролика — окно видео ([data-video]). */
  var all = document.getElementById('allrecords');
  var edit = !!all && all.getAttribute('data-tilda-mode') === 'edit';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) root.querySelectorAll('video[data-pims-video]').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
  if (all && !edit && !reduce && !P.homeFx) {
    P.homeFx = 1;
    var ready = function (fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); };

    /* появление: что ниже экрана — скрыто и поднимается на место; карточки в ленте (и в строке data-pims-reveal-group) — когда на экране сама лента */
    var RV = ['section-head', 'mk-card', 'home-rent__feature', 'device-card', 'about__panel > *', 'review-card', 'contacts > *', 'atm__grid > *',
      'home-buy__plate', 'home-buy__how', 'home-preps__panel', 'about__stats > *', 'home-start__grid > *', 'home-start__kicker'];
    var reveal = function () {
      if (!('IntersectionObserver' in window)) return;
      var vh = window.innerHeight, groups = new Map();
      var show = function (el) {
        el.classList.remove('pims-reveal_hidden');
        el.addEventListener('transitionend', function h(e) {
          if (e.target !== el || e.propertyName !== 'opacity') return;
          el.classList.remove('pims-reveal'); el.style.removeProperty('--pims-reveal-delay'); el.removeEventListener('transitionend', h);
        });
      };
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (!en.isIntersecting) return; (groups.get(en.target) || []).forEach(show); io.unobserve(en.target); });
      }, { rootMargin: '0px 0px -8% 0px' });
      all.querySelectorAll(RV.map(function (s) { return '.pims-' + s; }).join(',')).forEach(function (el) {
        if (el.closest('[data-pims-modal]') || el.getBoundingClientRect().top <= vh) return;
        var vp = el.closest('[data-pims-ribbon-viewport],[data-pims-reveal-group]'), item = vp ? el.closest('[data-pims-ribbon-viewport] > * > *') || el : el;
        var t = vp || el, k = Array.prototype.indexOf.call(item.parentNode.children, item);
        el.style.setProperty('--pims-reveal-delay', Math.min(k, 4) * 60 + 'ms');
        el.classList.add('pims-reveal', 'pims-reveal_hidden');
        if (!groups.has(t)) { groups.set(t, []); io.observe(t); }
        groups.get(t).push(el);
      });
    };
    ready(function () { setTimeout(reveal, 60); });

    /* плавная прокрутка колесом мыши (не внутри прокручиваемых окон и списков; при открытом окне или меню страница не крутится) */
    if (window.matchMedia('(pointer:fine)').matches) {
      var H = document.documentElement, tgt = 0, cur = 0, raf = 0;
      var inner = function (el) {
        while (el && el !== document.body && el !== H) { var cs = getComputedStyle(el); if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 24) return true; el = el.parentElement; }
        return false;
      };
      var step = function () {
        cur += (tgt - cur) * .1;
        if (Math.abs(tgt - cur) < .6) { cur = tgt; window.scrollTo({ top: cur, behavior: 'instant' }); raf = 0; return; }
        window.scrollTo({ top: cur, behavior: 'instant' }); raf = requestAnimationFrame(step);
      };
      window.addEventListener('wheel', function (e) {
        if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        if (H.style.overflow === 'hidden' || document.body.style.overflow === 'hidden' || inner(e.target)) return;
        e.preventDefault();
        var d = e.deltaY * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? window.innerHeight : 1);
        if (!raf) tgt = cur = window.scrollY;
        tgt = Math.max(0, Math.min(H.scrollHeight - window.innerHeight, tgt + d));
        if (!raf) raf = requestAnimationFrame(step);
      }, { passive: false });
      window.addEventListener('scroll', function () { if (!raf) tgt = cur = window.scrollY; }, { passive: true });
    }

    /* наплыв (от 1440 по ширине и от 760 по высоте): обёртка блока прилипает низом к краю экрана, если у СЛЕДУЮЩЕГО блока есть data-pims-stack, — следующий выезжает поверх.
       Следующий на время наплыва прозрачен сверху (обёртка и корень блока), как на сайте: под скруглёнными углами панели виден прилипший блок. */
    var mq = window.matchMedia('(min-width:1440px) and (min-height:760px)');
    ready(function () {
      var recs = Array.prototype.filter.call(all.children, function (r) { return r.classList.contains('t-rec'); });
      if (recs.length < 2) return;
      var bg = recs.map(function (r) { return r.style.backgroundColor; });
      var cov = function () {
        recs.forEach(function (r, i) {
          if (!r.pimsStick) return;
          var t = recs[i + 1].getBoundingClientRect().top, p = Math.min(1, Math.max(0, (window.innerHeight - t) / window.innerHeight));
          r.style.visibility = p >= 1 ? 'hidden' : '';
        });
      };
      var setup = function () {
        var act = mq.matches;
        recs.forEach(function (r, i) {
          var nx = recs[i + 1], on = act && !!nx && !!nx.querySelector('[data-pims-stack]');
          r.pimsStick = on;
          r.style.position = on ? 'sticky' : act ? 'relative' : '';
          r.style.zIndex = act ? i + 1 : '';
          r.style.top = on ? Math.min(0, window.innerHeight - r.offsetHeight) + 'px' : '';
          if (!on) r.style.visibility = '';
          if (!nx) return;
          nx.style.marginTop = on && r.offsetHeight >= window.innerHeight - 60 ? '18vh' : '';
          nx.style.backgroundColor = on ? 'transparent' : bg[i + 1];
          var blk = nx.querySelector('[data-pims-ver]');
          if (blk) blk.style.background = on ? 'transparent' : '';
        });
        cov();
      };
      setup();
      window.addEventListener('scroll', function () { requestAnimationFrame(cov); }, { passive: true });
      window.addEventListener('resize', setup);
      window.addEventListener('load', setup);
      if (window.ResizeObserver) { var ro = new ResizeObserver(function () { clearTimeout(ro.t); ro.t = setTimeout(setup, 80); }); recs.forEach(function (r) { ro.observe(r); }); }
    });
  }
  /* цифры «О ПИМС» (500+, 2 500+, 400+, 10 000+) считают от нуля, когда блок показался на экране (Артур, 16 дек.); в редакторе и без анимации — сразу итог */
  if (all && !edit && !reduce && 'IntersectionObserver' in window) {
    var nums = root.querySelectorAll('.pims-about__num');
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    var count = function (el) {
      var m = el.textContent.replace(/[\s ]/g, '').match(/^(\d+)(.*)$/); if (!m) return;
      var to = +m[1], tail = m[2], t0 = null, dur = 1400;
      var tick = function (t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / dur); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3)))) + tail; if (k < 1) requestAnimationFrame(tick); };
      el.textContent = '0' + tail; requestAnimationFrame(tick);
    };
    var cio = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; count(en.target); cio.unobserve(en.target); }); }, { threshold: .6 });
    nums.forEach(function (n) { cio.observe(n); });
  }
