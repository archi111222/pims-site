"""Дизайн-система ПИМС для артефакта «UI-кит ПИМС»: python execution/ds_artifact.py <папка> — пишет project/ (tokens.json, README, компоненты, bundle.css из кита без базовых токенов, шрифты)."""
import json, os, re, shutil, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pims-ds', 'project')
KIT = open(os.path.join(ROOT, 'tilda', 'kit', 'pims-kit.min.css'), encoding='utf-8').read()
IMG = {'device': '/_blob/b8557f502752f7bc2c9c195a822d3f25', 'mk': '/_blob/5ff18cd24288cfcf4f41313a5f055316'}


# ---------- разбор кита: токены :root вне @media ----------
def blocks(t):
    i = 0
    while i < len(t):
        o = t.find('{', i)
        if o < 0: return
        head = t[i:o].strip(); d, j, q = 1, o + 1, ''
        while d:
            c = t[j]
            if q:
                if c == q: q = ''
            elif c in '"\'': q = c
            elif c == '{': d += 1
            elif c == '}': d -= 1
            j += 1
        yield head, o, j
        i = j

base, inmedia = {}, set()
def scan(t, media):
    for head, o, j in blocks(t):
        body = t[o + 1:j - 1]
        if head.startswith('@media'): scan(body, True)
        elif head == ':root':
            for k, v in re.findall(r'(--pims-[\w-]+):([^;]+)', body):
                (inmedia.add(k) if media else base.__setitem__(k, v.strip()))
scan(KIT, False)

COLOR_RE = re.compile(r'^(#[0-9a-fA-F]{3,8}|rgba?\([\d.,\s%]+\))$')
PLAIN_RE = re.compile(r'^[A-Za-z0-9 #%(),./+_-]{1,200}$')
LEN_RE = re.compile(r'^-?\d*\.?\d+(px|rem|em|%)?$')

def pick(prefix, check):
    out = []
    for k, v in base.items():
        if k.startswith(prefix) and k not in inmedia and 'var(' not in v and check(v): out.append((k[2:], v))
    return out

colors = pick('--pims-color-', lambda v: bool(COLOR_RE.match(v)))
sizes = pick('--pims-font-size-', lambda v: bool(LEN_RE.match(v)))
weights = pick('--pims-font-weight-', lambda v: v.isdigit())
spaces = [x for x in pick('--pims-space-', lambda v: bool(LEN_RE.match(v)))]
radii = pick('--pims-radius-', lambda v: bool(LEN_RE.match(v)))
shadows = pick('--pims-shadow-', lambda v: bool(PLAIN_RE.match(v)) and len(v) <= 400)
gradients = pick('--pims-gradient-', lambda v: bool(PLAIN_RE.match(v)) and v.count('(') == v.count(')'))
moved = {'--' + n for grp in (colors, sizes, weights, spaces, radii, shadows, gradients) for n, _ in grp}

HUE = {'ink': 'Чернила: текст, линии, тёмные подложки', 'white': 'Белый и его прозрачности: карточки, текст на тёмном', 'red': 'Фирменный красный: акцент, главные кнопки',
       'pink': 'Розовый: мягкие подложки, наведение', 'rose': 'Пудровый: фоны секций', 'wine': 'Винный: тёмные акценты', 'lime': 'Салатовый: метки «Новинка», выделение',
       'black': 'Чёрный', 'steel': 'Холодный серый: фон под фото аппаратов', 'coral': 'Коралловый: тёплые акценты'}
def cusage(n):
    h = n.split('-')[2] if n.count('-') >= 2 else ''
    return HUE.get(h, 'Цвет палитры ПИМС') + '. В коде: --' + n + '.'

