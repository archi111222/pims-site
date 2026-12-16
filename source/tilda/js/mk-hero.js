  /* обложка «Мастер-классов» — здесь же поведение всей страницы (как home-about на главной): появление блоков при прокрутке, плавная прокрутка колесом мыши
     и к разделам по ссылкам-якорям, наплыв блоков. Один раз на страницу; работает по обёрткам #allrecords > .t-rec и атрибутам разметки (data-pims-stack,
     data-pims-ribbon-viewport, data-pims-reveal-group), а не по списку блоков: блоки-ссылки и блоки других помощников подхватываются сами.
     В редакторе Тильды — без эффектов, всё видно сразу. Кнопки окон (видео, меню, мастер-класс — data-mk-next) ловят сами окна. */
  var all = document.getElementById('allrecords');
  var edit = !!all && all.getAttribute('data-tilda-mode') === 'edit';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* видео обложки: сразу — постер, ролик — после загрузки страницы (не отнимает сеть у текста, шрифтов и картинок); при «уменьшить движение» — только постер */
  var hv = root.querySelector('.pims-page-hero__video');
  if (hv) {
    var hsrc = hv.getAttribute('data-src') || hv.getAttribute('src');
    hv.removeAttribute('autoplay'); hv.preload = 'none';
    if (hv.getAttribute('src')) { hv.removeAttribute('src'); hv.load(); }
    if (hsrc && !reduce) {
      var hgo = function () { hv.src = hsrc; hv.autoplay = true; var pr = hv.play(); if (pr && pr.catch) pr.catch(function () {}); };
      if (document.readyState === 'complete') hgo(); else window.addEventListener('load', hgo);
    }
  }
  /* «Мастер‑классы» в меню обложки — наверх этой страницы (на сайте #top); логотип — на главную (Артур, 16 дек.); WhatsApp и MAX — пока без номера */
  root.querySelectorAll('.pims-page-hero__link_current').forEach(function (a) {
    if (!edit) a.setAttribute('href', location.pathname);
    a.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  });
  root.addEventListener('click', function (e) { if (e.target.closest('[data-wa],[data-max]')) e.preventDefault(); });

  if (all && !edit && !P.homeFx) {
    P.homeFx = 1;
    var ready = function (fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); };

    /* ссылки на разделы страницы (#schedule, #price, #preps-b…): плавно и с отступом под шапку, как на сайте (scroll-padding-top: 84 px, до 1240 — 120 px).
       Обработчик ставится после скриптов всех блоков: ссылки, которые открывают окна (их обработчики отменяют переход), не трогает */
    ready(function () {
      document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a || a.closest('[data-pims-modal]')) return;
        var id = a.getAttribute('href').slice(1), t = id && document.getElementById(id);
        if (!t || !all.contains(t)) return;
        e.preventDefault();
        var pad = window.matchMedia('(max-width:1240px)').matches ? 120 : 84;
        window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - pad), behavior: reduce ? 'auto' : 'smooth' });
      });
    });

    if (!reduce) {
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
  }
