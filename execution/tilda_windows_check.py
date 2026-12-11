"""Проверка окон подвала Тильды (аппарат, видео, DAWEI, покупка, каталог) в браузере: python execution/tilda_windows_check.py <адрес> [--site <адрес главной сайта>] [--w 390,1440]
Окна открываются временной кнопкой с нужным data-атрибутом (data-dev, data-video, data-dawei, data-buy, data-cat), как их ловят блоки окон.
На каждой ширине: окно открылось и лежит поверх всего, закрывается крестиком, фоном и Esc, нет ошибок скриптов и прокрутки вбок, картинки окна загрузились
(и откуда — CDN Тильды или нет), из окна покупки открываются окно аппарата и окно DAWEI, листаются фото, видео ставится в окно.
С --site — тексты окна аппарата по всем аппаратам и вкладкам (цены, заработок, насадки, зоны), ссылки «Арендовать» и «Купить» сравниваются с сайтом."""
import sys, time
from playwright.sync_api import sync_playwright

# открыть окно временной кнопкой с атрибутами attrs; вернуть состояние открытого окна sel
OPEN = """async ([attrs, sel]) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'test';
  b.style.cssText = 'position:fixed;left:0;top:0;width:10px;height:10px;opacity:0';
  for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
  document.body.appendChild(b); b.click(); b.remove();
  await new Promise(r => setTimeout(r, 400));
  const m = document.querySelector(sel); if (!m) return {err: 'нет ' + sel};
  const d = m.querySelector('[role="dialog"]') || m, r = d.getBoundingClientRect();
  const top = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), Math.min(innerHeight - 2, Math.max(1, r.top + 40)));
  const open = [...document.querySelectorAll('[data-pims-modal]')].filter(x => !x.hidden).map(x => x.id);
  return {visible: !m.hidden && r.width > 0 && r.height > 0, onTop: !!(top && d.contains(top)), open, overflow: document.documentElement.style.overflow,
    rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]};
}"""

# картинки открытого окна: загружены ли, откуда
IMGS = """async (sel) => {
  const m = document.querySelector(sel);
  const ims = [...m.querySelectorAll('img')].filter(i => i.offsetParent !== null || i.closest('[hidden]') === null);
  for (const i of ims) { i.loading = 'eager'; }
  await new Promise(r => setTimeout(r, 2500));
  const vis = ims.filter(i => i.getClientRects().length);
  return {n: vis.length, broken: vis.filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.currentSrc || i.src),
    notCdn: vis.filter(i => !/^https:\\/\\/(static|thb)\\.tildacdn\\.com\\//.test(i.currentSrc || i.src)).map(i => i.currentSrc || i.src)};
}"""

# текст диалога окна (что видно)
DLG_TEXT = """s => document.querySelector(s).querySelector('[role="dialog"]').innerText.trim()"""

# окно аппарата: тексты всех вкладок
DEV_TEXT = """async () => {
  const M = document.querySelector('#devModal'), out = {};
  const txt = el => el ? el.innerText.replace(/[ \\t]+\\n/g, '\\n').trim() : '';
  out.head = txt(M.querySelector('.pims-item-window__head')) + '\\n' + txt(M.querySelector('[data-dv-meta]')) + '\\n' + (M.querySelector('[data-dv-own]').hidden ? '' : txt(M.querySelector('[data-dv-own]')));
  out.gallery = txt(M.querySelector('.pims-item-window__caption')) + ' | ' + txt(M.querySelector('.pims-item-window__count')) + ' | ' + M.querySelectorAll('.pims-item-window__thumb').length;
  for (const t of M.querySelectorAll('[data-dv-tabs] [data-t]')) {
    if (t.hidden) { out['tab_' + t.dataset.t] = '(скрыта)'; continue; }
    t.click(); await new Promise(r => setTimeout(r, 60));
    out['tab_' + t.dataset.t] = txt(M.querySelector('.pims-item-window__pane[data-p="' + t.dataset.t + '"]'));
  }
  M.querySelector('[data-dv-tabs] [data-t="price"]').click();
  const rent = M.querySelector('[data-dv-rent]'), buy = M.querySelector('[data-dv-buy]');
  out.rent = rent.getAttribute('href') + ' | ' + txt(rent);
  out.buy = buy.hidden ? '' : buy.getAttribute('href') + ' | ' + txt(buy);
  return out;
}"""


