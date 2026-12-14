  /* окно «Весь прайс» (#prModal) — только на «Аренде», блоком в конце страницы.
     Открывается по [data-pr] из любого блока (шапка «Прайс», «Весь прайс» в каталоге) — делегированием на document, в момент нажатия; другие окна и меню закрывает.
     Вкладки по аппаратам и карточка аппарата — из данных окна аппарата (window.pimsDev.list, лениво: окна подвала выполняются позже) + Ultraformer MPT, как на странице аренды.
     Постоянные тексты карточки — в разметке (template #prTpl). «Подробнее об аппарате» — [data-dev]: его ловит окно аппарата, прайс при этом прячется (как на сайте).
     Разметка, которую рисует скрипт, собирается через el(): каждый класс — отдельной строкой, чтобы сборщик взял его стили в блок. */
  var M = root.querySelector('#prModal');
  if (M && !P.priceWin) {
    P.priceWin = M;
    var TG = 'https://t.me/marina_pims';
    var tg = function (t) { return TG + '?text=' + encodeURIComponent(t); };
    var attr = function (v) { return (v == null ? '' : String(v)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var el = function (t, cls, at, inner) {
      var s = '<' + t + (cls ? ' class="' + cls + '"' : '');
      for (var k in at || {}) s += ' ' + k + '="' + attr(at[k]) + '"';
      return s + '>' + (inner || '') + '</' + t + '>';
    };
    /* Ultraformer MPT — есть только на «Аренде» (на сайте скрипт страницы добавляет его к аппаратам): добавляем в данные окна аппарата, чтобы [data-dev] открывал и его */
    var MPT = {n:"Ultraformer MPT",t:"SMAS-лифтинг нового поколения",m:{day:["от 35 ₽","за линию","посуточно — сверить"],hour:["от 35 ₽","за линию"]},
      rows:[["По линиям",[["До 2 000 линий","40 ₽ за линию"],["От 2 000 линий","35 ₽ за линию"]],"Чем больше линий, тем дешевле линия."]]};
    var list = function () {
      var D = window.pimsDev; if (!D || !D.list) return null;
      if (!D.list.some(function (d) { return d.n === MPT.n; })) D.list.push(MPT);
      return D.list;
    };
    /* окно — к окнам подвала (#t-footer), как на сайте «окно — из секции в body»: обёртки блоков страницы скрипт обложки поднимает по z-index (наплыв),
       и окно внутри своей обёртки оказалось бы под шапкой. В редакторе Тильды — на месте. */
    var all = document.getElementById('allrecords');
    var edit = !!all && all.getAttribute('data-tilda-mode') === 'edit';
    var ready = function () { list(); if (!edit) (document.getElementById('t-footer') || document.body).appendChild(root); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
    /* вкладки — в порядке каталога аренды; фото аппаратов — как в каталоге (InMode — платформа целиком) */
    var ORDER = ['Morpheus8', 'Ultraformer III', 'Volnewmer', 'BeeLift', 'Heleo 4'];   /* Ultraformer MPT не показываем (Артур, 14 декабря) */
    var IMG = {'Morpheus8': 'media/dv-inmode3.webp', 'Ultraformer III': 'media/dv-uf3.webp', 'Ultraformer MPT': 'media/dv-ufmpt.webp', 'Volnewmer': 'media/dv-vol.webp', 'BeeLift': 'media/dv-bee.webp', 'Heleo 4': 'media/dv-heleo.webp'};
    var nm = function (d) { return d.n === 'Morpheus8' ? 'InMode' : d.n; };
    var tpl = M.querySelector('#prTpl'), tabs = M.querySelector('#prTabs'), body = M.querySelector('#prBody'), L = null, ks = [], cur = 0;
    /* значки внутри template сборщик не встраивает — значок Telegram кнопки «Арендовать» рисуем здесь */
    tpl.content.querySelectorAll('use').forEach(function (u) {
      if (u.getAttribute('href') !== '#i-tg') return;
      var s = u.parentNode; s.setAttribute('viewBox', '0 0 24 24');
      s.innerHTML = el('path', 0, { fill: 'currentColor', d: 'M21.5 4.3 2.9 11.4c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.4 4.8 3.5c.6.4 1.4.1 1.6-.6l3-15.6c.2-.9-.7-1.6-1.5-1.3zm-4 4.1-7.7 6.9-.3 3-1.3-4 9-6.2c.3-.2.6.1.3.3z' });
    });
    var kv = function (x) { return el('div', 'pims-kv', {}, el('span', 'pims-kv__label', {}, x[0]) + el('b', 'pims-kv__value', {}, x[1])); };
    var group = function (title, rows, note) {
      var nt = note ? el('p', 'pims-ar-price__note pims-text-caption', {}, note) : '';
      return el('div', 'pims-ar-price__group', {}, el('p', 'pims-ar-price__group-title pims-text-eyebrow', {}, title) + rows.map(kv).join('') + nt);
    };
    var card = function (k) {
      var d = L[k], box = document.createElement('div');
      box.appendChild(tpl.content.cloneNode(true));
      box.querySelector('.pims-ar-price__img').src = IMG[d.n] || '';
      box.querySelectorAll('[data-pr-name]').forEach(function (e, i) { e.textContent = (i ? ' ' : '') + nm(d); });
      box.querySelector('[data-pr-sub]').textContent = d.t;
      var gr = box.querySelector('[data-pr-groups]');
      gr.innerHTML = d.rows.map(function (r) { return group(r[0], r[1], r[2]); }).join('') + (d.tips ? group(gr.getAttribute('data-tips-title'), d.tips) : '');
      box.querySelector('[data-pr-rent]').href = tg('Здравствуйте! Хочу арендовать ' + nm(d) + '. Подскажите условия.');
      box.querySelector('[data-pr-more]').setAttribute('data-dev', k);
      return box.innerHTML;
    };
    var show = function (i) {
      cur = i;
      tabs.querySelectorAll('[data-pk]').forEach(function (b, n) { var on = n === i; b.classList.toggle('pims-tabs__tab_selected', on); b.setAttribute('aria-selected', on); });
      body.innerHTML = card(ks[i]);
    };
    var open = function () {
      L = list(); if (!L) return;
      ks = [];
      ORDER.forEach(function (n) { for (var k = 0; k < L.length; k++) if (L[k].n === n) { ks.push(k); return; } });
      tabs.innerHTML = ks.map(function (k, i) { return el('button', 'pims-tabs__tab', { type: 'button', role: 'tab', 'aria-selected': 'false', 'data-pk': i }, nm(L[k])); }).join('');
      show(Math.min(cur, ks.length - 1));
      document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); });
      P.modal.open(M);
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pr]');
      if (!b) return;
      e.preventDefault(); open();
    });
    M.addEventListener('click', function (e) {
      var t = e.target.closest('[data-pk]'); if (t) { show(+t.getAttribute('data-pk')); return; }
      /* «Подробнее об аппарате»: окно аппарата откроется поверх (его обработчик — на document, позже), прайс прячем, как на сайте */
      if (e.target.closest('[data-dev]') && window.pimsDev) M.hidden = true;
    });
  }
