"""Проверка кита компонентов (proverka/kit.html): покрытие, ошибки, вылезание, снимки, «кит = сайт».
Запуск: python execution/kit_check.py  (сайт поднят: python execution/serve.py; классы берутся из execution/lint_ui.py)
1) каждый класс pims- из pims-ui.css есть в ките; 2) кит без ошибок консоли и без вылезания за край на 390/768/1280/1440;
3) полные снимки → .tmp/kit/kit-<ширина>.png; 4) образцы кита вставляются в настоящую главную (внутрь <main>) и сравниваются
вычисленные стили каждого элемента pims- — если старые правила страницы искажают компонент, это будет видно."""
import json, os, re, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = os.environ.get('PIMS_BASE', 'http://127.0.0.1:8770/')
OUT = os.path.join(ROOT, '.tmp', 'kit'); os.makedirs(OUT, exist_ok=True)
W = [390, 768, 1280, 1440]
PROPS = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textTransform', 'color', 'backgroundColor', 'backgroundImage',
         'borderTopWidth', 'borderTopColor', 'borderTopLeftRadius', 'paddingTop', 'paddingLeft', 'gap', 'display', 'flexDirection',
         'gridTemplateColumns', 'outlineStyle', 'opacity', 'height', 'boxShadow', 'textDecorationLine', 'verticalAlign', 'objectFit']