tokens = {
    'name': 'UI-кит ПИМС', 'version': 1,
    'meta': {'source': 'github archi111222/pims-site: source/design/ds.css → tilda/kit/pims-kit.min.css', 'note': 'Базовые токены. Смысловые и компонентные токены (по 4 диапазонам) живут в bundle.css и ссылаются на эти.'},
    'color': {'themes': [{'id': 'light', 'name': 'Светлая'}], 'tokens': [{'name': n, 'value': v, 'usage': cusage(n)} for n, v in colors]},
    'type': {
        'fonts': [{'family': 'VelaSans', 'file': 'fonts/VelaSans-' + w + '.woff2', 'weight': wt} for w, wt in (('Regular', '400'), ('Medium', '500'), ('SemiBold', '600'), ('Bold', '700'))],
        'families': {'head': '"VelaSans", "Vela Sans", "Onest", system-ui, sans-serif', 'text': '"Onest", system-ui, -apple-system, "Segoe UI", sans-serif'},
        'groups': [
            {'name': 'Заголовки (десктоп)', 'family': 'head', 'styles': [
                {'name': 'type-h1', 'fontSize': '72px', 'lineHeight': 0.98, 'fontWeight': 600, 'letterSpacing': '-0.05em', 'sample': 'Мастер-классы и аренда аппаратов', 'usage': 'Обложки страниц.'},
                {'name': 'type-h2', 'fontSize': '56px', 'lineHeight': 1, 'fontWeight': 600, 'letterSpacing': '-0.045em', 'sample': 'Косметологические аппараты в аренду', 'usage': 'Заголовок секции: .pims-text-h2. На телефоне 24–30px.'},
                {'name': 'type-h3', 'fontSize': '24px', 'lineHeight': 1.12, 'fontWeight': 600, 'letterSpacing': '-0.02em', 'sample': 'Ultraformer III', 'usage': 'Заголовок карточки: .pims-text-h3.'}]},
            {'name': 'Текст', 'family': 'text', 'styles': [
                {'name': 'type-lead', 'fontSize': '18px', 'lineHeight': 1.55, 'fontWeight': 400, 'sample': 'Почасово — приходите со своим пациентом в пространство ПИМС.', 'usage': 'Подзаголовок секции: .pims-text-lead.'},
                {'name': 'type-body', 'fontSize': '16px', 'lineHeight': 1.55, 'fontWeight': 400, 'sample': 'Привезём аппарат в вашу клинику утром, установим и проверим при вас.', 'usage': 'Основной текст: .pims-text-body.'},
                {'name': 'type-card', 'fontSize': '14px', 'lineHeight': 1.45, 'fontWeight': 400, 'sample': 'SMAS-лифтинг лица и тела', 'usage': 'Текст в карточках: .pims-text-card.'},
                {'name': 'type-caption', 'fontSize': '13px', 'lineHeight': 1.4, 'fontWeight': 400, 'sample': 'от 7 500 ₽ в час', 'usage': 'Подписи, метки.'}]}]},
    'spacing': {'tokens': [{'name': n, 'value': v, 'usage': 'Шаг отступов. В коде: --' + n + '.'} for n, v in spaces]},
    'radius': {'tokens': [{'name': n, 'value': v, 'usage': 'Скругление. В коде: --' + n + '.'} for n, v in radii]},
    'shadow': {'tokens': [{'name': n, 'value': v, 'usage': 'Тень. В коде: --' + n + '.'} for n, v in shadows]},
    'fontSize': {'note': 'Шкала размеров шрифта. Заголовки и текст по диапазонам берут значения отсюда.', 'tokens': [{'name': n, 'value': v, 'usage': 'Размер шрифта. В коде: --' + n + '.'} for n, v in sizes]},
    'fontWeight': {'tokens': [{'name': n, 'value': v, 'usage': 'Насыщенность. В коде: --' + n + '.'} for n, v in weights]},
    'gradient': {'note': 'Градиенты кнопок, текста-акцента и фонов секций.', 'tokens': [{'name': n, 'value': v, 'usage': 'Градиент. В коде: --' + n + '.'} for n, v in gradients]},
}

# ---------- bundle.css: кит без базовых токенов (их даёт tokens.css страницы), шрифт Onest ----------
def strip_root(t):
    out, last = [], 0
    def rec(t):
        res, i = '', 0
        for head, o, j in blocks(t):
            body = t[o + 1:j - 1]
            if head.startswith('@media') or head.startswith('@supports'): res += head + '{' + rec(body) + '}'
            elif head == ':root':
                decl = [d for d in body.split(';') if d.strip() and d.split(':', 1)[0].strip() not in moved]
                if decl: res += ':root{' + ';'.join(decl) + '}\n'
            else: res += head + '{' + body + '}\n'
        return res
    return rec(t)
