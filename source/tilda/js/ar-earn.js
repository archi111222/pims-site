  /* «До 140 000 ₽ в день на одном аппарате» (#earn): строки расчётов — готовой разметкой (prerender #erT), на телефоне — лента (модуль ribbon).
     Строка (data-er) открывает окно аппарата на вкладке «Заработок»: окно — из подвала (window.pimsDev, в момент нажатия) */
  var tr = root.querySelector('#erT');
  if (tr) {
    var open = function (r) {
      var D = window.pimsDev; if (!D || !D.open) return;
      D.open(+r.getAttribute('data-er'));
      setTimeout(function () { var tb = document.querySelector('#dvBd [data-t="earn"]'); if (tb) tb.click(); }, 30);
    };
    tr.addEventListener('click', function (e) { var r = e.target.closest('[data-er]'); if (r) open(r); });
    tr.addEventListener('keydown', function (e) { var r = e.target.closest('[data-er]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(r); } });
  }
