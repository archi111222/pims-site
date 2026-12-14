"""Служебная страница «UI-кит» в Тильде: python execution/tilda_uikit_page.py → tilda/test/uikit-tokens.html, uikit-components.html (Vibe-блоки со ссылкой на кит; токены и компоненты те же, что в артефакте «UI-кит ПИМС»)."""
import hashlib, json, os, re, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.argv = [sys.argv[0], '/tmp/pims-ds-for-uikit']
sys.path.insert(0, os.path.join(ROOT, 'execution'))
import ds_artifact as D   # токены (D.tokens) и разметка компонентов (D.COMP); пишет копию дизайн-системы во временную папку

CDN = json.load(open(os.path.join(ROOT, 'source', 'tilda', 'cdn-map.json'), encoding='utf-8'))
IMG = {D.IMG['device']: CDN['media/cat-uf3.jpg'], D.IMG['mk']: CDN['media/mkc2-vol.jpg']}
ver = hashlib.sha1(open(os.path.join(ROOT, 'tilda', 'kit', 'pims-kit.min.css'), 'rb').read()).hexdigest()[:8]
LINK = '<link rel="stylesheet" href="https://static.tildacdn.com/ws/project66893609/custom.css?v=' + ver + '">\n'
esc = lambda s: str(s).replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')

# своё у страницы кита — только раскладка витрины
CSS = '''.pims-b-uikit .k{max-width:1320px;margin:0 auto;padding:64px 24px;display:grid;gap:56px}
.pims-b-uikit .k__h{display:grid;gap:8px}.pims-b-uikit .k__sec{display:grid;gap:20px}
.pims-b-uikit .k__t{font:600 13px/1.3 var(--pims-font-text);letter-spacing:.06em;text-transform:uppercase;color:var(--pims-color-ink-500)}
.pims-b-uikit .k__grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.pims-b-uikit .k__sw{display:grid;gap:6px;font:400 12px/1.35 var(--pims-font-text);color:var(--pims-color-ink-600)}
.pims-b-uikit .k__chip{height:72px;border-radius:14px;box-shadow:inset 0 0 0 1px rgba(28,25,25,.08);background-image:linear-gradient(45deg,#eee 25%,transparent 25%,transparent 75%,#eee 75%),linear-gradient(45deg,#eee 25%,transparent 25%,transparent 75%,#eee 75%);background-size:12px 12px;background-position:0 0,6px 6px}
.pims-b-uikit .k__chip i{display:block;height:100%;border-radius:inherit}
.pims-b-uikit .k__name{font-weight:600;color:var(--pims-color-ink-900);word-break:break-all}
.pims-b-uikit .k__row{display:grid;grid-template-columns:200px 1fr 80px;gap:16px;align-items:center;font:400 13px/1.3 var(--pims-font-text);color:var(--pims-color-ink-600)}
.pims-b-uikit .k__bar{height:16px;background:var(--pims-color-red-500);border-radius:4px}
.pims-b-uikit .k__box{height:96px;background:var(--pims-color-white);display:grid;place-items:center;font:400 12px/1.3 var(--pims-font-text);color:var(--pims-color-ink-600);text-align:center;padding:8px}
.pims-b-uikit .k__type{display:grid;gap:18px}.pims-b-uikit .k__type small{display:block;font:400 12px/1.3 var(--pims-font-text);color:var(--pims-color-ink-500);margin-bottom:4px}
.pims-b-uikit .k__comp{display:grid;gap:12px;padding:24px;border-radius:24px;background:var(--pims-color-ink-50)}
.pims-b-uikit .k__demo{display:flex;flex-wrap:wrap;gap:16px;align-items:center}.pims-b-uikit .k__demo_col{flex-direction:column;align-items:stretch}
.pims-b-uikit .k__cap{width:100%;font:400 13px/1.3 var(--pims-font-text);color:var(--pims-color-ink-500)}
.pims-b-uikit .k__guide{font:400 14px/1.5 var(--pims-font-text);color:var(--pims-color-ink-600);max-width:760px}
@media (max-width:760px){.pims-b-uikit .k{padding:40px 16px;gap:40px}.pims-b-uikit .k__row{grid-template-columns:120px 1fr 56px}}'''


def block(rid, name, inner):
    v = 'uikit-' + rid + '@' + time.strftime('%Y%m%d') + '-' + ver
    return (LINK + '<section class="pims-b-uikit" id="pims-b-uikit-' + rid + '" data-section-name="' + name + '" data-vibeblock-unique-section="yes" data-pims-ver="' + v + '">\n'
            + '<div class="k">' + inner + '</div>\n</section>\n<style>\n' + CSS + '\n</style>\n')

