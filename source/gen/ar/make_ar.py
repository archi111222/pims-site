import re
import os
SRC=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/'
D=SRC+'design/'
A=SRC+'gen/ar/'
MK=SRC+'gen/mk/'
s=open(D+'glavnaya.src.html',encoding='utf-8').read()
def rr(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)
VER='Аренда · дизайн v0.21'
s=re.sub(r'Главная · дизайн v0\.\d+',VER,s)
s=re.sub(r'<title>[^<]*</title>','<title>ПИМС — Аренда</title>',s,count=1)
# шапка и меню (компоненты pims-header, pims-menu): шапка появляется после прокрутки, текущая страница — своя
rr('<header class="pims-header pims-header_fixed" id="hdr" data-pims-header>','<header class="pims-header pims-header_fixed pims-header_after-hero" id="hdr" data-pims-header>')
rr('<a class="pims-header__link pims-header__link_current" href="#top" aria-current="page">Главная</a>','<a class="pims-header__link" href="https://claude.ai/artifact/BTTAFfknzxJcR5ME3dqsDj">Главная</a>')
rr('<a class="pims-menu__item pims-menu__item_current" href="#top" aria-current="page" data-pims-modal-close data-pims-menu-photo="0">Главная</a>','<a class="pims-menu__item" href="https://claude.ai/artifact/BTTAFfknzxJcR5ME3dqsDj" data-pims-modal-close data-pims-menu-photo="0">Главная</a>')
rr('<a class="pims-header__link" href="https://claude.ai/artifact/URE4EdpPvRcacf6s7UaLmV">Аренда</a>','<a class="pims-header__link pims-header__link_current" href="#top" aria-current="page">Аренда</a>')
rr('<a class="pims-menu__item" href="https://claude.ai/artifact/URE4EdpPvRcacf6s7UaLmV" data-pims-modal-close data-pims-menu-photo="2">Аренда</a>','<a class="pims-menu__item pims-menu__item_current" href="#top" aria-current="page" data-pims-modal-close data-pims-menu-photo="2">Аренда</a>')
m=re.search(r'<nav class="pims-header__sections" id="pnav"[^>]*>.*?</nav>',s,flags=re.S)
s=s.replace(m.group(0),'<nav class="pims-header__sections" id="pnav" aria-label="Разделы страницы">\n        <a class="pims-header__link" href="#rent">Аппараты</a>\n        <a class="pims-header__link" href="#earn">Заработок</a>\n        <a class="pims-header__link" href="#how">Как проходит</a>\n        <a class="pims-header__link" href="#faq">Вопросы</a>\n        <a class="pims-header__link" href="#buy">Покупка</a>\n        <a class="pims-header__link" href="#contacts">Контакты</a>\n      </nav>')
# скрываем блоки главной, которых нет на «Аренде»
for sid in ['hm','mk','model','about','atm','reviews','start']:
    m=re.search(r'<section class="([^"]*)"( id="%s")'%re.escape(sid),s); assert m,sid
    s=s.replace(m.group(0),'<section class="%s mk-off"%s'%(m.group(1),m.group(2)),1)
HERO=open(A+'hero.html',encoding='utf-8').read()
rr('<main id="top">\n','<main id="top">\n'+HERO)
rr('</main>','</main>\n<a class="mq-stk" id="mqStk" href="#rent"><i class="mk3-live" aria-hidden="true"></i>Выбрать аппарат<svg class="ic"><use href="#i-chev-r"/></svg></a>')
# каталог = блок аренды с главной: заголовок, фильтр, лента, стрелки
blk={}
for sid in ['rent','way','buy','preps-b','contacts']:
    mm=re.search(r'<section[^>]*id="%s"[^>]*>.*?\n</section>\n'%re.escape(sid),s,flags=re.S); assert mm,sid
    blk[sid]=mm.group(0); s=s.replace(mm.group(0),'',1)
