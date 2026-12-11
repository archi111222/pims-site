  /* окно «Покупка аппаратов» (#buyModal): открывается по [data-buy] (шапка, меню, подвал, обложка — на всех страницах).
     Пункты окна ведут в другие окна: BeeLift — [data-dev="4"] (окно аппарата), карманные УЗИ — [data-dawei] (окно DAWEI) */
  var M = root.querySelector('#buyModal');
  if (M && !P.buyWin) {
    P.buyWin = M;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-buy]');
      if (!b) return;
      e.preventDefault();
      document.querySelectorAll('[data-pims-modal]').forEach(function (m) { if (m !== M && !m.hidden) P.modal.close(m); });
      P.modal.open(M);
    });
  }
