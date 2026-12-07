"""Проверка компонентов pims- в source/design/pims-ui.css (раздел «КОМПОНЕНТЫ pims-») по ds/components-pravila.md и ds/tokens-pravila.md.
Запуск: python execution/lint_ui.py  → список нарушений; код выхода 1, если они есть.
Проверяет: селекторы — один класс БЭМ с префиксом pims- (или «модификатор блока → его элемент»); нет !important; нет чисел кроме 0, 1px, % и 1fr (и в @keyframes, и в переменных, которые ставит блок);
нет внешних отступов (margin только 0, у pims-wrap — auto по бокам); медиазапросы только на границах 760/1000/1439, (hover:hover), reduced-motion;
все var(--pims-…) определены в ds.css; компоненты не берут примитивы; у нажимаемых компонентов есть наведение, нажатие, фокус и неактивное."""
import os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
UI = os.environ.get('PIMS_UI') or os.path.join(ROOT, 'source', 'design', 'pims-ui.css')
DS = os.path.join(ROOT, 'source', 'design', 'ds.css')
MARK = 'КОМПОНЕНТЫ pims-'
# нажимаемые блоки или элементы: (что проверяем, где ищем состояния)
# нажимаемые детали и какие состояния у них обязательны (наведение — только внутри @media (hover:hover))
ALL4 = {'hover', 'active', 'focus', 'disabled'}
INTERACTIVE = {'pims-btn': ALL4, 'pims-link': ALL4 - {'disabled'}, 'pims-field__input': {'hover', 'focus', 'disabled'}, 'pims-field__check': {'focus', 'disabled'},
               'pims-ribbon__dot': {'hover', 'active', 'focus'}, 'pims-device-card__hp': ALL4, 'pims-speaker-card__more': {'hover', 'active', 'focus'},
               'pims-link-card': {'hover', 'active', 'focus'}, 'pims-faq__q': {'hover', 'active', 'focus'}, 'pims-tabs__tab': ALL4, 'pims-hero-nav__item': {'hover', 'active', 'focus'},
               'pims-header__link': {'hover', 'active', 'focus'}, 'pims-header__menu': ALL4, 'pims-menu__item': {'hover', 'active', 'focus'},
               'pims-footer__social-link': {'hover', 'active', 'focus'}, 'pims-fab__toggle': {'hover', 'active', 'focus'},
               'pims-contacts__callback': {'hover', 'active', 'focus'}, 'pims-contacts__map-link': {'hover', 'active', 'focus'}, 'pims-contacts__address': {'hover', 'active', 'focus'}}
PRIMITIVE = re.compile(r'--pims-(color-(red|pink|lime|ink|ink50|white|black|wine|steel|rose)(-[a-z0-9]+)?|gradient-[a-z-]+|font-[a-z-]+|space-(\d?xs|sm|md|lg|\d?xl)|radius-(sm|md|lg|\d?xl|full)|shadow-(sm|md|lg|soft|glow|pop|float|chip|lift|drop-[a-z-]+)|motion-[a-z-]+)$')
NAME = r'pims-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:_[a-z0-9]+(?:-[a-z0-9]+)*){0,2}'
PSEUDO = r'(?::{1,2}[a-z-]+(?:\([^)]*\))?|\[[a-z-]+(?:="[^"]*")?\])*'
ONE = re.compile(r'^\.(' + NAME + ')' + PSEUDO + '$')
MEDIA_OK = re.compile(r'^\((hover:hover|max-width:(760|1000|1439)px|min-width:(761|1001|1440)px|prefers-reduced-motion:reduce)\)( and \((max|min)-width:(760|1000|1439|761|1001|1440)px\))?$')
# исключение: граница 1280 у шапки и меню (решение 4 дек: «компактное меню до 1279, большое с 1280»)
MEDIA_1280 = re.compile(r'^(\(min-width:1001px\)and)?\((min-width:1280px|max-width:1279px)\)$')
MEDIA_1280_BLOCKS = ('pims-header', 'pims-menu')
NUM = re.compile(r'(?<![\w#.-])(-?\d*\.?\d+)(px|em|rem|vw|vh|s|ms|deg|%|fr)?(?![\w-])')

def blocks(css):
    """Плоский список (media, selector, body) без вложенных @keyframes."""
    out, i, media = [], 0, None
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*[^}]*\}', '', css)
    depth_media_end = None
    while i < len(css):
        j = css.find('{', i)
        if j < 0: break
        head = css[i:j].strip()
        if head.startswith('@media'):
            media = head[6:].strip(); depth = 1; k = j + 1
            while depth and k < len(css):
                depth += {'{': 1, '}': -1}.get(css[k], 0); k += 1
            for m, s, b in blocks_inner(css[j + 1:k - 1]): out.append((media, s, b))
            i = k; continue
        k = css.find('}', j)
        out.append((None, head, css[j + 1:k])); i = k + 1
    return out

def blocks_inner(css):
    res, i = [], 0
    while i < len(css):
        j = css.find('{', i)
        if j < 0: break
        k = css.find('}', j)
        res.append((None, css[i:j].strip(), css[j + 1:k])); i = k + 1
    return res

