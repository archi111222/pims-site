# Делает 5 урезанных woff2 для Тильды: VelaSans 500/600 (из исходников Артура), Onest 400/500/600 (из вариативного TTF Google Fonts),
# урезка fontTools.subset до набора из chars.json + tnum; проверка cmap.
import json, os, sys, hashlib, unicodedata
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

OUT = r"D:\Проекты для клода\ПИМС\.tmp\fonts2"
SRC = r"D:\Проекты\Пимс\Шрифты для Тильды"
want = json.load(open(os.path.join(OUT, "chars.json")))["all"]
site = set(json.load(open(os.path.join(OUT, "chars.json")))["site"])

# 1) Onest: статические начертания из вариативного
var_path = os.path.join(OUT, "Onest[wght].ttf")
sources = {}
for w in (400, 500, 600):
    vf = TTFont(var_path)
    st = instancer.instantiateVariableFont(vf, {"wght": w}, updateFontNames=False)
    p = os.path.join(OUT, "Onest-%d-full.ttf" % w)
    st.save(p)
    sources["Onest-%d" % w] = p
sources["VelaSans-Medium"] = os.path.join(SRC, "VelaSans-Medium.woff2")
sources["VelaSans-SemiBold"] = os.path.join(SRC, "VelaSans-SemiBold.woff2")

def name(c):
    try: return unicodedata.name(chr(c))
    except ValueError: return "?"

report = {}
for key, src in sources.items():
    full = TTFont(src)
    full_cmap = set(full.getBestCmap())
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = list(opts.layout_features) + ["tnum"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.glyph_names = False
    opts.hinting = True
    f = TTFont(src)
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=want)
    sub.subset(f)
    dst = os.path.join(OUT, key + ".woff2")
    subset.save_font(f, dst, opts)
    got = set(TTFont(dst).getBestCmap())
    in_src = [c for c in want if c in full_cmap]
    lost = [c for c in in_src if c not in got]
    absent = [c for c in want if c not in full_cmap]
    gsub_feats = set()
    t = TTFont(dst)
    if "GSUB" in t:
        gsub_feats = {fr.FeatureTag for fr in t["GSUB"].table.FeatureList.FeatureRecord}
    sha = hashlib.sha256(open(dst, "rb").read()).hexdigest()
    report[key] = {"file": dst, "size": os.path.getsize(dst), "sha256": sha, "wanted": len(want),
                   "in_source": len(in_src), "lost": lost, "absent": absent,
                   "absent_site": [c for c in absent if c in site], "tnum": "tnum" in gsub_feats,
                   "has_20BD": 0x20BD in got, "has_2248": 0x2248 in got}
    print("%-18s %6d B  want %d  in source %d  lost %d  absent %d (on site %d)  tnum %s  ₽ %s  ≈ %s  sha %s" % (
        key, report[key]["size"], len(want), len(in_src), len(lost), len(absent), len(report[key]["absent_site"]),
        report[key]["tnum"], report[key]["has_20BD"], report[key]["has_2248"], sha[:12]))
    if absent:
        print("   absent in source:", " ".join("U+%04X%s" % (c, "*" if c in site else "") for c in absent))
json.dump(report, open(os.path.join(OUT, "report.json"), "w"), indent=1)
if any(r["lost"] for r in report.values()):
    sys.exit("ERROR: subset lost chars present in source")
