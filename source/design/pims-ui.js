/* ПИМС — поведение компонентов pims- (ds/components-pravila.md: скрипты цепляются за data-атрибуты, классы меняют только состояние).
   Лента: data-pims-ribbon (+ -viewport, -prev, -next, -dots); карточки поменялись — событие pims-ribbon-change на ленте. FAQ: data-pims-faq. Вкладки и манипулы: data-pims-tabs.
   Окно и меню: data-pims-modal-open="id", data-pims-modal-close; фото меню — data-pims-menu-photo / data-pims-menu-img.
   Шапка: data-pims-header (светлая после прокрутки, прячется вниз). «Менеджер на связи»: data-pims-fab. Подсказка «i»: data-pims-hint.
   Плавающие кнопки внизу (data-pims-fab="auto", data-pims-float): после обложки, прячутся над data-pims-float-hide и с data-pims-float-stop. Форма с проверкой: data-pims-form.
   Подключает build.py на все страницы и в кит. */
(function () {
  'use strict';

  /* ---------- ширина полосы прокрутки страницы: ленты уходят к видимому краю, а не под полосу ---------- */
  function scrollbar() { document.documentElement.style.setProperty('--pims-scrollbar-w', (window.innerWidth - document.documentElement.clientWidth) + 'px'); }
  scrollbar(); window.addEventListener('resize', scrollbar); window.addEventListener('load', scrollbar);

  /* ---------- лента ---------- */
  function initRibbon(root) {
    var vp = root.querySelector('[data-pims-ribbon-viewport]');
    if (!vp) return;
    var track = vp.firstElementChild;
    var items = [];
    var prev = root.querySelector('[data-pims-ribbon-prev]');
    var next = root.querySelector('[data-pims-ribbon-next]');
    var dotsBox = root.querySelector('[data-pims-ribbon-dots]');
    var nav = root.querySelector('.pims-ribbon__nav');
    var dots = [];
    /* карточки и точки; скрипт страницы, который меняет карточки (фильтр каталога «Аренды»), шлёт событие pims-ribbon-change */
    function build() {
      items = track ? Array.prototype.slice.call(track.children) : [];
      dots = [];
      if (!dotsBox) return;
      dotsBox.innerHTML = '';
      items.forEach(function (it, i) {
        var d = document.createElement('button');
        d.type = 'button';
        d.className = 'pims-ribbon__dot';
        d.setAttribute('aria-label', 'Карточка ' + (i + 1) + ' из ' + items.length);
        d.addEventListener('click', function () { go(i); });
        dotsBox.appendChild(d);
        dots.push(d);
      });
    }
    build();
    root.addEventListener('pims-ribbon-change', function () { build(); vp.scrollLeft = 0; update(); });
    function step() {
      if (items.length < 2) return vp.clientWidth;
      return items[1].offsetLeft - items[0].offsetLeft;
    }
    function current() {
      var x = vp.scrollLeft, best = 0, bd = Infinity;
      items.forEach(function (it, i) {
        var d = Math.abs(it.offsetLeft - items[0].offsetLeft - x);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      vp.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: 'smooth' });
    }
    function update() {
      var max = vp.scrollWidth - vp.clientWidth - 2;
      var atEnd = vp.scrollLeft >= max;
      var c = atEnd ? items.length - 1 : current();
      dots.forEach(function (d, i) {
        d.classList.toggle('pims-ribbon__dot_active', i === c);
        d.setAttribute('aria-current', i === c ? 'true' : 'false');
      });
      if (nav) nav.classList.toggle('pims-ribbon__nav_hidden', max <= 0);
      root.classList.toggle('pims-ribbon_grab', max > 0 && fine.matches);
      if (prev) prev.disabled = vp.scrollLeft <= 2;
      if (next) next.disabled = atEnd;
    }
    /* мышью — тянуть ленту (курсор «рука»); на сенсорном экране лента листается свайпом сама */
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)'), drag = null, moved = false;
    vp.addEventListener('mousedown', function (e) { if (fine.matches && root.classList.contains('pims-ribbon_grab') && e.button === 0) e.preventDefault(); });
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !root.classList.contains('pims-ribbon_grab')) return;
      drag = { x: e.clientX, l: vp.scrollLeft }; moved = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!moved && Math.abs(dx) > 4) { moved = true; root.classList.add('pims-ribbon_drag'); }
      if (moved) vp.scrollLeft = drag.l - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!drag) return;
      drag = null;
      if (moved) { root.classList.remove('pims-ribbon_drag'); go(current()); setTimeout(function () { moved = false; }, 0); }
    });
    vp.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });
    if (prev) prev.addEventListener('click', function () { vp.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { vp.scrollBy({ left: step(), behavior: 'smooth' }); });
    var t;
    vp.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- FAQ: модификатор «открыт» вслед за <details>; ответ раскрывается и закрывается плавно (--pims-faq-time) ---------- */
  function initFaq(root) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var time = function () { var v = getComputedStyle(root).getPropertyValue('--pims-faq-time').trim(); return /ms$/.test(v) ? parseFloat(v) : parseFloat(v) * 1000; };
    root.querySelectorAll('details').forEach(function (d) {
      var sync = function () { d.classList.toggle('pims-faq__item_open', d.open); };
      d.addEventListener('toggle', sync);
      sync();
      var q = d.querySelector('summary'), a = d.querySelector('.pims-faq__a'), run = null;
      if (!q || !a || !a.animate) return;
      q.addEventListener('click', function (e) {
        if (reduce.matches) return;
        e.preventDefault();
        if (run) return;
        var ease = getComputedStyle(root).getPropertyValue('--pims-easing').trim() || 'ease', t = time();
        if (!d.open) {
          d.open = true;
          var pb = getComputedStyle(a).paddingBottom;
          run = a.animate([{ height: '0px', paddingBottom: '0px', opacity: 0 }, { height: a.scrollHeight + 'px', paddingBottom: pb, opacity: 1 }], { duration: t, easing: ease });
          run.onfinish = run.oncancel = function () { run = null; };
        } else {
          d.classList.remove('pims-faq__item_open');
          run = a.animate([{ height: a.offsetHeight + 'px', paddingBottom: getComputedStyle(a).paddingBottom, opacity: 1 }, { height: '0px', paddingBottom: '0px', opacity: 0 }], { duration: t, easing: ease });
          run.onfinish = function () { d.open = false; run = null; };
          run.oncancel = function () { run = null; };
        }
      });
    });
  }

  /* ---------- вкладки и манипулы: выбран один ---------- */
  function initTabs(root) {
    var sel = root.getAttribute('data-pims-tabs') || 'pims-tabs__tab_selected';
    var tabs = Array.prototype.slice.call(root.children).filter(function (c) { return c.tagName === 'BUTTON'; });
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (x) {
          var on = x === tab;
          x.classList.toggle(sel, on);
          if (x.getAttribute('role') === 'tab') x.setAttribute('aria-selected', on ? 'true' : 'false');
          else x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
    });
  }

  /* ---------- окно ---------- */
  var lastFocus = null;
  function openModal(m) {
    var a = document.activeElement;
    if (!(a && a.closest && a.closest('[data-pims-modal]'))) lastFocus = a;   /* из окна в окно — фокус вернётся на кнопку на странице */
    m.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var d = m.querySelector('[role="dialog"]') || m;
    d.setAttribute('tabindex', '-1');
    d.focus();
  }
  function closeModal(m) {
    m.querySelectorAll('video').forEach(function (v) { v.pause(); });   /* видео в окне не играет после закрытия */
    m.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var o = e.target.closest && e.target.closest('[data-pims-modal-open]');
    if (o) {
      var m = document.getElementById(o.getAttribute('data-pims-modal-open'));
      if (m) { e.preventDefault(); openModal(m); }
      return;
    }
    var c = e.target.closest && e.target.closest('[data-pims-modal-close]');
    if (c) { closeModal(c.closest('[data-pims-modal]')); return; }
    if (e.target.hasAttribute && e.target.hasAttribute('data-pims-modal')) closeModal(e.target);
  });
  window.pimsModal = { open: openModal, close: closeModal };   /* для скриптов страницы, которые сами решают, какое окно открыть */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('[data-pims-modal]:not([hidden])');
    if (open) closeModal(open);
  });

  /* ---------- шапка: светлая после прокрутки, прячется при прокрутке вниз ---------- */
  function initHeader(h) {
    var last = window.scrollY, hide = h.getAttribute('data-pims-header') === 'hide';
    var links = Array.prototype.slice.call(h.querySelectorAll('.pims-header__sections a[href^="#"]'));
    var cur = -2;
    function spy() {
      // текущий раздел страницы — последний, чей верх выше линии в 150 px от верха экрана
      var y = window.scrollY + 150, k = -1;
      links.forEach(function (a, i) {
        var sec = document.querySelector(a.getAttribute('href'));
        if (sec && sec.offsetParent !== null && sec.getBoundingClientRect().top + window.scrollY <= y) k = i;
      });
      if (k === cur) return;
      cur = k;
      links.forEach(function (a, i) {
        a.classList.toggle('pims-header__link_current', i === k);
        if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    function upd() {
      var y = window.scrollY;
      h.classList.toggle('pims-header_scrolled', y > 40);
      if (hide) h.classList.toggle('pims-header_hidden', y > 200 && y > last);
      last = y;
      if (links.length) spy();
    }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  /* ---------- меню: фото справа меняется при наведении на пункт ---------- */
  function initMenu(m) {
    var imgs = m.querySelectorAll('[data-pims-menu-img]');
    m.querySelectorAll('[data-pims-menu-photo]').forEach(function (it) {
      var show = function () {
        var n = it.getAttribute('data-pims-menu-photo');
        imgs.forEach(function (img) { img.classList.toggle('pims-menu__img_active', img.getAttribute('data-pims-menu-img') === n); });
      };
      it.addEventListener('mouseenter', show);
      it.addEventListener('focus', show);
    });
  }

  /* ---------- «Менеджер на связи»: окошко (data-pims-fab); когда кнопка видна (data-pims-fab="auto") — решает initFloat ---------- */
  function initFab(f) {
    var toggle = f.querySelector('[data-pims-fab-toggle]');
    var pop = f.querySelector('[data-pims-fab-pop]');
    if (!toggle || !pop) return;
    var set = function (open) {
      pop.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function (e) { e.preventDefault(); set(pop.hidden); });
    f.querySelectorAll('[data-pims-fab-close]').forEach(function (c) { c.addEventListener('click', function () { set(false); toggle.focus(); }); });
    pop.addEventListener('click', function (e) { if (e.target.closest('a, button:not([data-pims-fab-close])')) setTimeout(function () { set(false); }, 0); });
    document.addEventListener('click', function (e) { if (!pop.hidden && !f.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { set(false); toggle.focus(); } });
    /* подпись «Менеджер на связи» — только в часы работы: ежедневно 10:00–20:00 по Петербургу (UTC+3) */
    var hours = function () { var h = (new Date().getUTCHours() + 3) % 24; f.classList.toggle('pims-fab_off-hours', h < 10 || h >= 20); };
    hours(); setInterval(hours, 60000);
  }

  /* ---------- плавающие кнопки внизу экрана: «Менеджер на связи» (data-pims-fab="auto") и кнопка страницы pims-page-stick (data-pims-float) ----------
     Видны только после обложки; прячутся, пока на экране блок со своими кнопками (data-pims-float-hide: обложка, каталог, расписание, квиз, покупка, FAQ, лид-магнит, контакты),
     и с подвала (data-pims-float-stop) до конца страницы — на всех ширинах (проверка 10 дек.). Прилипшая и уже закрытая следующими секциями обложка (visibility:hidden) не считается.
     Открытое окошко «Менеджер на связи» не прячется, пока его не закрыли. */
  function initFloat() {
    var fl = [].slice.call(document.querySelectorAll('[data-pims-fab="auto"], [data-pims-float]'));
    if (!fl.length) return;
    var hide = [].slice.call(document.querySelectorAll('[data-pims-float-hide]')), stop = document.querySelector('[data-pims-float-stop]'), raf = 0;
    var upd = function () {
      raf = 0;
      var vh = window.innerHeight, away = !!stop && stop.getBoundingClientRect().top < vh;
      hide.forEach(function (el) { if (away || el.style.visibility === 'hidden') return; var r = el.getBoundingClientRect(); if (r.height && r.top < vh && r.bottom > 0) away = true; });
      fl.forEach(function (f) {
        if (f.hasAttribute('data-pims-float')) { f.classList.toggle('pims-page-stick_on', !away); return; }
        var pop = f.querySelector('[data-pims-fab-pop]');
        f.classList.toggle('pims-fab_hidden', away && !(pop && !pop.hidden));
      });
    };
    var later = function () { if (!raf) raf = requestAnimationFrame(upd); };
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    upd();
  }

  /* ---------- форма с проверкой (data-pims-form): свои подсказки по-русски под полем вместо подсказок браузера ----------
     Пустое обязательное поле — текст из data-pims-error («Введите имя», «Введите телефон», «Отметьте согласие»), неполный номер телефона (не 10 цифр после +7) — data-pims-error-format.
     Поле с ошибкой — pims-field_invalid и подсказка pims-field__error под ним (для чтения с экрана — описание поля); исправили — подсказка уходит.
     Пока есть ошибка, отправка дальше не идёт (обработчик страницы не срабатывает), фокус — на первое поле с ошибкой. window.pimsForm.clear(форма) — убрать ошибки. */
  var formErr = 0;
  function fieldProblem(i) {
    var msg = i.getAttribute('data-pims-error') || '';
    if (i.type === 'checkbox') return i.required && !i.checked ? msg : '';
    var v = i.value.trim();
    if (i.type === 'tel') {   /* номер без кода страны — 10 цифр; маска сайта начинает поле с «+7 » — без цифр после него поле пустое */
      var d = v.replace(/\D/g, '');
      if (/^\+7/.test(v) || (d.length === 11 && /^[78]/.test(d))) d = d.slice(1);
      if (!d) return i.required ? msg : '';
      return d.length !== 10 ? (i.getAttribute('data-pims-error-format') || msg) : '';
    }
    return i.required && !v ? msg : '';
  }
  function setFieldError(i, msg) {
    var f = i.closest('.pims-field'); if (!f) return;
    var e = f.querySelector('.pims-field__error');
    f.classList.toggle('pims-field_invalid', !!msg);
    if (msg) {
      if (!e) { e = document.createElement('span'); e.className = 'pims-field__error'; e.id = 'pims-field-error-' + (++formErr); e.setAttribute('aria-hidden', 'true'); f.appendChild(e); }
      e.textContent = msg; i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', e.id);
    } else {
      if (e) e.remove();
      i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby');
    }
  }
  var fieldsOf = function (form) { return form.querySelectorAll('.pims-field__input, .pims-field__check'); };
  function initForm(form) {
    form.noValidate = true;   /* подсказки браузера (по-английски) не показываем — свои */
    var recheck = function (e) { if (e.target.getAttribute('aria-invalid') === 'true') setFieldError(e.target, fieldProblem(e.target)); };
    form.addEventListener('input', recheck);
    form.addEventListener('change', recheck);
  }
  /* проверка раньше обработчиков страницы: перехват на document */
  document.addEventListener('submit', function (e) {
    var form = e.target; if (!form.matches || !form.matches('[data-pims-form]')) return;
    var first = null;
    fieldsOf(form).forEach(function (i) { var m = fieldProblem(i); setFieldError(i, m); if (m && !first) first = i; });
    if (first) { e.preventDefault(); e.stopPropagation(); first.focus(); }
  }, true);
  window.pimsForm = { clear: function (form) { if (form) fieldsOf(form).forEach(function (i) { setFieldError(i, ''); }); } };

  /* ---------- подсказка «i»: на сенсорном экране открывается тапом, Esc и тап мимо закрывают ---------- */
  function initHint(h) {
    var b = h.querySelector('.pims-hint__btn'), pop = h.querySelector('.pims-hint__pop');
    if (!b || !pop) return;
    /* сверху мешает закреплённая шапка — пояснение открывается вниз */
    var place = function () {
      var hd = document.querySelector('[data-pims-header]'), top = 0;
      if (hd && getComputedStyle(hd).visibility !== 'hidden') top = Math.max(0, hd.getBoundingClientRect().bottom);
      h.classList.toggle('pims-hint_down', b.getBoundingClientRect().top - pop.offsetHeight - b.offsetHeight < top);
    };
    var set = function (o) { if (o) { place(); h.classList.remove('pims-hint_off'); } h.classList.toggle('pims-hint_open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    b.addEventListener('click', function (e) { e.preventDefault(); set(!h.classList.contains('pims-hint_open')); });
    b.addEventListener('focus', function () { if (b.matches(':focus-visible')) set(true); });
    b.addEventListener('blur', function () { set(false); });
    h.addEventListener('mouseenter', place);
    h.addEventListener('mouseleave', function () { h.classList.remove('pims-hint_off'); });
    document.addEventListener('click', function (e) { if (!h.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; set(false); if (h.matches(':hover')) h.classList.add('pims-hint_off'); });
  }

  function init() {
    document.querySelectorAll('[data-pims-ribbon]').forEach(initRibbon);
    document.querySelectorAll('[data-pims-faq]').forEach(initFaq);
    document.querySelectorAll('[data-pims-tabs]').forEach(initTabs);
    document.querySelectorAll('[data-pims-header]').forEach(initHeader);
    document.querySelectorAll('[data-pims-menu]').forEach(initMenu);
    document.querySelectorAll('[data-pims-fab]').forEach(initFab);
    initFloat();
    document.querySelectorAll('[data-pims-form]').forEach(initForm);
    document.querySelectorAll('[data-pims-hint]').forEach(initHint);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
