#!/usr/bin/env python3
"""people.tsv（歌人の読みと生没年）→ koui/people.js

中西進『萬葉集歌人集成』（講談社，1990）のスキャンの見出しを OCR で拾い，読みは見出しの画像を目で読んで書き起こした．
没年・享年は略伝から読みと年だけを取り，文章は写していない．
"""
import json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = {}
for l in (HERE / "people.tsv").read_text(encoding="utf-8").split("\n"):
    if not l or l.startswith("#"):
        continue
    name, y, b, d, note = l.split("\t")
    full = re.sub(r"[\[\]]", "", y)
    short = re.sub(r"\[[^\]]*\]", "", y)
    assert re.fullmatch(r"[ぁ-ん]+", full), l
    assert not (b and d) or 0 < int(d) - int(b) < 100, l
    OUT[name] = [short, full if full != short else "", int(b) if b else 0, int(d) if d else 0, note]
(HERE.parent / "koui" / "people.js").write_text(
    "/* 歌人の読みと生没年：名 → [読み, 姓を含む読み, 生年, 没年, 注]．中西進『萬葉集歌人集成』（講談社，1990）による．build/people.tsv，build/build_people.py */\n"
    "window.JIKOU_PEOPLE=" + json.dumps(OUT, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print(len(OUT), "人．没年のあるもの", sum(1 for v in OUT.values() if v[3]))
