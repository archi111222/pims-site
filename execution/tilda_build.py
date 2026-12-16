"""Сборка Vibe-блоков для Тильды из собранного сайта: python execution/tilda_build.py [id блока …]   (без id — все блоки из source/tilda/blocks.json)
Каждый блок самодостаточен (редактор Тильды показывает блок отдельно, без head):
  - разметка — статичная из файла страницы; части, которые рисует скрипт страницы, — «prerender» из живой страницы; варианты по страницам (шапка) — «variants»;
  - CSS — только правила ds.css, pims-ui.css и слоя прототипа, нужные элементам блока и состояниям из его JS; область — :where(.pims-b-<id>, .pims-b-<id> *),
    приоритеты как в репозитории; варианты прототипа на <html> (hg-r, pal-c…) вычислены по текущей странице; правила html/body — на корне блока (без overflow);
  - токены — на корне блока (не :root), базовые и три диапазона, в каскадном порядке; токены, которые ставит скрипт на <html>, — запасным значением в var();
  - значки — внутрь <svg> (без общего спрайта); картинки — адреса CDN Тильды из source/tilda/cdn-map.json, видео — с GitHub Pages; ссылки страниц — /alias;
  - JS — модули pims-ui.js по меткам «@mod» + свой файл source/tilda/js/<id>.js, одна IIFE; запуск pimsUI.run(корень);
  - метка версии data-pims-ver; блок больше 80 КБ — ошибка.
Описания блоков — все файлы source/tilda/blocks*.json; "video_later": [класс ролика] — ролик первого экрана грузится после load. Результат: tilda/blocks/<id>.html, tilda/manifest.json (размер, хэш, версия). Картинки без адреса CDN — список и код выхода 2.
Сервер: PIMS_BASE (по умолчанию http://127.0.0.1:8770/). Для сравнений: PIMS_TILDA_CFG — другой файл описаний, PIMS_TILDA_OUT — другая папка результата."""
import glob, hashlib, json, os, re, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
BASE = os.environ.get('PIMS_BASE', 'http://127.0.0.1:8770/')
CFG = os.environ.get('PIMS_TILDA_CFG') or os.path.join(ROOT, 'source', 'tilda', 'blocks.json')
CDN = os.path.join(ROOT, 'source', 'tilda', 'cdn-map.json')
JSDIR = os.path.join(ROOT, 'source', 'tilda', 'js')
OUT = os.environ.get('PIMS_TILDA_OUT') or os.path.join(ROOT, 'tilda', 'blocks')
GH = 'https://archi111222.github.io/pims-site/'
LIMIT = 80 * 1024
PAGES = {'index': '/', 'master-klassy': '/master-klassy', 'arenda': '/arenda', 'kontakty': '/kontakty',
         'oferta': '/oferta', 'oplata': '/oplata', 'politika': '/politika', 'soglasie': '/soglasie'}   # документы — 16 дек.
RUNTIME_TOKENS = {'--pims-scrollbar-w': '0px', '--pims-header-live': '64px'}   # ставит скрипт на <html>: на корне блока не объявлять
# свои шрифты проекта Тильды: Тильда хранит «Vela Sans» под именем без пробела — блоки ищут оба имени
TILDA_FONTS = {'"Vela Sans"': '"VelaSans","Vela Sans"'}