bundle = '@import url("https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap");\n' + strip_root(KIT)
bundle += '\n/* витрина */\n.ds{font-family:var(--pims-font-text);color:var(--pims-color-ink-900);padding:24px;display:flex;flex-wrap:wrap;gap:16px;align-items:center}.ds_col{flex-direction:column;align-items:stretch}.ds_bg{background:var(--pims-color-ink-50)}.ds_dark{background:var(--pims-color-ink-900)}.ds__cap{width:100%;font-size:13px;color:var(--pims-color-ink-500);margin:0}\n'
assert '</style' not in bundle.lower()

# ---------- компоненты ----------
TG = 'https://t.me/marina_pims'
COMP = {
 'Button': ('Действия', 420, 'Кнопка: три размера и шесть видов, капсула без тени.',
  '<div class="ds ds_bg"><p class="ds__cap">Большая (56)</p><a class="pims-btn pims-btn_color_red" href="#">Записаться</a><a class="pims-btn pims-btn_color_dark" href="#">Все аппараты</a><a class="pims-btn pims-btn_color_outline" href="#">Подробнее</a><a class="pims-btn pims-btn_color_white" href="#">Написать</a><a class="pims-btn pims-btn_color_soft" href="#">Прайс</a>'
  '<p class="ds__cap">Средняя (48)</p><a class="pims-btn pims-btn_size_md pims-btn_color_red" href="#">Арендовать</a><a class="pims-btn pims-btn_size_md pims-btn_color_outline" href="#">Подробнее</a><button class="pims-btn pims-btn_size_md pims-btn_color_dark" disabled>Неактивная</button>'
  '<p class="ds__cap">С иконкой: шеврон — <code>pims-btn__icon</code> внутри кнопки</p><a class="pims-btn pims-btn_color_dark" href="#">Запланировать тест-драйв<svg class="pims-icon pims-btn__icon" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></a><a class="pims-btn pims-btn_color_red" href="#">Записаться<svg class="pims-icon pims-btn__icon" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></a><a class="pims-btn pims-btn_size_md pims-btn_color_outline" href="#">Весь прайс<svg class="pims-icon pims-btn__icon" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></a>'
  '<p class="ds__cap">Круглая — <code>pims-btn_shape_round</code></p><button class="pims-btn pims-btn_shape_round pims-btn_color_dark" type="button" aria-label="Дальше"><svg class="pims-icon pims-btn__icon" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></button><button class="pims-btn pims-btn_shape_round pims-btn_color_outline" type="button" aria-label="Дальше"><svg class="pims-icon pims-btn__icon" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></button></div>',
  'Классы: `pims-btn` + цвет `pims-btn_color_red|dark|outline|white|soft|ghost` + размер `pims-btn_size_md` (по умолчанию большая). Красная — одно главное действие в блоке, с переливом и бликом при наведении. Состояния: наведение, нажатие (сдвиг на 1px), фокус (красная обводка), неактивная (`disabled`). Иконка — `svg.pims-icon.pims-btn__icon` внутри кнопки, после текста: шеврон «›» (тест-драйв, «Весь прайс»), размер задаёт кнопка. Круглая кнопка только с иконкой — `pims-btn_shape_round`, обязательно с `aria-label`. Растянуть кнопку на ширину карточки — модификатор блока (например `pims-home-buy__cta`), не кнопки. Внешних отступов у кнопки нет: их задаёт родитель.'),
 'Chip': ('Метки', 110, 'Метка: капсула высотой 32 для статусов и тегов.',
  '<div class="ds ds_bg"><span class="pims-chip">Обычная</span><span class="pims-chip pims-chip_color_lime">Новинка</span><span class="pims-chip pims-chip_color_red">Скидка</span><span class="pims-chip pims-chip_color_dark">Тёмная</span><span class="pims-chip pims-chip_color_grey">Серая</span><span class="pims-chip pims-chip_size_sm">Маленькая</span></div>',
  'Классы: `pims-chip` + `pims-chip_color_lime|red|dark|grey|inverse`, размер `pims-chip_size_sm|lg`. Салатовая — «Новинка» на карточках аппаратов. Метка не кликабельна: для действий — кнопка или вкладки.'),
 'Link': ('Действия', 100, 'Ссылка с шевроном: «Весь прайс ›».',
  '<div class="ds"><button class="pims-link pims-link_strong" type="button">Весь прайс⁠<svg class="pims-chevron pims-chevron_size_sm" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></button><a class="pims-link pims-link_underline" href="#">Политика конфиденциальности</a></div>',
  'Классы: `pims-link`, `pims-link_strong` (полужирная), `pims-link_underline`. Шеврон — `pims-chevron` внутри ссылки, при наведении сдвигается вправо.'),
 'Tabs': ('Навигация', 190, 'Вкладки и фильтры: серые неактивные, чёрная активная.',
  '<div class="ds ds_bg ds_col"><div class="pims-tabs" role="tablist"><button class="pims-tabs__tab pims-tabs__tab_selected" type="button">Все</button><button class="pims-tabs__tab" type="button">Январь</button><button class="pims-tabs__tab" type="button">Февраль</button></div>'
  '<div class="pims-tabs pims-tabs_rich" role="tablist"><button class="pims-tabs__tab pims-tabs__tab_selected" type="button"><span class="pims-tabs__badge"><svg class="pims-icon" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></g></svg></span><span class="pims-tabs__text"><b class="pims-tabs__label">Все аппараты</b><span class="pims-tabs__note">5 аппаратов</span></span></button><button class="pims-tabs__tab" type="button"><span class="pims-tabs__badge"><svg class="pims-icon" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></g></svg></span><span class="pims-tabs__text"><b class="pims-tabs__label">Почасово</b><span class="pims-tabs__note">от 7 500 ₽ в час</span></span></button></div></div>',
  'Классы: `pims-tabs` > `pims-tabs__tab`, активная — `pims-tabs__tab_selected`. Богатый вид `pims-tabs_rich`: значок в круге, подпись и пояснение. Без подложки-трека и без теней.'),
 'SectionHead': ('Раскладки', 200, 'Заголовок секции: H2 с акцентным словом и подзаголовок справа.',
  '<div class="ds ds_bg ds_col"><div class="pims-section-head"><h2 class="pims-section-head__title pims-text-h2">Косметологические аппараты <span class="pims-text-accent">в&nbsp;аренду</span></h2><p class="pims-section-head__lead pims-text-lead">Почасово&nbsp;— приходите со&nbsp;своим пациентом в&nbsp;пространство ПИМС. Посуточно&nbsp;— привезём аппарат в&nbsp;вашу клинику.</p></div></div>',
  'Классы: `pims-section-head` > `__title pims-text-h2` + `__lead pims-text-lead`. Акцент — `pims-text-accent`, градиентом фирменного красного, одно-два слова. На десктопе сетка 3 колонки (заголовок 2, подзаголовок 1), на телефоне и планшете — одна.'),
 'KeyValue': ('Данные', 130, 'Строка «название — значение»: цены в карточках.',
  '<div class="ds ds_col" style="max-width:420px"><div class="pims-kv"><span class="pims-kv__label">Почасово</span><b class="pims-kv__value">7&nbsp;500&nbsp;₽</b></div><div class="pims-kv"><span class="pims-kv__label">Посуточно <small class="pims-kv__note">(за&nbsp;линию)</small></span><b class="pims-kv__value">от&nbsp;18&nbsp;₽</b></div></div>',
  'Классы: `pims-kv` > `__label`, `__value`, пояснение `__note`. Значение заголовочным шрифтом, не переносится.'),
 'DeviceCard': ('Карточки', 560, 'Карточка аппарата: фото 4:3, название, описание, цены и две кнопки.',
  '<div class="ds ds_bg" style="align-items:stretch"><article class="pims-device-card" style="width:340px"><div class="pims-device-card__media"><img class="pims-device-card__photo" src="' + IMG['device'] + '" alt="Ultraformer III"><span class="pims-device-card__tags"><span class="pims-chip pims-chip_color_lime">Новинка</span></span></div><div class="pims-device-card__body"><h3 class="pims-device-card__title pims-text-h3">Ultraformer III</h3><p class="pims-device-card__text pims-text-card">SMAS-лифтинг лица и&nbsp;тела</p><div class="pims-device-card__prices"><div class="pims-kv"><span class="pims-kv__label">Почасово <small class="pims-kv__note">(за&nbsp;линию)</small></span><b class="pims-kv__value">от&nbsp;18&nbsp;₽</b></div><div class="pims-kv"><span class="pims-kv__label">Посуточно</span><b class="pims-kv__value">от&nbsp;14&nbsp;000&nbsp;₽</b></div></div></div><div class="pims-device-card__actions"><a class="pims-btn pims-btn_size_md pims-btn_color_red" href="#">Арендовать</a><button class="pims-btn pims-btn_size_md pims-btn_color_outline" type="button">Подробнее</button></div></article></div>',
  'Классы: `pims-device-card` > `__media` (`__photo`, метки `__tags`, переключатель насадок `__hps`), `__body` (`__title`, `__text`, `__prices` из `pims-kv`), `__actions`. Данные карточек на сайте берутся из каталога Тильды «Аренда аппаратов».'),
 'MkCard': ('Карточки', 520, 'Карточка мастер-класса: живое фото, название, текст и две кнопки.',
  '<div class="ds ds_bg" style="align-items:stretch"><article class="pims-mk-card" style="width:360px"><div class="pims-mk-card__media"><img class="pims-mk-card__photo" src="' + IMG['mk'] + '" alt="Мастер-класс Volnewmer"></div><div class="pims-mk-card__body"><h3 class="pims-mk-card__title pims-text-h3">Volnewmer: лифтинг без реабилитации</h3><p class="pims-mk-card__text pims-text-card">Теория и&nbsp;практика на&nbsp;моделях. Группа до&nbsp;8&nbsp;человек, сертификат.</p><div class="pims-mk-card__actions"><button class="pims-btn pims-btn_size_md pims-btn_color_red" type="button">Записаться</button><a class="pims-btn pims-btn_size_md pims-btn_color_outline" href="#">Telegram</a></div></div></article></div>',
  'Классы: `pims-mk-card` > `__media`/`__photo`, `__body` (`__title`, `__text`, `__actions`). Обложки направлений и расписание на сайте берутся из каталога Тильды.'),
 'Faq': ('Блоки', 300, 'Частые вопросы: открытый ответ остаётся белым, значок — красный круг.',
  '<div class="ds ds_bg ds_col"><div class="pims-faq__list" style="display:grid;gap:8px"><details class="pims-faq__item" open><summary class="pims-faq__q">Почасово или&nbsp;посуточно&nbsp;— что&nbsp;выбрать?<span class="pims-faq__icon" aria-hidden="true"></span></summary><div class="pims-faq__a pims-text-body"><p>Почасово&nbsp;— если хотите попробовать аппарат. Посуточно&nbsp;— если за&nbsp;день набирается 5–10&nbsp;пациентов.</p></div></details><details class="pims-faq__item"><summary class="pims-faq__q">Кто может арендовать?<span class="pims-faq__icon" aria-hidden="true"></span></summary><div class="pims-faq__a pims-text-body"><p>Врачи с&nbsp;медицинским образованием и&nbsp;клиники.</p></div></details></div></div>',
  'Классы: `pims-faq` > `__list` > `details.pims-faq__item` > `summary.pims-faq__q` (+ `__icon`) и `__a`. Раскрытие работает без скрипта; на сайте скрипт добавляет плавность.'),
}

