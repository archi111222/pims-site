"""Проверка опубликованных страниц Тильды в браузере: python execution/tilda_check.py <адрес> [<адрес> …] [--w 320,390,768,1024,1280,1440,1920]
На каждой ширине: ошибки скриптов, горизонтальная прокрутка, шрифты (VelaSans, Onest) загружены, какой вариант шапки виден (data-pims-page),
текущий пункт меню, окно «Заказать звонок» открывается из меню, пустая отправка формы даёт ошибки полей и не уходит."""
import sys, time
from playwright.sync_api import sync_playwright

JS_STATE = """async () => {
  await document.fonts.ready;
  const vis = s => [...document.querySelectorAll(s)].filter(n => !n.hidden).map(n => n.getAttribute('data-pims-page'));
  const cur = document.querySelector('.pims-menu__item_current');
  const hdr = document.querySelector('[data-pims-header]');
  return {
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    // шрифты проекта объявлены Тильдой и ни один не сломан (грузятся только те начертания, что видны на странице)
    head: [...document.fonts].some(f => f.family.replace(/"/g, '') === 'VelaSans'), text: [...document.fonts].some(f => f.family.replace(/"/g, '') === 'Onest'),
    fontErr: [...document.fonts].filter(f => f.status === 'error').map(f => f.family + ' ' + f.weight),
    sections: vis('.pims-header__sections[data-pims-page]'), nav: vis('.pims-header__nav[data-pims-page]'),
    menuCur: cur ? cur.getAttribute('href') : null,
    afterHero: !!(hdr && hdr.classList.contains('pims-header_after-hero')),
    blocks: [...document.querySelectorAll('[data-pims-ver]')].map(n => n.getAttribute('data-pims-ver').split('@')[0]),
  };
}"""


def main():
    args = sys.argv[1:]
    widths = [320, 390, 768, 1024, 1280, 1440, 1920]
    if '--w' in args:
        i = args.index('--w'); widths = [int(x) for x in args[i + 1].split(',')]; del args[i:i + 2]
    bad = 0
    with sync_playwright() as p:
        br = p.chromium.launch()
        for url in args:
            for w in widths:
                pg = br.new_page(viewport={'width': w, 'height': 900})
                errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
                pg.goto(url + ('&' if '?' in url else '?') + 'v=' + str(int(time.time())), wait_until='networkidle')
                pg.wait_for_timeout(800)
                s = pg.evaluate(JS_STATE)
                # окно звонка из меню: открыть меню → «Заказать звонок» → пустая отправка
                win = form = '—'
                if not pg.locator('[data-pims-modal-open="mnav"]:visible').count():   # на 1280+ и на внутренних страницах кнопка меню — после прокрутки
                    # прямо, не колесом: на главной колесо перехватывает плавная прокрутка; вниз — шапка прячется, чуть вверх — показывается
                    pg.evaluate('window.scrollTo(0, 700)'); pg.wait_for_timeout(400); pg.evaluate('window.scrollTo(0, 640)'); pg.wait_for_timeout(500)
                if pg.locator('[data-pims-modal-open="mnav"]:visible').count():
                    pg.locator('[data-pims-modal-open="mnav"]:visible').first.click(); pg.wait_for_timeout(300)
                    call = pg.locator('#mnav [data-call]')
                    if call.count():
                        call.first.click(); pg.wait_for_timeout(400)
                        win = 'открылось' if pg.locator('#cbModal').is_visible() else 'НЕ ОТКРЫЛОСЬ'
                        if win == 'открылось':
                            pg.locator('#cbForm [type="submit"]').click(); pg.wait_for_timeout(300)
                            n = pg.locator('#cbForm .pims-field__error').count()
                            form = f'ошибок полей {n}, форма ' + ('осталась' if pg.locator('#cbForm').is_visible() else 'ИСЧЕЗЛА')
                problems = []
                if errs: problems.append('ошибки: ' + ' | '.join(errs))
                if s['sw'] > s['cw']: problems.append(f"прокрутка вбок {s['sw']}>{s['cw']}")
                if not (s['head'] and s['text']): problems.append('шрифты проекта не подключены')
                if s['fontErr']: problems.append('шрифт не загрузился: ' + ', '.join(s['fontErr']))
                if win == 'НЕ ОТКРЫЛОСЬ': problems.append('окно звонка не открылось')
                bad += bool(problems)
                print(f"{url.split('//')[-1]:42} {w:5}  блоки {','.join(s['blocks'])}; шапка {s['sections']}/{s['nav']}, меню «{s['menuCur']}»"
                      f"{', после обложки' if s['afterHero'] else ''}; окно {win}; {form}" + ('  ← ' + '; '.join(problems) if problems else ''))
                pg.close()
        br.close()
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