# ---------- в браузере: разметка, правила, токены ----------
JS = r'''async ([b, pages]) => {
  const R = 'pims-b-' + b.id;
  // статичная разметка страницы (до скриптов)
  const raw = await (await fetch(location.href, {cache: 'no-store'})).text();
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  const roots = b.roots.map(s => doc.querySelector(s)).filter(Boolean);
  const live = b.roots.map(s => document.querySelector(s)).filter(Boolean);
  if (roots.length !== b.roots.length || live.length !== b.roots.length) return {err: 'нет корня: ' + b.roots.join(', ')};
  // части, которые рисует скрипт страницы
  for (const sel of (b.prerender || [])) {
    const a = doc.querySelectorAll(sel), z = document.querySelectorAll(sel);
    if (a.length !== z.length || !a.length) return {err: 'prerender ' + sel + ': ' + a.length + '/' + z.length};
    a.forEach((x, i) => { x.innerHTML = z[i].innerHTML; });
    // без состояния появления при прокрутке (pims-reveal: скрипт главной скрывает то, что ниже экрана)
    a.forEach(x => x.querySelectorAll('.pims-reveal, .pims-reveal_hidden').forEach(e => { e.classList.remove('pims-reveal', 'pims-reveal_hidden');
      const st = (e.getAttribute('style') || '').replace(/--pims-reveal-delay:[^;]*;?\s*/, '').trim(); if (st) e.setAttribute('style', st); else e.removeAttribute('style'); }));
  }
  // варианты по страницам: тот же элемент со всех страниц, data-pims-page, на чужих — hidden
  for (const [sel, list] of Object.entries(b.variants || {})) {
    const here = doc.querySelector(sel); if (!here) return {err: 'variants ' + sel};
    const frag = [];
    for (const pg of list) {
      const t = await (await fetch(pg + '.html', {cache: 'no-store'})).text();
      const d2 = new DOMParser().parseFromString(t, 'text/html'); const el = d2.querySelector(sel);
      if (!el) return {err: 'variants ' + sel + ' нет на ' + pg};
      el.setAttribute('data-pims-page', pg); if (el.id) el.id = el.id + '-' + pg;
      // «наверх» своей страницы (#top) — адрес этой страницы, а не главной
      el.querySelectorAll('a[href="#top"]').forEach(a => a.setAttribute('href', pg === 'index' ? '/' : '/' + pg));
      if (pg !== list[0]) el.setAttribute('hidden', '');
      frag.push(el.outerHTML);
    }
    here.outerHTML = frag.join('');
  }
  // заметки прототипа (.pm: «сверить», «пример, уточнить») на сайт не идут — и в «Контент» тоже
  roots.forEach(r => r.querySelectorAll('.pm').forEach(x => x.remove()));
  // комментарии разметки (отложенные куски прототипа) — тоже
  roots.forEach(r => { const w = doc.createTreeWalker(r, NodeFilter.SHOW_COMMENT), cm = []; while (w.nextNode()) cm.push(w.currentNode); cm.forEach(c => c.remove()); });
  // значки — внутрь svg
  const sym = id => document.getElementById(id) || doc.getElementById(id);
  const icons = new Set();
  for (const r of roots) for (const u of r.querySelectorAll('use')) {
    const id = (u.getAttribute('href') || u.getAttribute('xlink:href') || '').replace('#', ''); const s = sym(id);
    if (!s) return {err: 'нет значка ' + id};
    const svg = u.closest('svg'); icons.add(id);
    if (!svg.getAttribute('viewBox') && s.getAttribute('viewBox')) svg.setAttribute('viewBox', s.getAttribute('viewBox'));
    for (const a of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']) if (s.getAttribute(a) && !svg.getAttribute(a)) svg.setAttribute(a, s.getAttribute(a));
    const tmp = doc.createElement('div'); tmp.innerHTML = s.innerHTML; u.replaceWith(...tmp.childNodes);
  }
  // типографика, как делает страница при загрузке (typo(document.body) и «мастер‑класс» без разрыва): в «Контенте» — те же тексты, что на сайте
  for (const r of roots) { const w = doc.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const pn = n.parentNode && n.parentNode.nodeName; if (pn === 'SCRIPT' || pn === 'STYLE' || !n.nodeValue.trim()) continue;
      let v = n.nodeValue; if (window.typoText) v = window.typoText(v); v = v.replace(/астер-класс/g, 'астер‑класс'); if (v !== n.nodeValue) n.nodeValue = v; } }
  let html = roots.map(r => r.outerHTML).join('\n');
  // тексты, которые есть на живой странице, но нет в статичной разметке, — кандидаты в prerender
  const texts = el => { const o = new Set(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t.length > 2) o.add(t); } return o; };
  const st = new Set(); roots.forEach(r => texts(r).forEach(t => st.add(t)));
  const miss = []; live.forEach(r => texts(r).forEach(t => { if (!st.has(t) && miss.length < 12) miss.push(t.slice(0, 60)); }));

  // ---------- CSS ----------
  const universe = new Set();
  const markupClasses = h => { for (const m of h.matchAll(/class="([^"]*)"/g)) m[1].split(/\s+/).forEach(c => c && universe.add(c)); };
  markupClasses(html); live.forEach(r => markupClasses(r.outerHTML));
  for (const m of (b.jsText || '').matchAll(/['"`]([^'"`\n]{1,200})['"`]/g)) for (const c of m[1].matchAll(/[a-z][a-z0-9_-]+/gi)) universe.add(c[0]);
  const de = document.documentElement, body = document.body;
  // разбор селектора на составные части верхнего уровня
  const split = sel => { const out = []; let cur = '', comb = '', d = 0, q = '';
    for (let i = 0; i < sel.length; i++) { const ch = sel[i];
      if (q) { cur += ch; if (ch === q) q = ''; continue; }
      if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
      if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--;
      if (!d && /[\s>+~]/.test(ch)) { if (cur) { out.push({c: cur, comb}); cur = ''; comb = ''; } if (ch !== ' ' && ch !== '\n' && ch !== '\t') comb = ch; continue; }
      cur += ch; }
    if (cur) out.push({c: cur, comb}); return out; };
  const join = cs => cs.map((x, i) => (i ? (x.comb ? ' ' + x.comb + ' ' : ' ') : '') + x.c).join('');
  const topSplit = s => { const o = []; let cur = '', d = 0; for (const ch of s) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { o.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) o.push(cur.trim()); return o; };
  const strip = s => s.replace(/::?(hover|focus-visible|focus-within|focus|active|disabled|checked|visited|placeholder|before|after|marker|selection|-webkit-[a-z-]+|-moz-[a-z-]+)(\([^)]*\))?/g, '');
  const isHtml = c => /^(html|:root|:is\(\s*html)/.test(c), isBody = c => /^body/.test(c);
  // приоритет селектора (для порядка токенов)
  const spec = s => { let a = 0, bb = 0, c = 0; s = s.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '');
    s = s.replace(/:(is|not|has)\(((?:[^()]|\([^()]*\))*)\)/g, (m, f, inner) => { const best = topSplit(inner).map(spec).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]).pop() || [0, 0, 0]; a += best[0]; bb += best[1]; c += best[2]; return ''; });
    a += (s.match(/#[\w-]+/g) || []).length; bb += (s.match(/\.[\w-]+|\[[^\]]*\]|:(?!:)[\w-]+/g) || []).length; c += (s.match(/(^|[\s>+~(])[a-z][\w-]*/gi) || []).length + (s.match(/::[\w-]+/g) || []).length; return [a, bb, c]; };
  // правила по порядку, с @media
  const rules = []; let ord = 0; const occ = {};
  const walk = (list, media) => { for (const r of list) {
    if (r.type === 1) { const k = (r.selectorText || '').replace(/\s+/g, '') + '|' + (media || '').replace(/\s+/g, ''); occ[k] = (occ[k] || 0) + 1;
      rules.push({sel: r.selectorText, style: r.style, text: r.cssText, media, ord: ord++, occ: occ[k]}); }
    else if (r.type === 7) rules.push({kf: r.name, text: r.cssText, media, ord: ord++});
    else if (r.type === 4 || r.type === 12) walk(r.cssRules, (media ? media + ' and ' : '') + (r.conditionText || r.media.mediaText));
  } };
  for (const ss of document.styleSheets) { let rl; try { rl = ss.cssRules; } catch (e) { continue; } walk(rl, ''); }
  // сокращённое свойство с var() рядом с отдельным подсвойством (animation: var(…); animation-delay: …) CSSOM отдаёт пустыми подсвойствами —
  // возвращаем сокращённое (getPropertyValue) на место первого пустого, порядок каскада тот же
  const SH = ['animation', 'background', 'font', 'transition', 'margin', 'padding', 'border', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-radius',
    'border-color', 'border-width', 'border-style', 'inset', 'inset-inline', 'inset-block', 'gap', 'grid', 'grid-area', 'grid-template', 'grid-row', 'grid-column', 'flex', 'flex-flow',
    'place-items', 'place-content', 'place-self', 'outline', 'list-style', 'text-decoration', 'columns', 'overflow', 'mask', 'scroll-margin', 'scroll-padding',
    'margin-inline', 'margin-block', 'padding-inline', 'padding-block', 'container', 'font-variant', 'text-emphasis', 'offset'];
  // исходный текст правил из <style> страницы: тот же селектор, тот же @media, по порядку появления
  const norm = s => (s || '').replace(/\s+/g, '').replace(/(\[[^\]=]+=)"([^"]*)"\]/g, '$1$2]');
  const rawRules = {};
  const parseRaw = (s, media) => { let i = 0;
    while (i < s.length) { const open = s.indexOf('{', i); if (open < 0) break;
      let head = s.slice(i, open); const sc = head.lastIndexOf(';'); if (sc >= 0 && !/[()]/.test(head.slice(sc))) head = head.slice(sc + 1); head = head.trim();
      let d = 1, j = open + 1, q = ''; for (; j < s.length && d; j++) { const c = s[j]; if (q) { if (c === q) q = ''; continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '{') d++; else if (c === '}') d--; }
      const body = s.slice(open + 1, j - 1);
      if (/^@media/i.test(head)) parseRaw(body, (media ? media + ' and ' : '') + head.replace(/^@media\s*/i, ''));
      else if (/^@supports/i.test(head)) parseRaw(body, media);
      else if (!head.startsWith('@')) { const k = norm(head) + '|' + norm(media); (rawRules[k] = rawRules[k] || []).push(body.trim()); }
      i = j; } };
  for (const st of document.querySelectorAll('style')) parseRaw(st.textContent.replace(/\/\*[\s\S]*?\*\//g, ''), '');
  const fixText = r => {
    const inner = r.text.slice(r.text.indexOf('{') + 1, r.text.lastIndexOf('}'));
    if (!/:\s*(!important)?\s*(;|$)/.test(inner)) return inner.trim();
    const cand = rawRules[norm(r.sel) + '|' + norm(r.media)];
    if (cand && cand[r.occ - 1] !== undefined) return cand[r.occ - 1].replace(/;?\s*$/, ';');
    const ds = []; let cur = '', d = 0, qq = '';
    for (const ch of inner) { if (qq) { cur += ch; if (ch === qq) qq = ''; continue; } if (ch === '"' || ch === "'") { qq = ch; cur += ch; continue; }
      if (ch === '(') d++; if (ch === ')') d--; if (ch === ';' && !d) { if (cur.trim()) ds.push(cur.trim()); cur = ''; } else cur += ch; }
    if (cur.trim()) ds.push(cur.trim());
    const done = new Set(), outD = [];
    for (const x of ds) { const k = x.indexOf(':'), n = x.slice(0, k).trim(), v = x.slice(k + 1).trim();
      if (v && v !== '!important') { outD.push(x); continue; }
      const sh = SH.filter(s => n.startsWith(s + '-') && /var\(/.test(r.style.getPropertyValue(s))).sort((a, b) => b.length - a.length)[0];
      if (!sh) continue;   // пустое подсвойство без сокращённого — пропустить
      if (done.has(sh)) continue; done.add(sh);
      outD.push(sh + ': ' + r.style.getPropertyValue(sh) + (r.style.getPropertyPriority(sh) ? ' !important' : '')); }
    return outD.join('; ') + ';';
  };
  const tok = {};            // имя → [{decl, media, spec, ord}]
  const out = [];            // {sel, body, media, ord}
  const kfs = new Set(); const used = new Set();
  const scope = ':where(.' + R + ', .' + R + ' *)';
  const kitSet = new Set(b.kitKeys || []);
  for (const r of rules) {
    if (r.kf) continue;
    if (kitSet.size && kitSet.has(norm(r.sel) + '|' + norm(r.media))) continue;   // режим кита: правило уже есть в общем ките
    const parts = topSplit(r.sel); const keep = []; let rootSubj = false, rootSpec = null;
    for (const p0 of parts) {
      if (/\.proto-|\bproto-h\b|#proto/.test(p0)) continue;
      let cs = split(p0); let ok = true;
      if (cs.length && isHtml(cs[0].c)) { try { ok = de.matches(cs[0].c); } catch (e) { ok = false; } if (ok) cs = cs.slice(1); }
      if (ok && cs.length && isBody(cs[0].c)) { try { ok = body.matches(cs[0].c); } catch (e) { ok = false; } if (ok) cs = cs.slice(1); }
      if (!ok) continue;
      if (!cs.length) { rootSubj = true; rootSpec = spec(p0); continue; }
      const rest = join(cs); const plain = strip(rest);
      let hit = false;
      try { hit = live.some(x => x.matches(plain) || x.querySelector(plain)); } catch (e) {}
      if (!hit) { const cl = [...rest.matchAll(/\.([\w-]+)/g)].map(m => m[1]); hit = cl.length > 0 && cl.every(c => universe.has(c)); }
      if (!hit) continue;
      // область — в последнюю составную часть, до псевдоэлемента
      const last = cs[cs.length - 1]; const pe = last.c.search(/::|:(before|after)\b/);
      last.c = pe >= 0 ? last.c.slice(0, pe) + scope + last.c.slice(pe) : last.c + scope;
      if (cs.length === 1 && cs[0].comb === '' ) {}
      keep.push(join(cs));
    }
    // объявления — из текста правила: у сокращённых свойств с var() (font: … var(--text)) подсвойства в CSSOM пустые
    const decls = []; const custom = [];
    { const inner = fixText(r); let cur = '', d = 0, qq = '';
      const push = s => { s = s.trim(); if (!s) return; const k = s.indexOf(':'); if (k < 0) return; const n = s.slice(0, k).trim(); let v = s.slice(k + 1).trim(), imp = '';
        if (/!important$/.test(v)) { v = v.replace(/\s*!important$/, ''); imp = 'important'; } if (n.startsWith('--')) custom.push([n, v]); else decls.push([n, v, imp]); };
      for (const ch of inner) { if (qq) { cur += ch; if (ch === qq) qq = ''; continue; } if (ch === '"' || ch === "'") { qq = ch; cur += ch; continue; }
        if (ch === '(') d++; if (ch === ')') d--; if (ch === ';' && !d) { push(cur); cur = ''; } else cur += ch; }
      push(cur); }
    if (rootSubj) {
      // токены и правила самого <html>/<body>/:root — на корень блока; overflow не переносим (корень — не окно прокрутки)
      for (const [n, v] of custom) (tok[n] = tok[n] || []).push({decl: n + ':' + v, media: r.media, spec: rootSpec, ord: r.ord});
      const rd = decls.filter(d => !/^overflow|^scroll-|^text-size-adjust|^-webkit-text-size-adjust/.test(d[0]));
      if (rd.length) out.push({sel: '.' + R, body: rd.map(d => d[0] + ':' + d[1] + (d[2] ? '!important' : '')).join(';'), media: r.media, ord: r.ord, rootRule: true});
    }
    if (keep.length) { out.push({sel: keep.join(','), body: fixText(r), media: r.media, ord: r.ord});
      for (const m of r.text.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)) m[1].split(/[\s,]+/).forEach(x => kfs.add(x)); }
  }
  // токены: замыкание var() от правил блока и style="" разметки
  const need = new Set(); const q = [];
  const addVars = s => { for (const m of s.matchAll(/var\(\s*(--[\w-]+)/g)) if (!need.has(m[1])) { need.add(m[1]); q.push(m[1]); }
                         for (const m of s.matchAll(/(--[\w-]+)\s*:/g)) if (!need.has(m[1])) { need.add(m[1]); q.push(m[1]); } };
  out.forEach(o => addVars(o.body)); addVars(html); addVars(b.jsText || '');
  const close = () => { while (q.length) { const t = q.pop(); (tok[t] || []).forEach(d => addVars(d.decl.slice(d.decl.indexOf(':') + 1))); } };
  close();
  // токены из используемых @keyframes (имя анимации может прийти и через токен)
  const kfAll = rules.filter(r => r.kf); let grew = true;
  while (grew) { grew = false;
    const txt = out.map(o => o.body).join(' ') + ' ' + [...need].map(n => (tok[n] || []).map(d => d.decl).join(' ')).join(' ');
    for (const k of kfAll) if (!k.used && new RegExp('(^|[^\\w-])' + k.kf.replace(/[-]/g, '\\-') + '([^\\w-]|$)').test(txt)) { k.used = true; addVars(k.text); close(); grew = true; } }
  const tdecl = []; need.forEach(n => (tok[n] || []).forEach(d => tdecl.push(d)));
  const kf = rules.filter(r => r.kf).map(r => ({name: r.kf, text: r.text, media: r.media}));
  return {html, miss, icons: [...icons], out, tdecl, kf, R, runtime: [...need].filter(n => !(n in tok))};
}'''


