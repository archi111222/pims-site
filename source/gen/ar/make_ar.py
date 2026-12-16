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
VER='Аренда · дизайн v0.35'
s=re.sub(r'Главная · дизайн v0\.\d+',VER,s)
s=re.sub(r'<title>[^<]*</title>','<title>ПИМС — Аренда</title>',s,count=1)
# шапка и меню (компоненты pims-header, pims-menu): шапка появляется после прокрутки, текущая страница — своя
rr('<header class="pims-header pims-header_fixed" id="hdr" data-pims-header="hide">','<header class="pims-header pims-header_fixed pims-header_after-hero" id="hdr" data-pims-header="hide">')
rr('<a class="pims-header__link pims-header__link_current" href="#top" aria-current="page">Главная</a>','<a class="pims-header__link" href="https://claude.ai/artifact/BTTAFfknzxJcR5ME3dqsDj">Главная</a>')
rr('<a class="pims-menu__item pims-menu__item_current" href="#top" aria-current="page" data-pims-modal-close data-pims-menu-photo="0">Главная</a>','<a class="pims-menu__item" href="https://claude.ai/artifact/BTTAFfknzxJcR5ME3dqsDj" data-pims-modal-close data-pims-menu-photo="0">Главная</a>')
rr('<a class="pims-header__link" href="https://claude.ai/artifact/URE4EdpPvRcacf6s7UaLmV">Аренда</a>','<a class="pims-header__link pims-header__link_current" href="#top" aria-current="page">Аренда</a>')
rr('<a class="pims-menu__item" href="https://claude.ai/artifact/URE4EdpPvRcacf6s7UaLmV" data-pims-modal-close data-pims-menu-photo="2">Аренда</a>','<a class="pims-menu__item pims-menu__item_current" href="#top" aria-current="page" data-pims-modal-close data-pims-menu-photo="2">Аренда</a>')
m=re.search(r'<nav class="pims-header__sections" id="pnav"[^>]*>.*?</nav>',s,flags=re.S)
s=s.replace(m.group(0),'<nav class="pims-header__sections" id="pnav" aria-label="Разделы страницы">\n        <a class="pims-header__link" href="#rent">Аппараты</a>\n        <a class="pims-header__link" href="#prModal" data-pr>Прайс</a>\n        <a class="pims-header__link" href="#earn">Заработок</a>\n        <a class="pims-header__link" href="#how">Как проходит</a>\n        <a class="pims-header__link" href="#faq">Вопросы</a>\n        <a class="pims-header__link" href="#buy">Покупка</a>\n        <a class="pims-header__link" href="#contacts">Контакты</a>\n      </nav>')
# скрываем блоки главной, которых нет на «Аренде»
for sid in ['hm','mk','model','about','atm','reviews','start']:
    m=re.search(r'<section class="([^"]*)"( id="%s")'%re.escape(sid),s); assert m,sid
    s=s.replace(m.group(0),'<section class="%s mk-off"%s'%(m.group(1),m.group(2)),1)
HERO=open(A+'hero.html',encoding='utf-8').read()
rr('<main id="top">\n','<main id="top">\n'+HERO)
# H1 на странице один — надзаголовок своей обложки; у скрытой обложки главной он абзацем (приёмка 14 дек., п. 1.10)
s,n=re.subn(r'<h1 (class="pims-home-hero__eyebrow[^"]*">.*?)</h1>',r'<p \1</p>',s,count=1,flags=re.S); assert n==1
rr('</main>','</main>\n<a class="pims-btn pims-btn_color_dark pims-page-stick" id="mqStk" href="#rent" data-pims-float><i class="pims-page-stick__live" aria-hidden="true"></i>Выбрать аппарат<svg class="pims-icon pims-page-stick__up" aria-hidden="true"><use href="#i-chev-r"/></svg></a>')
# каталог = блок аренды с главной: заголовок, фильтр, лента, стрелки
blk={}
for sid in ['rent','way','buy','preps-b','contacts']:
    mm=re.search(r'<section[^>]*id="%s"[^>]*>.*?\n</section>\n'%re.escape(sid),s,flags=re.S); assert mm,sid
    blk[sid]=mm.group(0); s=s.replace(mm.group(0),'',1)
