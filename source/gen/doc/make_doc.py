"""Страницы документов (16 дек.): oferta, oplata, politika, soglasie → source/design/<slug>.src.html.
Основа — главная (шапка, подвал, окна, общие скрипты), блоки главной скрыты; сверху обложка pims-page-hero без фото (pims-doc-hero), ниже блок pims-doc.
Тексты — source/gen/doc/<slug>.md: шапка «title: / nav: / lead:», дальше абзацы через пустую строку;
«## » — заголовок раздела, строки «- » — список, абзацы «1. » подряд — нумерованный список, «1.1. » — обычный абзац;
[текст](адрес) — ссылка, {{fill:значение|пометка}} — данные, которых ещё нет (пометка .pm видна только в прототипе), {{note:пометка}} — только пометка."""
import html, os, re
SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')) + '/'
D = SRC + 'design/'
G = SRC + 'gen/'
DOCS = ['oferta', 'oplata', 'politika', 'soglasie']
DATE = '16&nbsp;декабря 2026'
HOME, MK, AR = ('https://claude.ai/artifact/' + i for i in ('BTTAFfknzxJcR5ME3dqsDj', 'MgEtoEobnKeekMLqn8AYn1', 'URE4EdpPvRcacf6s7UaLmV'))

def parse(slug):
    t = open(G + 'doc/' + slug + '.md', encoding='utf-8').read().strip()
    head, _, body = t.partition('\n\n')
    meta = dict(l.split(': ', 1) for l in head.splitlines())
    return meta, [b.strip() for b in body.split('\n\n') if b.strip()]

def typo(s):
    s = re.sub(r'(?<=\d) (?=\d{3}\b)', ' ', s)                       # 5 000
    s = re.sub(r'(?<=\d) (?=[₽%]|[а-яё])', ' ', s)                   # 5 000 ₽, 3 календарных
    s = re.sub(r'(?<![\w-])([А-Яа-яЁё]{1,2}|для|без|при|над|под|про|или|что) ', r'\1 ', s)
    s = re.sub(r'(?<=[№§]) ', ' ', s)
    s = s.replace(' — ', ' — ')
    return s

def inline(s):
    out, pos = [], 0
    for m in re.finditer(r'\[([^\]]+)\]\(([^)]+)\)|\{\{fill:([^|}]+)\|([^}]+)\}\}|\{\{note:([^}]+)\}\}', s):
        out.append(html.escape(typo(s[pos:m.start()]), quote=False)); pos = m.end()
        if m.group(1):
            u = m.group(2); ext = u.startswith('http')
            out.append('<a class="pims-link pims-link_underline" href="%s"%s>%s</a>' % (u, ' target="_blank" rel="noopener"' if ext else '', html.escape(typo(m.group(1)), quote=False)))
        elif m.group(3):
            out.append(html.escape(m.group(3), quote=False) + '<span class="pm">' + html.escape(m.group(4), quote=False) + '</span>')
        else:
            out.append('<span class="pm">' + html.escape(m.group(5), quote=False) + '</span>')
    out.append(html.escape(typo(s[pos:]), quote=False))
    return ''.join(out).replace(' ', '&nbsp;')

def body(blocks):
    h, first, ol = [], True, []
    def flush():
        if ol: h.append('<ol class="pims-doc__list pims-text-body">' + ''.join('<li class="pims-doc__item">%s</li>' % x for x in ol) + '</ol>'); ol.clear()
    for b in blocks:
        m = re.match(r'(\d+)\. (.*)$', b, re.S)
        if m and '\n' not in b: ol.append(inline(m.group(2))); first = False; continue
        flush()
        if b.startswith('## '):
            h.append('<h2 class="pims-doc__h%s pims-text-h3">%s</h2>' % (' pims-doc__h_first' if first else '', inline(b[3:])))
        elif all(l.startswith('- ') for l in b.splitlines()):
            h.append('<ul class="pims-doc__list pims-text-body">' + ''.join('<li class="pims-doc__item">%s</li>' % inline(l[2:]) for l in b.splitlines()) + '</ul>')
        else:
            assert '\n' not in b, b[:80]
            h.append('<p class="pims-doc__p pims-text-body">%s</p>' % inline(b))
        first = False
    flush()
    return '\n        '.join(h)

