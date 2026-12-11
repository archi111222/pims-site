"""Сравнение страницы Тильды с сайтом: python execution/tilda_pagecmp.py <адрес Тильды> <адрес сайта> [--w 390,1440]
После прокрутки до конца (появление при прокрутке отработало) — порядок и высоты видимых секций по id, с обеих сторон; окна и меню не считаются.
Пишет секции, которых нет на одной из сторон, другой порядок и расхождение высот больше 2 px."""
import sys, time
from playwright.sync_api import sync_playwright

# секции сайта; в Тильде их оборачивают секция блока (id pims-b-…) и запись .t-rec — обёртки не считаем
JS = """() => [...document.querySelectorAll('section[id]:not([id^="pims-b-"]), footer.pims-footer')]
  .filter(s => !s.closest('[data-pims-modal], #mnav') && !s.parentElement.closest('section[id]:not([id^="pims-b-"])') && s.getBoundingClientRect().height > 0 && getComputedStyle(s).display !== 'none')
  .map(s => [s.id || 'footer', Math.round(s.getBoundingClientRect().height * 10) / 10])"""


def grab(br, url, w):
    pg = br.new_page(viewport={'width': w, 'height': 900})
    pg.goto(url + ('&' if '?' in url else '?') + 'v=' + str(int(time.time())), wait_until='networkidle')
    for _ in range(40):
        pg.evaluate('window.scrollBy(0, 700)'); pg.wait_for_timeout(60)
    pg.wait_for_timeout(900)
    r = pg.evaluate(JS); pg.close()
    return r


def main():
    a = sys.argv[1:]; widths = [390, 1440]
    if '--w' in a:
        i = a.index('--w'); widths = [int(x) for x in a[i + 1].split(',')]; del a[i:i + 2]
    tilda, site = a[0], a[1]; bad = 0
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w in widths:
            t, s = grab(br, tilda, w), grab(br, site, w)
            ti, si = [x[0] for x in t], [x[0] for x in s]
            tm, sm = dict(t), dict(s)
            probs = []
            if [x for x in ti if x in sm] != [x for x in si if x in tm]: probs.append('порядок другой: ' + ' '.join(ti))
            only_t, only_s = [x for x in ti if x not in sm], [x for x in si if x not in tm]
            if only_t: probs.append('только в Тильде: ' + ', '.join(only_t))
            if only_s: probs.append('только на сайте: ' + ', '.join(only_s))
            for k in ti:
                if k in sm and abs(tm[k] - sm[k]) > 2: probs.append(f'{k}: {tm[k]} против {sm[k]}')
            bad += bool(probs)
            print(f'{w:5}: секций {len(t)}/{len(s)}' + ('  ← ' + '; '.join(probs) if probs else ' — порядок и высоты совпадают'))
        br.close()
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
