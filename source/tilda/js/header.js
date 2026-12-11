  /* шапка проекта: вариант по адресу страницы — разделы и ссылки на страницы (data-pims-page), текущая страница в меню;
     на внутренних страницах шапка появляется после обложки; в редакторе Тильды — на месте, без скрытия */
  var all = document.getElementById('allrecords');
  var edit = !!all && all.getAttribute('data-tilda-mode') === 'edit';
  var al = (all && all.getAttribute('data-tilda-page-alias')) || location.pathname.replace(/^\/+/, '').split('/')[0];
  var pg = /^master-klassy/.test(al) ? 'master-klassy' : /^arenda/.test(al) ? 'arenda' : /^kontakty/.test(al) ? 'kontakty' : 'index';
  root.querySelectorAll('[data-pims-page]').forEach(function (n) { n.hidden = n.getAttribute('data-pims-page') !== pg; });
  var here = pg === 'index' ? '/' : '/' + pg;
  root.querySelectorAll('.pims-menu__item').forEach(function (a) {
    var on = a.getAttribute('href') === here;
    a.classList.toggle('pims-menu__item_current', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  var hdr = root.querySelector('[data-pims-header]');
  if (hdr && pg !== 'index' && !edit) hdr.classList.add('pims-header_after-hero');
  if (edit && hdr) hdr.setAttribute('data-pims-header', '');   /* в редакторе не прятать при прокрутке */
  /* высота шапки — для ступеней «В одном пространстве» */
  var hh = function () { if (hdr) document.documentElement.style.setProperty('--pims-header-live', Math.round(hdr.getBoundingClientRect().height) + 'px'); };
  hh(); window.addEventListener('resize', hh);
  /* WhatsApp и MAX — пока без номера */
  root.addEventListener('click', function (e) { if (e.target.closest('[data-wa],[data-max]')) e.preventDefault(); });
