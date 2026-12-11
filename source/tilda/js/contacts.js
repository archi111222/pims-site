  /* «Остались вопросы? Напишите Марине»: «Обратный звонок» ([data-call]) открывает окно звонка; WhatsApp и MAX — пока без номера, как на сайте */
  root.addEventListener('click', function (e) { if (e.target.closest('[data-wa],[data-max]')) e.preventDefault(); });