def css_text(res, runtime):
    """Правила в порядке каскада: токены (по приоритету, порядку) → правила блока → @keyframes; @media сохраняются."""
    R = res['R']
    chunks = []
    def emit(media, rule):
        chunks.append('@media ' + media + '{' + rule + '}' if media else rule)
    # токены: каждое объявление отдельным правилом на корне, по приоритету исходного селектора и порядку;
    # токены, которые ставит скрипт на <html> (runtime), на корне не объявляем — иначе корень перекроет значение скрипта (ниже — запасное в var())
    td = sorted((d for d in res['tdecl'] if d['decl'].split(':', 1)[0].strip() not in runtime), key=lambda d: (tuple(d['spec']), d['ord']))
    # склеить подряд идущие с одинаковым @media
    cur_m, buf = None, []
    def flush():
        if buf: emit(cur_m, '.' + R + '{' + ';'.join(buf) + '}')
    for d in td:
        if d['media'] != cur_m:
            flush(); cur_m, buf = d['media'], []
        buf.append(d['decl'])
    flush()
    for o in sorted(res['out'], key=lambda o: o['ord']):
        emit(o['media'], o['sel'] + '{' + o['body'] + '}')
    css = '\n'.join(chunks)
    # @keyframes — только те, чьё имя встречается в стилях блока (в том числе через токены)
    seen = set()
    for k in res['kf']:
        if k['name'] in seen or not re.search(r'(?<![\w-])' + re.escape(k['name']) + r'(?![\w-])', css): continue
        seen.add(k['name']); chunks.append('@media ' + k['media'] + '{' + k['text'] + '}' if k['media'] else k['text'])
    css = '\n'.join(chunks)
    # токены, которые ставит скрипт на <html>: запасное значение
    for n, v in runtime.items():
        css = re.sub(r'var\(\s*' + re.escape(n) + r'\s*\)', 'var(' + n + ',' + v + ')', css)
    return css


