"""Окна сайта: открыть, закрыть крестиком, фоном и Esc, прокрутить содержимое; нижняя полоса с кнопками не закрывает текст в конце, ничего не вылезает за окно, нет ошибок в консоли.
Запуск: python execution/modal_check.py [страницы через запятую|all] [--widths 390,768,1280,1440]
  Окна ищутся по [data-pims-modal]; открывает первая видимая кнопка из OPEN (или data-pims-modal-open). Плюс окошко «Менеджер на связи» (data-pims-fab).
  Крестик — кнопка data-pims-modal-close с aria-label (у пунктов меню тоже data-pims-modal-close — это ссылки, их не жмём).
Сервер: PIMS_BASE (по умолчанию http://127.0.0.1:8770/). Код выхода 1, если что-то нашлось."""
CLOSE_WAIT = 800   # окна уходят с анимацией (16 дек.); без видеокарты на 1440 это до ~0,5 с — ждём с запасом
import argparse, os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('PIMS_BASE', 'http://127.0.0.1:8770/')
PAGES = ['index', 'master-klassy', 'arenda', 'kontakty']
# чем открывается окно (скрипты страниц); data-pims-modal-open="id" проверяется всегда
OPEN = {
    'mnav': '[data-pims-modal-open="mnav"]', 'devModal': '[data-dev], [data-er], [data-way-open]', 'vidModal': '[data-video]',
    'buyModal': '[data-buy]', 'catModal': '[data-cat]', 'cbModal': '[data-call]', 'dwModal': '[data-dawei]',
    'spModal': '[data-sp]', 'abnModal': '[data-pims-modal-open="abnModal"]', 'mkModal': '#schedule .pims-mk-card, [data-mkd]', 'prModal': '[data-pr]',
}
NAMES = {'mnav': 'меню', 'devModal': 'аппарат', 'vidModal': 'видео', 'buyModal': 'покупка', 'catModal': 'каталог препаратов', 'cbModal': 'заказать звонок',
         'dwModal': 'Dawei', 'spModal': 'спикер', 'abnModal': 'абонемент', 'mkModal': 'мастер-класс', 'prModal': 'прайс'}

FIND = r'''(sel) => {   // первая видимая кнопка не внутри закрытого окна
  const ok = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') return false; } return !e.closest('[data-pims-modal][hidden]'); };
  const e = [...document.querySelectorAll(sel)].find(ok); if (!e) return false;
  document.querySelectorAll('[data-mc-target]').forEach(x => x.removeAttribute('data-mc-target')); e.setAttribute('data-mc-target', ''); return true; }'''
