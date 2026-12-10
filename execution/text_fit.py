"""Текст не шире своей рамки и нет одного слова на последней строке — на телефонных и промежуточных ширинах, где общая проверка сайта молчит.
Запуск: python execution/text_fit.py <страница|all> [--click "кнопка;tab=вкладка1,вкладка2|кнопка2"] [--widths 320,360,375,390,414,430,768,1024,1280,1440] [--scope "section#start"] [--no-widows]
  страница — index, master-klassy, arenda, kontakty или all; --scope — проверять только внутри этого селектора (блок).
Что ищет:
  - «обрезан» (ошибка): строка текста выходит за свой блок и за край, который её срезает (overflow hidden/clip), или за экран —
    как неразрывное «для врача‑косметолога» на 320;
  - «заходит за свой блок» (предупреждение, в итог не идёт): выходит за рамку блочного родителя, но видна целиком — проверить глазом;
    на внутренний отступ блока заходить можно; текст с многоточием и ленты с прокруткой не считаются;
  - «висячее слово»: в абзаце, заголовке, пункте списка, подписи из 4+ слов и 2+ строк на последней строке одно слово
    (перенос, заданный <br>, и слово, разорванное по дефису, не считаются).
Сервер: PIMS_BASE (по умолчанию http://127.0.0.1:8770/). Код выхода 1, если что-то нашлось."""
import argparse, os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('PIMS_BASE', 'http://127.0.0.1:8770/')
PAGES = ['index', 'master-klassy', 'arenda', 'kontakty']
WIDTHS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440]

