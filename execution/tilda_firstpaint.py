"""Первый заход на медленной сети: python execution/tilda_firstpaint.py <адрес> [<адрес> …] [--w 390,1440] [--net slow4g|fast4g] [--shots]
Холодный кэш, сеть и процессор как у телефона. Пишет, когда видны страница (opacity #allrecords), шрифты, текст обложки (конец появления),
когда пошло видео обложки и сколько скачано к этому моменту. --shots — снимки обложки каждые 0,5 с в .tmp/firstpaint/ одной лентой."""
import sys, os, time
from playwright.sync_api import sync_playwright

NETS = {'slow4g': (150, 1.6e6 / 8, 750e3 / 8), 'fast4g': (60, 9e6 / 8, 1.5e6 / 8)}
INIT = """(() => {
  const t0 = performance.now(), log = window.__fp = {};
  const mark = (k, ok) => { if (ok && !(k in log)) log[k] = Math.round(performance.now() - t0); };
  const tick = () => {
    const ar = document.getElementById('allrecords');
    mark('страница видна', ar && getComputedStyle(ar).opacity === '1');
    mark('шрифт заголовков', document.fonts && document.fonts.check('600 20px VelaSans'));
    mark('шрифт текста', document.fonts && document.fonts.check('400 16px Onest'));
    const h = document.querySelector('#hm h1, #hm .pims-home-hero__title');
    if (h) {
      mark('заголовок в разметке', true);
      const an = h.closest('#hm').getAnimations({ subtree: true }).filter(a => /pims-home-hero/.test(a.animationName || ''));
      mark('появление началось', an.some(a => a.currentTime > 0));
      mark('появление закончилось', an.length && an.every(a => a.playState === 'finished'));
    }
    if (Object.keys(log).length < 7) setTimeout(tick, 40);
  };
  tick();
})();"""


def main():
    args = sys.argv[1:]
    widths, net, shots = [390, 1440], 'slow4g', '--shots' in args
    if shots: args.remove('--shots')
    if '--w' in args:
        i = args.index('--w'); widths = [int(x) for x in args[i + 1].split(',')]; del args[i:i + 2]
    if '--net' in args:
        i = args.index('--net'); net = args[i + 1]; del args[i:i + 2]
    lat, down, up = NETS[net]
    out = os.path.join('.tmp', 'firstpaint'); os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        br = p.chromium.launch()
        for url in args:
            for w in widths:
                phone = w < 761
                ctx = br.new_context(viewport={'width': w, 'height': 844 if phone else 900}, is_mobile=phone, has_touch=phone,
                                     device_scale_factor=2 if phone else 1)
                pg = ctx.new_page()
                cdp = ctx.new_cdp_session(pg)
                cdp.send('Network.enable'); cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
                cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': lat, 'downloadThroughput': down, 'uploadThroughput': up})
                if phone: cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
                pg.add_init_script(INIT)
                got, t0 = {}, [None]
                def on_resp(r):
                    if 'hero-mk' in r.url and r.url.endswith('.mp4') and 'видео: запрос' not in got:
                        got['видео: запрос'] = round((time.time() - t0[0]) * 1000)
                pg.on('response', on_resp)
                frames = []
                t0[0] = time.time()
                pg.goto(url, wait_until='commit')
                for k in range(16 if shots else 1):
                    if shots:
                        fn = os.path.join(out, f'{w}_{k:02}.png'); pg.screenshot(path=fn); frames.append(fn)
                    pg.wait_for_timeout(500)
                pg.wait_for_load_state('load', timeout=60000)
                pg.wait_for_timeout(1500)
                log = pg.evaluate('window.__fp')
                res = pg.evaluate("""() => performance.getEntriesByType('resource').reduce((a, r) => (a.n += r.transferSize || 0, a), {n: 0})""")
                fcp = pg.evaluate("""() => { const e = performance.getEntriesByName('first-contentful-paint')[0]; return e ? Math.round(e.startTime) : null }""")
                print(f"{url.split('//')[-1]:40} {w:5} {net}: первая отрисовка {fcp} мс; " + '; '.join(f'{k} {v} мс' for k, v in {**log, **got}.items()) +
                      f"; скачано к load {res['n'] // 1024} КБ")
                if frames:
                    try:
                        from PIL import Image
                        ims = [Image.open(f) for f in frames]
                        sc = 260 / ims[0].width
                        ims = [im.resize((260, int(im.height * sc))) for im in ims]
                        sheet = Image.new('RGB', (260 * 8 + 70, ims[0].height * 2 + 10), 'white')
                        for j, im in enumerate(ims): sheet.paste(im, ((j % 8) * 270, (j // 8) * (im.height + 10)))
                        name = os.path.join(out, f"{url.split('//')[-1].split('/')[0]}_{w}.png"); sheet.save(name); print('  лента:', name)
                    except ImportError:
                        pass
                ctx.close()
        br.close()


if __name__ == '__main__':
    main()