def w(path, text):
    p = os.path.join(OUT, path); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8', newline='\n').write(text)

if os.path.isdir(OUT): shutil.rmtree(OUT)
w('tokens.json', json.dumps(tokens, ensure_ascii=False, indent=1))
w('components/bundle.css', bundle)
w('components/bundle.js', '/* @ds-bundle: {"format":4,"namespace":"PIMS","components":[]} */\nwindow.PIMS = {};\n')
for name, (grp, h, summary, html, guide) in COMP.items():
    w('components/' + name + '/preview.html', '<!-- @dsCard group="' + grp + '" height=' + str(h) + ' -->\n<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"></head><body style="margin:0">\n' + html + '\n<script>document.querySelectorAll("a[href=\'#\']").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault()})})</script>\n</body></html>\n')
    w('components/' + name + '/README.md', '# ' + name + '\n\n' + summary + '\n\n' + guide + '\n')
for f in ('Regular', 'Medium', 'SemiBold', 'Bold'):
    src = os.path.join(ROOT, 'source', 'design', 'fonts', 'VelaSans-' + f + '.woff2')
    d = os.path.join(OUT, 'fonts'); os.makedirs(d, exist_ok=True); shutil.copy(src, d)
print('tokens:', {k: len(v['tokens']) for k, v in tokens.items() if isinstance(v, dict) and 'tokens' in v}, 'moved', len(moved), 'bundle', round(len(bundle.encode()) / 1024), 'KB')

