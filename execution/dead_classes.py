"""Классы, у которых в CSS есть правила, но которых нет ни в разметке, ни в скриптах, — мёртвые правила для удаления (css_rm.py).
Запуск: python execution/dead_classes.py [--ignore класс1,класс2] [--prefix ftr-]   (запускать после сборки: смотрит собранные страницы)
Где ищет правила: source/design/glavnaya.src.html (<style>), pims-ui.css, pims-mob.css, source/gen/{mk,ar,ct}/*.css (без архивных -v01 и т. п.).
Где ищет использование: 4 собранные страницы целиком без <style> (разметка + встроенные скрипты), кит proverka/kit.html,
  source/design/*.js, source/gen/*/*.js, генераторы make_*.py и их куски *.html — имя класса целым словом где угодно.
Классы, которые скрипт собирает склейкой строк ("ctg-"+код), выглядят мёртвыми — такие проверить глазами и передать в --ignore.
Ещё печатает анимации (@keyframes), на которые нет ни одного animation, и старые переменные (без pims-), которые объявлены, но нигде не читаются через var().
Код выхода 1, если мёртвые классы есть."""
import argparse, glob, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ARCH = re.compile(r'-v\d+\.')
STYLE = re.compile(r'<style[^>]*>(.*?)</style>', re.S)
CLS = re.compile(r'\.(-?[_a-zA-Z][\w-]*)')


def css_sources():
    out = [('glavnaya.src.html', '\n'.join(STYLE.findall(open(os.path.join(ROOT, 'source/design/glavnaya.src.html'), encoding='utf-8').read())))]
    for p in ['source/design/pims-ui.css', 'source/design/pims-mob.css'] + sorted(glob.glob(os.path.join(ROOT, 'source/gen/*/*.css'))):
        p = os.path.join(ROOT, p) if not os.path.isabs(p) else p
        if os.path.exists(p) and not ARCH.search(os.path.basename(p)):
            out.append((os.path.relpath(p, ROOT).replace('\\', '/'), open(p, encoding='utf-8').read()))
    return out


def selectors(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'url\([^)]*\)', 'url()', css)
    css = re.sub(r'@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*[^}]*\}', '', css)
    for m in re.finditer(r'([^{};]+)\{', css):
        sel = m.group(1).strip()
        if sel.startswith('@') or not sel: continue
        yield sel


def usage_text():
    parts = []
    for f in ['index.html', 'master-klassy.html', 'arenda.html', 'kontakty.html', 'proverka/kit.html']:
        p = os.path.join(ROOT, f)
        if os.path.exists(p): parts.append(STYLE.sub('', open(p, encoding='utf-8').read()))
    for pat in ['source/design/*.js', 'source/gen/*/*.js', 'source/gen/*/make_*.py', 'source/gen/*/*.html']:
        for p in glob.glob(os.path.join(ROOT, pat)):
            if not ARCH.search(os.path.basename(p)): parts.append(open(p, encoding='utf-8').read())
    return '\n'.join(parts)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--ignore', default=''); ap.add_argument('--prefix', default='')
    a = ap.parse_args()
    ign = set(x for x in a.ignore.split(',') if x)
    defs = {}
    for name, css in css_sources():
        for sel in selectors(css):
            for c in set(CLS.findall(re.sub(r'\[[^\]]*\]', '', sel))):
                if re.fullmatch(r'\d.*', c): continue
                defs.setdefault(c, {}).setdefault(name, 0); defs[c][name] += 1
    text = usage_text()
    dead, glued = [], []
    for c in sorted(defs):
        if c in ign or (a.prefix and not c.startswith(a.prefix)): continue
        if re.search(r'(?<![\w-])' + re.escape(c) + r'(?![\w-])', text): continue
        # склейка в скрипте: "hg-"+v — класс собирается из начала и переменной
        pre = [c[:i + 1] for i, ch in enumerate(c) if ch == '-']
        (glued if any(re.search(re.escape(x) + r"""["']\s*\+""", text) for x in pre) else dead).append(c)
    for c in dead:
        print(f'  {c}: ' + ', '.join(f'{f} ×{n}' for f, n in defs[c].items()))
    if glued: print('проверить глазами — возможно, собираются склейкой в скрипте: ' + ', '.join(glued))
    print(f'классов в CSS: {len(defs)}, мёртвых: {len(dead)}' + (f', под вопросом: {len(glued)}' if glued else ''))
    if dead: print('удалить: python execution/css_rm.py --classes ' + ','.join(dead) + ' --dry')
    # анимации и старые переменные: объявлены, но не используются
    allcss = '\n'.join(css for _, css in css_sources())
    allcss += '\n' + open(os.path.join(ROOT, 'source/design/ds.css'), encoding='utf-8').read()   # старые переменные в ds.css тоже
    body = re.sub(r'/\*.*?\*/', '', allcss, flags=re.S) + '\n' + text
    kf = sorted(set(re.findall(r'@keyframes\s+([\w-]+)', allcss)))
    anim = ' '.join(re.findall(r'animation(?:-name|Name)?\s*[:=]\s*["\']?([^;}"\'\n]*)', body))   # имена анимаций — только в значениях animation
    kf_dead = [k for k in kf if not re.search(r'(?<![\w-])' + re.escape(k) + r'(?![\w-])', anim)]
    vs = sorted(set(re.findall(r'(?<![\w-])(--(?!pims-)[\w-]+)\s*:', allcss)))
    v_dead = [v for v in vs if not re.search(r'var\(\s*' + re.escape(v) + r'(?![\w-])', body) and not re.search(r'setProperty\(\s*["\']' + re.escape(v), body)]
    if kf_dead: print('анимации без использования: ' + ', '.join(kf_dead))
    if v_dead: print('старые переменные без использования: ' + ', '.join(v_dead))
    return 1 if dead else 0


if __name__ == '__main__':
    sys.exit(main())