def main():
    ui = open(UI, encoding='utf-8').read()
    if MARK not in ui: print('нет раздела', MARK); return 1
    comp = ui[ui.index(MARK):]
    comp = comp[comp.index('*/') + 2:]
    ds = open(DS, encoding='utf-8').read()
    defined = set(re.findall(r'(--pims-[a-z0-9-]+)\s*:', ds)) | set(re.findall(r'(--pims-[a-z0-9-]+)\s*:', comp))
    errs = []
    if '!important' in comp: errs.append('есть !important')
    seen_states = {k: set() for k in INTERACTIVE}
    classes = set()
    for media, sel, body in blocks(comp):
        m_ok = media and MEDIA_1280.match(media.replace(' ', '')) and all(x.strip().startswith(tuple('.' + k for k in MEDIA_1280_BLOCKS)) for x in sel.split(','))
        if media and not m_ok and not MEDIA_OK.match(media.replace(' ', '').replace('and', ' and ').replace('  ', ' ')):
            errs.append(f'медиазапрос не на границе: @media {media}')
        for s in [x.strip() for x in sel.split(',')]:
            parts = s.split()
            ok = False
            if len(parts) == 1 and ONE.match(parts[0]): ok = True
            elif len(parts) == 2 and all(ONE.match(p) for p in parts):
                a = ONE.match(parts[0]).group(1); b = ONE.match(parts[1]).group(1)
                blk = a.split('__')[0].split('_')[0]
                # модификатор блока или элемента меняет элемент того же блока (.pims-faq__item_open .pims-faq__icon)
                rest = a[len(blk):]
                ok = b.startswith(blk + '__') and re.search(r'(^|__[a-z0-9-]+)_[a-z0-9]', rest) is not None
            if not ok: errs.append(f'селектор не по БЭМ: {s}')
            for p in parts:
                m = ONE.match(p)
                if m: classes.add(m.group(1))
            base = ONE.match(parts[-1]).group(1) if ONE.match(parts[-1]) else ''
            for k in INTERACTIVE:
                if base == k or base.startswith(k + '_') and '__' not in base[len(k):]:
                    for st, rx in [('hover', ':hover'), ('active', ':active'), ('focus', ':focus-visible'), ('disabled', ':disabled|_disabled|aria-disabled')]:
                        if re.search(rx, s) and (st != 'hover' or media == '(hover:hover)'): seen_states[k].add(st)
        for decl in [d.strip() for d in body.split(';') if d.strip()]:
            if ':' not in decl: continue
            prop, val = [x.strip() for x in decl.split(':', 1)]
            for v in re.findall(r'var\((--[a-z0-9-]+)', val):
                if v not in defined: errs.append(f'{sel}: токен {v} не определён')
                elif PRIMITIVE.match(v): errs.append(f'{sel}: примитив {v} в компоненте')
            if prop.startswith('--'):
                # переменная, которую ставит блок или компонент, — тоже без прибитых чисел (кроме 0, 1 — признак «включено», %)
                for n, u in NUM.findall(re.sub(r'var\([^)]*\)', '', val)):
                    if float(n) == 0 or u == '%' or (n, u) in [('1', ''), ('1', 'px'), ('1', 'fr')]: continue
                    errs.append(f'{sel}: число {n}{u} в {prop}')
                continue
            if prop.startswith('margin'):
                # допустимо: 0; auto по бокам у контейнера; вынос ленты к краям экрана токеном --pims-…-bleed
                if not (re.fullmatch(r'0(px)?', val) or (prop == 'margin-inline' and val == 'auto' and sel == '.pims-wrap')
                        or re.fullmatch(r'var\(--pims-[a-z-]+-bleed\)', val)):
                    errs.append(f'{sel}: внешний отступ {prop}:{val}')
            clean = re.sub(r'var\([^)]*\)', '', val)
            for n, u in NUM.findall(clean):
                u = u or ''
                if float(n) == 0 or u == '%' or (n, u) in [('1', 'px'), ('1', 'fr')]: continue
                if (n, u) == ('1', '') and prop in ('flex', 'flex-grow', 'flex-shrink'): continue  # пропорция раскладки, как 1fr
                errs.append(f'{sel}: число {n}{u} в {prop}')
    # анимации: внутри @keyframes тоже только токены (0, 1px и проценты — можно)
    for name, inner in re.findall(r'@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^}]*\})*)[^}]*\}', comp):
        for body in re.findall(r'\{([^}]*)\}', inner):
            for decl in [d.strip() for d in body.split(';') if d.strip() and ':' in d]:
                prop, val = [x.strip() for x in decl.split(':', 1)]
                for n, u in NUM.findall(re.sub(r'var\([^)]*\)', '', val)):
                    if float(n) == 0 or u == '%' or (n, u) == ('1', 'px'): continue
                    errs.append(f'@keyframes {name}: число {n}{u} в {prop}')
    for k, st in seen_states.items():
        miss = INTERACTIVE[k] - st
        if miss: errs.append(f'{k}: нет состояний {", ".join(sorted(miss))}')
    for e in errs: print('  ✗', e)
    print(f'классов pims-: {len(classes)}, нарушений: {len(errs)}')
    open(os.path.join(ROOT, '.tmp', 'ui_classes.txt'), 'w', encoding='utf-8').write('\n'.join(sorted(classes)))
    return 1 if errs else 0

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, '.tmp'), exist_ok=True)
    sys.exit(main())