# ---------- tokens.css: как его компилирует страница (первая версия, дальше страница пересобирает сама) ----------
css = ['/* UI-кит ПИМС — generated from tokens.json */']
css.append(':root, [data-theme="light"] {' + ''.join('--%s:%s;' % (t['name'], t['value']) for t in tokens['color']['tokens'] + tokens['shadow']['tokens']) + '}')
other = [t for k in ('spacing', 'radius', 'fontSize', 'fontWeight', 'gradient') for t in tokens[k]['tokens']]
css.append(':root {' + ''.join('--%s:%s;' % (t['name'], t['value']) for t in other) + ''.join('--font-%s:%s;' % (k, v) for k, v in tokens['type']['families'].items()) + '}')
for g in tokens['type']['groups']:
    fam = tokens['type']['families'][g['family']]
    for s in g['styles']:
        css.append('.%s{font-family:%s;font-size:%s;line-height:%s;font-weight:%s;%s}' % (s['name'], fam, s['fontSize'], s['lineHeight'], s['fontWeight'], ('letter-spacing:' + s['letterSpacing'] + ';') if s.get('letterSpacing') else ''))
for f in tokens['type']['fonts']:
    css.append('@font-face{font-family:"%s";src:url("%s") format("woff2");font-weight:%s;font-display:swap}' % (f['family'], f['file'], f['weight']))