T = D.tokens
sw = lambda t: '<div class="k__sw"><div class="k__chip"><i style="background:var(--' + t['name'] + ')"></i></div><span class="k__name">' + esc(t['name'].replace('pims-', '')) + '</span><span>' + esc(t['value']) + '</span></div>'
grad = lambda t: '<div class="k__sw"><div class="k__chip"><i style="background:var(--' + t['name'] + ')"></i></div><span class="k__name">' + esc(t['name'].replace('pims-', '')) + '</span></div>'
row = lambda t, bar: '<div class="k__row"><span class="k__name">' + esc(t['name'].replace('pims-', '')) + '</span>' + bar + '<span>' + esc(t['value']) + '</span></div>'
sec = lambda title, body: '<div class="k__sec"><p class="k__t">' + title + '</p>' + body + '</div>'

types = ''.join('<div><small>' + c + '</small><p class="' + c + '">' + s + '</p></div>' for c, s in (
    ('pims-text-h1', 'Мастер-классы и аренда аппаратов'), ('pims-text-h2', 'Косметологические аппараты <span class="pims-text-accent">в&nbsp;аренду</span>'),
    ('pims-text-h3', 'Ultraformer III'), ('pims-text-lead', 'Почасово&nbsp;— приходите со&nbsp;своим пациентом в&nbsp;пространство ПИМС на&nbsp;Кременчугской.'),
    ('pims-text-body', 'Привезём аппарат в&nbsp;вашу клинику утром, установим и&nbsp;проверим при&nbsp;вас.'), ('pims-text-card', 'SMAS-лифтинг лица и&nbsp;тела'),
    ('pims-text-eyebrow', 'Мастер-классы, аренда и покупка аппаратов'), ('pims-text-caption', 'от&nbsp;7&nbsp;500&nbsp;₽ в&nbsp;час')))

tok = ('<div class="k__h"><h1 class="pims-text-h2">UI-кит <span class="pims-text-accent">ПИМС</span></h1><p class="pims-text-lead">Служебная страница: токены и&nbsp;компоненты из&nbsp;«Пользовательских CSS-стилей». Только просмотр, меняется вместе с&nbsp;китом.</p></div>'
       + sec('Цвета', '<div class="k__grid">' + ''.join(sw(t) for t in T['color']['tokens']) + '</div>')
       + sec('Градиенты', '<div class="k__grid">' + ''.join(grad(t) for t in T['gradient']['tokens']) + '</div>')
       + sec('Типографика', '<div class="k__type">' + types + '</div>')
       + sec('Размеры шрифта', ''.join(row(t, '<span style="font:600 var(--' + t['name'] + ')/1.1 var(--pims-font-head)">Аа Ультраформер</span>') for t in T['fontSize']['tokens']))
       + sec('Отступы', ''.join(row(t, '<span class="k__bar" style="width:var(--' + t['name'] + ')"></span>') for t in T['spacing']['tokens']))
       + sec('Скругления', '<div class="k__grid">' + ''.join('<div class="k__box" style="border-radius:var(--' + t['name'] + ');box-shadow:inset 0 0 0 1px rgba(28,25,25,.12)">' + esc(t['name'].replace('pims-', '')) + '<br>' + esc(t['value']) + '</div>' for t in T['radius']['tokens']) + '</div>')
       + sec('Тени', '<div class="k__grid">' + ''.join('<div class="k__box" style="border-radius:16px;box-shadow:var(--' + t['name'] + ')">' + esc(t['name'].replace('pims-', '')) + '</div>' for t in T['shadow']['tokens']) + '</div>'))

def demo(html):
    for a, b in IMG.items(): html = html.replace(a, b)
    html = html.replace('class="ds ds_bg ds_col"', 'class="k__demo k__demo_col"').replace('class="ds ds_col"', 'class="k__demo k__demo_col"').replace('class="ds ds_bg"', 'class="k__demo"').replace('class="ds"', 'class="k__demo"').replace('class="ds__cap"', 'class="k__cap"')
    return html
md = lambda s: re.sub(r'`([^`]+)`', r'<code>\1</code>', esc(s)).replace('&lt;code&gt;', '<code>')
comp = '<div class="k__h"><h2 class="pims-text-h2">Компоненты</h2></div>' + ''.join(
    '<div class="k__comp"><p class="k__t">' + name + '</p>' + demo(html) + '<p class="k__guide">' + md(guide) + '</p></div>' for name, (grp, h, summary, html, guide) in D.COMP.items())

out = os.path.join(ROOT, 'tilda', 'test')
open(os.path.join(out, 'uikit-tokens.html'), 'w', encoding='utf-8').write(block('tokens', 'UI-кит: токены', tok))
open(os.path.join(out, 'uikit-components.html'), 'w', encoding='utf-8').write(block('components', 'UI-кит: компоненты', comp))
for f in ('uikit-tokens.html', 'uikit-components.html'):
    print(f, round(os.path.getsize(os.path.join(out, f)) / 1024, 1), 'КБ')
