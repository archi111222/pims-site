"""Проверка сайта ПИМС: python3 check_site.py BASE_URL [shots_dir]"""
import sys, json, os
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip('/') + '/'
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
PAGES = ['index.html', 'master-klassy.html', 'arenda.html', 'kontakty.html']
TRIGGERS = ['[data-dev]', '[data-call]', '[data-dawei]', '[data-buy]', '[data-cat]', '[data-video]', '[data-pr]', '[data-sp]', '[data-abn]']
report = []

def visible_modals(p):
    return p.evaluate("""()=>[...document.querySelectorAll('.mdl,.pims-modal')].filter(m=>!m.hidden&&getComputedStyle(m).display!=='none').map(m=>m.id)""")

with sync_playwright() as pw:
    br = pw.chromium.launch()
    for w, h in [(int(x.split("x")[0]),int(x.split("x")[1])) for x in os.environ.get("SIZES","1280x720,1440x900").split(",")]:
        ctx = br.new_context(viewport={'width': w, 'height': h})
        for name in PAGES:
            p = ctx.new_page()
            errs, bad = [], []
            p.on('console', lambda m, errs=errs: m.type == 'error' and errs.append(m.text[:160]))
            p.on('pageerror', lambda e, errs=errs: errs.append('JS: ' + str(e)[:160]))
            p.on('response', lambda r, bad=bad: r.status >= 400 and bad.append(f'{r.status} {r.url}'))
            p.on('requestfailed', lambda r, bad=bad: bad.append(f'FAIL {r.url} {r.failure}'))
            p.goto(BASE + name, wait_until='load')
            # прокрутка для ленивых медиа
            H = p.evaluate('document.body.scrollHeight')
            for y in range(0, H, 600):
                p.evaluate(f'window.scrollTo(0,{y})'); p.wait_for_timeout(60)
            p.wait_for_timeout(800)
            info = p.evaluate("""()=>({
              title:document.title,
              ver:(document.querySelector('meta[name=pims-version]')||{}).content,proto:(e=>e?getComputedStyle(e).display:'нет')(document.getElementById('proto')),
              overflowX:document.scrollingElement.scrollWidth-innerWidth,
              brokenImg:[...document.images].filter(i=>i.complete&&i.currentSrc&&i.naturalWidth===0&&i.offsetParent).map(i=>i.currentSrc.split('/').pop()),
              videos:[...document.querySelectorAll('video')].filter(v=>v.offsetParent).map(v=>[(v.currentSrc||'').split('/').pop(),v.readyState,v.error&&v.error.code]),
              stub:(e=>e?getComputedStyle(e).display:'нет')(document.getElementById('mobStub'))
            })""")
            p.evaluate('window.scrollTo(0,0)'); p.wait_for_timeout(200)
            modals = {}
            for t in TRIGGERS:
                els = p.query_selector_all(t)
                el = next((e for e in els if e.is_visible()), None)
                if not el:
                    modals[t] = 'нет видимой кнопки' if els else '—'; continue
                try:
                    el.scroll_into_view_if_needed(); el.click(timeout=3000); p.wait_for_timeout(500)
                    opened = visible_modals(p)
                    modals[t] = opened or 'НЕ ОТКРЫЛОСЬ'
                    if SHOTS and opened and w == 1440:
                        p.screenshot(path=f'{SHOTS}/{name[:-5]}-{opened[0]}-{w}.png')
                    p.keyboard.press('Escape'); p.wait_for_timeout(800)   # окна уходят с анимацией (16 дек.)
                    if visible_modals(p):
                        modals[t] = f'{opened} не закрылось по Esc'
                        x = p.query_selector('.mdl:not([hidden]) [data-x], .pims-modal:not([hidden]) [data-pims-modal-close]')
                        if x: x.click(); p.wait_for_timeout(300)
                except Exception as e:
                    modals[t] = 'ошибка: ' + str(e)[:80]
            if SHOTS:
                p.screenshot(path=f'{SHOTS}/{name[:-5]}-{w}.png')
                if w == 1440: p.screenshot(path=f'{SHOTS}/{name[:-5]}-{w}-full.png', full_page=True)
            ext = ('fonts.googleapis', 'fonts.gstatic', 'yandex', 't.me', 'vk.com')
            bad_own = [b for b in bad if not any(e in b for e in ext)]
            errs_own = [e for e in errs if not any(x in e for x in ('ERR_TUNNEL', 'net::', 'Failed to load resource'))]
            report.append({'w': w, 'page': name, **info, 'errors': errs_own, 'bad': bad_own, 'modals': modals})
            p.close()
        ctx.close()
    br.close()
print(json.dumps(report, ensure_ascii=False, indent=1))
