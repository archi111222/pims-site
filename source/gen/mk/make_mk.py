import re
import os
SRC=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/'
D=SRC+'design/'
s=open(D+'glavnaya.src.html',encoding='utf-8').read()
def rr(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)
VER='Мастер-классы · дизайн v0.93'
s=re.sub(r'Главная · дизайн v0\.\d+',VER,s)
s=re.sub(r'<title>[^<]*</title>','<title>ПИМС — Мастер-классы</title>',s,count=1)
# шапка и меню (компоненты pims-header, pims-menu): шапка появляется после прокрутки, текущая страница — своя
rr('<header class="pims-header pims-header_fixed" id="hdr" data-pims-header="hide">','<header class="pims-header pims-header_fixed pims-header_after-hero" id="hdr" data-pims-header="hide">')
rr('<a class="pims-header__link pims-header__link_current" href="#top" aria-current="page">Главная</a>','<a class="pims-header__link" href="https://claude.ai/artifact/BTTAFfknzxJcR5ME3dqsDj">Главная</a>')
rr('<a class="pims-menu__item pims-menu__item_current" href="#top" aria-current="page" data-pims-modal-close data-pims-menu-photo="0">Главная</a>','<a class="pims-menu__item" href="https://claude.ai/artifact/BTTAFfknzxJcR5ME3dqsDj" data-pims-modal-close data-pims-menu-photo="0">Главная</a>')
rr('<a class="pims-header__link" href="https://claude.ai/artifact/MgEtoEobnKeekMLqn8AYn1">Мастер-классы</a>','<a class="pims-header__link pims-header__link_current" href="#top" aria-current="page">Мастер-классы</a>')
rr('<a class="pims-menu__item" href="https://claude.ai/artifact/MgEtoEobnKeekMLqn8AYn1" data-pims-modal-close data-pims-menu-photo="1">Мастер-классы</a>','<a class="pims-menu__item pims-menu__item_current" href="#top" aria-current="page" data-pims-modal-close data-pims-menu-photo="1">Мастер-классы</a>')
m=re.search(r'<nav class="pims-header__sections" id="pnav"[^>]*>.*?</nav>',s,flags=re.S)
s=s.replace(m.group(0),'<nav class="pims-header__sections" id="pnav" aria-label="Разделы страницы">\n        <a class="pims-header__link" href="#schedule">Расписание</a>\n        <a class="pims-header__link" href="#price">Стоимость</a>\n        <a class="pims-header__link" href="#formats">Форматы</a>\n        <a class="pims-header__link" href="#atm">Как проходят</a>\n        <a class="pims-header__link" href="#speakers">Спикеры</a>\n        <a class="pims-header__link" href="#faq">Вопросы</a>\n        <a class="pims-header__link" href="#contacts">Контакты</a>\n      </nav>')
# hide home sections
for sid in ['hm','mk','model']:
    m=re.search(r'<section class="([^"]*)"( id="%s")'%re.escape(sid),s); assert m,sid
    s=s.replace(m.group(0),'<section class="%s mk-off"%s'%(m.group(1),m.group(2)),1)
HERO=open(SRC+'gen/mk/hero.html',encoding='utf-8').read()
rr('<main id="top">\n','<main id="top">\n'+HERO)
# H1 на странице один — надзаголовок своей обложки; у скрытой обложки главной он абзацем (приёмка 14 дек., п. 1.10)
s,n=re.subn(r'<h1 (class="pims-home-hero__eyebrow[^"]*">.*?)</h1>',r'<p \1</p>',s,count=1,flags=re.S); assert n==1
rr('</main>','</main>\n<a class="pims-btn pims-btn_color_dark pims-page-stick" id="mqStk" href="#schedule" data-pims-float><i class="pims-page-stick__live" aria-hidden="true"></i><span><span class="pims-page-stick__full">Смотреть ближайшие</span><span class="pims-page-stick__short">Ближайшие</span> мастер‑классы</span><svg class="pims-icon pims-page-stick__up" aria-hidden="true"><use href="#i-chev-r"/></svg></a>')
ORDER=['atm','reviews','way','about','rent','buy','preps-b','contacts','start']
blk={}
for sid in ORDER:
    mm=re.search(r'<section[^>]*id="%s"[^>]*>.*?\n</section>\n'%re.escape(sid),s,flags=re.S); assert mm,sid
    blk[sid]=mm.group(0); s=s.replace(mm.group(0),'',1)
k=s.index('\n</section>\n',s.index('id="schedule"'))+len('\n</section>\n')
BL=open(SRC+'gen/mk/blocks.html',encoding='utf-8').read()
for mm in re.finditer(r'<section[^>]*id="([^"]+)"[^>]*>.*?\n</section>\n',BL,flags=re.S): blk[mm.group(1)]=mm.group(0)
SEQ=['price','formats','atm','reviews','speakers','after','faq','lead','way','preps-b','contacts','about','rent','buy','start']
HOME=['about','rent','buy','start']
for x in HOME: blk[x]=re.sub(r'<section class="',r'<section class="mk-home ',blk[x],count=1)
s=s[:k]+'\n'.join(blk[x] for x in SEQ)+s[k:]
css_add=[]  # расписание — блок pims-mk-schedule; копии правил #mk для #schedule больше не нужны
CSS=open(SRC+'gen/mk/mk.css',encoding='utf-8').read()
i=s.index('</style>',s.index('</style>')+1)
s=s[:i]+'\n'+CSS+'\n'+s[i:]
JS=open(SRC+'gen/mk/mk.js',encoding='utf-8').read()
j=s.rindex('})();',0,s.index('</script>',s.index('var $=function')))
s=s[:j]+'\n'+JS+'\n'+s[j:]
rr('<div class="proto-r"><span>Фото команды</span>','<div class="proto-r"><span>Доп. блоки с Главной</span><div class="seg" data-k="mkhm"><button data-v="off" class="on">скрыть</button><button data-v="on">показать</button></div></div>\n    <div class="proto-r"><span>Карточка «Ближайший»</span><div class="seg" data-k="mknx"><button data-v="auto" class="on">из расписания</button><button data-v="long">длинное название</button></div></div>\n    <div class="proto-r"><span>Фото команды</span>')
rr('tm2:"off",min:true};','tm2:"off",mknx:"auto",mkhm:"off",min:true};')
rr('h.classList.toggle("team-off",st.tm2!=="on");','h.classList.toggle("team-off",st.tm2!=="on");h.classList.toggle("mknxl",st.mknx==="long");h.classList.toggle("mkhm",st.mkhm==="on");')
rr('Подскажу по&nbsp;мастер‑классам, аренде и&nbsp;покупке аппаратов&nbsp;— напишите, с&nbsp;чего хотите начать.','Запишу на&nbsp;мастер‑класс, подберу время для&nbsp;вашей модели и&nbsp;расскажу про&nbsp;абонемент.')   # текст окошка «Менеджер на связи» (Артур, 9 дек.)
s=s.replace('pims-home-v21','pims-mk-v30')
open(D+'mk.src.html','w',encoding='utf-8').write(s)
print('ok',len(css_add))
