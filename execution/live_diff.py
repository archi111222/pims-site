"""Живой сайт ↔ локальная сборка: какие секции сдвинулись или поменяли размер (для правок общих токенов и компонентов).
Запуск: python execution/live_diff.py [страницы через запятую|all] [ширины|all] [--th 2]
Печатает по каждой странице и ширине секции (дети main, шапка, подвал), внутри которых что-то изменилось, с числом элементов и первым примером.
Ровный сдвиг всей секции по вертикали (выше стала другая секция) не считается изменением."""
import argparse, collections, os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
LIVE = 'https://archi111222.github.io/pims-site/'
LOCAL = os.environ.get('PIMS_BASE', 'http://127.0.0.1:8770/')
GEO = open(os.path.join(HERE, 'etalon.py'), encoding='utf-8').read().split('GEO=r"""', 1)[1].split('"""', 1)[0]


def snap(b, base, page, w):
    mob = w < 500
    p = b.new_page(viewport={'width': w, 'height': 900}, is_mobile=mob, has_touch=mob)
    p.goto(base + page + '.html'); p.wait_for_timeout(900)
    H = p.evaluate('document.body.scrollHeight')
    for y in range(0, H, 700): p.evaluate(f'scrollTo(0,{y})'); p.wait_for_timeout(40)
    p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(400)
    p.add_style_tag(content='*,*:before,*:after{animation:none!important;transition:none!important}')
    rows = p.evaluate(GEO); p.close()
    return {r[0]: r[1:] for r in rows}


def group(k):
    parts = k.split('>')
    return '>'.join(parts[:2]) if parts[0].startswith('main') else parts[0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('page', nargs='?', default='all'); ap.add_argument('width', nargs='?', default='390,1024,1440'); ap.add_argument('--th', type=int, default=2)
    a = ap.parse_args()
    pages = ['index', 'master-klassy', 'arenda', 'kontakty'] if a.page == 'all' else a.page.split(',')
    widths = [320, 390, 768, 1024, 1280, 1440, 1920] if a.width == 'all' else [int(x) for x in a.width.split(',')]
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for n in pages:
            for w in widths:
                old, new = snap(b, LIVE, n, w), snap(b, LOCAL, n, w)
                tops = {}
                for k in old:
                    g = group(k)
                    if g == k and k in new: tops[g] = new[k][1] - old[k][1]
                ch = collections.defaultdict(list)
                for k in old:
                    if k not in new: ch[group(k)].append(('пропал', k)); continue
                    o, nn = old[k], new[k]; dy = tops.get(group(k), 0)
                    if abs(nn[0] - o[0]) > a.th or abs(nn[1] - o[1] - dy) > a.th or abs(nn[2] - o[2]) > a.th or abs(nn[3] - o[3]) > a.th:
                        ch[group(k)].append((o, nn, k))
                for k in new:
                    if k not in old: ch[group(k)].append(('появился', k))
                print(f'== {n} {w}: ' + ('без изменений' if not ch else f'изменилось в {len(ch)} секц.'))
                for g, items in ch.items():
                    print(f'    {g}: {len(items)} эл. · пример: {str(items[0])[-140:]}')
        b.close()


if __name__ == '__main__':
    sys.exit(main())
