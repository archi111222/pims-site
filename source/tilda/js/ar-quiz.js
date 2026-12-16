  /* «Забронируйте аппарат на свою дату» (#quiz): три вопроса → готовое сообщение менеджеру (пузырь на последнем шаге) в Telegram;
     «Отправить заявку» — окно «Заказать звонок» с тем же сообщением: window.pimsCall.open({ text }), без него — [data-call] с data-call-note.
     Шаги — шаблоны в разметке (<template> в #hours), первый шаг — готовой разметкой (prerender); скрипт подставляет аппараты и выбор.
     Аппараты шага 3 — по порядку каталога «Аренды»; есть ли у аппарата формат (почасово, посуточно) — из окна аппарата (window.pimsDev, в момент показа шага).
     Время смены шагов — из токенов var(--pims-ar-quiz-pick) и var(--pims-ar-quiz-swap). */
  var box = root.querySelector('#hours'), stepEl = box && box.querySelector('[data-qz-step]');
  if (box && stepEl) {
    var TG = 'https://t.me/marina_pims', NB = String.fromCharCode(160);
    var tg = function (t) { var D = window.pimsDev; return D && D.tg ? D.tg(t) : TG + '?text=' + encodeURIComponent(t); };
    var attr = function (v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var el = function (t, cls, at, inner) {
      var s = '<' + t + (cls ? ' class="' + cls + '"' : '');
      for (var k in at || {}) s += ' ' + k + '="' + attr(at[k]) + '"';
      return s + '>' + (t === 'img' ? '' : (inner || '') + '</' + t + '>');
    };
    /* значки шаблонов: у блока Тильды нет общего спрайта — в шаблоны кладём сами значки (как сборщик делает в разметке) */
    var IC = {
    'i-phone': ['0 0 24 24', '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M6.6 3.5h3l1.6 4.4-2 1.3a11.5 11.5 0 0 0 5.6 5.6l1.3-2 4.4 1.6v3a2 2 0 0 1-2.1 2A16.6 16.6 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1z"/>'],
    'i-ask': ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.6a2.4 2.4 0 1 1 3.3 2.2c-.7.3-1 .8-1 1.5v.5"/><path d="M12 16.5v.2"/></g>'],
    'i-chev-l': ['7.5 4 8 16', '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="m14.5 6-6 6 6 6"/>'],
    'i-chev-r': ['8.5 4 8 16', '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/>'],
    'i-chat-dots': ['0 0 24 24', '<path fill="currentColor" d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-4.2 3.4A.5.5 0 0 1 5 20v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><circle cx="8.5" cy="10.5" r="1.3" fill="var(--pims-color-highlight,#DCFF73)"/><circle cx="12" cy="10.5" r="1.3" fill="var(--pims-color-highlight,#DCFF73)"/><circle cx="15.5" cy="10.5" r="1.3" fill="var(--pims-color-highlight,#DCFF73)"/>'],
    'i-clock': ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></g>'],
    'i-tg': ['0 0 24 24', '<path fill="currentColor" d="M21.5 4.3 2.9 11.4c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.4 4.8 3.5c.6.4 1.4.1 1.6-.6l3-15.6c.2-.9-.7-1.6-1.5-1.3zm-4 4.1-7.7 6.9-.3 3-1.3-4 9-6.2c.3-.2.6.1.3.3z"/>'],
    'i-today': ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.8"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6"/></g>'],
    'i-tomorrow': ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 18h17"/><path d="M7.5 18a4.5 4.5 0 0 1 9 0"/><path d="M12 5.5v5M9.8 7.7 12 5.5l2.2 2.2"/><path d="M4.8 13.2l1.4.7M19.2 13.2l-1.4.7"/></g>'],
    'i-truck': ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></g>'],
    'i-wa': ['-1 -1 26 26', '<path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>'],
    'i-week': ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7 14.5h10" stroke-width="2.6"/></g>'],
    'i-week-next': ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M8.5 15h7M13 12.5l2.5 2.5-2.5 2.5"/></g>'],
    'i-weekend': ['0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11V9a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 9v2"/><path d="M3.5 13.2a1.8 1.8 0 0 1 3.5-.6V15h10v-2.4a1.8 1.8 0 0 1 3.5.6v4.3h-17z"/><path d="M6 17.5v2M18 17.5v2"/></g>']
    };
    box.querySelectorAll('template').forEach(function (t) {
      t.content.querySelectorAll('use').forEach(function (u) {
        var s = IC[(u.getAttribute('href') || u.getAttribute('xlink:href') || '').replace('#', '')], svg = u.parentNode;
        if (!s || !svg) return;
        if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', s[0]);
        var tmp = document.createElement('div'); tmp.innerHTML = '<svg>' + s[1] + '</svg>';
        var g = tmp.firstChild; while (g.firstChild) svg.insertBefore(g.firstChild, u);
        svg.removeChild(u);
      });
    });
    /* аппараты: порядок каталога «Аренды», название, фото */
    var ORD = [['Morpheus8', 'InMode', 'media/dv-inmode3.webp'], ['Ultraformer III', 'Ultraformer III', 'media/dv-uf3.webp'], ['Ultraformer MPT', 'Ultraformer MPT', 'media/dv-ufmpt.webp'],
      ['Volnewmer', 'Volnewmer', 'media/dv-vol.webp'], ['BeeLift', 'BeeLift', 'media/dv-bee.webp'], ['Heleo 4', 'Heleo 4', 'media/dv-heleo.webp']];
    var has = function (n, f) {
      var D = window.pimsDev, L = D && D.list, d = L && L.filter(function (x) { return x.n === n; })[0];
      return f === 'any' || !d || !d.m || !!d.m[f];
    };
    var label = function (v) { var o = ORD.filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : ''; };
    var S = { f: 'day', fc: false, w: -1, d: '', step: 0 };   /* ничего не выбрано, пока человек не нажмёт (Артур, 9 дек.) */
    var qzT = function (sel) { var t = box.querySelector('template' + sel); return t ? t.innerHTML : ''; };
    var qzTitle = function (sel) { var e = document.createElement('div'); e.innerHTML = qzT(sel); return e; };
    var qzDev = function (o) {
      return el('button', 'pims-ar-quiz__option', { type: 'button', 'data-qa': '2', 'data-qv': o[0] },
        el('span', 'pims-ar-quiz__ic' + ' ' + 'pims-ar-quiz__ic_photo', { 'aria-hidden': 'true' }, el('img', 'pims-ar-quiz__ic-img', { src: o[2], alt: '' })) +
        el('span', 'pims-ar-quiz__opt-text', {}, el('b', 'pims-ar-quiz__opt-title', {}, o[1])) +
        el('svg', 'pims-chevron' + ' ' + 'pims-chevron_size_sm', { 'aria-hidden': 'true', viewBox: IC['i-chev-r'][0] }, IC['i-chev-r'][1]));
    };
    var qzWhenEl = function () { return qzTitle('[data-qz="1"][data-f="' + S.f + '"]').querySelector('[data-qv="' + S.w + '"] .pims-ar-quiz__opt-title'); };
    var qzWhen = function () { var e = qzWhenEl(); return e ? e.textContent : ''; };
    var pick = function () { return S.d === 'pick' || S.d === ''; };
    var qzDevName = function () { return pick() ? qzTitle('[data-qz="2"]').querySelector('[data-qv="pick"] .pims-ar-quiz__opt-title').textContent : label(S.d); };
    /* сообщение менеджеру с ответами квиза — как на сайте: «Здравствуйте! Хочу арендовать InMode почасово, сегодня.»; «когда» — data-qz-msg варианта или его название строчными */
    var mgText = function () {
      var e = qzWhenEl(), a = e ? (e.getAttribute('data-qz-msg') || e.textContent.toLowerCase()) : '', p = pick(), f = S.f === 'hour' ? ' почасово' : S.f === 'day' ? ' посуточно' : '';
      return 'Здравствуйте! Хочу арендовать ' + (p ? 'аппарат' : qzDevName()) + f + (a ? ', ' + a : '') + '.' +
        (p ? (S.f === 'any' ? ' Помогите подобрать аппарат и формат.' : ' Помогите подобрать аппарат.') : (S.f === 'any' ? ' Подскажите, в каком формате удобнее.' : ''));
    };
    var fLabel = function () { return qzTitle('[data-qz="0"]').querySelector('[data-qv="' + S.f + '"]'); };
    var qzRender = function (r) {
      var s = S.step;
      r.innerHTML = s === 0 ? qzT('[data-qz="0"]') : s === 1 ? qzT('[data-qz="1"][data-f="' + S.f + '"]') : s === 2 ? qzT('[data-qz="2"]') : qzT('[data-qz="3"]');
      if (s === 2) r.querySelector('[data-qz-devs]').insertAdjacentHTML('afterbegin', ORD.filter(function (o) { return has(o[0], S.f); }).map(qzDev).join(''));
      var cur = s === 0 ? (S.fc ? S.f : '') : s === 1 ? String(S.w) : s === 2 ? String(S.d) : '';
      r.querySelectorAll('[data-qa]').forEach(function (x) { x.classList.toggle('pims-ar-quiz__option_selected', x.getAttribute('data-qv') === cur); });
      if (s === 3) {   /* итог: пузырь с сообщением; тот же текст — в Telegram и в заявку окна звонка */
        var msg = mgText();
        r.querySelector('[data-qz-msg]').textContent = msg;
        r.querySelector('[data-qz-send]').href = tg(msg);
        var cl = r.querySelector('[data-qz-call]'); if (cl) cl.setAttribute('data-call-note', msg);
      }
    };
    /* мини-превью чата (компьютер и ноутбук): что уже подставлено в сообщение */
    var qzPreview = function () {
      var p = root.querySelector('[data-qz-preview]'); if (!p) return;
      if (S.step === 3) { p.textContent = mgText(); return; }
      var lb = S.fc ? fLabel() : null, t = 'Здравствуйте! Хочу арендовать аппарат.';
      if (lb) t += '\nФормат: ' + lb.getAttribute('data-qz-label').replace(/&nbsp;/g, NB);
      if (S.w >= 0) t += '\nКогда: ' + qzWhen();
      p.textContent = t;
    };
    var qzMs = function (e, name) { var v = getComputedStyle(e).getPropertyValue(name).trim(), n = parseFloat(v) || 0; return /ms$/.test(v) ? n : n * 1000; };   /* «.2s» или «340ms» */
    var go = function (anim) {
      qzPreview();
      if (!anim) { qzRender(stepEl); return; }
      stepEl.classList.add('pims-ar-quiz__step_out');
      setTimeout(function () { qzRender(stepEl); void stepEl.offsetWidth; stepEl.classList.remove('pims-ar-quiz__step_out'); }, qzMs(stepEl, '--pims-ar-quiz-swap'));
    };
    /* первый шаг уже в разметке (его видно и в редакторе Тильды) */
    if (stepEl.children.length) qzPreview(); else go(false);
    var busy = false;
    box.addEventListener('click', function (e) {
      var call = e.target.closest('[data-qz-call]');
      if (call && window.pimsCall && window.pimsCall.open) { e.preventDefault(); e.stopPropagation(); window.pimsCall.open({ text: mgText() }); return; }
      if (busy) return;
      if (e.target.closest('[data-qb]')) { S.step = Math.max(0, S.step - 1); go(true); return; }
      var b = e.target.closest('[data-qa]'); if (!b) return;
      var i = +b.getAttribute('data-qa'), v = b.getAttribute('data-qv');
      b.parentNode.querySelectorAll('[data-qa]').forEach(function (x) { x.classList.toggle('pims-ar-quiz__option_selected', x === b); });
      busy = true;
      setTimeout(function () {
        if (i === 0) { if (v !== S.f) { S.w = -1; S.d = ''; } S.f = v; S.fc = true; S.step = 1; }
        else if (i === 1) { S.w = +v; S.step = 2; }
        else { S.d = v; S.step = 3; }
        go(true);
        setTimeout(function () { busy = false; }, qzMs(stepEl, '--pims-ar-quiz-swap') * 2);
      }, qzMs(stepEl, '--pims-ar-quiz-pick'));
    });
    /* WhatsApp — пока без номера, как на сайте */
    root.addEventListener('click', function (e) { if (e.target.closest('[data-wa],[data-max]')) e.preventDefault(); });
    /* высота шагов = самый длинный шаг, чтобы панель не прыгала (на телефоне — по шагу: иначе пустота под вариантами) */
    var fit = function () {
      if (window.matchMedia('(max-width:760px)').matches) { box.style.removeProperty('--pims-ar-quiz-h'); return; }
      var c = stepEl.cloneNode(false);
      c.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0;width:' + stepEl.getBoundingClientRect().width + 'px';
      box.appendChild(c);
      var keep = JSON.stringify(S), mx = 0;
      ['day', 'hour', 'any'].forEach(function (f) { for (var s = 0; s < 4; s++) { S.f = f; S.step = s; S.w = 0; S.d = 'pick'; S.fc = true; qzRender(c); mx = Math.max(mx, c.getBoundingClientRect().height); } });
      var o = JSON.parse(keep); for (var k in o) S[k] = o[k];
      c.remove();
      var p = getComputedStyle(box);
      box.style.setProperty('--pims-ar-quiz-h', Math.ceil(mx + parseFloat(p.paddingTop) + parseFloat(p.paddingBottom)) + 'px');
    };
    window.addEventListener('load', fit);
    window.addEventListener('resize', function () { clearTimeout(fit.t); fit.t = setTimeout(fit, 150); });
    setTimeout(fit, 50);
  }
