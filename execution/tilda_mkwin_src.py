"""Источник для сборки окна мастер-класса (mk-win-mk): копия master-klassy.html, где каркас окна #mkModal стоит в разметке (на сайте его создаёт скрипт страницы).
Каркас берётся из того же скрипта (M.innerHTML=…), <base href="/"> — картинки и шрифты грузятся с корня сервера.
Запуск: python execution/tilda_mkwin_src.py (пишет .tmp/mkwin-src/master-klassy.html), затем PIMS_BASE=http://127.0.0.1:8770/.tmp/mkwin-src/ python execution/tilda_build.py mk-win-mk"""
import os, re
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.join(ROOT, '.tmp', 'mkwin-src')
s = open(os.path.join(ROOT, 'master-klassy.html'), encoding='utf-8').read()
m = re.search(r'M\.className="([^"]+)";M\.id="mkModal";M\.hidden=true;M\.setAttribute\("data-pims-modal",""\);\s*M\.innerHTML=((?:\'[^\']*\'\s*\+\s*)*\'[^\']*\');', s)
if not m: raise SystemExit('нет каркаса окна мастер-класса в скрипте страницы')
inner = ''.join(re.findall(r"'([^']*)'", m.group(2)))
sk = '<div class="' + m.group(1) + '" id="mkModal" data-pims-modal hidden>\n  ' + inner + '\n</div>\n'
# в файле нет тегов head и body: base — после <meta charset>, каркас — перед шапкой (первым в body, раньше окна, которое создаёт скрипт)
s, n1 = re.subn(r'(<meta charset="utf-8">)', r'\1\n<base href="/">', s, count=1)
i = s.find('<header class="pims-header')
if not n1 or i < 0: raise SystemExit('нет места для base или каркаса')
s = s[:i] + sk + s[i:]
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'master-klassy.html'), 'w', encoding='utf-8', newline='\n').write(s)
print('каркас:', len(sk), 'символов')
