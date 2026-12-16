  /* окно спикера (#spModal) страницы «Мастер-классы»: открывается щелчком по карточке спикера [data-sp] в любом блоке (кроме стрелок ленты), как на сайте.
     Фото (или инициалы), имя, должность и скрытая справка .pims-mk-speakers__bio берутся из самой карточки — тексты живут в блоке спикеров.
     Другим блокам — window.pimsSp = { open(карточка или её номер data-sp) }. */
  var M = root.querySelector('#spModal');
  if (M && !window.pimsSp) {
    /* блок — из обёртки записи в body, как на сайте: на странице с наплывом обёртки блоков получают свой слой (z-index), и окно оказалось бы под шапкой; в редакторе — на месте */
    var all = document.getElementById('allrecords');
    if (!(all && all.getAttribute('data-tilda-mode') === 'edit')) document.body.appendChild(root);
    /* классы того, что окно копирует из карточки: по этим строкам сборщик кладёт их стили в блок окна */
    var COPIED = ['pims-photo-modal__img pims-photo-modal__img_face', 'pims-mk-speakers__initials', 'pims-mk-speakers__bio', 'pims-mk-speakers__bio-title',
      'pims-mk-speakers__facts', 'pims-mk-speakers__fact', 'pims-mk-speakers__value', 'pims-kv', 'pims-kv__label', 'pims-kv__value', 'pims-text-eyebrow', 'pims-text-body',
      'pims-mk-speakers__modal-plate', 'pims-mk-speakers__modal-plate-name', 'pims-mk-speakers__modal-plate-role',
      'pims-mk-speakers__next', 'pims-mk-speakers__next-date', 'pims-mk-speakers__next-day', 'pims-mk-speakers__next-month', 'pims-mk-speakers__next-text', 'pims-mk-speakers__next-label', 'pims-mk-speakers__next-title', 'pims-mk-speakers__next-go'];
    var pic = M.querySelector('#spPic'), bio = M.querySelector('#spBio');
    var openSp = function (c) {
      if (typeof c === 'object' && !c.querySelector('.pims-speaker-card__name')) c = c.dataset.sp;   /* строка спикера в окне мастер-класса — берём его карточку из ленты */
      if (typeof c !== 'object') c = document.querySelector('[data-sp-key][data-sp="' + c + '"]');
      if (!c) return;
      var ph = c.querySelector('.pims-speaker-card__photo, .pims-mk-speakers__initials'), b = c.querySelector('.pims-mk-speakers__bio');
      pic.innerHTML = '';
      if (ph && ph.tagName === 'IMG') { var im = document.createElement('img'); im.className = COPIED[0]; im.src = ph.src; im.alt = ph.alt; pic.appendChild(im); }
      else if (ph) pic.innerHTML = ph.outerHTML;
      var nm = c.querySelector('.pims-speaker-card__name').textContent, ro = c.querySelector('.pims-speaker-card__role').textContent;
      M.querySelector('#spTitle').textContent = nm;
      M.querySelector('#spRole').textContent = ro;
      /* на телефоне имя и специальность — плашкой на фото, как в карточке (Артур, 16 дек.); на компьютере — заголовком справа */
      pic.insertAdjacentHTML('beforeend', '<span class="pims-mk-speakers__modal-plate" aria-hidden="true"><b class="pims-mk-speakers__modal-plate-name">' + esc(nm) + '</b><span class="pims-mk-speakers__modal-plate-role">' + esc(ro) + '</span></span>');
      bio.innerHTML = b ? b.outerHTML : ''; if (bio.firstChild) bio.firstChild.hidden = false;
      /* «Ближайший мастер-класс» этого спикера — из списка окна мастер-класса (window.pimsMK); нажатие открывает его окно */
      var k = c.getAttribute('data-sp-key'), mk = window.pimsMK, nx = k && mk ? mk.up.filter(function (x) { return (x.sp || []).indexOf(k) > -1; })[0] : null;
      if (nx && bio.firstChild) bio.firstChild.insertAdjacentHTML('beforeend', '<button class="pims-mk-speakers__next" type="button" data-sp-mk="' + nx.i + '">' +
        '<span class="pims-mk-speakers__next-date"><b class="pims-mk-speakers__next-day">' + nx.d + '</b><span class="pims-mk-speakers__next-month">' + (MF[nx.m] || nx.m) + '</span></span>' +
        '<span class="pims-mk-speakers__next-text"><span class="pims-mk-speakers__next-label pims-text-eyebrow">Ближайший мастер-класс</span><b class="pims-mk-speakers__next-title">' + esc(nx.t) + '</b></span>' +
        '<svg class="pims-icon pims-mk-speakers__next-go" aria-hidden="true" viewBox="8.5 4 8 16"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></button>');
      /* окно мастер-класса остаётся под окном спикера: закрыли спикера — вернулись к мастер-классу (Артур, 16 дек.); другие окна закрываем */
      document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && m.id !== 'mkModal' && !m.hidden) P.modal.close(m); });
      P.modal.open(M);
    };
    var MF = { 'янв': 'января', 'фев': 'февраля', 'мар': 'марта', 'апр': 'апреля', 'май': 'мая', 'июн': 'июня', 'июл': 'июля', 'авг': 'августа', 'сен': 'сентября', 'окт': 'октября', 'ноя': 'ноября', 'дек': 'декабря' };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };
    M.addEventListener('click', function (e) { var n = e.target.closest('[data-sp-mk]'); if (n && window.pimsMK) window.pimsMK.open(+n.dataset.spMk); });
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('[data-sp]');
      if (c && !e.target.closest('[data-pims-ribbon-prev], [data-pims-ribbon-next]')) openSp(c);
    });
    /* окно мастер-класса (#mkModal, другой блок): под датой — спикер этого мастер-класса. Фото, имя и должность — из карточки ленты [data-sp-key];
       нажатие открывает это окно спикера (ловит обработчик [data-sp] выше). Строку дописываем, когда окно мастер-класса перерисовало шапку #mkHd */
    var spHd = function () {
    var hd = document.getElementById('mkHd');
    if (hd) new MutationObserver(function () {
      var x = window.pimsMK && window.pimsMK.cur, d = hd.querySelector('.pims-item-window__date');
      if (!x || !d || hd.querySelector('.pims-item-window__speaker')) return;
      d.insertAdjacentHTML('afterend', (x.sp || []).map(function (k) {
        var c = document.querySelector('[data-sp-key="' + k + '"]'); if (!c) return '';
        var ph = c.querySelector('.pims-speaker-card__photo'), nm = c.querySelector('.pims-speaker-card__name'), ro = c.querySelector('.pims-speaker-card__role');
        return '<button class="pims-person pims-item-window__speaker" type="button" data-sp="' + c.dataset.sp + '"><span class="pims-person__avatar">' +
          (ph ? '<img class="pims-person__photo" src="' + ph.src + '" alt="">' : '') + '</span><span class="pims-person__text"><b class="pims-person__name">' + esc(nm ? nm.textContent : '') +
          '</b><span class="pims-person__role">' + esc(ro ? ro.textContent : '') + '</span></span></button>';   /* без шеврона: нажатие всё равно открывает окно спикера (Артур, 16 дек.) */
      }).join(''));
    }).observe(hd, { childList: true });
    };
    if (document.getElementById('mkHd')) spHd(); else document.addEventListener('DOMContentLoaded', spHd);
    window.pimsSp = { open: openSp };
  }