def assets(text, cdn, missing):
    """media/… → CDN Тильды (картинки) или GitHub Pages (видео); ссылки страниц → /alias."""
    def rep(m):
        path = m.group(0)
        if re.search(r'\.(mp4|webm|mov)$', path, re.I): return GH + path
        if path in cdn: return cdn[path]
        missing.add(path); return path
    text = re.sub(r'media/[\w./-]+\.(?:jpe?g|png|webp|gif|svg|mp4|webm|mov|avif)', rep, text)
    for pg, url in PAGES.items():
        text = re.sub(r'(href=")' + re.escape(pg) + r'\.html(#[\w-]*)?"', lambda m: m.group(1) + (url if not m.group(2) else (url if url != '/' else '/') + m.group(2)) + '"', text)
    text = text.replace('href="#top"', 'href="/"')
    return text


def video_later(m):
    t = re.sub(r'\ssrc="', ' data-src="', m.group(0), count=1)
    t = re.sub(r'\sautoplay(="[^"]*")?', '', t)
    return re.sub(r'\spreload="[^"]*"', ' preload="none"', t)


def tilda_forms(html, b):
    """Форма → библиотека форм Тильды (vibe_block_forms_instructions, F.1 + своя проверка): классы и атрибуты формы, названия полей по-русски,
    кнопка t-submit, получатели — скрытые поля formservices[] (хэши только из get_form_integrations этого проекта), «Спасибо» — callback без всплывающего окна."""
    for sel, names in (b.get('forms') or {}).items():
        fid = sel.lstrip('#')
        m = re.search(r'<form\b[^>]*\bid="' + re.escape(fid) + r'"[^>]*>.*?</form>', html, re.S)
        if not m: raise SystemExit('нет формы ' + sel)
        f = m.group(0)
        tag = re.match(r'<form\b[^>]*>', f).group(0)
        cls = re.search(r'class="([^"]*)"', tag)
        nt = tag.replace(cls.group(0), 'class="' + cls.group(1) + ' t-form js-form-proccess"') if cls else tag.replace('<form', '<form class="t-form js-form-proccess"', 1)
        extra = ' role="form" action="" method="POST" data-vibeblock-form="true" data-formactiontype="2" data-inputbox=".pims-field" novalidate'
        if b.get('callback'): extra += ' data-success-callback="' + b['callback'] + '"'
        nt = nt[:-1] + extra + '>'
        nt += ''.join('<input type="hidden" name="formservices[]" value="' + h + '" class="js-formaction-services">' for h in b.get('receivers', []))
        body = f[len(tag):]
        for a, ru in names.items():
            body, n = re.subn(r'(<input\b[^>]*\bname=")' + re.escape(a) + '"', r'\g<1>' + ru + '"', body)
            if not n: raise SystemExit('нет поля ' + a + ' в ' + sel)
        bt = re.search(r'<button\b[^>]*\btype="submit"[^>]*>', body)
        if not bt: raise SystemExit('нет кнопки отправки в ' + sel)
        nb = re.sub(r'class="([^"]*)"', lambda mm: 'class="' + mm.group(1) + ' t-submit"', bt.group(0), count=1)
        body = body.replace(bt.group(0), nb, 1)
        html = html.replace(f, nt + body)
    return html