CLICK = r'''() => { const e = document.querySelector('[data-mc-target]'); e.scrollIntoView({block: 'center'}); e.click(); }'''
STATE = r'''(id) => {
  const m = document.getElementById(id); if (!m || m.hidden || getComputedStyle(m).display === 'none') return {open: false};
  const d = m.querySelector('[role="dialog"]') || m.firstElementChild, R = d.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  const out = [];
  if (R.left < -1 || R.right > vw + 1) out.push(`окно шире экрана: ${Math.round(R.left)}…${Math.round(R.right)} из ${vw}`);
  if (R.bottom > vh + 1 && getComputedStyle(m).overflowY !== 'auto') out.push(`окно ниже экрана на ${Math.round(R.bottom - vh)} px`);
  const vis = e => { for (let x = e; x && x !== m; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return true; };
  const scroller = e => { for (let x = e.parentElement; x && x !== d; x = x.parentElement) { const c = getComputedStyle(x); if (/auto|scroll/.test(c.overflowX) || c.textOverflow === 'ellipsis') return true; } return false; };
  // текст и кнопки не вылезают за окно по ширине
  const tw = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); let n; const bad = new Set();
  while ((n = tw.nextNode())) {
    if (!n.nodeValue.trim() || !vis(n.parentElement) || scroller(n.parentElement)) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const q of r.getClientRects()) if (q.width > 1 && (q.right > R.right + 1 || q.left < R.left - 1)) { bad.add(n.parentElement.className.split(' ')[0] + ' «' + n.nodeValue.trim().slice(0, 30) + '»'); break; }
  }
  for (const e of d.querySelectorAll('a,button,input,img,video')) { if (!vis(e) || scroller(e)) continue; const q = e.getBoundingClientRect(); if (q.width > 1 && (q.right > R.right + 1 || q.left < R.left - 1)) bad.add(e.tagName.toLowerCase() + '.' + (e.className.baseVal === undefined ? e.className : '').split(' ')[0]); }
  if (bad.size) out.push('вылезает за окно: ' + [...bad].slice(0, 4).join('; '));
  // прокрутка: что прокручивается и докручивается ли до конца
  const sc = [...d.querySelectorAll('*'), d].filter(x => { const c = getComputedStyle(x); return /auto|scroll/.test(c.overflowY) && x.scrollHeight > x.clientHeight + 2; })[0] || (getComputedStyle(m).overflowY === 'auto' && m.scrollHeight > m.clientHeight + 2 ? m : null);
  return {open: true, out, scroll: sc ? (sc.setAttribute('data-mc-scroll', ''), sc.scrollHeight - sc.clientHeight) : 0, full: R.left <= 1 && R.top <= 1 && R.right >= vw - 1 && R.bottom >= vh - 1, box: [R.left, R.top, R.right, R.bottom]};
}'''
BAR = r'''(id) => {   // после прокрутки до конца: нижняя полоса с кнопками не закрывает текст
  const m = document.getElementById(id), d = m.querySelector('[role="dialog"]') || m.firstElementChild, R = d.getBoundingClientRect();
  const sc = m.querySelector('[data-mc-scroll]') || (m.hasAttribute('data-mc-scroll') ? m : null); if (sc) sc.scrollTop = sc.scrollHeight;
  const vb = sc ? sc.getBoundingClientRect() : R;
  const inScroll = x => sc && sc !== x && sc.contains(x);
  const bars = [...d.querySelectorAll('*')].filter(x => {   // прилипшая или стоящая вне прокрутки полоса с кнопками у нижнего края
    const q = x.getBoundingClientRect(), c = getComputedStyle(x);
    if (q.width < R.width * 0.4 || q.height > 200 || q.height < 20 || !x.querySelector('a,button') || x === sc || (sc && x.contains(sc))) return false;
    return (/sticky|fixed|absolute/.test(c.position) || !inScroll(x)) && Math.abs(q.bottom - Math.min(vb.bottom, R.bottom)) < 40;
  });
  const out = [];
  for (const b of bars) {
    const B = b.getBoundingClientRect(); const tw = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      if (!n.nodeValue.trim() || b.contains(n) || bars.some(x => x.contains(n))) continue;
      let hid = false; for (let x = n.parentElement; x && x !== d; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) { hid = true; break; } } if (hid) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 1 && q.bottom > B.top + 2 && q.top < B.bottom - 2 && q.right > B.left && q.left < B.right && q.top < vb.bottom && q.bottom > vb.top) { out.push(`полоса ${b.className.split(' ')[0]} закрывает «${n.nodeValue.trim().slice(0, 30)}»`); break; }
      if (out.length > 2) break;
    }
  }
  return out;
}'''


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('pages', nargs='?', default='all'); ap.add_argument('--widths', default='390,768,1280,1440')
    a = ap.parse_args()
    pages = PAGES if a.pages == 'all' else a.pages.split(','); ws = [int(x) for x in a.widths.split(',')]
    total = 0; seen = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for pg in pages:
            for w in ws:
                mob = w < 761
                p = b.new_page(viewport={'width': w, 'height': 800 if mob else 900}, is_mobile=mob, has_touch=mob)
                errs = []; p.on('pageerror', lambda e: errs.append(str(e)[:120])); p.on('console', lambda msg: msg.type == 'error' and errs.append(msg.text[:120]))
                p.goto(BASE + pg + '.html', wait_until='networkidle'); p.wait_for_timeout(600)
                ids = p.evaluate("()=>[...document.querySelectorAll('[data-pims-modal]')].map(m=>m.id)"); skipped = []
                for mid in ids:
                    sel = OPEN.get(mid, '') + (', ' if mid in OPEN else '') + f'[data-pims-modal-open="{mid}"]'
                    if not p.evaluate(FIND, sel): skipped.append(NAMES.get(mid, mid)); continue   # на этой странице и ширине открыть нечем
                    seen += 1; probs = []
                    def opn():
                        if not p.evaluate(FIND, sel): return {'open': False}
                        p.evaluate(CLICK); p.wait_for_timeout(500)
                        return p.evaluate(STATE, mid)
                    s = opn()
                    if not s['open']: probs.append('не открылось')
                    else:
                        probs += s['out']
                        if s['scroll']: probs += p.evaluate(BAR, mid)
                        # крестик
                        p.evaluate("(id)=>{const m=document.getElementById(id);const c=[...m.querySelectorAll('button[data-pims-modal-close][aria-label]')].find(x=>x.getBoundingClientRect().width>0);c.click()}", mid); p.wait_for_timeout(CLOSE_WAIT)
                        if p.evaluate(STATE, mid)['open']: probs.append('крестик не закрыл')
                        # фон
                        s = opn()
                        if s['open']:
                            L, T, Rr, Bb = s['box']; pts = [(4, h) for h in (200, 400)] + [(w - 4, 400), (w // 2, 4), (w // 2, (800 if mob else 900) - 4)]
                            pt = next(((x, y) for x, y in pts if not (L <= x <= Rr and T <= y <= Bb)), None)
                            if pt:
                                p.mouse.click(*pt); p.wait_for_timeout(CLOSE_WAIT)
                                if p.evaluate(STATE, mid)['open']: probs.append(f'щелчок по фону {pt} не закрыл')
                            else:
                                p.evaluate("(id)=>{const m=document.getElementById(id);const c=[...m.querySelectorAll('button[data-pims-modal-close][aria-label]')].find(x=>x.getBoundingClientRect().width>0);c.click()}", mid); p.wait_for_timeout(CLOSE_WAIT)
                        # Esc
                        s = opn()
                        if s['open']:
                            p.keyboard.press('Escape'); p.wait_for_timeout(CLOSE_WAIT)
                            if p.evaluate(STATE, mid)['open']: probs.append('Esc не закрыл')
                        if p.evaluate("()=>document.documentElement.style.overflow"): probs.append('после закрытия страница не прокручивается')
                    note = 'во весь экран' if s.get('full') else ''
                    if probs: total += len(probs); print(f'{pg} {w}: окно «{NAMES.get(mid, mid)}» — ' + '; '.join(probs))
                    else: print(f'{pg} {w}: окно «{NAMES.get(mid, mid)}» — ок' + (f' ({note})' if note else '') + (', прокрутка' if s.get('scroll') else ''))
                # «Менеджер на связи»
                if p.evaluate("()=>!!document.querySelector('[data-pims-fab]')"):
                    seen += 1; probs = []
                    p.evaluate("()=>{const f=document.querySelector('[data-pims-fab]');f.classList.remove('pims-fab_hidden')}")
                    p.evaluate("()=>document.querySelector('[data-pims-fab-toggle]').click()"); p.wait_for_timeout(300)
                    r = p.evaluate("()=>{const q=document.querySelector('[data-pims-fab-pop]');if(q.hidden)return null;const b=q.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]}")
                    if not r: probs.append('окошко не открылось')
                    else:
                        if r[0] < -1 or r[2] > w + 1 or r[1] < -1: probs.append(f'окошко за краем экрана {[round(x) for x in r]}')
                        p.keyboard.press('Escape'); p.wait_for_timeout(250)
                        if not p.evaluate("()=>document.querySelector('[data-pims-fab-pop]').hidden"): probs.append('Esc не закрыл')
                        p.evaluate("()=>document.querySelector('[data-pims-fab-toggle]').click()"); p.wait_for_timeout(250)
                        p.evaluate("()=>document.querySelector('[data-pims-fab-close]').click()"); p.wait_for_timeout(250)
                        if not p.evaluate("()=>document.querySelector('[data-pims-fab-pop]').hidden"): probs.append('крестик не закрыл')
                    if probs: total += len(probs); print(f'{pg} {w}: «Менеджер на связи» — ' + '; '.join(probs))
                    else: print(f'{pg} {w}: «Менеджер на связи» — ок')
                if skipped: print(f'{pg} {w}: открыть нечем (на этой ширине кнопки нет) — ' + ', '.join(skipped))
                if errs: total += 1; print(f'{pg} {w}: ошибки в консоли — ' + ' | '.join(sorted(set(errs))[:3]))
                p.close()
        b.close()
    print(f'итог: окон проверено {seen}, замечаний {total}' + (' — чисто' if not total else ''))
    return 1 if total else 0


if __name__ == '__main__':
    sys.exit(main())
