"""Сборка дизайн-версии: вставляет ds.css и pims-ui.css во все страницы и UI-кит.
python3 source/design/build.py → glavnaya.html, ui-kit.html, mk.html, arenda.html, kontakty.html (промежуточные, в git не попадают)."""
import os, re, shutil
D = os.path.dirname(os.path.abspath(__file__))
ds = open(os.path.join(D, 'ds.css'), encoding='utf-8').read()
INTER = '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">'
for name in ('glavnaya', 'ui-kit', 'mk', 'arenda', 'kontakty'):
    src = os.path.join(D, name + '.src.html')
    if not os.path.exists(src):
        continue
    s = open(src, encoding='utf-8').read()
    assert s.count('/*DS*/') == 1, name
    if '<!--SPRITE-->' in s:
        # набор значков — один на сайт и кит: берётся из главной
        g = open(os.path.join(D, 'glavnaya.src.html'), encoding='utf-8').read()
        m = re.search(r'<svg width="0" height="0" style="position:absolute" aria-hidden="true">.*?</svg>', g, re.S)
        assert m, 'нет набора значков в glavnaya.src.html'
        s = s.replace('<!--SPRITE-->', m.group(0))
    s = s.replace('/*DS*/', ds)
    ui = open(os.path.join(D, 'pims-ui.css'), encoding='utf-8').read()
    k = s.rindex('</style>')
    s = s[:k] + '</style>\n<style id="pims-ui">\n' + ui + '\n' + s[k:]
    mp = os.path.join(D, 'pims-mob.css')
    if os.path.exists(mp):
        k = s.rindex('</style>')
        s = s[:k] + '</style>\n<style id="pims-mob">\n' + open(mp, encoding='utf-8').read() + '\n' + s[k:]
    mj = os.path.join(D, 'pims-mob.js')
    if os.path.exists(mj):
        s = s.rstrip() + '\n<script id="pims-mob-js">\n' + open(mj, encoding='utf-8').read() + '\n</script>\n'
    uj = os.path.join(D, 'pims-ui.js')
    if os.path.exists(uj):
        # поведение компонентов pims- (лента, FAQ, вкладки, окно) — цепляется за data-pims-…, на старую разметку не влияет
        s = s.rstrip() + '\n<script id="pims-ui-js">\n' + open(uj, encoding='utf-8').read() + '\n</script>\n'
    if INTER not in s:
        s = s.replace('rel="stylesheet">', 'rel="stylesheet">\n' + INTER, 1)
    open(os.path.join(D, name + '.html'), 'w', encoding='utf-8').write(s)
    print(name, len(s))
assert os.path.isdir(os.path.join(D, 'fonts')), 'нет папки source/design/fonts'