def mini_css(css):
    """Сжатие без смены смысла: пробелы после : ; , и вокруг { } (вне кавычек); пробелы в calc() и между словами значений остаются."""
    out, q, i = [], '', 0
    while i < len(css):
        ch = css[i]
        if q:
            out.append(ch); q = '' if ch == q else q; i += 1; continue
        if ch in '"\'':
            q = ch; out.append(ch); i += 1; continue
        if ch in ' \n\t':
            prev = out[-1] if out else ''
            j = i
            while j < len(css) and css[j] in ' \n\t': j += 1
            nxt = css[j] if j < len(css) else ''
            if prev in ':;,{}\n' or nxt in ';{},' or prev == '' :
                i = j; continue
            out.append(' '); i = j; continue
        out.append(ch); i += 1
    return ''.join(out)


def mini_js(js):
    """Комментарии /* … */ (целой строкой и в конце строки, с кириллицей или пробелом внутри) и отступы строк; переводы строк остаются."""
    js = re.sub(r'(?m)^[ \t]*/\*[^\n]*?\*/[ \t]*\n', '', js)
    js = re.sub(r'(?s)(^|\n)[ \t]*/\*(?:(?!\*/).)*?\*/[ \t]*(?=\n)', r'\1', js)
    js = re.sub(r'[ \t]+/\*(?=[^*]*[ А-Яа-яЁё])(?:(?!\*/)[^\n])*\*/', '', js)
    js = re.sub(r'(?m)^[ \t]*//[^\n]*\n', '', js)   # строки-комментарии // целиком
    js = re.sub(r'(?m)^[ \t]+', '', js)
    return re.sub(r'\n{2,}', '\n', js).strip()


