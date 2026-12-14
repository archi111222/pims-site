"""Источник для сборки блока страницы 404 (notfound): копия собранной главной index.html, где первой секцией стоит разметка source/tilda/pages/notfound.html.
На сайте такой страницы нет (только Тильда, приёмка 14 дек., п. 7.2); стили — общие (ds.css, pims-ui.css: обложка pims-page-hero + блок pims-notfound), поэтому источник — главная с теми же стилями.
<base href="/"> — картинки и шрифты грузятся с корня сервера. Запуск после build_all: python execution/tilda_notfound_src.py (пишет .tmp/notfound-src/index.html), затем python execution/tilda_build.py notfound
(описание блока — source/tilda/blocks-notfound.json, страница-источник .tmp/notfound-src/index)."""
import os, re
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.join(ROOT, '.tmp', 'notfound-src')
s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
sec = open(os.path.join(ROOT, 'source', 'tilda', 'pages', 'notfound.html'), encoding='utf-8').read()
s, n1 = re.subn(r'(<meta charset="utf-8">)', r'\1\n<base href="/">', s, count=1)
i = s.find('<section class="pims-home-hero"')
if not n1 or i < 0: raise SystemExit('нет места для base или секции 404')
s = s[:i] + sec + s[i:]
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(s)
print('секция 404:', len(sec), 'символов')