r=blk['rent']
r=re.sub(r'<h2 class="pims-section-head__title pims-text-h2">Арендуйте аппарат<br><span class="pims-text-accent">без вложений</span></h2>','<h2 class="pims-section-head__title pims-text-h2">Косметологические<br>аппараты <span class="pims-text-accent">в&nbsp;аренду</span></h2>',r); assert 'в&nbsp;аренду' in r
r=re.sub(r'<ul class="pims-home-rent__features"[^>]*>.*?</ul>','<p class="pims-section-head__lead pims-text-lead" data-rc-lead="all">Почасово&nbsp;— приходите со&nbsp;своим пациентом в&nbsp;пространство ПИМС на&nbsp;Кременчугской. Посуточно&nbsp;— привезём аппарат в&nbsp;вашу клинику.</p><p class="pims-section-head__lead pims-text-lead" data-rc-lead="day" hidden>Привезём аппарат в&nbsp;вашу клинику утром, установим и&nbsp;проверим при&nbsp;вас. Он у&nbsp;вас 24&nbsp;часа, оплата&nbsp;— после рабочего дня.</p><p class="pims-section-head__lead pims-text-lead" data-rc-lead="hour" hidden>Приходите со&nbsp;своим пациентом в&nbsp;пространство ПИМС на&nbsp;Кременчугской&nbsp;— расходники и&nbsp;документы на&nbsp;месте. Удобно, чтобы попробовать аппарат или проверить спрос.</p>',r,flags=re.S); assert 'data-rc-lead="all"' in r
r=r.replace('<div class="pims-section-head pims-home-rent__head">','<div class="pims-section-head">',1)
assert 'pims-ribbon__nav' in r   # стрелки и точки ленты — как на главной (проверяльщик, 8 дек.)
# каталог — сетка без ленты (Артур, 9 дек.): 3 / 3 / 2 колонки, на телефоне 4 карточки и «Показать ещё»; «Весь прайс» — на компьютере справа в строке фильтра, на планшете и телефоне — под карточками (Артур, 16 дек.)
m=re.search(r'    <div class="pims-ribbon pims-ribbon_grid_tablet pims-ribbon_grid_desktop pims-home-rent__ribbon" data-pims-ribbon>.*?\n      </div>\n    </div>\n',r,flags=re.S); assert m and 'pims-ribbon__nav' in m.group(0)
r=r.replace(m.group(0),'    <div class="pims-ar-rent">\n      <div class="pims-ar-rent__bar"><div class="pims-tabs pims-tabs_rich pims-ar-rent__filter" id="rcF" role="tablist" aria-label="Формат аренды"><button class="pims-tabs__tab pims-tabs__tab_selected" type="button" role="tab" aria-selected="true" data-f="all"><span class="pims-tabs__badge" aria-hidden="true"><svg class="pims-icon"><use href="#i-grid"/></svg></span><span class="pims-tabs__text"><b class="pims-tabs__label">Все<span class="pims-ar-rent__long"> аппараты</span><span class="pims-tabs__count pims-ar-rent__count" data-rc-n>6</span></b><span class="pims-tabs__note" data-rc-note>6 аппаратов</span></span></button><button class="pims-tabs__tab" type="button" role="tab" aria-selected="false" data-f="hour"><span class="pims-tabs__badge" aria-hidden="true"><svg class="pims-icon"><use href="#i-clock"/></svg></span><span class="pims-tabs__text"><b class="pims-tabs__label">Почасово</b><span class="pims-tabs__note">от 7&nbsp;500&nbsp;₽ в&nbsp;час</span></span></button><button class="pims-tabs__tab" type="button" role="tab" aria-selected="false" data-f="day"><span class="pims-tabs__badge" aria-hidden="true"><svg class="pims-icon"><use href="#i-truck"/></svg></span><span class="pims-tabs__text"><b class="pims-tabs__label">Посуточно</b><span class="pims-tabs__note">от 14&nbsp;000&nbsp;₽ в&nbsp;сутки</span></span></button></div><button class="pims-link pims-link_strong pims-ar-rent__price pims-ar-rent__price_bar" type="button" data-pr>Весь прайс&#8288;<svg class="pims-chevron pims-chevron_size_sm" aria-hidden="true"><use href="#i-chev-r"/></svg></button></div>\n      <div class="pims-ar-rent__grid" id="hmRent"></div>\n      <div class="pims-ar-rent__foot"><button class="pims-btn pims-btn_color_dark" type="button" id="rcMore" hidden></button><button class="pims-link pims-link_strong pims-ar-rent__price pims-ar-rent__price_foot" type="button" data-pr>Весь прайс&#8288;<svg class="pims-chevron pims-chevron_size_sm" aria-hidden="true"><use href="#i-chev-r"/></svg></button></div>\n    </div>\n',1)
# каталог без наложения на обложку: отступ не зависит от высоты окна (vh) — как расписание на «Мастер-классах»
blk['rent']=r
# покупка: на «Аренде» без «Как можно купить»
b_=blk['buy']; b_=re.sub(r'\n      <div class="pims-home-buy__how">.*?\n      </div>\n(?=    </div>\n  </div>\n</section>)','\n',b_,count=1,flags=re.S); assert 'pims-home-buy__how' not in b_; blk['buy']=b_
BL=open(A+'blocks.html',encoding='utf-8').read()
for mm in re.finditer(r'<section[^>]*id="([^"]+)"[^>]*>.*?\n</section>\n',BL,flags=re.S): blk[mm.group(1)]=mm.group(0)
PR=re.search(r'<div class="pims-modal[^"]*" id="prModal".*',BL,flags=re.S).group(0)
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
rr('Подскажу по&nbsp;мастер‑классам, аренде и&nbsp;покупке аппаратов&nbsp;— напишите, с&nbsp;чего хотите начать.','Подберу аппарат и&nbsp;свободную дату, расскажу про&nbsp;почасовую и&nbsp;посуточную аренду.')   # текст окошка «Менеджер на связи» (Артур, 9 дек.)
s=s.replace('pims-home-v21','pims-ar-v1')
open(D+'arenda.src.html','w',encoding='utf-8').write(s)
print('ok',len(s))