def modules(names):
    src = open(os.path.join(ROOT, 'source', 'design', 'pims-ui.js'), encoding='utf-8').read()
    out = []
    for n in ['core'] + [x for x in names if x != 'core']:
        m = re.search(r'/\* @mod ' + re.escape(n) + r' \*/\n(.*?)\n\s*/\* @end \*/', src, re.S)
        if not m: raise SystemExit('нет модуля ' + n)
        out.append(m.group(1))
    return '\n'.join(out)


def kit_keys():
    """PIMS_KIT=путь к сжатому киту: правила кита (селектор|@media) в блок не кладутся — их даёт общий файл по ссылке."""
    p = os.environ.get('PIMS_KIT')
    if not p: return []
    s = open(p, encoding='utf-8').read()
    norm = lambda x: re.sub(r'(\[[^\]=]+=)"([^"]*)"\]', r'\1\2]', re.sub(r'\s+', '', x or ''))
    keys = []
    def walk(t, media):
        i = 0
        while i < len(t):
            o = t.find('{', i)
            if o < 0: break
            head = t[i:o].strip(); d, j, q = 1, o + 1, ''
            while d:
                c = t[j]
                if q:
                    if c == q: q = ''
                elif c in '"\'': q = c
                elif c == '{': d += 1
                elif c == '}': d -= 1
                j += 1
            body = t[o + 1:j - 1]
            if head.startswith('@media'): walk(body, (media + ' and ' if media else '') + head[6:].strip())
            elif not head.startswith('@'): keys.append(norm(head) + '|' + norm(media))
            i = j
    walk(s, '')
    return keys

