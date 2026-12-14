"""Кит для Тильды одним файлом: python execution/tilda_kit.py → tilda/kit/pims-kit.min.css (токены :root + правила с pims- из ds.css и pims-ui.css; шрифты и запасные значения — как в tilda_build.py)."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'execution'))
from tilda_build import mini_css, TILDA_FONTS, RUNTIME_TOKENS


def parse(s, i=0):
    items, buf = [], ''
    while i < len(s):
        c = s[i]
        if c in '"\'':
            k = s.index(c, i + 1); buf += s[i:k + 1]; i = k + 1; continue
        if c == '{':
            sel = buf.strip(); buf = ''
            if re.match(r'@(media|supports|layer)', sel):
                kids, i = parse(s, i + 1); items.append(('at', sel, kids))
            else:
                d, j = 1, i + 1
                while d:
                    if s[j] in '"\'': j = s.index(s[j], j + 1)
                    elif s[j] == '{': d += 1
                    elif s[j] == '}': d -= 1
                    j += 1
                items.append(('rule', sel, s[i + 1:j - 1])); i = j
            continue
        if c == '}': return items, i + 1
        if c == ';' and not buf.strip().startswith('@'): buf = ''; i += 1; continue
        buf += c; i += 1
    return items, i


def keep(sel): return 'pims-' in sel or sel.startswith(':root') or sel.startswith('@keyframes') or sel.startswith('@font-face')


def emit(items):
    out = ''
    for t in items:
        if t[0] == 'at':
            inner = emit(t[2])
            if inner: out += t[1] + '{' + inner + '}'
        elif keep(t[1]): out += t[1] + '{' + t[2] + '}\n'
    return out


def main():
    css = ''
    for f in ('ds.css', 'pims-ui.css'):
        css += re.sub(r'/\*.*?\*/', '', open(os.path.join(ROOT, 'source', 'design', f), encoding='utf-8').read(), flags=re.S) + '\n'
    kit = emit(parse(mini_css(css))[0]).strip()
    # базовый слой: только внутри наших блоков (у каждого есть data-pims-ver), стили Тильды не задевает; нулевой вес — компоненты перекрывают
    # базовый слой: только внутри наших блоков (у каждого есть data-pims-ver), стили Тильды не задевает.
    # Вес как у прежних копий в блоках: тег (0,0,1), корень блока (0,1,0) — иначе стили Тильды для a, p, h… перебивают
    B = ':where([data-pims-ver])'
    base = ['[data-pims-ver]{margin:0;background:var(--bg);color:var(--ink);font:400 var(--fs-body)/1.5 var(--text);-webkit-font-smoothing:antialiased;overflow-x:clip}',
            ':where([data-pims-ver],[data-pims-ver] *){box-sizing:border-box}',
            B + ' [hidden]{display:none!important}',
            B + ' img,' + B + ' video{display:block;max-width:100%}',
            B + ' a{color:inherit;text-decoration:none}',
            B + ' button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}',
            ','.join(B + ' ' + t for t in ('h1', 'h2', 'h3', 'h4', 'p')) + '{margin:0}',
            ','.join(B + ' ' + t for t in ('h1', 'h2', 'h3', 'h4')) + '{text-wrap:balance}',
            B + ' p,' + B + ' li{text-wrap:balance}',
            B + ' blockquote{text-wrap:pretty}',
            B + ' ul{margin:0;padding:0;list-style:none}',
            B + ' .nw{white-space:nowrap}']
    kit = '\n'.join(base) + '\n' + kit
    for a, z in TILDA_FONTS.items(): kit = kit.replace(a, z)
    for n, v in RUNTIME_TOKENS.items(): kit = re.sub(r'var\(\s*' + re.escape(n) + r'\s*\)', 'var(' + n + ',' + v + ')', kit)
    assert kit.count('!important') == 1   # только [hidden]: атрибут сильнее display компонентов
    out = os.path.join(ROOT, 'tilda', 'kit', 'pims-kit.min.css')
    open(out, 'w', encoding='utf-8', newline='\n').write(kit + '\n')
    print('кит', round(len(kit.encode()) / 1024, 1), 'КБ,', kit.count('\n') + 1, 'строк')


if __name__ == '__main__':
    main()
