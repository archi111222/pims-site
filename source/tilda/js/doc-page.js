  /* страницы документов (оферта, оплата и возврат, политика, согласие — 16 дек.): обложка и текст в одном блоке.
     WhatsApp и MAX — пока без номера, как на сайте; «Препараты» ([data-cat]) — окно каталога, меню (data-pims-modal-open="mnav") — шапка проекта. */
  root.addEventListener('click', function (e) { if (e.target.closest('[data-wa],[data-max]')) e.preventDefault(); });
