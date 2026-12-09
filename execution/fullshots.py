"""Полные снимки страниц, нарезанные колонками для просмотра.
Запуск: python execution/fullshots.py <страницы через запятую> <ширины через запятую> [масштаб]"""
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
import os
B=os.environ.get('PIMS_BASE','http://127.0.0.1:8770/')
SH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','.tmp','shots');os.makedirs(SH,exist_ok=True)
pages=sys.argv[1].split(','); widths=[int(x) for x in sys.argv[2].split(',')]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for n in pages:
        for w in widths:
            mob=w<500
            p=b.new_page(viewport={'width':w,'height':900},is_mobile=mob,has_touch=mob); p.goto(B+n+'.html'); p.wait_for_timeout(500)
            H=p.evaluate('document.body.scrollHeight')
            for y in range(0,H,500): p.evaluate(f'scrollTo(0,{y})'); p.wait_for_timeout(40)
            p.add_style_tag(content='#fab,.fab-pop{display:none!important}.pims-reveal_hidden{opacity:1!important;translate:none!important;filter:none!important}')
            p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(600)
            f=f'{SH}/{n}-{w}.png'; p.screenshot(path=f,full_page=True); p.close()
            im=Image.open(f); k=float(sys.argv[3]) if len(sys.argv)>3 else 0.5
            im=im.resize((int(im.width*k),int(im.height*k)))
            colh=int(sys.argv[4]) if len(sys.argv)>4 else 1900
            cols=[im.crop((0,y,im.width,min(im.height,y+colh))) for y in range(0,im.height,colh)]
            per=int(sys.argv[5]) if len(sys.argv)>5 else 6
            for gi in range(0,len(cols),per):
                g=cols[gi:gi+per]; W=sum(c.width for c in g)+8*len(g)
                out=Image.new('RGB',(W,colh),'#777'); x=0
                for c in g: out.paste(c,(x,0)); x+=c.width+8
                out.save(f'{SH}/{n}-{w}-g{gi//per}.png')
            print(n,w,H,len(cols))
    b.close()