# классы, которые по замыслу наследуют шрифт и цвет от места — у них эти свойства не сравниваем
INHERIT = ('pims-link', 'pims-chevron', 'pims-icon', 'pims-split__', 'pims-grid', 'pims-actions', 'pims-wrap', 'pims-msg', 'pims-section-head', 'pims-person', 'pims-field')
# раскладки по высоте зависят от содержимого примеров кита — их высоту не сравниваем
LAYOUT = {'pims-wrap', 'pims-section', 'pims-grid', 'pims-split', 'pims-split__text', 'pims-split__media', 'pims-actions'}
INHERITED_PROPS = {'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'textTransform'}
COLLECT = """(P)=>{const r=[];document.querySelectorAll('#kitSamples [class*="pims-"]').forEach((e,i)=>{const c=getComputedStyle(e);const o={i,cls:(e.className.baseVal??e.className)};
  P.forEach(p=>o[p]=p==='height'&&c.display==='inline'?'auto':c[p]);r.push(o)});return r}"""

def main():
    errs = []
    lint = subprocess.run([sys.executable, os.path.join(ROOT, 'execution', 'lint_ui.py')], capture_output=True, text=True, encoding='utf-8')
    classes = open(os.path.join(ROOT, '.tmp', 'ui_classes.txt'), encoding='utf-8').read().split()
    kit = open(os.path.join(ROOT, 'proverka', 'kit.html'), encoding='utf-8').read()
    # классы — с живой страницы, после скриптов (точки ленты, «открыт» у FAQ ставит pims-ui.js); плюс исходник кита
    used = set(re.findall(r'pims-[a-z0-9_-]+', ' '.join(re.findall(r'class="([^"]+)"', kit))))
    # плюс классы, описанные текстом в <code> (положение на сайте: _fixed, _hidden — в ките их не показать на месте)
    used |= set(re.findall(r'pims-[a-z0-9_-]+', ' '.join(re.findall(r'<code[^>]*>(.*?)</code>', kit))))
    with sync_playwright() as pw:
        br = pw.chromium.launch(); pg = br.new_page(viewport={'width': 1280, 'height': 900})
        pg.goto(B + 'proverka/kit.html', wait_until='networkidle'); pg.wait_for_timeout(500)
        used |= set(pg.evaluate("()=>[...document.querySelectorAll('[class*=pims-]')].flatMap(e=>[...e.classList]).filter(c=>c.startsWith('pims-'))"))
        br.close()
    # блоки (раздел «БЛОКИ» в pims-ui.css) — раскладка секций, в кит не входят
    ui = open(os.path.join(ROOT, 'source', 'design', 'pims-ui.css'), encoding='utf-8').read()
    blocks = set(re.findall(r'\.(pims-[a-z0-9-]+)(?=[{_:\s.,])', ui[ui.index('БЛОКИ'):])) if 'БЛОКИ' in ui else set()
    blocks = {b.split('__')[0] for b in blocks}
    classes = [c for c in classes if c.split('__')[0].split('_')[0] not in blocks]
    miss = [c for c in classes if c not in used]
    print(f'1) покрытие: классов в pims-ui.css {len(classes)}, нет в ките {len(miss)}', *miss)
    errs += [f'нет в ките: {c}' for c in miss]
    # ссылка наследует шрифт от места: pims-link вместе с pims-text-… на одном элементе — ошибка (font:inherit перекроет стиль текста)
    mix = [c for c in re.findall(r'class="([^"]+)"', kit) if 'pims-link' in c.split() and any(x.startswith('pims-text-') for x in c.split())]
    print(f'1б) pims-link + pims-text-… на одном элементе: {len(mix)}', *mix[:5])
    errs += [f'смешаны pims-link и стиль текста: {c}' for c in mix]
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        for w in W:
            mob = w < 500
            p = br.new_page(viewport={'width': w, 'height': 900}, is_mobile=mob, has_touch=mob)
            con = []
            p.on('console', lambda m, con=con: m.type == 'error' and con.append(m.text[:160]))
            p.on('pageerror', lambda e, con=con: con.append('JS: ' + str(e)[:160]))
            p.goto(B + 'proverka/kit.html', wait_until='networkidle'); p.wait_for_timeout(700)
            ov = p.evaluate("()=>document.documentElement.scrollWidth-innerWidth")
            wide = p.evaluate("""()=>[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&r.width>0&&!e.closest('.kit-tokens')}).slice(0,5).map(e=>(e.className.baseVal??e.className)||e.tagName)""")
            p.screenshot(path=os.path.join(OUT, f'kit-{w}.png'), full_page=True)
            print(f'2) кит {w}: ошибок {len(con)}, вылезает {ov}px', con[:3], wide if ov > 0 else '')
            if con: errs.append(f'кит {w}: ошибки {con[:2]}')
            if ov > 0: errs.append(f'кит {w}: вылезает на {ov}px: {wide}')
            p.close()
        # 4) кит = сайт: образцы из кита внутри настоящей главной
        for w in [390, 1440]:
            mob = w < 500
            kp = br.new_page(viewport={'width': w, 'height': 900}, is_mobile=mob, has_touch=mob)
            kp.goto(B + 'proverka/kit.html', wait_until='networkidle'); kp.wait_for_timeout(500)
            kp.evaluate("()=>{const m=document.querySelector('main');m.id='kitSamples'}")
            html = kp.evaluate("()=>document.querySelector('main').innerHTML")
            kitcss = kp.evaluate("""()=>{const s=document.querySelector('style').textContent;const i=s.indexOf('оформление самого кита');return s.slice(s.indexOf('*/',i)+2).split('\\n').filter(l=>!/^(\\*|html|body)\\{/.test(l)).join('\\n')}""")
            a = kp.evaluate(COLLECT, PROPS); kp.close()
            sp = br.new_page(viewport={'width': w, 'height': 900}, is_mobile=mob, has_touch=mob)
            sp.goto(B + 'index.html', wait_until='networkidle'); sp.wait_for_timeout(500)
            sp.evaluate("""([h,css])=>{const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
              const d=document.createElement('div');d.id='kitSamples';d.innerHTML=h;document.querySelector('main').appendChild(d)}""", [html, kitcss])
            sp.wait_for_timeout(300)
            b = sp.evaluate(COLLECT, PROPS); sp.close()
            diffs = {}
            for x, y in zip(a, b):
                for pr in PROPS:
                    if x[pr] == y[pr]: continue
                    if pr in INHERITED_PROPS and any(x['cls'].split()[0].startswith(k) for k in INHERIT): continue
                    if pr == 'height' and any(c in LAYOUT for c in x['cls'].split()): continue
                    key = (x['cls'], pr); diffs.setdefault(key, (x[pr], y[pr]))
            print(f'4) кит = сайт, {w}: элементов {len(a)}/{len(b)}, расхождений {len(diffs)}')
            for (c, pr), (u, v) in list(diffs.items())[:40]: print(f'     {c} · {pr}: кит {u} → на главной {v}')
            if len(a) != len(b): errs.append(f'{w}: разное число элементов')
            errs += [f'{w}: {c} · {pr}' for (c, pr) in diffs]
        br.close()
    print('итог:', 'ок' if not errs else f'замечаний {len(errs)}')
    return 1 if errs else 0

if __name__ == '__main__':
    sys.exit(main())
