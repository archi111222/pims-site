"""Сравнение текущего сайта с эталоном по геометрии: что сдвинулось и на сколько.
Запуск: python execution/etalon_diff.py [страница] [ширина] [порог_px]
Без аргументов — все 4 страницы × 7 ширин, порог 2 px. Нужен эталон (.tmp/etalon, см. etalon.py) и поднятый сайт (serve.py)."""
import json, os, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B = os.environ.get('PIMS_BASE', 'http://127.0.0.1:8770/')
ET = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.tmp', 'etalon')
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'etalon.py'), encoding='utf-8').read()
GEO = src.split('GEO=r"""', 1)[1].split('"""', 1)[0]
pages = [sys.argv[1]] if len(sys.argv) > 1 and sys.argv[1] != 'all' else ['index', 'master-klassy', 'arenda', 'kontakty']
widths = [int(sys.argv[2])] if len(sys.argv) > 2 and sys.argv[2] != 'all' else [320, 390, 768, 1024, 1280, 1440, 1920]
TH = int(sys.argv[3]) if len(sys.argv) > 3 else 2
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for n in pages:
        for w in widths:
            f = os.path.join(ET, f'{n}-{w}.json')
            if not os.path.exists(f): print('нет эталона', n, w); continue
            old = {r[0]: r[1:] for r in json.load(open(f))}
            mob = w < 500
            p = b.new_page(viewport={'width': w, 'height': 900}, is_mobile=mob, has_touch=mob)
            p.goto(B + n + '.html'); p.wait_for_timeout(600)
            H = p.evaluate('document.body.scrollHeight')
            for y in range(0, H, 700): p.evaluate(f'scrollTo(0,{y})'); p.wait_for_timeout(40)
            p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(400)
            p.add_style_tag(content='*,*:before,*:after{animation:none!important;transition:none!important}')
            new = {r[0]: r[1:] for r in p.evaluate(GEO)}
            # декоративные анимированные слои (aria-hidden) не сравниваем — они двигаются сами
            deco = {r[0] for r in p.evaluate(GEO.replace("document.querySelectorAll('body *')", "document.querySelectorAll('[aria-hidden=true] *')"))}
            p.close()
            old = {k: v for k, v in old.items() if k not in deco}; new = {k: v for k, v in new.items() if k not in deco}
            moved = [(k, old[k], new[k]) for k in old if k in new and max(abs(a - c) for a, c in zip(old[k], new[k])) > TH]
            gone = [k for k in old if k not in new]; added = [k for k in new if k not in old]
            print(f'== {n} {w}: сдвинулось {len(moved)}, пропало {len(gone)}, появилось {len(added)}')
            for k, o, nn in moved[:25]: print('  ', k[-90:], 'x,y,w,h', o, '→', nn)
    b.close()
