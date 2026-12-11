# Проверка шрифтов Тильды: какие woff2 загружены, не берёт ли браузер запасной шрифт для ₽ и ≈, ширина «7 500 ₽» в Тильде и локально.
import json, sys
from playwright.sync_api import sync_playwright

TILDA = "https://resolve-gleaming-mouse.tilda.ws/"
LOCAL = "http://127.0.0.1:8770/index.html"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

MARK = r"""() => {
  // элементы, у которых в собственном тексте есть ₽ или ≈ (включая скрытые окна)
  const out = []; let i = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode; const v = t.nodeValue;
    if (!/[\u20BD\u2248]/.test(v)) continue;
    const el = t.parentElement; if (!el || seen.has(el) || el.closest('script,style')) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const r = document.createRange(); r.selectNodeContents(t);
    const w = r.getBoundingClientRect().width;
    el.setAttribute('data-fchk', String(i));
    out.push({i: i++, text: v.replace(/\u00a0/g, ' ').trim(), fam: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight,
              width: Math.round(w * 100) / 100, visible: w > 0});
  }
  return out;
}"""

PROBE = r"""(fams) => {
  const res = {};
  for (const [label, fam] of fams) for (const wt of [400, 500, 600]) {
    const s = document.createElement('span');
    s.style.cssText = `position:absolute;left:-9999px;top:0;white-space:nowrap;font-size:40px;font-family:${fam};font-weight:${wt};font-variant-numeric:normal;letter-spacing:0`;
    s.textContent = '7\u00a0500\u00a0\u20BD \u2248';
    document.body.appendChild(s);
    res[`${label} ${wt}`] = Math.round(s.getBoundingClientRect().width * 1000) / 1000;
    s.remove();
  }
  return res;
}"""

def run(page, url, fams, cdp_check):
    page.goto(url, wait_until="networkidle", timeout=90000)
    page.evaluate("document.fonts.ready.then(() => 1)")
    page.wait_for_timeout(1500)
    # прокрутить вниз-вверх, чтобы ленивые блоки отрисовались
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)"); page.wait_for_timeout(800)
    page.evaluate("window.scrollTo(0, 0)"); page.wait_for_timeout(500)
    # загрузить все начертания проекта, чтобы зонды мерились нужным шрифтом
    page.evaluate("""(fams) => Promise.all(fams.flatMap(([l,f]) => [400,500,600].map(w => document.fonts.load(`${w} 40px ${f}`, '7 500 \u20BD \u2248'))))""", fams)
    woff = page.evaluate("performance.getEntriesByType('resource').map(e => e.name).filter(n => /\\.woff2?($|\\?)/.test(n))")
    faces = page.evaluate("[...document.fonts].map(f => [f.family, f.weight, f.status, f.unicodeRange])")
    marks = page.evaluate(MARK)
    probe = page.evaluate(PROBE, fams)
    used = {}
    if cdp_check:
        cdp = page.context.new_cdp_session(page)
        cdp.send("DOM.enable"); cdp.send("CSS.enable")
        root = cdp.send("DOM.getDocument", {"depth": -1})["root"]["nodeId"]
        ids = cdp.send("DOM.querySelectorAll", {"nodeId": root, "selector": "[data-fchk]"})["nodeIds"]
        for nid in ids:
            attrs = cdp.send("DOM.getAttributes", {"nodeId": nid})["attributes"]
            k = attrs[attrs.index("data-fchk") + 1]
            fonts = cdp.send("CSS.getPlatformFontsForNode", {"nodeId": nid})["fonts"]
            used[k] = [(f["familyName"], f.get("postScriptName", ""), f["glyphCount"], f["isCustomFont"]) for f in fonts]
    return woff, faces, marks, probe, used

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, user_agent=UA)
    pg = ctx.new_page()
    t = run(pg, TILDA, [["Vela", '"VelaSans"'], ["Onest", '"Onest"']], True)
    pg2 = ctx.new_page()
    l = run(pg2, LOCAL, [["Vela", '"Vela Sans"'], ["Onest", '"Onest"']], True)
    b.close()

json.dump({"tilda": t, "local": l}, open(r"D:\Проекты для клода\ПИМС\.tmp\fonts2\font_check.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tw, tf, tm, tp, tu = t
lw, lf, lm, lp, lu = l
print("TILDA woff2 loaded:"); [print("  ", u) for u in tw]
print("TILDA document.fonts (project):"); [print("  ", f) for f in tf if f[0].strip('"') in ("VelaSans", "Onest")]
print("PROBE '7 500 ₽ ≈' 40px  tilda vs local:")
for k in tp: print("  %-10s %9.3f %9.3f %s" % (k, tp[k], lp[k], "OK" if abs(tp[k] - lp[k]) < 0.01 else "DIFF"))
bad = []
for m in tm:
    fonts = tu.get(str(m["i"]), [])
    fb = [f for f in fonts if not f[3]]  # не свой (системный) шрифт = запасной
    if fb: bad.append((m, fonts))
print("TILDA elements with ₽/≈:", len(tm), " rendered glyphs with fallback:", len(bad))
for m, fonts in bad[:15]: print("  FALLBACK", m["text"][:50], m["fam"][:40], fonts)
# фонт, которым рисуются ₽-элементы (сводка)
summ = {}
for m in tm:
    for f in tu.get(str(m["i"]), []): summ[(f[0], f[1], f[3])] = summ.get((f[0], f[1], f[3]), 0) + f[2]
print("TILDA platform fonts used for ₽/≈ elements:", summ)
lsumm = {}
for m in lm:
    for f in lu.get(str(m["i"]), []): lsumm[(f[0], f[1], f[3])] = lsumm.get((f[0], f[1], f[3]), 0) + f[2]
print("LOCAL platform fonts used for ₽/≈ elements:", lsumm)
# сравнение ширин одинаковых видимых строк
lmap = {}
for m in lm:
    if m["visible"]: lmap.setdefault((m["text"], m["size"], m["weight"]), m["width"])
cmp_ok = cmp_bad = 0
for m in tm:
    if not m["visible"]: continue
    k = (m["text"], m["size"], m["weight"])
    if k in lmap:
        if abs(lmap[k] - m["width"]) < 0.05: cmp_ok += 1
        else:
            cmp_bad += 1; print("  WIDTH DIFF", k, "tilda", m["width"], "local", lmap[k])
print("visible ₽/≈ strings matched by text+size+weight: equal", cmp_ok, " different", cmp_bad)
for m in tm:
    if m["visible"] and "7 500 ₽" in m["text"]:
        print("  TILDA '7 500 ₽' element:", m["text"], m["size"], m["weight"], m["width"], "local:", lmap.get((m["text"], m["size"], m["weight"])))
