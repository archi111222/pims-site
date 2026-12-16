"""Собирает сайт из четырёх страниц в корень репозитория (index, master-klassy, arenda, kontakty + media, fonts).
python3 source/design/build_site.py            → в корень репозитория
python3 source/design/build_site.py /tmp/out   → в другую папку (для проверки)
python3 source/design/build_site.py --local    → плюс serve.ps1 и запустить.bat для локального просмотра"""
import os, re, shutil, sys
D=os.path.dirname(os.path.abspath(__file__))+'/'
args=[a for a in sys.argv[1:] if not a.startswith('--')]
O=os.path.abspath(args[0] if args else os.path.join(D,'..','..'))+'/'
PAGES={'glavnaya':'index.html','mk':'master-klassy.html','arenda':'arenda.html','kontakty':'kontakty.html',
       'oferta':'oferta.html','oplata':'oplata.html','politika':'politika.html','soglasie':'soglasie.html'}   # документы — 16 дек., source/gen/doc
IDS={'BTTAFfknzxJcR5ME3dqsDj':'index.html','MgEtoEobnKeekMLqn8AYn1':'master-klassy.html','URE4EdpPvRcacf6s7UaLmV':'arenda.html'}
os.makedirs(O+'media',exist_ok=True)
need=set()
for src,out in PAGES.items():
    s=open(D+src+'.html',encoding='utf-8').read()
    for i,f in IDS.items():
        s=s.replace('https://claude.ai/artifact/'+i+'#devices',f+'#rent')
        # внутренние ссылки — в той же вкладке
        s=re.sub(r'href="https://claude\.ai/artifact/'+i+r'(#[\w-]+)?"\s+target="_blank"\s+rel="noopener"',lambda m:'href="'+f+(m.group(1) or '')+'"',s)
        s=s.replace('https://claude.ai/artifact/'+i,f)
    if out!='index.html':
        # логотип и «ПИМС» в подвале ведут на главную
        s=s.replace('href="#top" class="pims-header__logo"','href="index.html" class="pims-header__logo"').replace('href="#top" class="pims-menu__logo"','href="index.html" class="pims-menu__logo"').replace('href="#top" class="mk3-lg2"','href="index.html" class="mk3-lg2"')
        # в подвале логотип, «ПИМС» и «Главная» ведут на главную
        fa=s.index('<footer class="pims-footer'); fb=s.index('</footer>',fa)
        s=s[:fa]+s[fa:fb].replace('href="#top"','href="index.html"')+s[fb:]
    if out=='index.html': s=re.sub(r'<title>[^<]*</title>','<title>ПИМС — Главная</title>',s,count=1)
    # панель прототипа (бейдж версии + настройки) на опубликованном сайте скрыта;
    # версия страницы остаётся в <meta name="pims-version"> — видна в коде страницы
    ver=re.search(r'id="protoH">([^<]+)<',s)
    if ver: s=s.replace('</title>','</title>\n<meta name="pims-version" content="'+ver.group(1).strip()+'">',1)
    s=s+'\n<style>#proto{display:none!important}</style>\n'
    # заглушка для телефонов
    # мобильная версия: вместо заглушки — нормальный viewport
    s='<!DOCTYPE html>\n<html lang="ru">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'+s
    open(O+out,'w',encoding='utf-8').write(s)
    for f in os.listdir(D+'media'):
        st=os.path.splitext(f)[0]
        if f in s or '"'+st+'"' in s: need.add(f)
for f in need: shutil.copy2(D+'media/'+f,O+'media/'+f)
if os.path.isdir(O+'fonts'): shutil.rmtree(O+'fonts')
shutil.copytree(D+'fonts',O+'fonts')
# кит компонентов — служебная страница рядом с проверкой ширин, в сайт не входит
k=open(D+'ui-kit.html',encoding='utf-8').read()
k=k.replace('url("fonts/','url("../fonts/').replace('src="media/','src="../media/')
k='<!DOCTYPE html>\n<html lang="ru">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'+k
for f in os.listdir(D+'media'):
    if 'media/'+f in k: shutil.copy2(D+'media/'+f,O+'media/'+f)
os.makedirs(O+'proverka',exist_ok=True)
open(O+'proverka/kit.html','w',encoding='utf-8').write(k)
if '--local' in sys.argv:
    for f in os.listdir(D+'site-extra'): shutil.copy2(D+'site-extra/'+f,O+f)
print('pages',len(PAGES),'media',len(need),'MB',sum(os.path.getsize(O+'media/'+f) for f in need)//2**20)