# классы, которые только кажутся живыми: совпали со словом в скрипте (транслитерация 'sh', id 'mkp', тег 'path', 'h3') или пометки прототипа
KIT_DEAD = {'pm', 'h3', 'sh', 'mkp', 'path', 'stick'}
KIT_BASE_TAGS = r'(\*|html|body|h[1-6]|p|li|ul|ol|blockquote|a|button|img|video|\[hidden\])'


def kit_clean(css, R):
    """Режим кита: из стилей блока уходит то, что даёт базовый слой кита (сброс тегов, тело блока), мёртвые правила старого
    прототипа (main > section, классы KIT_DEAD) и общий «уменьшить движение» с !important. Остаётся только своё у блока."""
    out = []
    for ch in css.split('\n'):
        m = re.match(r'^(@media [^{]+\{)?(.*?)\{(.*)\}(\})?$', ch.strip(), re.S)
        if not m: out.append(ch); continue
        sel, body = m.group(2).strip(), m.group(3)
        parts = [x.strip() for x in re.sub(r':where\(\.' + re.escape(R) + r',\s*\.' + re.escape(R) + r' \*\)', '', sel).split(',')]
        if sel == '.' + R and body.startswith('margin:0px;background:var(--bg)'): continue   # тело блока — в ките
        if all(re.fullmatch(KIT_BASE_TAGS + r'(::?[\w-]+)?', x) for x in parts): continue    # сброс тегов — в ките
        if all(x.startswith('main >') for x in parts): continue                                # в Тильде нет <main>
        if any(c in KIT_DEAD for x in parts for c in re.findall(r'\.([\w-]+)', x)): continue
        out.append(ch)
    return '\n'.join(out)


KIT_KEYS = []