r=blk['rent']
r=re.sub(r'<h2 class="pims-section-head__title pims-text-h2">Арендуйте аппарат<br><span class="pims-text-accent">без вложений</span></h2>','<h2 class="pims-section-head__title pims-text-h2">Косметологические<br>аппараты <span class="pims-text-accent">в&nbsp;аренду</span></h2>',r); assert 'в&nbsp;аренду' in r
r=re.sub(r'<ul class="pims-home-rent__features">.*?</ul>','<p class="pims-section-head__lead pims-text-lead" id="rcD"></p>',r,flags=re.S); assert 'id="rcD"' in r
r=r.replace('<div class="pims-section-head pims-home-rent__head">','<div class="pims-section-head">',1)
r=re.sub(r'\n      <div class="pims-ribbon__nav">.*?\n      </div>\n(?=    </div>\n  </div>)','\n',r,count=1,flags=re.S); assert 'pims-ribbon__nav' not in r
r=r.replace('<div class="pims-ribbon pims-ribbon_grid_tablet pims-ribbon_grid_desktop pims-home-rent__ribbon" data-pims-ribbon>','<div class="pims-ribbon pims-ribbon_grid_tablet pims-home-rent__ribbon pims-home-rent__ribbon_catalog" data-pims-ribbon>',1)
r=r.replace('<div class="pims-ribbon pims-ribbon_grid_tablet pims-home-rent__ribbon pims-home-rent__ribbon_catalog" data-pims-ribbon>','<div class="pims-ribbon pims-ribbon_grid_tablet pims-home-rent__ribbon pims-home-rent__ribbon_catalog" data-pims-ribbon>\n      <div class="ar-rbar"><div class="ar-bt2" id="rcF" role="tablist" aria-label="Формат аренды"><button role="tab" data-f="all" class="on" aria-selected="true"><i><svg><use href="#i-grid"/></svg></i><span><b>Все аппараты</b><small>6 аппаратов</small></span></button><button role="tab" data-f="day" aria-selected="false"><i><svg><use href="#i-truck"/></svg></i><span><b>Посуточно</b><small>от 14&nbsp;000&nbsp;₽ в&nbsp;сутки</small></span></button><button role="tab" data-f="hour" aria-selected="false"><i><svg><use href="#i-clock"/></svg></i><span><b>Почасово</b><small>от 7&nbsp;500&nbsp;₽ в&nbsp;час</small></span></button></div><button type="button" class="btn btn-out btn-m" data-pr>Весь прайс</button></div>',1); assert 'ar-rbar' in r
r=r.replace('<section class="pims-home-rent" id="rent"','<section class="pims-home-rent" id="rent" data-pims-stack',1); assert 'data-pims-stack' in r
blk['rent']=r
# покупка: на «Аренде» без «Как можно купить»
b_=blk['buy']; b_=re.sub(r'\n      <div class="pims-home-buy__how">.*?\n      </div>\n(?=    </div>\n  </div>\n</section>)','\n',b_,count=1,flags=re.S); assert 'pims-home-buy__how' not in b_; blk['buy']=b_
BL=open(A+'blocks.html',encoding='utf-8').read()
for mm in re.finditer(r'<section[^>]*id="([^"]+)"[^>]*>.*?\n</section>\n',BL,flags=re.S): blk[mm.group(1)]=mm.group(0)
PR=re.search(r'<div class="mdl" id="prModal".*',BL,flags=re.S).group(0)
SEQ=['rent','quiz','earn','arrev','how','buy','faq','guide','way','preps-b','contacts']
k=s.index('</section>',s.index('id="arhero"'))+len('</section>\n')
s=s[:k]+'\n'.join(blk[x] for x in SEQ)+'\n'+PR+'\n'+s[k:]
# карточка аппарата из кода главной — функция для любого набора аппаратов
# стили: блоки «Мастер-классов» + «Аренды»
CSS=open(MK+'mk.css',encoding='utf-8').read()+'\n'+open(A+'ar.css',encoding='utf-8').read()
i=s.index('</style>',s.index('</style>')+1)
s=s[:i]+'\n'+CSS+'\n'+s[i:]
JS=open(A+'ar.js',encoding='utf-8').read()
j=s.rindex('})();',0,s.index('</script>',s.index('var $=function')))
s=s[:j]+'\n'+JS+'\n'+s[j:]
rr('h.classList.toggle("team-off",st.tm2!=="on");','h.classList.toggle("team-off",st.tm2!=="on");h.classList.add("mkx-l","m3bg","mk3sw");h.classList.remove("mkx-d");')
s=s.replace('pims-home-v21','pims-ar-v1')
open(D+'arenda.src.html','w',encoding='utf-8').write(s)
print('ok',len(s))
