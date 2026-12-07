"""Эталон «как есть»: полные снимки и геометрия всех видимых элементов, 4 страницы × 7 ширин.
Запуск перед переделкой: python execution/etalon.py → .tmp/etalon/. Сравнение: execution/etalon_diff.py"""
import json,sys
from playwright.sync_api import sync_playwright
import os
B=os.environ.get('PIMS_BASE','http://127.0.0.1:8770/')
PAGES=['index','master-klassy','arenda','kontakty']
W=[320,390,768,1024,1280,1440,1920]
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','.tmp','etalon','')
os.makedirs(OUT,exist_ok=True)
GEO=r"""()=>{const r=[];const path=e=>{let p=[];while(e&&e!==document.body){let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;else{const i=[...e.parentElement.children].indexOf(e);s+=':'+i}p.unshift(s);e=e.parentElement}return p.join('>')};
document.querySelectorAll('body *').forEach(e=>{if(e.closest('#proto,script,style,svg defs'))return;const b=e.getBoundingClientRect();if(b.width<1||b.height<1)return;const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none')return;r.push([path(e),Math.round(b.left),Math.round(b.top+scrollY),Math.round(b.width),Math.round(b.height)])});return r}"""
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for n in PAGES:
        for w in W:
            mob=w<500
            p=b.new_page(viewport={'width':w,'height':900},is_mobile=mob,has_touch=mob,device_scale_factor=1)
            p.goto(B+n+'.html'); p.wait_for_timeout(600)
            H=p.evaluate('document.body.scrollHeight')
            for y in range(0,H,700): p.evaluate(f'scrollTo(0,{y})'); p.wait_for_timeout(40)
            p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(400)
            p.add_style_tag(content='*,*:before,*:after{animation:none!important;transition:none!important}')
            p.screenshot(path=f'{OUT}{n}-{w}.png',full_page=True)
            json.dump(p.evaluate(GEO),open(f'{OUT}{n}-{w}.json','w'))
            p.close()
        print('ok',n,flush=True)
    # states on main
    for w in [390,1280]:
        mob=w<500
        p=b.new_page(viewport={'width':w,'height':900},is_mobile=mob,has_touch=mob); p.goto(B+'index.html'); p.wait_for_timeout(600)
        m=next((e for e in p.query_selector_all('.burger,[aria-label*="еню"]') if e.is_visible()),None)
        if m: m.click(); p.wait_for_timeout(500); p.screenshot(path=f'{OUT}state-menu-{w}.png')
        p.close()
    b.close()