def page(slug, metas):
    meta, blocks = metas[slug]
    nav = ''.join('<a class="pims-doc__link%s" href="%s.html"%s>%s</a>' % (' pims-doc__link_current' if d == slug else '', d, ' aria-current="page"' if d == slug else '', inline(metas[d][0]['nav'])) for d in DOCS)
    hero = open(G + 'ct/hero.html', encoding='utf-8').read()
    top = re.search(r'      <div class="pims-page-hero__top">.*?\n      </div>\n', hero, re.S).group(0)
    top = re.sub(r'<nav class="pims-page-hero__nav".*?</nav>', '<nav class="pims-page-hero__nav" aria-label="Разделы сайта"><a class="pims-page-hero__link" href="%s">Главная</a><a class="pims-page-hero__link" href="%s">Мастер‑классы</a><a class="pims-page-hero__link" href="%s">Аренда</a><a class="pims-page-hero__link" href="kontakty.html">Контакты</a></nav>' % (HOME, MK, AR), top, flags=re.S)
    sec = ('<section class="pims-page-hero pims-page-hero_gap pims-doc-hero" id="dochero" data-pims-float-hide>\n  <div class="pims-page-hero__grid">\n    <div class="pims-page-hero__panel pims-inverse">\n'
           '      <div class="pims-page-hero__bg" aria-hidden="true"><div class="hero-gr"><i></i><i></i><i></i><i></i></div></div>\n' + top +
           '      <div class="pims-page-hero__main">\n        <p class="pims-page-hero__eyebrow pims-text-eyebrow">Документы ПИМС · редакция от&nbsp;%s</p>\n' % DATE +
           '        <h1 class="pims-page-hero__title">%s</h1>\n        <p class="pims-page-hero__lead pims-text-lead">%s</p>\n      </div>\n    </div>\n  </div>\n</section>\n' % (inline(meta['title']), inline(meta['lead'])) +
           '<section class="pims-doc" id="doc">\n  <div class="pims-wrap pims-doc__in">\n    <nav class="pims-doc__nav" aria-label="Документы">%s</nav>\n    <article class="pims-doc__body">\n        %s\n    </article>\n  </div>\n</section>\n' % (nav, body(blocks)))
    return sec

def build(slug, metas):
    s = open(D + 'glavnaya.src.html', encoding='utf-8').read()
    def rr(a, b):
        nonlocal s
        assert s.count(a) == 1, a[:100]; s = s.replace(a, b)
    s = re.sub(r'Главная · дизайн v0\.\d+', 'Документы · дизайн v0.1', s)
    s = re.sub(r'<title>[^<]*</title>', '<title>ПИМС — %s</title>' % metas[slug][0]['nav'], s, count=1)
    rr('<header class="pims-header pims-header_fixed" id="hdr" data-pims-header="hide">', '<header class="pims-header pims-header_fixed pims-header_after-hero" id="hdr" data-pims-header="hide">')
    rr('<a class="pims-header__link pims-header__link_current" href="#top" aria-current="page">Главная</a>', '<a class="pims-header__link" href="%s">Главная</a>' % HOME)
    rr('<a class="pims-menu__item pims-menu__item_current" href="#top" aria-current="page" data-pims-modal-close>Главная</a>', '<a class="pims-menu__item" href="%s" data-pims-modal-close>Главная</a>' % HOME)
    m = re.search(r'<nav class="pims-header__sections" id="pnav"[^>]*>.*?</nav>', s, flags=re.S)
    s = s.replace(m.group(0), '<nav class="pims-header__sections" id="pnav" aria-label="Документы">\n' + ''.join('        <a class="pims-header__link%s" href="%s.html">%s</a>\n' % (' pims-header__link_current' if d == slug else '', d, inline(metas[d][0]['nav'])) for d in DOCS) + '      </nav>')
    for sid in ['hm', 'about', 'mk', 'atm', 'rent', 'buy', 'preps-b', 'way', 'reviews', 'contacts', 'start']:
        m = re.search(r'<section class="([^"]*)"( id="%s")' % re.escape(sid), s); assert m, sid
        s = s.replace(m.group(0), '<section class="%s mk-off"%s' % (m.group(1), m.group(2)), 1)
    rr('<main id="top">\n', '<main id="top">\n' + page(slug, metas))
    s, n = re.subn(r'<h1 (class="pims-home-hero__eyebrow[^"]*">.*?)</h1>', r'<p \1</p>', s, count=1, flags=re.S); assert n == 1
    s = s.replace('href="#preps-b">Препараты', 'href="#" data-cat>Препараты')
    CSS = open(G + 'mk/mk.css', encoding='utf-8').read() + '\n' + open(G + 'ar/ar.css', encoding='utf-8').read() + '\n' + open(G + 'ct/ct.css', encoding='utf-8').read()
    i = s.index('</style>', s.index('</style>') + 1)
    s = s[:i] + '\n' + CSS + '\n' + s[i:]
    s = s.replace('pims-home-v21', 'pims-doc-v1')
    open(D + slug + '.src.html', 'w', encoding='utf-8', newline='\n').write(s)
    return len(s)

metas = {d: parse(d) for d in DOCS}
for d in DOCS:
    print(d, build(d, metas))