w('tokens.css', '\n'.join(css) + '\n')

# ---------- README и обложка ----------
README = """# UI-кит ПИМС

Дизайн-система сайта ПИМС: мастер-классы, аренда и покупка косметологических аппаратов, Санкт-Петербург. Те же токены и компоненты, что на живом сайте в Тильде.

## Как этим пользоваться

- **Посмотреть.** Цвета, шрифты, отступы, скругления и тени — во вкладках токенов. Компоненты — в разделе «Компоненты», все живые.
- **Поменять.** Правьте значения токенов прямо на этой странице и сохраняйте: компоненты здесь перерисуются сразу.
- **Перенести на сайт.** Напишите Claude: «поменял кит, обновляй Тильду». Claude прочитает изменения отсюда, внесёт их в исходники (`source/design/ds.css`), пересоберёт кит и положит его в «Пользовательские CSS-стили» проекта Тильды. Блоки, переведённые на кит, подхватят изменения после публикации.
- Устройство компонента (новая строка в карточке, другой порядок) здесь не меняется — это правка кода через Claude.

## Три уровня

1. **Базовые токены** — здесь: палитра, шкала шрифтов, шаги отступов, скругления, тени, градиенты. Имя на странице = имя в коде: `pims-color-red-500` → `var(--pims-color-red-500)`.
2. **Смысловые и компонентные токены** — в коде, по 4 диапазонам (телефон до 760, планшет 761–1000, ноутбук 1001–1439, десктоп от 1440). Они ссылаются на базовые: `--pims-color-accent: var(--pims-color-red-500)`. Поэтому правка базового токена расходится по всем компонентам.
3. **Компоненты** — классы по БЭМ с приставкой `pims-`: `pims-btn pims-btn_size_md pims-btn_color_red`. У компонентов нет внешних отступов: их задаёт родитель.

## Основа

- **Цвет.** Фирменный красный `pims-color-red-500` — главное действие и акцентное слово в заголовке. Чернила `pims-color-ink-900` — текст и тёмные кнопки. Салатовый `pims-color-lime-300` — только метка «Новинка». Фоны секций — пудровые и розовые градиенты.
- **Шрифты.** Заголовки — Vela Sans 600, плотный трекинг. Текст — Onest 400.
- **Форма.** Кнопки, метки и вкладки — капсулы (`pims-radius-full`). Карточки скруглены на `pims-radius-xl` (24), на телефоне и планшете — 20. Тени мягкие, тёплого оттенка; у кнопок теней нет.
- **Движение.** Красная кнопка медленно переливается и даёт блик при наведении; карточки приподнимаются на 2px. При «уменьшить движение» в системе анимации выключены.

## Где живёт код

- Исходники: GitHub `archi111222/pims-site`, `source/design/ds.css` (токены) и `source/design/pims-ui.css` (компоненты).
- Сборка для Тильды: `execution/tilda_kit.py` → `tilda/kit/pims-kit.min.css` → «Пользовательские CSS-стили» проекта Тильды (`static.tildacdn.com/ws/project66893609/custom.css`).
- Эта страница собирается скриптом `execution/ds_artifact.py`.

## Как писать новый блок

Разметка из классов кита, в начале Vibe-блока — строка `<link rel="stylesheet" href="https://static.tildacdn.com/ws/project66893609/custom.css">`, чтобы блок выглядел правильно и в редакторе Тильды. Своих стилей в блоке — только раскладка, которой нет в ките.
"""
w('README.md', README)
COVER = '''<!-- @dsCard height=320 -->
<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><style>
body{margin:0;background:var(--pims-color-ink-50)}
.c{position:relative;width:960px;height:320px;overflow:hidden;background:var(--pims-color-ink-50)}
.red{fill:var(--pims-color-red-500)}.ink{fill:var(--pims-color-ink-900)}.lime{fill:var(--pims-color-lime-300)}.pink{fill:var(--pims-color-pink-200)}.wine{fill:var(--pims-color-wine-900)}.ground{fill:var(--pims-color-ink-50)}
.t{position:absolute;left:48px;bottom:44px;width:440px}
.n{margin:0;font-family:"VelaSans","Vela Sans","Onest",sans-serif;font-weight:600;font-size:112px;line-height:.95;letter-spacing:-.05em;color:var(--pims-color-ink-900)}
.g{margin:16px 0 0;font-family:"Onest",sans-serif;font-size:14px;color:var(--pims-color-ink-600)}
</style></head><body><div class="c">
<svg width="960" height="320" viewBox="0 0 960 320" style="position:absolute;inset:0">
<!-- blocks: red-500 slab 208x320, ink-900 160x200, pink-200 240x120, lime-300 pill 160x56, wine-900 disc 72; sides from space steps (8, 16, 24, 48), corners pims-radius-xl 24 and pims-radius-full
     arrangement: one tall red slab bleeding off the top with ink and pink satellites, staggered like the cards and panels of the site
     pattern: capsules (pills) — the site is built from pill buttons, chips and tabs; "soft, friendly, large radii" row
     steps: space-md 16 gaps, space-5xl 48 inset; radii: radius-xl 24, radius-full (half the short side) -->
<rect class="red" x="520" y="-24" width="208" height="248" rx="24"/>
<rect class="ink" x="744" y="40" width="168" height="200" rx="24"/>
<rect class="pink" x="520" y="240" width="392" height="104" rx="24"/>
<rect class="lime" x="744" y="256" width="160" height="56" rx="28"/>
<circle class="wine" cx="584" cy="290" r="28"/>
<rect class="ground" x="544" y="32" width="120" height="40" rx="20" opacity=".9"/>
<rect class="ground" x="544" y="88" width="88" height="40" rx="20" opacity=".55"/>
<rect class="red" x="768" y="72" width="104" height="40" rx="20"/>
<rect class="ground" x="768" y="128" width="72" height="40" rx="20" opacity=".25"/>
</svg>
<div class="t"><p class="n">UI-кит<br>ПИМС</p><p class="g">Токены и компоненты сайта ПИМС — те же, что в Тильде.</p></div>
</div></body></html>
'''
w('components/Cover/preview.html', COVER)
