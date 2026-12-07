"""Удаление старых правил переведённого блока во всех файлах стилей: селекторы с указанными классами и id убираются,
остальные селекторы того же правила остаются; пустые правила и пустые @media удаляются.
Запуск: python execution/css_rm.py --classes hdr,hdr-fr,mnav --ids hdr [--dry]
Файлы: <style> в source/design/glavnaya.src.html; source/design/pims-ui.css (только старая часть — выше раздела «КОМПОНЕНТЫ pims-»);
source/design/pims-mob.css; source/gen/mk/mk.css, ar/ar.css, ct/ct.css; <style> в source/gen/*/*.html (кроме архивных -vNN)."""
import argparse, glob, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MARK = 'КОМПОНЕНТЫ pims-'


def split_top(s, ch=','):
    out, depth, cur, q = [], 0, '', None
    for c in s:
        if q:
            cur += c
            if c == q: q = None
            continue
        if c in '"\'': q = c; cur += c; continue
        if c in '([': depth += 1
        elif c in ')]': depth -= 1
        if c == ch and depth == 0: out.append(cur); cur = ''
        else: cur += c
    out.append(cur)
    return out


def find_block_end(t, i):
    """i — позиция после '{'; вернуть позицию после парной '}'."""
    depth, q = 1, None
    while i < len(t):
        c = t[i]
        if q:
            if c == q and t[i - 1] != '\\': q = None
        elif t.startswith('/*', i):
            j = t.find('*/', i + 2); i = (j + 2 if j >= 0 else len(t)); continue
        elif c in '"\'': q = c
        elif c == '{': depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0: return i + 1
        i += 1
    return len(t)


def process(t, hit, stat):
    out, i = [], 0
    while i < len(t):
        # комментарии и пробелы — как есть
        if t.startswith('/*', i):
            j = t.find('*/', i + 2); j = j + 2 if j >= 0 else len(t); out.append(t[i:j]); i = j; continue
        if t[i].isspace(): out.append(t[i]); i += 1; continue
        # следующая { или ; на верхнем уровне
        j, q = i, None
        while j < len(t):
            c = t[j]
            if q:
                if c == q: q = None
            elif c in '"\'': q = c
            elif t.startswith('/*', j):
                k = t.find('*/', j + 2); j = (k + 2 if k >= 0 else len(t)); continue
            elif c in '{;}': break
            j += 1
        if j >= len(t): out.append(t[i:]); break
        if t[j] == '}': out.append(t[i:j + 1]); i = j + 1; continue
        prelude = t[i:j]
        if t[j] == ';': out.append(t[i:j + 1]); i = j + 1; continue
        end = find_block_end(t, j + 1)
        body = t[j + 1:end - 1]
        p = prelude.strip()
        if p.startswith('@'):
            if re.match(r'@(media|supports|layer|container|document)\b', p):
                inner = process(body, hit, stat)
                if inner.strip(): out.append(prelude + '{' + inner + '}')
                else: stat['empty_at'] += 1
            else:
                out.append(t[i:end])
            i = end; continue
        sels = split_top(prelude)
        keep = [s for s in sels if not hit(s)]
        if len(keep) == len(sels): out.append(t[i:end])
        elif not keep: stat['rules'] += 1
        else:
            stat['partial'] += 1; stat['selectors'] += len(sels) - len(keep)
            lead = prelude[:len(prelude) - len(prelude.lstrip())]
            out.append(lead + ','.join(s.strip() for s in keep) + '{' + body + '}')
        if not keep or len(keep) != len(sels): stat['selectors'] += 0 if keep else len(sels)
        i = end
    return ''.join(out)


def files():
    D = os.path.join(ROOT, 'source', 'design')
    fs = [('html', os.path.join(D, 'glavnaya.src.html')), ('ui', os.path.join(D, 'pims-ui.css')), ('css', os.path.join(D, 'pims-mob.css'))]
    for n in ('mk/mk.css', 'ar/ar.css', 'ct/ct.css'):
        fs.append(('css', os.path.join(ROOT, 'source', 'gen', n)))
    for h in glob.glob(os.path.join(ROOT, 'source', 'gen', '*', '*.html')):
        if not re.search(r'-v\d+', h): fs.append(('html', h))
    return [f for f in fs if os.path.exists(f[1])]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--classes', default=''); ap.add_argument('--ids', default=''); ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    cls = [c for c in a.classes.split(',') if c]; ids = [c for c in a.ids.split(',') if c]
    rx = re.compile('|'.join([r'\.' + re.escape(c) + r'(?![\w-])' for c in cls] + [r'#' + re.escape(c) + r'(?![\w-])' for c in ids]) or r'(?!x)x')
    hit = lambda s: bool(rx.search(s))
    total = 0
    for kind, f in files():
        raw = open(f, 'rb').read().decode('utf-8'); nl = '\r\n' if '\r\n' in raw else '\n'; s = raw.replace('\r\n', '\n')
        stat = {'rules': 0, 'partial': 0, 'selectors': 0, 'empty_at': 0}
        if kind == 'html':
            new = re.sub(r'(<style[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + process(m.group(2), hit, stat) + m.group(3), s, flags=re.S)
        elif kind == 'ui' and MARK in s:
            k = s.index(MARK); k = s.rfind('/*', 0, k)
            new = process(s[:k], hit, stat) + s[k:]
        else:
            new = process(s, hit, stat)
        if new != s: new = re.sub(r'\n[ \t]*\n(?:[ \t]*\n)+', '\n\n', new)  # пустые строки на месте удалённых правил
        n = stat['rules'] + stat['partial']
        total += n
        if n: print(f'{os.path.relpath(f, ROOT)}: правил удалено {stat["rules"]}, в {stat["partial"]} убраны лишние селекторы, пустых @media {stat["empty_at"]}')
        if not a.dry and new != s: open(f, 'wb').write(new.replace('\n', nl).encode('utf-8'))
    # что ещё упоминает классы (скрипты, разметка) — для ручной проверки
    left = []
    for kind, f in files():
        s = open(f, encoding='utf-8').read()
        s2 = re.sub(r'<style[^>]*>.*?</style>', '', s, flags=re.S) if kind == 'html' else ''
        for c in cls:
            if re.search(r'(?<![\w-])' + re.escape(c) + r'(?![\w-])', s2): left.append((os.path.relpath(f, ROOT), c))
    # скрипты отдельными файлами (pims-mob.js и др.) — там тоже бывают старые классы
    for js in glob.glob(os.path.join(ROOT, 'source', 'design', '*.js')):
        t = open(js, encoding='utf-8').read()
        for c in cls:
            if re.search(r'(?<![\w-])' + re.escape(c) + r'(?![\w-])', t): left.append((os.path.relpath(js, ROOT), c))
    print(f'итого затронуто правил: {total}' + (' (пробный прогон)' if a.dry else ''))
    if left: print('классы ещё встречаются вне стилей (разметка, скрипты):', ', '.join(sorted({c + ' — ' + f for f, c in left})))
    return 0


if __name__ == '__main__':
    sys.exit(main())