def close_ways(pg, sel, how):
    """закрыть окно: крестик, фон, Esc; вернуть, закрылось ли и вернулась ли прокрутка страницы"""
    if how == 'x':
        pg.evaluate("s => document.querySelector(s).querySelector('[data-pims-modal-close]').click()", sel)
    elif how == 'bg':   # нажатие на фон окна — в точке вне диалога (на телефоне окно снизу — фон над ним)
        pg.evaluate("""s => { const m = document.querySelector(s), d = m.querySelector('[role="dialog"]');
          for (const [x, y] of [[3, 3], [innerWidth - 3, 3], [3, innerHeight - 3], [innerWidth - 3, innerHeight - 3]]) {
            const t = document.elementFromPoint(x, y); if (t && !d.contains(t)) { t.click(); return; } } }""", sel)
    else:
        pg.keyboard.press('Escape')
    pg.wait_for_timeout(250)
    return pg.evaluate("s => ({hidden: document.querySelector(s).hidden, overflow: document.documentElement.style.overflow})", sel)


def main():
    args = sys.argv[1:]
    widths = [390, 1440]; site = None
    if '--w' in args:
        i = args.index('--w'); widths = [int(x) for x in args[i + 1].split(',')]; del args[i:i + 2]
    if '--site' in args:
        i = args.index('--site'); site = args[i + 1]; del args[i:i + 2]
    url = args[0]
    bad = 0
    def say(ok, msg):
        nonlocal bad
        if not ok: bad += 1
        print(('  ок  ' if ok else '  ОШИБКА  ') + msg)
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w in widths:
            print(f'--- ширина {w}')
            pg = br.new_page(viewport={'width': w, 'height': 900}); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            pg.goto(url + (('&' if '?' in url else '?') + 'v=' + str(int(time.time())) if url.startswith('http') else ''), wait_until='networkidle')
            pg.wait_for_timeout(1200)
            sp = None
            if site:
                sp = br.new_page(viewport={'width': w, 'height': 900}); sp.goto(site, wait_until='networkidle'); sp.wait_for_timeout(800)
            wins = [('#buyModal', {'data-buy': ''}, 'покупка'), ('#catModal', {'data-cat': 'prep'}, 'каталог'), ('#dwModal', {'data-dawei': ''}, 'DAWEI'),
                    ('#vidModal', {'data-video': 'Тест', 'data-src': 'https://archi111222.github.io/pims-site/media/mk-promo.mp4', 'data-vert': ''}, 'видео'),
                    ('#devModal', {'data-dev': '0'}, 'аппарат')]
            for k, (sel, attrs, name) in enumerate(wins):
                st = pg.evaluate(OPEN, [attrs, sel])
                say(st.get('visible') and st.get('onTop') and st.get('open') == [sel[1:]] and st.get('overflow') == 'hidden',
                    f'{name}: открылось {st.get("visible")}, поверх всего {st.get("onTop")}, открыто {st.get("open")}, окно {st.get("rect")}')
                if name != 'видео':
                    im = pg.evaluate(IMGS, sel)
                    say(not im['broken'] and not im['notCdn'], f'{name}: картинок {im["n"]}, не загрузились {im["broken"][:3]}, не с CDN Тильды {im["notCdn"][:3]}')
                else:
                    v = pg.evaluate("() => { const v = document.querySelector('#vidModal video'); return {src: v && v.src, vert: document.querySelector('#vidModal').classList.contains('pims-video-window_vert'), wait: document.querySelector('[data-vid-wait]').hidden}; }")
                    say(bool(v['src']) and v['vert'] and v['wait'], f'видео: ролик {v["src"]}, вертикальное {v["vert"]}, подпись спрятана {v["wait"]}')
                sw = pg.evaluate('() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]')
                say(sw[0] <= sw[1], f'{name}: прокрутки вбок нет ({sw[0]} / {sw[1]})')
                how = ['x', 'bg', 'esc'][k % 3]
                c = close_ways(pg, sel, how)
                say(c['hidden'] and c['overflow'] == '', f'{name}: закрылось ({ {"x": "крестик", "bg": "фон", "esc": "Esc"}[how]}) {c}')
            # остальные способы закрытия — на окне аппарата
            for how in ['x', 'bg', 'esc']:
                pg.evaluate(OPEN, [{'data-dev': '2'}, '#devModal'])
                c = close_ways(pg, '#devModal', how)
                say(c['hidden'] and c['overflow'] == '', f'аппарат: закрылось ({how}) {c}')
            # из окна покупки — в окно аппарата и окно DAWEI
            pg.evaluate(OPEN, [{'data-buy': ''}, '#buyModal'])
            pg.evaluate("() => document.querySelector('#buyModal [data-dev]').click()"); pg.wait_for_timeout(300)
            o = pg.evaluate("() => [...document.querySelectorAll('[data-pims-modal]')].filter(x => !x.hidden).map(x => x.id)")
            t = pg.evaluate("() => document.querySelector('#devModal [data-dv-title]').textContent")
            say(o == ['devModal'] and t == 'BeeLift', f'покупка → BeeLift: открыто {o}, заголовок {t}')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
            pg.evaluate(OPEN, [{'data-buy': ''}, '#buyModal'])
            pg.evaluate("() => document.querySelector('#buyModal [data-dawei]').click()"); pg.wait_for_timeout(300)
            o = pg.evaluate("() => [...document.querySelectorAll('[data-pims-modal]')].filter(x => !x.hidden).map(x => x.id)")
            say(o == ['dwModal'], f'покупка → DAWEI: открыто {o}')
            # DAWEI: листание фото
            pg.evaluate("() => document.querySelector('#dwModal [data-dw-step=\"1\"]').click()"); pg.wait_for_timeout(100)
            d = pg.evaluate("() => [document.querySelector('[data-dw-count]').textContent, document.querySelector('[data-dw-photo]').src.split('/').pop()]")
            say(d[0] == '2 / 5' and d[1] == 'dw-aip.jpg', f'DAWEI: следующее фото {d}')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
            # окно аппарата: листание фото, вкладки и тексты — как на сайте
            pg.evaluate(OPEN, [{'data-dev': '0'}, '#devModal'])
            pg.evaluate("() => document.querySelector('#dvL [data-m=\"1\"]').click()"); pg.wait_for_timeout(100)
            g = pg.evaluate("() => [document.querySelector('.pims-item-window__count').textContent, document.querySelector('.pims-item-window__photo').src.split('/').pop()]")
            say(g[0] == '2 / 10' and g[1] == 'dm-m8-2.jpg', f'аппарат: следующее фото {g}')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
            if sp:
                for sel, attrs, name in wins[:3]:
                    ta = pg.evaluate(OPEN, [attrs, sel]) and pg.evaluate(DLG_TEXT, sel); pg.keyboard.press('Escape')
                    tb = sp.evaluate(OPEN, [attrs, sel]) and sp.evaluate(DLG_TEXT, sel); sp.keyboard.press('Escape')
                    say(ta == tb, f'{name}: тексты как на сайте')
                    if ta != tb:
                        i = next((j for j in range(min(len(ta), len(tb))) if ta[j] != tb[j]), min(len(ta), len(tb)))
                        print('      тильда:', repr(ta[max(0, i - 60):i + 60])); print('      сайт:  ', repr(tb[max(0, i - 60):i + 60]))
                for k in range(6):
                    a = pg.evaluate(OPEN, [{'data-dev': str(k)}, '#devModal']); ta = pg.evaluate(DEV_TEXT); pg.keyboard.press('Escape')
                    sp.evaluate(OPEN, [{'data-dev': str(k)}, '#devModal']); tb = sp.evaluate(DEV_TEXT); sp.keyboard.press('Escape')
                    diff = [f for f in tb if ta.get(f) != tb[f]]
                    say(not diff, f'аппарат {k} ({tb["head"].split(chr(10))[1] if chr(10) in tb["head"] else ""}): тексты как на сайте' + ('' if not diff else ' — отличия: ' + ', '.join(diff)))
                    for f in diff[:3]:
                        print('      тильда:', repr(ta.get(f))[:400]); print('      сайт:  ', repr(tb[f])[:400])
                sp.close()
            say(not errs, 'ошибок скриптов нет' + ('' if not errs else ': ' + ' | '.join(errs[:5])))
            pg.close()
        br.close()
    print('итого ошибок:', bad)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
