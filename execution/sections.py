"""Порядок секций каждой страницы на 390/768/1280/1440 — основа описи.
Запуск: python execution/sections.py → .tmp/sections.json"""
import json
from playwright.sync_api import sync_playwright
import os
B=os.environ.get('PIMS_BASE','http://127.0.0.1:8770/')
PAGES=['index','master-klassy','arenda','kontakty']
JS=r"""()=>{
 const vis=e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);return r.height>20&&c.display!=='none'&&c.visibility!=='hidden'&&!e.closest('[hidden]')};
 const tops=[...document.querySelectorAll('body > header, body > main > *, body > section, main > section, body > footer, footer.ftr')].filter(vis);
 const uniq=[...new Set(tops)];
 return uniq.map(e=>{const r=e.getBoundingClientRect();const h=e.querySelector('h1,h2,.h2,h3');
   return {tag:e.tagName.toLowerCase(),id:e.id,cls:(e.className||'').toString().split(/\s+/).slice(0,3).join('.'),
   top:Math.round(r.top+scrollY),h:Math.round(r.height),title:h?h.innerText.replace(/\s+/g,' ').slice(0,70):''}})
}"""
out={}
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for n in PAGES:
        out[n]={}
        for w in [390,768,1280,1440]:
            p=b.new_page(viewport={'width':w,'height':900},is_mobile=w<500,has_touch=w<500); p.goto(B+n+'.html'); p.wait_for_timeout(600)
            out[n][w]=p.evaluate(JS); p.close()
    b.close()
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','.tmp','sections.json'),'w'),ensure_ascii=False,indent=1)
for n in PAGES:
    print('=====',n)
    for s in out[n][1440]: print('  ',s['tag'],s['id'],s['cls'],s['h'],'|',s['title'])
    print('  counts by width:',{w:len(out[n][w]) for w in out[n]})