def main():
    global KIT_KEYS
    KIT_KEYS = kit_keys()
    if os.environ.get('PIMS_TILDA_CFG'):
        cfg = json.load(open(CFG, encoding='utf-8'))
    else:   # все описания: source/tilda/blocks*.json (у каждой группы блоков свой файл), id не повторяются
        cfg = {}
        for f in sorted(glob.glob(os.path.join(os.path.dirname(CFG), 'blocks*.json'))):
            part = json.load(open(f, encoding='utf-8'))
            dup = set(part) & set(cfg)
            if dup: raise SystemExit('повтор id в ' + os.path.basename(f) + ': ' + ', '.join(sorted(dup)))
            cfg.update(part)
    cdn = json.load(open(CDN, encoding='utf-8')) if os.path.exists(CDN) else {}
    ids = sys.argv[1:] or list(cfg)
    os.makedirs(OUT, exist_ok=True)
    man_p = os.path.join(os.path.dirname(OUT), 'manifest.json')
    man = json.load(open(man_p, encoding='utf-8')) if os.path.exists(man_p) else {}
    missing, errors = set(), []
    with sync_playwright() as pw:
        br = pw.chromium.launch(); page = br.new_page(viewport={'width': 1440, 'height': 900})
        cur = None
        for bid in ids:
            b = dict(cfg[bid]); b['id'] = bid
            jsf = os.path.join(JSDIR, b.get('js', bid) + '.js')   # "js": общий скрипт нескольких блоков (страницы документов — doc-page)
            own = open(jsf, encoding='utf-8').read() if os.path.exists(jsf) else ''
            if b.get('forms'): own = open(os.path.join(JSDIR, '_form-gate.js'), encoding='utf-8').read() + '\n' + own
            mods = modules(b.get('mods', [])) if (b.get('mods') or own) else ''
            b['jsText'] = mods + '\n' + own
            if KIT_KEYS: b['kitKeys'] = KIT_KEYS
            if cur != b['page']:
                page.goto(BASE + b['page'] + '.html', wait_until='networkidle'); page.wait_for_timeout(800); cur = b['page']
            res = page.evaluate(JS, [b, list(PAGES)])
            if 'err' in res: errors.append(bid + ': ' + res['err']); continue
            R = res['R']
            css = css_text(res, RUNTIME_TOKENS)
            for a, z in TILDA_FONTS.items(): css = css.replace(a, z)
            if KIT_KEYS: css = kit_clean(css, R)
            css = ('' if KIT_KEYS else '.' + R + '{overflow-x:clip}\n') + (b.get('css', '') + '\n' if b.get('css') else '') + css   # в режиме кита — в базовом слое
            html = tilda_forms(res['html'], b)
            for vc in b.get('video_later', []):   # ролик первого экрана — после загрузки страницы: в разметке data-src, без autoplay, preload="none"; запускает скрипт блока
                html = re.sub(r'<video\b[^>]*\bclass="[^"]*\b' + re.escape(vc) + r'\b[^"]*"[^>]*>', video_later, html)
            if b.get('home_anchors'):   # общий блок на всех страницах (подвал): якоря разделов главной — с адресом главной
                html = re.sub(r'href="#([\w-]+)"', r'href="/#\1"', html).replace('href="/#top"', 'href="/"')
            js = ''
            if mods or own:
                js = ('(function () {\n  var root = document.querySelector(\'.' + R + '\');\n  if (!root) return;\n' + mods + '\n' + own +
                      ('\n  P.run(root);' if mods else '') + '\n})();')
            blk_missing = set()
            html = assets(html, cdn, blk_missing); css = assets(css, cdn, blk_missing); js = assets(js, cdn, blk_missing)
            css = mini_css(css); js = mini_js(js); html = re.sub(r'\n[ \t]+', '\n', html)
            missing |= blk_missing
            tail = ('\n<style>\n' + css + '\n</style>' if css.strip() else '') + ('\n<script>\n' + js + '\n</script>' if js else '')
            h = hashlib.sha1((html + tail).encode('utf-8')).hexdigest()[:8]
            ver = bid + '@' + time.strftime('%Y%m%d') + '-' + h
            # как в шаблоне Vibe-блока: секция, за ней стили и скрипт
            code = ('<section class="' + R + '" id="' + R + '" data-section-name="' + b['name'] + '" data-vibeblock-unique-section="yes" data-pims-ver="' + ver + '">\n'
                    + html + '\n</section>' + tail + '\n')
            size = len(code.encode('utf-8'))
            open(os.path.join(OUT, bid + '.html'), 'w', encoding='utf-8', newline='\n').write(code)
            man[bid] = dict(man.get(bid, {}), name=b['name'], page=b['page'], size=size, hash=h, ver=ver, icons=len(res['icons']))
            flag = '  ← больше 80 КБ' if size > LIMIT else ''
            print(f"{bid:12} {size/1024:6.1f} КБ  (разметка {len(html.encode())/1024:.1f}, стили {len(css.encode())/1024:.1f}, скрипт {len(js.encode())/1024:.1f}, значков {len(res['icons'])}){flag}")
            if res['miss']: print('   на живой странице есть тексты, которых нет в разметке (prerender?):', ' | '.join(res['miss'][:6]))
            if res['runtime']: print('   токены без значения:', ', '.join(x for x in res['runtime'] if x not in RUNTIME_TOKENS)[:300])
            if size > LIMIT: errors.append(bid + ': больше 80 КБ')
        br.close()
    json.dump(man, open(man_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for e in errors: print('ОШИБКА', e)
    if missing:
        print('нет адреса CDN для', len(missing), 'файлов:', ' '.join(sorted(missing)))
        return 2
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
