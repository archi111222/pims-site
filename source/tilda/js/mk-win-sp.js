  /* окно спикера (#spModal) страницы «Мастер-классы»: открывается щелчком по карточке спикера [data-sp] в любом блоке (кроме стрелок ленты), как на сайте.
     Фото (или инициалы), имя, должность и скрытая справка .pims-mk-speakers__bio берутся из самой карточки — тексты живут в блоке спикеров.
     Другим блокам — window.pimsSp = { open(карточка или её номер data-sp) }. */
  var M = root.querySelector('#spModal');
  if (M && !window.pimsSp) {
    /* блок — из обёртки записи в body, как на сайте: на странице с наплывом обёртки блоков получают свой слой (z-index), и окно оказалось бы под шапкой; в редакторе — на месте */
    var all = document.getElementById('allrecords');
    if (!(all && all.getAttribute('data-tilda-mode') === 'edit')) document.body.appendChild(root);
    /* классы того, что окно копирует из карточки: по этим строкам сборщик кладёт их стили в блок окна */
    var COPIED = ['pims-photo-modal__img pims-photo-modal__img_face', 'pims-mk-speakers__initials', 'pims-mk-speakers__wait', 'pims-mk-speakers__bio', 'pims-mk-speakers__bio-title',
      'pims-mk-speakers__facts', 'pims-mk-speakers__fact', 'pims-mk-speakers__value', 'pims-kv', 'pims-kv__label', 'pims-kv__value', 'pims-text-eyebrow', 'pims-text-body'];
    var pic = M.querySelector('#spPic'), bio = M.querySelector('#spBio');
    var openSp = function (c) {
      if (typeof c !== 'object') c = document.querySelector('[data-sp="' + c + '"]');
      if (!c) return;
      var ph = c.querySelector('.pims-speaker-card__photo, .pims-mk-speakers__initials'), b = c.querySelector('.pims-mk-speakers__bio');
      pic.innerHTML = '';
      if (ph && ph.tagName === 'IMG') { var im = document.createElement('img'); im.className = COPIED[0]; im.src = ph.src; im.alt = ph.alt; pic.appendChild(im); }
      else if (ph) pic.innerHTML = ph.outerHTML;
      M.querySelector('#spTitle').textContent = c.querySelector('.pims-speaker-card__name').textContent;
      M.querySelector('#spRole').textContent = c.querySelector('.pims-speaker-card__role').textContent;
      bio.innerHTML = b ? b.outerHTML : ''; if (bio.firstChild) bio.firstChild.hidden = false;
      document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); });
      P.modal.open(M);
    };
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('[data-sp]');
      if (c && !e.target.closest('[data-pims-ribbon-prev], [data-pims-ribbon-next]')) openSp(c);
    });
    window.pimsSp = { open: openSp };
  }
