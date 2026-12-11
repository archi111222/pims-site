# Собирает набор знаков для урезания шрифтов: весь текст 4 страниц + tilda/blocks/*.html + базовые диапазоны.
import html, re, glob, os, json, unicodedata
ROOT = r"D:\Проекты для клода\ПИМС"
OUT = os.path.join(ROOT, ".tmp", "fonts2")
files = [os.path.join(ROOT, f) for f in ("index.html", "master-klassy.html", "arenda.html", "kontakty.html")]
files += sorted(glob.glob(os.path.join(ROOT, "tilda", "blocks", "*.html")))
chars = {}
def add(c, src):
    cp = ord(c)
    if cp < 0x20 or 0x7F <= cp <= 0x9F:
        return
    chars.setdefault(cp, set()).add(src)
for f in files:
    raw = open(f, encoding="utf-8").read()
    name = os.path.basename(f) if "blocks" not in f else "tilda/" + os.path.basename(f)
    # 1) все литеральные знаки файла, после раскрытия HTML-сущностей
    for c in html.unescape(raw):
        add(c, name)
    # 2) экранирование в скриптах: \uXXXX, \u{...}, \xXX
    for m in re.finditer(r"<script\b[^>]*>(.*?)</script>", raw, re.S | re.I):
        s = m.group(1)
        for h in re.findall(r"\\u([0-9a-fA-F]{4})", s): add(chr(int(h, 16)), name + ":js")
        for h in re.findall(r"\\u\{([0-9a-fA-F]{1,6})\}", s): add(chr(int(h, 16)), name + ":js")
        for h in re.findall(r"\\x([0-9a-fA-F]{2})", s): add(chr(int(h, 16)), name + ":js")
    # 3) экранирование в CSS: \XXXX (в <style> и style="")
    styles = re.findall(r"<style\b[^>]*>(.*?)</style>", raw, re.S | re.I) + re.findall(r'style="([^"]*)"', raw)
    for s in styles:
        for h in re.findall(r"\\([0-9a-fA-F]{1,6})", s):
            cp = int(h, 16)
            if cp <= 0x10FFFF: add(chr(cp), name + ":css")
site = set(chars)
base = set()
for a, b in ((0x20, 0x7E), (0xA0, 0xFF), (0x400, 0x45F), (0x2000, 0x206F), (0x2190, 0x2193)):
    base |= set(range(a, b + 1))
base |= {0x20BD, 0x2116, 0x2212, 0x2248, 0xD7}
# знаки, которые были в прежних файлах Тильды (латинский набор Google Fonts + Ґґ): не терять
base |= {0x131, 0x152, 0x153, 0x2BB, 0x2BC, 0x2C6, 0x2DA, 0x2DC, 0x490, 0x491, 0x20AC, 0x2122, 0x2215}
allcp = sorted(site | base)
open(os.path.join(OUT, "unicodes.txt"), "w", encoding="utf-8").write(",".join("U+%04X" % c for c in allcp))
json.dump({"site": sorted(site), "base": sorted(base), "all": allcp}, open(os.path.join(OUT, "chars.json"), "w"))
extra = sorted(c for c in site if c not in base)
print("files:", len(files), " site chars:", len(site), " base:", len(base), " all:", len(allcp))
print("site chars outside base ranges:", len(extra))
for c in extra:
    try: nm = unicodedata.name(chr(c))
    except ValueError: nm = "?"
    srcs = sorted(chars[c])
    print("U+%04X %s %s  <- %s" % (c, chr(c) if c > 0x20 else "", nm, ", ".join(srcs[:4]) + (" …" if len(srcs) > 4 else "")))
