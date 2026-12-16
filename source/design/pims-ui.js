/* ПИМС — поведение компонентов pims- (ds/components-pravila.md: скрипты цепляются за data-атрибуты, классы меняют только состояние).
   Лента: data-pims-ribbon (+ -viewport, -prev, -next, -dots); карточки поменялись — событие pims-ribbon-change на ленте. FAQ: data-pims-faq. Вкладки и манипулы: data-pims-tabs.
   Окно и меню: data-pims-modal-open="id", data-pims-modal-close.
   Шапка: data-pims-header (светлая после прокрутки, прячется вниз). «Менеджер на связи»: data-pims-fab. Подсказка «i»: data-pims-hint.
   Плавающие кнопки внизу (data-pims-fab="auto", data-pims-float): после обложки, прячутся над data-pims-float-hide и с data-pims-float-stop. Форма с проверкой: data-pims-form. Плашка cookie: data-pims-cookie.
   Подключает build.py на все страницы и в кит.
   Модули «@mod имя … @end»: сборка для Тильды (execution/tilda_build.py) кладёт в Vibe-блок только нужные — каждый блок самодостаточен.
   Модуль подключается один раз на страницу (проверка pimsUI.<имя>); pimsUI.run(корень) запускает компоненты внутри корня, каждый элемент — один раз. */
