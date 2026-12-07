"""Сравнение с эталоном вне переведённого блока: всё, что не внутри блока, должно остаться на месте.
Запуск: python execution/block_diff.py <страница|all> <ширина|all> --skip "header#hdr,div#mnav" [--th 2]
--skip — начала путей элементов блока (как в .tmp/etalon/*.json: «main#top>section#hm», «header#hdr»). Их содержимое не сравнивается. Без номера («main#top>footer») — любой номер тега.
Ровный сдвиг по вертикали у всего, что ниже блока (блок стал выше или ниже), печатается одной строкой; всё остальное — списком.
Номера у детей body без id (footer:12) заменяются порядковым номером тега — вставка новых элементов перед подвалом не ломает пути."""
import argparse, collections, json, os, re, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
B = os.environ.get('PIMS_BASE', 'http://127.0.0.1:8770/')
ET = os.path.join(HERE, '..', '.tmp', 'etalon')
GEO = open(os.path.join(HERE, 'etalon.py'), encoding='utf-8').read().split('GEO=r"""', 1)[1].split('"""', 1)[0]


def norm(rows):
    """footer:12>div:0 → footer#1>div:0 (первый footer среди детей body)."""
    firsts = sorted({r[0].split('>')[0] for r in rows if re.match(r'^[a-z0-9]+:\d+$', r[0].split('>')[0])}, key=lambda s: int(s.split(':')[1]))
    cnt, ren = collections.Counter(), {}
    for f in firsts:
        tag = f.split(':')[0]; cnt[tag] += 1; ren[f] = f'{tag}#{cnt[tag]}'
    out = {}
    for r in rows:
        parts = r[0].split('>'); parts[0] = ren.get(parts[0], parts[0])
        out['>'.join(parts)] = r[1:]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('page'); ap.add_argument('width'); ap.add_argument('--skip', default=''); ap.add_argument('--th', type=int, default=2)
    a = ap.parse_args()
    pages = ['index', 'master-klassy', 'arenda', 'kontakty'] if a.page == 'all' else [a.page]
    widths = [320, 390, 768, 1024, 1280, 1440, 1920] if a.width == 'all' else [int(a.width)]
    skip = [s for s in a.skip.split(',') if s]
    inside = lambda k: any(k == s or k.startswith(s + '>') or re.match(re.escape(s) + r':\d+(>|$)', k) for s in skip)  # «main#top>footer» ловит и «footer:12»
    bad = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for n in pages:
            for w in widths:
                f = os.path.join(ET, f'{n}-{w}.json')
                if not os.path.exists(f): print('нет эталона', n, w); continue
                old = norm(json.load(open(f)))
                mob = w < 500
                p = b.new_page(viewport={'width': w, 'height': 900}, is_mobile=mob, has_touch=mob)
                p.goto(B + n + '.html'); p.wait_for_timeout(600)
                H = p.evaluate('document.body.scrollHeight')
                for y in range(0, H, 700): p.evaluate(f'scrollTo(0,{y})'); p.wait_for_timeout(40)
                p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(400)
                p.add_style_tag(content='*,*:before,*:after{animation:none!important;transition:none!important}')
                new = norm(p.evaluate(GEO))
                deco = set(norm(p.evaluate(GEO.replace("document.querySelectorAll('body *')", "document.querySelectorAll('[aria-hidden=true] *')"))))
                p.close()
                old = {k: v for k, v in old.items() if not inside(k) and k not in deco}
                new = {k: v for k, v in new.items() if not inside(k) and k not in deco}
                moved = [(k, old[k], new[k]) for k in old if k in new and max(abs(x - y) for x, y in zip(old[k], new[k])) > a.th]
                gone = [k for k in old if k not in new]; added = [k for k in new if k not in old]
                # ровный сдвиг по вертикали
                deltas = collections.Counter((nn[0] - o[0], nn[1] - o[1], nn[2] - o[2], nn[3] - o[3]) for k, o, nn in moved)
                shift = None
                if deltas:
                    (d, c), = deltas.most_common(1)
                    if d[0] == 0 and d[2] == 0 and d[3] == 0 and c >= max(10, len(moved) * 0.6): shift = (d[1], c)
                rest = [(k, o, nn) for k, o, nn in moved if not (shift and (nn[1] - o[1]) == shift[0] and nn[0] == o[0] and nn[2] == o[2] and nn[3] == o[3])]
                ok = not rest and not gone and not added
                bad += 0 if ok else 1
                line = f'== {n} {w}: ' + ('чисто' if ok else f'сдвинулось {len(rest)}, пропало {len(gone)}, появилось {len(added)}')
                if shift: line += f' · всё ниже блока сдвинулось на {shift[0]:+d} px ({shift[1]} эл.)'
                print(line)
                for k, o, nn in rest[:15]: print('   ', k[-90:], o, '→', nn)
                for k in gone[:8]: print('    пропал', k[-90:])
                for k in added[:8]: print('    появился', k[-90:])
        b.close()
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
