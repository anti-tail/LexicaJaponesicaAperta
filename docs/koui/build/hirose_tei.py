"""廣瀬本万葉集の TEI 翻刻（関西大学 KU-ORCAS，CC BY 4.0．巻2 の 85〜140 番）を歌番号ごとの原文と訓にする．
<del>・<sic> は初めの字，<add>・<corr> は訂正，<note> は書き入れとして本文から除く"""
import re, sys, json
import xml.etree.ElementTree as ET
from pathlib import Path
N = "{http://www.tei-c.org/ns/1.0}"; X = "{http://www.w3.org/XML/1998/namespace}id"
def text(e, corr):
    out = e.text or ""
    for c in e:
        t = c.tag.replace(N, "")
        ty = c.get("type", "")
        if t == "note" or t == "seg" and ty == "rt": pass
        elif t == "subst" or t == "choice":
            a = "".join(text(x, corr) for x in c if x.tag[len(N):] in ("del", "sic")); b = "".join(text(x, corr) for x in c if x.tag[len(N):] in ("add", "corr"))
            corr.append((re.sub(r"\s", "", out), re.sub(r"\s", "", a), re.sub(r"\s", "", b))); out += a
        elif t == "add": corr.append((re.sub(r"\s", "", out), "", re.sub(r"\s", "", text(c, []))))
        else: out += text(c, corr)
        out += c.tail or ""
    return out
def load(p):
    R = ET.parse(p).getroot(); D = {}; page = None
    def walk(e):
        nonlocal page
        if e.tag == N + "pb" and e.get("facs"):
            m = re.search(r"%2F(\d{4})\.tif", e.get("facs")); page = int(m.group(1)) if m else page
        i = e.get(X) or ""
        m = re.match(r"manyo(kun)?(\d{4})", i)
        if m and e.tag in (N + "l", N + "ab", N + "lg") and not (e.tag == N + "lg" and e.find(N + "l") is not None):
            c = []; s = re.sub(r"\s", "", text(e, c)); d = D.setdefault(int(m.group(2)), {"g": [], "k": [], "c": [], "p": page})
            (d["k"] if m.group(1) or re.fullmatch(r"[ァ-ヶー〱〲ヽヾ、・]*", s) else d["g"]).append(s)
            if not m.group(1): d["c"] += c
        for x in e: walk(x)
    walk(R.find(N + "text"))
    return D
if __name__ == "__main__":
    D = load(sys.argv[1]); print(len(D), sorted(set(range(85, 141)) - set(D)))
    for n in sorted(D): print(n, D[n])