JS = r"""([scope, widows]) => {
  const root = scope ? document.querySelector(scope) : document.body;
  if (!root) return {err: 'нет ' + scope};
  const out = [];
  const name = e => { let s = e.tagName.toLowerCase(); if (e.id) s += '#' + e.id; const c = [...e.classList].filter(x => !/^rv-/.test(x)).slice(0, 2); if (c.length) s += '.' + c.join('.'); return s; };
  const path = e => { const p = []; let x = e; for (let i = 0; i < 3 && x && x !== document.body; i++, x = x.parentElement) p.unshift(name(x)); return p.join(' > '); };
  const visible = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; if (x.tagName === 'DETAILS' && !x.open && !e.closest('summary')) return false; } return true; };   // свёрнутый ответ <details> не виден
  const blockOf = n => { let x = n.parentElement; while (x && getComputedStyle(x).display.startsWith('inline')) x = x.parentElement; return x; };
  const skipX = e => { for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (c.textOverflow === 'ellipsis' || /auto|scroll/.test(c.overflowX)) return true; } return false; };
  // 1) вылезание: строки текста шире блочного родителя
  const seen = new Set();
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = tw.nextNode())) {
    if (!n.nodeValue.trim()) continue;
    const b = blockOf(n); if (!b || seen.has(b) || !visible(b) || skipX(b)) continue;
    const br = b.getBoundingClientRect(), cs = getComputedStyle(b);
    const L = br.left + parseFloat(cs.borderLeftWidth), R = br.right - parseFloat(cs.borderRightWidth);   // внутренний отступ текст может занимать, край рамки — нет
    // ближайший предок, который обрезает (overflow hidden/clip), и экран — за них текст выходить не может
    let cl = null; for (let x = b; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); if (/hidden|clip/.test(c.overflowX) || /hidden|clip/.test(c.overflow)) { cl = x.getBoundingClientRect(); break; } }
    const CL = Math.max(cl ? cl.left : 0, 0), CR = Math.min(cl ? cl.right : innerWidth, innerWidth);
    const r = document.createRange(); r.selectNodeContents(n);
    for (const q of r.getClientRects()) {
      if (q.width < 1) continue;
      // сначала край, который срезает, и экран: блок мог сам растянуться под неразрывный текст (заголовок шире своей колонки)
      const cut = q.right > CR + 1.5 || q.left < CL - 1.5;
      if (cut || q.right > R + 1.5 || q.left < L - 1.5) {
        const px = cut ? Math.max(q.right - CR, CL - q.left) : Math.max(q.right - R, L - q.left);
        seen.add(b); out.push({kind: cut ? 'обрезан' : 'заходит за свой блок', where: path(b), text: b.textContent.trim().replace(/\s+/g, ' ').slice(0, 70), px: Math.round(px)}); break;
      }
    }
  }
  // 2) висячее слово на последней строке
  if (widows) {
    const SEL = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption,dd,dt,summary,[class*="title"],[class*="text"],[class*="lead"],[class*="note"],[class*="caption"],[class*="label"],[class*="role"]';
    for (const e of root.querySelectorAll(SEL)) {
      if (!visible(e) || e.querySelector('h1,h2,h3,h4,h5,h6,p,li,ul,ol')) continue;
      // строки из разных блоков (имя и должность в подписи) — это не перенос одного текста
      if ([...e.querySelectorAll('*')].some(x => { const d = getComputedStyle(x).display; return d !== 'none' && !d.startsWith('inline') && x.textContent.trim(); })) continue;
      const words = [];
      const w2 = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t;
      while ((t = w2.nextNode())) {
        let hidden = false; for (let x = t.parentElement; x && x !== e; x = x.parentElement) if (getComputedStyle(x).display === 'none') { hidden = true; break; }
        if (hidden) continue;
        const re = /[^\s]+/g; let m;   // \s в JS — и неразрывный пробел: «в&nbsp;одном» считается двумя словами
        while ((m = re.exec(t.nodeValue))) { const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const q = [...r.getClientRects()].filter(z => z.width > 0); if (q.length) words.push({w: m[0], top: q[q.length - 1].top, h: q[q.length - 1].height, split: new Set(q.map(z => Math.round(z.top))).size > 1, node: t, at: m.index}); }
      }
      if (words.length < 4) continue;   // фраза из 2–3 слов («Кто может арендовать?») по-другому не перенести; короткие заголовки из 3 слов (лист лид-магнита) — смотреть глазом
      const lines = []; for (const w of words) { const last = lines[lines.length - 1]; if (last && Math.abs(w.top - last.top) < w.h * 0.5) last.n++; else lines.push({top: w.top, n: 1, w: w.w}); }
      const lw = words[words.length - 1], pw = words[words.length - 2];
      // не висячее: перенос задан <br> («Как проходят<br>мастер‑классы») или слово разорвано по дефису (разрешено на телефоне и планшете)
      let forced = false; if (pw) { const r = document.createRange(); r.setStart(pw.node, pw.at); r.setEnd(lw.node, lw.at); forced = !!r.cloneContents().querySelector('br'); }
      if (lines.length >= 2 && lines[lines.length - 1].n === 1 && !forced && !lw.split && /[\p{L}\p{N}]{2,}/u.test(lines[lines.length - 1].w))
        out.push({kind: 'висячее слово', where: path(e), text: e.textContent.trim().replace(/\s+/g, ' ').slice(-60), px: lines.length});
    }
  }
  return {out};
}"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('page'); ap.add_argument('--widths', default=','.join(map(str, WIDTHS)))
    ap.add_argument('--scope', default=''); ap.add_argument('--no-widows', action='store_true')
    ap.add_argument('--click', default='', help='сначала нажать (открыть окно): селектор кнопки; можно несколько через |, тогда каждое — отдельный прогон; ;tab=… — ещё нажать вкладки окна по очереди')
    a = ap.parse_args()
    pages = PAGES if a.page == 'all' else [a.page]
    ws = [int(x) for x in a.widths.split(',')]
    total = 0
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for pg in pages:
            for w in ws:
              for clk in (a.click.split('|') if a.click else ['']):
                mob = w < 761
                p = b.new_page(viewport={'width': w, 'height': 900}, is_mobile=mob, has_touch=mob)
                p.goto(BASE + pg + '.html'); p.wait_for_timeout(1500)
                # появление при прокрутке — сразу в конечное состояние, иначе текст ещё сдвинут и сжат
                p.evaluate("()=>{document.querySelectorAll('.pims-reveal_hidden').forEach(e=>e.classList.remove('pims-reveal_hidden'));}"); p.wait_for_timeout(900)
                outs = []
                btn, _, tabs = clk.partition(';tab=')
                if btn:
                    p.evaluate("(s)=>{const e=[...document.querySelectorAll(s)].find(x=>x.offsetParent)||document.querySelector(s);if(e)e.click()}", btn); p.wait_for_timeout(700)
                for t in ([''] + tabs.split(',')) if tabs else ['']:
                    if t: p.evaluate("(s)=>{const e=document.querySelector(s);if(e)e.click()}", t); p.wait_for_timeout(250)
                    r = p.evaluate(JS, [a.scope, not a.no_widows])
                    if 'err' in r: print(f'{pg} {w}: {r["err"]}'); continue
                    outs += [o for o in r['out'] if o not in outs]
                p.close()
                for o in outs:
                    warn = o['kind'] == 'заходит за свой блок'   # виден целиком — проверить глазом, в счёт не идёт
                    total += 0 if warn else 1
                    extra = f'строк {o["px"]}' if o['kind'] == 'висячее слово' else f'+{o["px"]} px'
                    print(f'{pg} {w}: {o["kind"]} ({extra}){" — проверить глазом" if warn else ""} — {o["where"]} — «{o["text"]}»')
        b.close()
    print(f'итог: {total} ' + ('— чисто' if not total else 'замечаний'))
    return 1 if total else 0


if __name__ == '__main__':
    sys.exit(main())
