"""Замер ключевых деталей блока по именам: старые и новые селекторы в JSON-карте, сравнение «было — стало» при смене разметки.
Карта (.tmp/<блок>_map.json): {"name": ["старый селектор", "новый селектор"], ...}; координаты считаются от левого верхнего угла блока (первая строка карты).
  python execution/geo_map.py snap <карта> old .tmp/<блок>_old.json [--page index] [--widths 320,390,...]   — замер по старым селекторам
  python execution/geo_map.py snap <карта> new .tmp/<блок>_new.json                                         — по новым
  python execution/geo_map.py diff .tmp/<блок>_old.json .tmp/<блок>_new.json [--tol 1]                      — отличия больше допуска"""
import json, os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('PIMS_BASE', 'http://127.0.0.1:8770/')
W = [320, 390, 768, 1024, 1280, 1440, 1920]
JS = r"""(m)=>{const out={};let o=null;for(const [k,s] of m){const e=[...document.querySelectorAll(s)].find(x=>{const r=x.getBoundingClientRect();return r.width>0||r.height>0});
if(!e){out[k]=null;continue}const r=e.getBoundingClientRect();if(!o)o={x:r.left,y:r.top+scrollY};const c=getComputedStyle(e);
out[k]=[Math.round(r.left-o.x),Math.round(r.top+scrollY-o.y),Math.round(r.width),Math.round(r.height),c.fontSize,c.color,c.backgroundColor,c.borderRadius]}return out}"""


def snap(mp, which, out, page, widths):
    m = json.load(open(mp, encoding='utf-8'))
    idx = 0 if which == 'old' else 1
    pairs = [[k, v[idx]] for k, v in m.items() if v[idx]]
    res = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for w in widths:
            mob = w < 761
            p = b.new_page(viewport={'width': w, 'height': 900}, is_mobile=mob, has_touch=mob)
            p.goto(BASE + page + '.html'); p.wait_for_timeout(2600)
            res[str(w)] = p.evaluate(JS, pairs); p.close()
        b.close()
    json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('записано', out)


def diff(a, b, tol):
    A = json.load(open(a, encoding='utf-8')); B = json.load(open(b, encoding='utf-8'))
    n = 0
    for w in A:
        for k, va in A[w].items():
            vb = B.get(w, {}).get(k)
            if va is None and vb is None: continue
            if va is None or vb is None:
                print(f'{w} {k}: было {va} → стало {vb}'); n += 1; continue
            d = [i for i in range(4) if abs(va[i] - vb[i]) > tol]
            st = [i for i in range(4, 8) if va[i] != vb[i]]
            if d or st:
                n += 1
                print(f'{w} {k}: ' + ' '.join(f'{"xywh"[i]} {va[i]}→{vb[i]}' for i in d) + ''.join(f' | {["шрифт","цвет","фон","радиус"][i-4]} {va[i]}→{vb[i]}' for i in st))
    print('чисто' if not n else f'отличий: {n}')


if __name__ == '__main__':
    a = sys.argv[1:]
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    if a[0] == 'snap':
        snap(a[1], a[2], a[3], opt('--page', 'index'), [int(x) for x in opt('--widths', ','.join(map(str, W))).split(',')])
    else:
        diff(a[1], a[2], float(opt('--tol', '1')))
