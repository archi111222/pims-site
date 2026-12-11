  /* окно «Препараты» (#catModal): карточки препаратов — в разметке; открывается по [data-cat] (меню, подвал, обложка, блок препаратов) */
  var M = root.querySelector('#catModal');
  if (M && !P.catWin) {
    P.catWin = M;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-cat]');
      if (!b) return;
      e.preventDefault();
      document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); });
      P.modal.open(M); M.querySelector('.pims-cat-window__body').scrollTop = 0;
    });
  }