(function () {
  'use strict';
  /* @mod core */
  var P = window.pimsUI = window.pimsUI || {};
  if (!P.run) {
    P.reg = [];
    P.use = function (sel, fn) { P.reg.push([sel, fn]); };
    P.run = function (scope) {
      scope = scope || document;
      P.reg.forEach(function (r) {
        var els = Array.prototype.slice.call(scope.querySelectorAll(r[0]));
        if (scope.matches && scope.matches(r[0])) els.unshift(scope);
        els.forEach(function (el) { var on = el.pimsOn || (el.pimsOn = {}); if (on[r[0]]) return; on[r[0]] = 1; r[1](el); });
      });
    };
  }
  /* @end */

  /* @mod scrollbar */
  /* ---------- ширина полосы прокрутки страницы: ленты уходят к видимому краю, а не под полосу ---------- */
  if (!P.scrollbar) {
    P.scrollbar = function () { document.documentElement.style.setProperty('--pims-scrollbar-w', (window.innerWidth - document.documentElement.clientWidth) + 'px'); };
    P.scrollbar(); window.addEventListener('resize', P.scrollbar); window.addEventListener('load', P.scrollbar);
  }
  /* @end */

  /* @mod ribbon */
  /* ---------- лента ---------- */
  if (!P.ribbon) {
  P.ribbon = function initRibbon(root) {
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
    /* стрелки и точки ведут к карточке по номеру, а не «на шаг от того места, где лента сейчас»: несколько быстрых нажатий не сбивают ленту.
       Пока лента едет, привязка к карточкам (scroll-snap) выключена — на iPhone она спорила с прокруткой и лента прыгала (Артур, 16 дек.) */
    var target = null, endT;
    function settle() { target = null; root.classList.remove('pims-ribbon_free'); update(); }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      target = i; root.classList.add('pims-ribbon_free');
      vp.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: 'smooth' });
      clearTimeout(endT); endT = setTimeout(settle, 900);
    }
    vp.addEventListener('scrollend', function () { if (target !== null) { clearTimeout(endT); settle(); } });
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
    var here = function () { return target !== null ? target : current(); };
    if (prev) prev.addEventListener('click', function () { go(here() - 1); });
    if (next) next.addEventListener('click', function () { var max = vp.scrollWidth - vp.clientWidth - 2; if (target === null && vp.scrollLeft >= max) return; go(here() + 1); });
    var t;
    vp.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    window.addEventListener('resize', update);
    if (window.ResizeObserver) new ResizeObserver(update).observe(vp);   /* лента в окне: при открытии окна из скрытой становится видимой — точки и стрелки по месту */
    update();
  };
  P.use('[data-pims-ribbon]', P.ribbon);
  }
  /* @end */

  /* @mod faq */
  /* ---------- FAQ: модификатор «открыт» вслед за <details>; ответ раскрывается и закрывается плавно (--pims-faq-time) ---------- */
  if (!P.faq) {
  P.faq = function initFaq(root) {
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
  };
  P.use('[data-pims-faq]', P.faq);
  }
  /* @end */

  /* @mod tabs */
  /* ---------- вкладки и манипулы: выбран один ----------
     Ряд вкладок, который листается (телефон): pims-tabs_more, пока справа есть ещё вкладки (затухание у края); нажатая вкладка выезжает к середине ряда.
     Вкладки, которые скрипт окна строит заново (мастер-класс, «Весь прайс»), — тот же ряд data-pims-tabs: скрипт зовёт pimsUI.run(окно) или ряд стоит в разметке. */
  if (!P.tabs) {
  P.tabs = function initTabs(root) {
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
    if (!root.classList.contains('pims-tabs')) return;   /* манипулы карточки аппарата — не ряд вкладок */
    var more = function () { root.classList.toggle('pims-tabs_more', root.scrollWidth - root.clientWidth - root.scrollLeft > 1); };
    root.addEventListener('scroll', more, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(more).observe(root); else window.addEventListener('resize', more);   /* и при открытии окна: ряд из скрытого становится видимым */
    if (window.MutationObserver) new MutationObserver(more).observe(root, { childList: true });   /* вкладки построены заново */
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b || b.parentNode !== root || root.scrollWidth <= root.clientWidth) return;
      var r = root.getBoundingClientRect(), q = b.getBoundingClientRect();
      root.scrollBy({ left: q.left + q.width / 2 - (r.left + r.width / 2), behavior: 'smooth' });
    });
    more();
  };
  P.use('[data-pims-tabs]', P.tabs);
  }
  /* @end */

  /* @mod modal */
  /* ---------- окно ---------- */
  if (!P.modal) {
  var lastFocus = null;
  var OUT = function (m) { return m.getAttribute('data-pims-out') || 'pims-modal_out'; };   /* класс ухода — модификатор своего блока (меню ставит свой — data-pims-out) */
  var openModal = function (m) {
    var a = document.activeElement;
    if (!(a && a.closest && a.closest('[data-pims-modal]'))) lastFocus = a;   /* из окна в окно — фокус вернётся на кнопку на странице */
    m.classList.remove(OUT(m)); m.removeAttribute('data-pims-closing');
    m.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var d = m.querySelector('[role="dialog"]') || m;
    d.setAttribute('tabindex', '-1');
    d.focus();
  };
  /* закрытие: окно уходит плавно (класс pims-modal_out, у меню — pims-menu_out; анимация из pims-ui.css), потом hidden; без анимации (reduced-motion) — сразу.
     Страница снова прокручивается, только когда не осталось открытых окон (окно спикера поверх окна мастер-класса) */
  var OPEN_SEL = '[data-pims-modal]:not([hidden]):not([data-pims-closing])';   /* уходящее окно уже не считается открытым */
  var openCount = function () { return document.querySelectorAll(OPEN_SEL).length; };
  var closeModal = function (m) {
    if (!m || m.hidden || m.classList.contains(OUT(m))) return;
    m.querySelectorAll('video').forEach(function (v) { v.pause(); });   /* видео в окне не играет после закрытия */
    var out = OUT(m);
    var done = function () { if (!m.classList.contains(out)) return; m.classList.remove(out); m.removeAttribute('data-pims-closing'); m.hidden = true; };
    m.classList.add(out); m.setAttribute('data-pims-closing', '');
    if (getComputedStyle(m).animationName === 'none') done(); else { m.addEventListener('animationend', function f(e) { if (e.target !== m) return; m.removeEventListener('animationend', f); done(); }); setTimeout(done, 600); }
    if (!openCount()) document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus && !openCount()) lastFocus.focus();
  };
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
  P.modal = window.pimsModal = { open: openModal, close: closeModal };   /* для скриптов страницы, которые сами решают, какое окно открыть */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelectorAll(OPEN_SEL);
    if (open.length) closeModal(open[open.length - 1]);   /* верхнее окно — последнее в разметке */
  });
  }
  /* @end */

  /* @mod gallery */
  /* ---------- фото в окне: плавное пролистывание и свайп ----------
     data-pims-gallery — галерея (окна мастер-класса, аппарата, Dawei); внутри: фото data-pims-gallery-photo (его src меняет скрипт окна), стрелки data-pims-gallery-step="-1" / "1",
     миниатюры data-pims-gallery-thumb (выбранная — aria-pressed="true"). Фото переключает по-прежнему скрипт окна; модуль перед нажатием стрелки или миниатюры кладёт поверх копию
     прежнего фото, а когда новое готово — прежнее уезжает в сторону, новое въезжает (--pims-gallery-time, --pims-easing). Свайп по фото на сенсорном экране нажимает стрелку. */
  if (!P.gallery) {
  P.gallery = function initGallery(root) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var photo = function () { return root.querySelector('[data-pims-gallery-photo]'); };
    var time = function () { var v = getComputedStyle(root).getPropertyValue('--pims-gallery-time').trim(); return /ms$/.test(v) ? parseFloat(v) : (parseFloat(v) * 1000 || 400); };
    var slide = function (dir) {
      var im = photo();
      if (!im || !im.animate || reduce.matches || !im.getAttribute('src')) return;
      var was = im.getAttribute('src'), frame = im.parentNode, cs = getComputedStyle(im);
      Array.prototype.forEach.call(frame.querySelectorAll('[data-pims-gallery-ghost]'), function (g) { g.remove(); });
      var ghost = im.cloneNode(false);
      ghost.removeAttribute('data-pims-gallery-photo'); ghost.removeAttribute('id'); ghost.setAttribute('data-pims-gallery-ghost', ''); ghost.setAttribute('alt', ''); ghost.setAttribute('aria-hidden', 'true');
      ghost.style.objectFit = cs.objectFit; ghost.style.objectPosition = cs.objectPosition; ghost.style.backgroundColor = getComputedStyle(frame).backgroundColor;
      frame.insertBefore(ghost, im.nextSibling);
      setTimeout(function () {   /* скрипт окна уже сменил фото */
        if (im.getAttribute('src') === was) { ghost.remove(); return; }
        var run = function () {
          if (!ghost.parentNode) return;
          var t = time(), ease = getComputedStyle(root).getPropertyValue('--pims-easing').trim() || 'ease';
          ghost.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-dir * 100) + '%)' }], { duration: t, easing: ease }).onfinish = function () { ghost.remove(); };
          im.animate([{ transform: 'translateX(' + (dir * 100) + '%)' }, { transform: 'translateX(0)' }], { duration: t, easing: ease });
        };
        if (im.decode) im.decode().then(run, run); else run();
      }, 0);
    };
    /* направление: стрелка — её шаг; миниатюра — левее или правее выбранной */
    root.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      var s = e.target.closest('[data-pims-gallery-step]');
      if (s) { slide(+s.getAttribute('data-pims-gallery-step') < 0 ? -1 : 1); return; }
      var th = e.target.closest('[data-pims-gallery-thumb]');
      if (!th || th.getAttribute('aria-pressed') === 'true') return;
      var all = Array.prototype.slice.call(root.querySelectorAll('[data-pims-gallery-thumb]')), cur = -1;
      all.forEach(function (x, i) { if (x.getAttribute('aria-pressed') === 'true') cur = i; });
      slide(all.indexOf(th) < cur ? -1 : 1);
    }, true);
    /* свайп по фото: влево — следующее, вправо — предыдущее */
    var sx = null, sy = 0;
    root.addEventListener('touchstart', function (e) {
      sx = null;
      var im = photo();
      if (e.touches.length !== 1 || !im || !im.parentNode.contains(e.target) || e.target.closest('button, a')) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      var b = root.querySelector('[data-pims-gallery-step="' + (dx < 0 ? 1 : -1) + '"]');
      if (b && !b.closest('[hidden]')) b.click();
    }, { passive: true });
  };
  P.use('[data-pims-gallery]', P.gallery);
  }
  /* @end */

  /* @mod mkslug */
  /* ---------- адрес мастер-класса: pimsUI.mkslug(название, день, месяц) → «morpheus8-lumecca-0311» ----------
     Название — короткое, как на карточке расписания (поле t в данных); латиница транслитом, нижний регистр, слова через «-», в конце день и месяц ДДММ.
     Ссылка мастер-класса — страница «Мастер-классы» с этим адресом после #: окно мастер-класса открывается сразу. pimsUI.mkslugDate(адрес) → [день, месяц] или null. */
  if (!P.mkslug) {
    var slugTR = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya' };
    var slugTwo = function (n) { n = String(+n || 0); return n.length < 2 ? '0' + n : n; };
    P.mkslug = function (title, d, m) {
      var s = String(title || '').toLowerCase().replace(/[а-яё]/g, function (c) { return slugTR[c]; }).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      return (s ? s + '-' : '') + slugTwo(d) + slugTwo(m);
    };
    P.mkslugDate = function (slug) { var r = /(?:^|-)(\d\d)(\d\d)$/.exec(String(slug || '')); return r ? [+r[1], +r[2]] : null; };
  }
  /* @end */

  /* @mod mkdata */
  /* ---------- расписание мастер-классов из каталога Тильды: pimsUI.mkData(cb) → cb(список) или cb(null), если каталог недоступен ----------
     Каталог — раздел «Мастер-классы» магазина Тильды (проект 66893609). Один товар — одна дата. Поля товара:
       Название — коротко, как на карточке (Morpheus8 + Lumecca); Короткое описание — строка под названием; Метка — «Новинка» и т. п.;
       картинка товара (необязательно) — обложка карточки вместо картинки по программе; «Скрыть товар» — убрать с сайта.
     Характеристики: Дата (ДД.ММ.ГГГГ, обязательно), Спикер (имя и фамилия), Программа (из списка MKD_PROG — от неё тексты окна, тема фильтра и обложка),
       Формат (Теория и практика / Под закупку нитей / Постановка руки / Интенсив …), Время (по умолчанию 10:00), Название в окне, Подзаголовок в окне — по желанию.
     Элемент списка: {d, m (1–12), y, w, t, p, f, tag, sp (ключ спикера или имя), spn (имя), type, cat, cv, n, ps, time, img, uid}. Загрузка одна на страницу, ответ раздаётся всем блокам. */
  if (!P.mkData) {
    var MKD_URL = 'https://store.tildaapi.com/api/getproductslist/?storepartuid=488331524033&getparts=false&getoptions=false&slice=1&size=200&c=';
    /* программа → тексты окна (type), тема фильтра (cat), обложка (cv) */
    var MKD_PROG = { 'inmode': ['inmode', 'inmode', 'inmode'], 'volnewmer': ['vol', 'vol', 'vol'], 'интенсив volnewmer': ['volint', 'vol', 'vol'],
      'постановка руки volnewmer': ['ind', 'vol', 'hand'], 'постановка руки inmode': ['indm', 'inmode', 'hand'], 'smas-лифтинг': ['smas', 'smas', 'smas'], 'smas': ['smas', 'smas', 'smas'],
      'препараты': ['inj', 'inj', 'inj'], 'нити': ['thr', 'inj', 'thr'], 'нити gruzdev trend': ['gt', 'inj', 'thr'] };
    var MKD_SP = { 'екатерина пономарева': 'ponomareva', 'алена кольке': 'kolke', 'анна кузовлева': 'kuzovleva', 'оюна анганова': 'anganova', 'заза абаев': 'abaev', 'алексей святогор': 'svyatogor', 'алексей кодяков': 'kodyakov', 'наталья бойко': 'boyko' };
    var MKD_WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
    var mkdNorm = function (s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(); };
    /* программа не указана или с опечаткой — угадываем по названию */
    var mkdGuess = function (t) { t = mkdNorm(t); return /volnewmer/.test(t) ? MKD_PROG.volnewmer : /ultraformer|beelift|smas/.test(t) ? MKD_PROG.smas : /нит|triple|трипл/.test(t) ? MKD_PROG['нити'] : /morpheus|lumecca|inmode/.test(t) ? MKD_PROG.inmode : MKD_PROG['препараты']; };
    var mkdItem = function (o) {
      var ch = {}; (o.characteristics || []).forEach(function (c) { ch[mkdNorm(c.title)] = String(c.value || '').trim(); });
      var dt = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(ch['дата'] || ''); if (!dt || !o.title) return null;
      var d = +dt[1], m = +dt[2], y = +dt[3], day = new Date(y, m - 1, d); if (day.getMonth() !== m - 1) return null;
      var pr = MKD_PROG[mkdNorm(ch['программа'])] || mkdGuess(o.title), spn = ch['спикер'] || '', img = '';
      try { img = (JSON.parse(o.gallery || '[]')[0] || {}).img || ''; } catch (e) {}
      var unesc = function (s) { return String(s || '').replace(new RegExp('#' + 'nbsp;', 'g'), ' ').replace(/&nbsp;/g, ' ').trim(); };   /* «#»+«nbsp;» раздельно: Тильда меняет такую строку в коде блока на &nbsp; */
      return { d: d, m: m, y: y, w: MKD_WD[day.getDay()], t: unesc(o.title), p: unesc(o.descr).replace(/<[^>]*>/g, ''), f: ch['формат'] || 'Теория и практика', tag: unesc(o.mark),
        sp: MKD_SP[mkdNorm(spn)] || spn, spn: spn, type: pr[0], cat: pr[1], cv: pr[2], n: ch['название в окне'] || '', ps: ch['подзаголовок в окне'] || '', time: ch['время'] || '', img: img, uid: o.uid };
    };
    var mkdQ = [], mkdRes, mkdBusy = false;
    var mkdDone = function (r) { mkdRes = r; var q = mkdQ; mkdQ = []; q.forEach(function (cb) { try { cb(r); } catch (e) { if (window.console) console.error(e); } }); };
    P.mkData = function (cb) {
      if (mkdRes !== undefined) { cb(mkdRes); return; }
      mkdQ.push(cb); if (mkdBusy) return; mkdBusy = true;
      var ok = false, tm = setTimeout(function () { if (!ok) { ok = true; mkdDone(null); } }, 6000);
      fetch(MKD_URL + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
        if (ok) return; ok = true; clearTimeout(tm);
        mkdDone((j && j.products || []).map(mkdItem).filter(Boolean));
      }).catch(function () { if (!ok) { ok = true; clearTimeout(tm); mkdDone(null); } });
    };
  }
  if (!P.mkCovers) {   /* своя проверка: на странице могут стоять блоки со старой версией модуля без обложек */
      /* обложки и фото окна по направлениям — раздел «Мастер-классы — обложки»: pimsUI.mkCovers(cb) → cb({inmode: [[подпись, картинка], …], …}) или cb(null).
         Название товара — направление (InMode, Volnewmer, SMAS-лифтинг, Нити, Препараты, Постановка руки); первая картинка — обложка карточки, все — фото окна (подпись = alt). */
      var MKC_URL = 'https://store.tildaapi.com/api/getproductslist/?storepartuid=603869004743&getparts=false&getoptions=false&slice=1&size=50&c=';
      var MKC_KEY = { 'inmode': 'inmode', 'volnewmer': 'vol', 'smas-лифтинг': 'smas', 'smas': 'smas', 'нити': 'thr', 'препараты': 'inj', 'постановка руки': 'hand' };
      var mkcQ = [], mkcRes, mkcBusy = false;
      var mkcDone = function (r) { mkcRes = r; var q = mkcQ; mkcQ = []; q.forEach(function (cb) { try { cb(r); } catch (e) { if (window.console) console.error(e); } }); };
      P.mkCovers = function (cb) {
        if (mkcRes !== undefined) { cb(mkcRes); return; }
        mkcQ.push(cb); if (mkcBusy) return; mkcBusy = true;
        var ok = false, tm = setTimeout(function () { if (!ok) { ok = true; mkcDone(null); } }, 6000);
        fetch(MKC_URL + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
          if (ok) return; ok = true; clearTimeout(tm);
          var r = {}, n = 0;
          (j && j.products || []).forEach(function (o) {
            var k = MKC_KEY[String(o.title || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim()], g = []; if (!k) return;
            try { g = JSON.parse(o.gallery || '[]'); } catch (e) {}
            g = g.filter(function (x) { return x && x.img; }).map(function (x) { return [String(x.alt || o.title).trim(), x.img]; });
            if (g.length) { r[k] = g; n++; }
          });
          mkcDone(n ? r : null);
        }).catch(function () { if (!ok) { ok = true; clearTimeout(tm); mkcDone(null); } });
      };
  }
  /* @end */

  /* @mod devdata */
  /* ---------- аппараты в аренду из каталога Тильды: pimsUI.devData(cb) → cb(список) или cb(null), если каталог недоступен или пуст ----------
     Каталог — раздел «Аренда аппаратов» магазина Тильды (проект 66893609). Один товар — одна карточка; порядок товаров = порядок на сайте; «Скрыть товар» — убрать с сайта.
     Поля товара: Название — как на карточке (InMode); Короткое описание — строка под названием; Метка — «Новинка» и т. п.; картинка товара — фото 4:3.
     Характеристики: Окно — какой аппарат открывать по «Подробнее» (название из окна аппарата: Morpheus8, Ultraformer III …; по умолчанию — Название);
       Почасово / Почасово, за; Посуточно / Посуточно, за; В вашей клинике / В вашей клинике, за (аренда на срок, считается посуточной);
       Манипулы — через запятую (Morpheus8, Lumecca): переключатель на карточке, каждая манипула — свой аппарат окна.
     Элемент: {n, t, tag, img, win, hps: [имя], f: {hour: [цена, за], day: [цена, за], clinic: [цена, за]}, uid}. Загрузка одна на страницу. */
  if (!P.devData) {
    var DVD_URL = 'https://store.tildaapi.com/api/getproductslist/?storepartuid=480617664643&getparts=false&getoptions=false&slice=1&size=100&c=';
    var dvdNorm = function (s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(); };
    var dvdTxt = function (s) { return String(s || '').replace(new RegExp('#' + 'nbsp;', 'g'), ' ').replace(/&nbsp;/g, ' ').replace(/<[^>]*>/g, '').trim(); };
    var dvdItem = function (o) {
      if (!o || !o.title) return null;
      var ch = {}; (o.characteristics || []).forEach(function (c) { ch[dvdNorm(c.title)] = dvdTxt(c.value); });
      var f = {}, img = '';
      [['hour', 'почасово'], ['day', 'посуточно'], ['clinic', 'в вашей клинике']].forEach(function (x) { if (ch[x[1]]) f[x[0]] = [ch[x[1]], ch[x[1] + ', за'] || '']; });
      try { img = (JSON.parse(o.gallery || '[]')[0] || {}).img || ''; } catch (e) {}
      return { n: dvdTxt(o.title), t: dvdTxt(o.descr), tag: dvdTxt(o.mark), img: img, win: ch['окно'] || dvdTxt(o.title),
        hps: (ch['манипулы'] || '').split(',').map(function (h) { return h.trim(); }).filter(Boolean), f: f, uid: o.uid };
    };
    var dvdQ = [], dvdRes, dvdBusy = false;
    var dvdDone = function (r) { dvdRes = r; var q = dvdQ; dvdQ = []; q.forEach(function (cb) { try { cb(r); } catch (e) { if (window.console) console.error(e); } }); };
    P.devData = function (cb) {
      if (dvdRes !== undefined) { cb(dvdRes); return; }
      dvdQ.push(cb); if (dvdBusy) return; dvdBusy = true;
      var ok = false, tm = setTimeout(function () { if (!ok) { ok = true; dvdDone(null); } }, 6000);
      fetch(DVD_URL + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
        if (ok) return; ok = true; clearTimeout(tm);
        var a = (j && j.products || []).map(dvdItem).filter(Boolean); dvdDone(a.length ? a : null);
      }).catch(function () { if (!ok) { ok = true; clearTimeout(tm); dvdDone(null); } });
    };
    /* номер аппарата в окне по названию (окна загружаются после блоков: до этого — -1) */
    P.devIdx = function (name) {
      var D = window.pimsDev, L = D && D.list; if (!L) return -1;
      for (var i = 0; i < L.length; i++) if (dvdNorm(L[i].n) === dvdNorm(name)) return i;
      return -1;
    };
    /* карточка аппарата pims-device-card из элемента каталога; tgBase — адрес Telegram менеджера (без ?text) */
    var DVD_HPI = { 'morpheus8': 'media/hp-m8.webp', 'lumecca': 'media/hp-lum.webp' };
    var DVD_FL = { hour: 'Почасово', day: 'Посуточно', clinic: 'В вашей клинике' };
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    P.devCard = function (x, tgBase) {
      var win = x.hps.length ? x.hps[0] : x.win, k = P.devIdx(win);
      var tg = function (n) { return tgBase + '?text=' + encodeURIComponent('Здравствуйте! Хочу арендовать ' + n + '. Подскажите условия.'); };
      var media = '<div class="pims-device-card__media">' + (x.img ? '<img class="pims-device-card__photo" src="' + esc(x.img) + '" alt="' + esc('Аппарат ' + x.n) + '" loading="lazy">' : '') +
        (x.hps.length ? '<div class="pims-device-card__hps" role="group" aria-label="Манипула">' + x.hps.map(function (h, i) {
          var im = DVD_HPI[dvdNorm(h)];
          return '<button class="pims-device-card__hp' + (i ? '' : ' pims-device-card__hp_selected') + '" type="button" data-msw="' + P.devIdx(h) + '" data-dev-n="' + esc(h) + '" aria-pressed="' + !i + '">' +
            (im ? '<img class="pims-device-card__hp-img" src="' + im + '" alt="" loading="lazy">' : '') + '<span>' + esc(h) + '</span></button>';
        }).join('') + '</div>' : '') +
        (x.tag ? '<span class="pims-device-card__tags"><span class="pims-chip pims-chip_color_lime">' + esc(x.tag) + '</span></span>' : '') + '</div>';
      var rows = ['hour', 'day', 'clinic'].filter(function (f) { return x.f[f]; }).map(function (f) {
        var p = x.f[f], u = !p[1] || /^в (сутки|час)$/.test(p[1]) ? '' : ' <small class="pims-kv__note">(' + esc(p[1]).replace(/ /g, ' ') + ')</small>';
        return '<div class="pims-kv"><span class="pims-kv__label">' + DVD_FL[f] + u + '</span><b class="pims-kv__value">' + esc(p[0]) + '</b></div>';
      }).join('');
      return '<article class="pims-device-card" data-dev="' + k + '" data-dev-n="' + esc(win) + '" tabindex="0">' + media +
        '<div class="pims-device-card__body"><h3 class="pims-device-card__title pims-text-h3">' + esc(x.n) + '</h3><p class="pims-device-card__text pims-text-card">' + esc(x.t).replace(/(\S+-\S+)/g, '<span class="nw">$1</span>') + '</p>' +
        '<div class="pims-device-card__prices">' + rows + '</div></div>' +
        '<div class="pims-device-card__actions"><a class="pims-btn pims-btn_size_md pims-btn_color_red" href="' + esc(tg(win)) + '" target="_blank" rel="noopener" data-rent>Арендовать</a>' +
        '<button class="pims-btn pims-btn_size_md pims-btn_color_outline" type="button" data-dev="' + k + '" data-dev-n="' + esc(win) + '">Подробнее</button></div></article>';
    };
    /* перед окном аппарата: номер [data-dev] по названию (data-dev-n) — окна могли загрузиться позже карточек */
    P.devFix = function (root) {
      var fix = function (e) {
        var c = e.target.closest && e.target.closest('[data-dev-n]'); if (!c || !root.contains(c)) return;
        c = c.closest('.pims-device-card') || c;
        c.querySelectorAll('[data-dev-n]').forEach(function (b) { var i = P.devIdx(b.getAttribute('data-dev-n')); if (i >= 0) b.setAttribute(b.hasAttribute('data-msw') ? 'data-msw' : 'data-dev', i); });
        var i = P.devIdx(c.getAttribute('data-dev-n')); if (i >= 0) c.setAttribute('data-dev', i);
      };
      root.addEventListener('click', fix, true); root.addEventListener('keydown', fix, true);
    };
  }
  /* @end */

  /* @mod header */
  /* ---------- шапка: светлая после прокрутки, прячется при прокрутке вниз ---------- */
  if (!P.header) {
  P.header = function initHeader(h) {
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
  };
  P.use('[data-pims-header]', P.header);
  }
  /* @end */

  /* @mod anchor */
  /* ---------- плавная прокрутка к разделу по ссылке #раздел (Артур, 16 дек.) ----------
     Ссылка на раздел этой же страницы: плавно, с зазором сверху (--pims-anchor-gap) и с учётом шапки,
     если она будет видна. Адрес не меняется — метки окон (#аппарат, #мастер-класс) не трогаем.
     Пришли по ссылке с другой страницы (/arenda#rent) — после загрузки встаём с тем же отступом. */
  if (!P.anchor) {
  P.anchor = function initAnchor() {
    if (P.anchor.on) return;
    P.anchor.on = true;
    var gap = function () { var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pims-anchor-gap')); return isNaN(v) ? 24 : v; };
    var target = function (id) {
      var el = id && document.getElementById(id);
      return el && !el.closest('[data-pims-modal]') && el.offsetParent !== null ? el : null;
    };
    var go = function (el, smooth) {
      var top = el.getBoundingClientRect().top + window.scrollY, h = document.querySelector('[data-pims-header]');
      var hidden = h && h.getAttribute('data-pims-header') === 'hide' && top > window.scrollY;
      var y = Math.max(0, top - gap() - (h && !hidden && getComputedStyle(h).position !== 'static' ? h.offsetHeight : 0));
      var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: y, behavior: smooth && !still ? 'smooth' : 'auto' });
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || a.target === '_blank') return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname !== location.pathname || !u.hash) return;
      var id = decodeURIComponent(u.hash.slice(1));
      if (id === 'top') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var el = target(id);
      if (!el) return;
      e.preventDefault();
      go(el, true);
    });
    var arrive = function () { var el = target(decodeURIComponent(location.hash.slice(1))); if (el) go(el, false); };
    if (document.readyState === 'complete') setTimeout(arrive, 300); else window.addEventListener('load', function () { setTimeout(arrive, 300); });
  };
  P.use('[data-pims-header]:not([data-pims-noanchor])', P.anchor);   /* свой селектор: модули с одинаковым селектором запускаются один раз на элемент */
  }
  /* @end */

  /* @mod menu */
  /* ---------- меню: уходит своей анимацией (фото справа убрано — Артур, 16 дек.) ---------- */
  if (!P.menu) {
  P.menu = function initMenu(m) {
    m.setAttribute('data-pims-out', 'pims-menu_out');   /* окно-модуль закрывает меню своей анимацией ухода */
  };
  P.use('[data-pims-menu]', P.menu);
  }
  /* @end */

  /* @mod fab */
  /* ---------- «Менеджер на связи»: окошко (data-pims-fab); когда кнопка видна (data-pims-fab="auto") — решает initFloat ---------- */
  if (!P.fab) {
  P.fab = function initFab(f) {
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
  };
  P.use('[data-pims-fab]', P.fab);
  }
  /* @end */

  /* @mod float */
  /* ---------- плавающие кнопки внизу экрана: «Менеджер на связи» (data-pims-fab="auto") и кнопка страницы pims-page-stick (data-pims-float) ----------
     Видны только после обложки; прячутся, пока на экране блок со своими кнопками (data-pims-float-hide: обложка, каталог, расписание, квиз, покупка, FAQ, лид-магнит, контакты),
     и с подвала (data-pims-float-stop) до конца страницы — на всех ширинах (проверка 10 дек.). Прилипшая и уже закрытая следующими секциями обложка (visibility:hidden) не считается.
     Ещё прячутся, пока под ними ссылка или кнопка страницы (стрелки лент, «Подробнее», карточки-ссылки), и возвращаются через полсекунды после (проверка 11 дек.).
     Открытое окошко «Менеджер на связи» не прячется, пока его не закрыли.
     «Менеджер на связи» (16 дек.): на всех страницах прячется, только пока прямо под ним обложка или подвал; над блоками и ссылками не прячется, у плашки cookie поднимается над ней. */
  if (!P.float) {
  P.float = function initFloat(f) {
    var raf = 0, until = 0, timer = 0;
    /* под кнопкой ссылка или кнопка страницы (стрелки лент, «Подробнее», карточки-ссылки) — кнопку прячем, пока они не уйдут из-под неё */
    var hit = f.hasAttribute('data-pims-float') ? f : (f.querySelector('[data-pims-fab-toggle]') || f);
    var covers = function () {
      var r = hit.getBoundingClientRect(); if (!r.width) return false;
      /* сетка точек: шаг не больше 24 px — стрелка ленты (36 px) не проскочит между ними */
      var pts = [], nx = Math.max(2, Math.ceil((r.width - 8) / 24)), rows = [r.top + 4, r.top + r.height / 2, r.bottom - 4];
      for (var i = 0; i <= nx; i++) rows.forEach(function (y) { pts.push([r.left + 4 + (r.width - 8) * i / nx, y]); });
      return pts.some(function (p) {
        return document.elementsFromPoint(p[0], p[1]).some(function (x) {
          return !x.closest('[data-pims-fab], [data-pims-float]') && !!x.closest('a, button, input, select, textarea, summary, [role="tab"]');
        });
      });
    };
    var upd = function () {
      raf = 0;
      var stop = document.querySelector('[data-pims-float-stop]'), vh = window.innerHeight, fab = !f.hasAttribute('data-pims-float'), away;
      if (fab) {
        /* «Менеджер на связи» — на всех страницах (Артур, 16 дек.): прячется, только пока прямо под ним обложка (первый блок с data-pims-float-hide) или подвал;
           над остальными блоками и ссылками не прячется; пока открыта плашка cookie — стоит над ней (--pims-fab-raise) */
        var ck = document.querySelector('[data-pims-cookie]:not([hidden])');
        f.style.setProperty('--pims-fab-raise', ck ? Math.max(0, Math.round(vh - ck.getBoundingClientRect().top)) + 'px' : '0px');
        var hr = hit.getBoundingClientRect(), cover = document.querySelector('section[data-pims-float-hide]');
        var cr = cover && cover.style.visibility !== 'hidden' && cover.getBoundingClientRect();
        away = !!(cr && cr.height && cr.bottom > hr.top) || (!!stop && stop.getBoundingClientRect().top < hr.bottom);
      } else {
        away = !!stop && stop.getBoundingClientRect().top < vh;
        document.querySelectorAll('[data-pims-float-hide]').forEach(function (el) { if (away || el.style.visibility === 'hidden') return; var r = el.getBoundingClientRect(); if (r.height && r.top < vh && r.bottom > 0) away = true; });
      }
      var pop = fab && f.querySelector('[data-pims-fab-pop]'), open = !!pop && !pop.hidden;
      if (!fab && !away) {
        var now = Date.now();
        if (covers()) until = now + 500;   /* вернётся через полсекунды после того, как под ней ничего не стало, — без мигания */
        if (now < until) { away = true; clearTimeout(timer); timer = setTimeout(later, until - now + 20); }
      }
      if (f.hasAttribute('data-pims-float')) { f.classList.toggle('pims-page-stick_on', !away); return; }
      f.classList.toggle('pims-fab_hidden', away && !open);
    };
    var later = function () { if (!raf) raf = requestAnimationFrame(upd); };
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    upd();
  };
  P.use('[data-pims-fab="auto"], [data-pims-float]', P.float);
  }
  /* @end */

  /* @mod form */
  /* ---------- форма с проверкой (data-pims-form): свои подсказки по-русски под полем вместо подсказок браузера ----------
     Пустое обязательное поле — текст из data-pims-error («Введите имя», «Введите телефон», «Отметьте согласие»), неполный номер телефона (не 10 цифр после +7) — data-pims-error-format.
     Поле с ошибкой — pims-field_invalid и подсказка pims-field__error под ним (для чтения с экрана — описание поля); исправили — подсказка уходит.
     Пока есть ошибка, отправка дальше не идёт (обработчик страницы не срабатывает), фокус — на первое поле с ошибкой. window.pimsForm.clear(форма) — убрать ошибки. */
  if (!P.form) {
  var formErr = 0;
  var fieldProblem = function (i) {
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
  };
  var setFieldError = function (i, msg) {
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
  };
  var fieldsOf = function (form) { return form.querySelectorAll('.pims-field__input, .pims-field__check'); };
  P.form = function initForm(form) {
    form.noValidate = true;   /* подсказки браузера (по-английски) не показываем — свои */
    var recheck = function (e) { if (e.target.getAttribute('aria-invalid') === 'true') setFieldError(e.target, fieldProblem(e.target)); };
    form.addEventListener('input', recheck);
    form.addEventListener('change', recheck);
  };
  P.use('[data-pims-form]', P.form);
  /* проверка раньше обработчиков страницы: перехват на document */
  document.addEventListener('submit', function (e) {
    var form = e.target; if (!form.matches || !form.matches('[data-pims-form]')) return;
    var first = null;
    fieldsOf(form).forEach(function (i) { var m = fieldProblem(i); setFieldError(i, m); if (m && !first) first = i; });
    if (first) { e.preventDefault(); e.stopPropagation(); first.focus(); }
  }, true);
  window.pimsForm = { clear: function (form) { if (form) fieldsOf(form).forEach(function (i) { setFieldError(i, ''); }); } };
  }
  /* @end */

  /* @mod hint */
  /* ---------- подсказка «i»: на сенсорном экране открывается тапом, Esc и тап мимо закрывают ---------- */
  if (!P.hint) {
  P.hint = function initHint(h) {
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
  };
  P.use('[data-pims-hint]', P.hint);
  }
  /* @end */

  /* @mod cookie */
  /* ---------- плашка cookie (data-pims-cookie): видна, пока не нажали «Понятно» (data-pims-cookie-ok); ответ — в localStorage.
     Хранилище недоступно (приватный режим, запрет) — плашка просто прячется до перезагрузки. Показ и скрытие пересчитывают плавающие кнопки (модуль float слушает прокрутку). ---------- */
  if (!P.cookie) {
  P.cookie = function initCookie(c) {
    var key = 'pims-cookie-ok', seen = false;
    try { seen = window.localStorage.getItem(key) === '1'; } catch (e) {}
    if (seen) return;
    var ok = c.querySelector('[data-pims-cookie-ok]');
    if (ok) ok.addEventListener('click', function () {
      try { window.localStorage.setItem(key, '1'); } catch (e) {}
      c.hidden = true;
      window.dispatchEvent(new Event('scroll'));
    });
    c.hidden = false;
    window.dispatchEvent(new Event('scroll'));
  };
  P.use('[data-pims-cookie]', P.cookie);
  }
  /* @end */

  /* @mod run */
  var start = function () { P.run(document); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  /* @end */
})();
