"""Замеры деталей (заголовки, кнопки, метки, стрелки, шевроны, карточки, мессенджеры) на 4 страницах × 6 ширин.
Запуск: python execution/measure.py  → .tmp/measure.json. Сайт должен быть поднят: python execution/serve.py"""
import json
from playwright.sync_api import sync_playwright
import os
B=os.environ.get('PIMS_BASE','http://localhost:8765/')
PAGES=['index','master-klassy','arenda','kontakty']
W=[390,768,1024,1280,1440,1920]
JS=r"""()=>{
const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();const c=getComputedStyle(e);return r.width>2&&r.height>2&&c.display!=='none'&&c.visibility!=='hidden'&&!e.closest('[hidden],.mdl,.mnav,.fab-pop,#proto')};
const sec=e=>{const s=e.closest('section,footer,header');return s?(s.id||s.tagName.toLowerCase()):'?'};
const px=v=>Math.round(parseFloat(v)*10)/10;
const R={};
const push=(k,v)=>{(R[k]=R[k]||[]).push(v)};
// headings
document.querySelectorAll('h1,h2,.h2,.hero-t,h3').forEach(e=>{if(!vis(e))return;const c=getComputedStyle(e);push(e.tagName==='H3'?'h3':(e.matches('.hero-t,#offer,.mk3-t,.ar-h1')||e.closest('.hero')&&e.tagName!=='H3'&&!e.matches('.hero-h1')?'hero':'h2'),sec(e)+':'+px(c.fontSize))});
// section side gutters: left of first card/wrap content
document.querySelectorAll('main>section,body>section').forEach(s=>{if(!vis(s))return;const h=s.querySelector('h2,.h2');if(!h||!vis(h))return;push('gutter',s.id+':'+Math.round(h.getBoundingClientRect().left))});
// gap between sections: prev section last visible child bottom -> next heading top
const secs=[...document.querySelectorAll('main>section,body>section')].filter(vis);
for(let i=1;i<secs.length;i++){const a=secs[i-1].getBoundingClientRect(),h=secs[i].querySelector('h2,.h2');if(h&&vis(h)){push('sec_gap',secs[i].id+':'+Math.round(h.getBoundingClientRect().top-a.bottom))}}
// lead texts next to h2
document.querySelectorAll('.sh-r,.sh p,.lead-t').forEach(e=>{if(!vis(e))return;push('lead',sec(e)+':'+px(getComputedStyle(e).fontSize))});
// buttons
document.querySelectorAll('.btn,button.btn,a.btn').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect(),c=getComputedStyle(e);const v=[...e.classList].filter(x=>x!=='btn').slice(0,2).join('.')||'btn';push('btn',sec(e)+':'+v+':'+Math.round(r.height)+'h/'+px(c.fontSize)+'fs')});
// chips
document.querySelectorAll('.chip,.ctg-l,.mkc-pd,.hd-tag').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect(),c=getComputedStyle(e);push('chip',sec(e)+':'+Math.round(r.height)+'h/'+px(c.fontSize)+'fs')});
// slider navs: buttons with prev/next semantics
document.querySelectorAll('button,a').forEach(e=>{const l=(e.getAttribute('aria-label')||'');if(!/^(Назад|Вперёд|Дальше|Предыдущ|Следующ)/.test(l))return;if(!vis(e))return;const r=e.getBoundingClientRect();push('nav',sec(e)+':'+(e.className||'').toString().split(' ')[0]+':'+Math.round(r.width))});
// distance from track bottom to nav
document.querySelectorAll('.mcar-nav,.gl-nav,.dvs-nav').forEach(n=>{if(!vis(n))return;const t=n.previousElementSibling;if(!t||!vis(t))return;push('nav_gap',sec(n)+':'+n.className.split(' ')[0]+':'+Math.round(n.getBoundingClientRect().top-t.getBoundingClientRect().bottom))});
// chevrons gap
document.querySelectorAll('svg.chv,.hd-go').forEach(e=>{if(!vis(e))return;const p=e.closest('.hd-b,b,a,h3,button')||e.parentElement;const prev=e.previousSibling||e.parentElement.previousSibling;const r=e.getBoundingClientRect();let gap='?';const t=e.parentElement; const tb=(e.matches('.hd-go')?e.previousElementSibling:null);if(tb){gap=Math.round(r.left-tb.getBoundingClientRect().right)}push('chev',sec(e)+':'+Math.round(r.height)+'h'+(gap!=='?'?'/gap'+gap:''))});
// card radius & padding
document.querySelectorAll('.mkc,.mkh,.rc,.rvq-c,.by-p,.by-cn-c,.hd,.ec,.ct2>*,.stk-c,.faq-i,.mq-fx').forEach(e=>{if(!vis(e))return;const c=getComputedStyle(e);push('card',sec(e)+':'+e.className.split(' ')[0]+':r'+px(c.borderTopLeftRadius)+'/p'+px(c.paddingLeft))});
// messengers round buttons
document.querySelectorAll('[data-wa],[data-max]').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if(r.width<60)push('msg',sec(e)+':'+Math.round(r.width)+'x'+Math.round(r.height))});
// body text in cards
document.querySelectorAll('.mkc-b p,.rc p,.hd-b span,.ec-p,.ab2-m,.by-t p,.rvq q').forEach(e=>{if(!vis(e))return;push('ptext',sec(e)+':'+e.className.split(' ')[0]+':'+px(getComputedStyle(e).fontSize))});
return R}"""
out={}
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for n in PAGES:
        out[n]={}
        for w in W:
            mob=w<500
            p=b.new_page(viewport={'width':w,'height':900},is_mobile=mob,has_touch=mob); p.goto(B+n+'.html'); p.wait_for_timeout(500)
            H=p.evaluate('document.body.scrollHeight')
            for y in range(0,H,800): p.evaluate(f'scrollTo(0,{y})'); p.wait_for_timeout(30)
            p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(300)
            out[n][w]=p.evaluate(JS); p.close()
        print('done',n)
    b.close()
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','.tmp','measure.json'),'w'),ensure_ascii=False)
