  /* обложка «Контактов»: WhatsApp и MAX — пока без номера, как на сайте; «Препараты» ([data-cat]) — окно каталога, меню (data-pims-modal-open="mnav") — шапка проекта.
     Здесь же поведение всей страницы «Контакты», как в скрипте страницы на сайте: появление блоков при прокрутке и плавная прокрутка колесом мыши.
     Наплыва секций на «Контактах» нет (ни у одного блока страницы нет data-pims-stack). Работает по всей странице (#allrecords), в редакторе Тильды выключено.
     Обложка не скрывается: появляется только то, что при загрузке ниже экрана. */
  root.addEventListener('click', function (e) { if (e.target.closest('[data-wa],[data-max]')) e.preventDefault(); });
  var all = document.getElementById('allrecords');
  var edit = !!all && all.getAttribute('data-tilda-mode') === 'edit';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (all && !edit && !reduce && !P.pageFx) {
    P.pageFx = 1;
    var ready = function (fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); };

    /* появление: что ниже экрана — скрыто и поднимается на место; карточки в ленте (и в строке data-pims-reveal-group) — когда на экране сама лента.
       Список — как в скрипте страницы сайта (общий для всех страниц): на «Контактах» это заголовок «Реквизитов» и две половины блока контактов */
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
  }
