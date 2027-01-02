"""places.tsv（事項の地名と座標）と places_lex.tsv（ONCOJ の地名の見出しとの対応）から koui/places.js を作る．  python build_places.py <書き出し先>"""
import json, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
o = {}
for l in (HERE / "places.tsv").read_text(encoding="utf-8").splitlines():
    c = l.split("\t")
    if l.startswith("#") or len(c) < 6 or c[0] == "地名": continue
    o[c[0]] = [float(c[1]), float(c[2]), c[3], c[4], c[5] if len(c) > 6 and c[6] else ""]
lx = dict((c[0], c[2]) for l in (HERE / "places_lex.tsv").read_text(encoding="utf-8").splitlines() if not l.startswith(("#", "見出し番号")) for c in [l.split("\t")])
assert all(g in o for g in lx.values()), "places.tsv にない地名がある"
out = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "koui"
(out / "places.js").write_text("/* 事項の地名の座標．Wikidata（CC0）による．build/places.tsv から build_places.py で作る */\nwindow.JIKOU_GEO=" + json.dumps(o, ensure_ascii=False, separators=(",", ":")) + ";\n/* ONCOJ の地名の見出し → 上の地名．build/places_lex.tsv による */\nwindow.ONCOJ_PLACE=" + json.dumps(lx, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print(len(o), "地名", len(lx), "見出し")
