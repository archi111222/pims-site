  /* «Менеджер на связи» (кружок Марины внизу экрана) — блок на странице подвала: подвал есть на всех страницах (Артур, 16 дек.: на Тильде его не было).
     Когда кнопка видна — решает модуль float (после обложки; прячется у блоков со своими кнопками и с подвала). В редакторе Тильды — на месте и видна;
     на сайте — секция из обёртки записи в body, как окна и плашка cookie. WhatsApp и MAX — пока без номера. */
  var all = document.getElementById('allrecords'), edit = !!all && all.getAttribute('data-tilda-mode') === 'edit';
  var fb = root.querySelector('[data-pims-fab]');
  if (fb && edit) { fb.classList.remove('pims-fab_fixed', 'pims-fab_hidden'); fb.setAttribute('data-pims-fab', ''); }
  else if (fb) document.body.appendChild(root);
  root.addEventListener('click', function (e) { if (e.target.closest('[data-wa],[data-max]')) e.preventDefault(); });
