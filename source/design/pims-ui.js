/* ПИМС — поведение компонентов pims- (ds/components-pravila.md: скрипты цепляются за data-атрибуты, классы меняют только состояние).
   Лента: data-pims-ribbon (+ -viewport, -prev, -next, -dots). FAQ: data-pims-faq. Вкладки и манипулы: data-pims-tabs.
   Окно: data-pims-modal-open="id", data-pims-modal-close. Подключает build.py на все страницы и в кит. */
(function () {
  'use strict';

  /* ---------- лента ---------- */
  function initRibbon(root) {
    var vp = root.querySelector('[data-pims-ribbon-viewport]');
    if (!vp) return;
    var track = vp.firstElementChild;
    var items = track ? Array.prototype.slice.call(track.children) : [];
    var prev = root.querySelector('[data-pims-ribbon-prev]');
    var next = root.querySelector('[data-pims-ribbon-next]');
    var dotsBox = root.querySelector('[data-pims-ribbon-dots]');
    var dots = [];
    if (dotsBox) {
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
      if (prev) prev.disabled = vp.scrollLeft <= 2;
      if (next) next.disabled = atEnd;
    }
    if (prev) prev.addEventListener('click', function () { vp.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { vp.scrollBy({ left: step(), behavior: 'smooth' }); });
    var t;
    vp.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- FAQ: модификатор «открыт» вслед за <details> ---------- */
  function initFaq(root) {
    root.querySelectorAll('details').forEach(function (d) {
      var sync = function () { d.classList.toggle('pims-faq__item_open', d.open); };
      d.addEventListener('toggle', sync);
      sync();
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
    lastFocus = document.activeElement;
    m.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var d = m.querySelector('[role="dialog"]') || m;
    d.setAttribute('tabindex', '-1');
    d.focus();
  }
  function closeModal(m) {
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
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('[data-pims-modal]:not([hidden])');
    if (open) closeModal(open);
  });

  function init() {
    document.querySelectorAll('[data-pims-ribbon]').forEach(initRibbon);
    document.querySelectorAll('[data-pims-faq]').forEach(initFaq);
    document.querySelectorAll('[data-pims-tabs]').forEach(initTabs);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
