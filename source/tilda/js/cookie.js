  /* плашка cookie — блок на странице подвала (подвал есть на всех страницах). Только Тильда: на сайте плашка и так в конце body.
     В редакторе Тильды — на месте (без pims-cookie_fixed) и всегда видна; на сайте — секция из обёртки записи в body, как окна: обёртки блоков страницы скрипт наплыва поднимает по z-index */
  var all = document.getElementById('allrecords'), edit = !!all && all.getAttribute('data-tilda-mode') === 'edit';
  var ck = root.querySelector('[data-pims-cookie]');
  if (ck && edit) { ck.removeAttribute('data-pims-cookie'); ck.classList.remove('pims-cookie_fixed'); ck.hidden = false; }
  else if (ck) document.body.appendChild(root);
