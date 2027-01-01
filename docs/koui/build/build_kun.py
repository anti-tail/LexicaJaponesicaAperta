#!/usr/bin/env python3
"""『万葉集テキストデータ』の訓読（漢字仮名まじり）を ONCOJ の語に対応づけて koui/kun.js を書き出す．
1. 訓読と仮名を合わせ，漢字ごとの読みを決める（漢字の読みの頻度はデータから繰り返し推定する）
2. 仮名と ONCOJ の語形を音節ごとに合わせる
3. 1 と 2 から，ONCOJ の語ごとに訓読の字の範囲を出す
入力：koui_build/oncoj_kun.json（言島の build_corpus_search.py が書く．歌ごとの番号・句の対応・語形）"""
import json, math, re, sys
from collections import Counter, defaultdict
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent.parent
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE.parent / "koui"

R = {}
for row, c in (("あいうえお", ""), ("かきくけこ", "k"), ("がぎぐげご", "g"), ("さしすせそ", "s"), ("ざじずぜぞ", "z"), ("たちつてと", "t"), ("だぢづでど", "d"),
               ("なにぬねの", "n"), ("はひふへほ", "p"), ("ばびぶべぼ", "b"), ("ぱぴぷぺぽ", "p"), ("まみむめも", "m"), ("らりるれろ", "r")):
    for k, v in zip(row, "aiueo"): R[k] = c + v
R.update({"や": "ya", "ゆ": "yu", "よ": "yo", "わ": "wa", "ゐ": "wi", "ゑ": "we", "を": "wo", "ん": "mu", "ゃ": "ya", "ゅ": "yu", "ょ": "yo", "っ": "tu"})
VO = {"g": "k", "z": "s", "d": "t", "b": "p"}
hira = lambda s: "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in s)
isk = lambda c: c in R
SKIP = set(" 　[]・，．、。「」（）()<>")

def subc(a, b):
    """音節どうしの違いの大きさ"""
    if a == b: return 0
    ca, va, cb, vb = a[:-1], a[-1], b[:-1], b[-1]
    if va == vb: return .15 if VO.get(ca, ca) == VO.get(cb, cb) or {ca, cb} <= {"", "y", "w", "p"} else .7
    return .8 if ca == cb else 1.3

# ---------- 1. 訓読と仮名
def reading_align(kun, kana, P, n_char, bd=()):
    """kun の字ごとに kana の範囲 (a, b) を返す．bd は ONCOJ の語の切れ目で，漢字の読みがまたぐと費用を足す"""
    K, n, m = [hira(c) for c in kun], len(kun), len(kana)
    INF = 1e9; best = [[INF] * (m + 1) for _ in range(n + 1)]; bk = [[0] * (m + 1) for _ in range(n + 1)]; best[0][0] = 0
    for i in range(n):
        c, row, nx = K[i], best[i], best[i + 1]
        lo, hi = max(0, int(i * m / n) - 40), min(m, int(i * m / n) + 60)
        for j in range(lo, hi + 1):
            v = row[j]
            if v >= INF: continue
            if c in SKIP:
                if v < nx[j]: nx[j], bk[i + 1][j] = v, 0
                continue
            if isk(c):
                if j < m:
                    w = v + 4 * subc(R[c], R.get(kana[j], "?a"))
                    if w < nx[j + 1]: nx[j + 1], bk[i + 1][j + 1] = w, 1
                if v + 5 < nx[j]: nx[j], bk[i + 1][j] = v + 5, 0
                if j + 1 < m and v + 5 < nx[j + 2]: nx[j + 2], bk[i + 1][j + 2] = v + 5, 2
            else:
                for L in range(0, min(7, m - j + 1)):
                    r = kana[j:j + L]; p = P.get(c, {}).get(r, 0)
                    w = v - math.log((p + .25 * PRI[L]) / (n_char.get(c, 0) + .25)) + (3.5 if L > 1 and any(x in bd for x in range(j + 1, j + L)) else 0)
                    if w < nx[j + L]: nx[j + L], bk[i + 1][j + L] = w, L
    sp, j = [], m
    if best[n][m] >= INF: return None, INF
    for i in range(n, 0, -1): L = bk[i][j]; sp.append((j - L, j)); j -= L
    return sp[::-1], best[n][m]
PRI = [.004, .25, .5, .2, .04, .004, .001]

# ---------- 2. 仮名と ONCOJ の語形
def moras(toks):
    """語形の列 → [(音節, 語の番号の集まり)]．甲乙は区別しない"""
    out, c, own = [], "", []
    for k, f in enumerate(toks):
        for ch in re.sub(r"[^a-z]", "", f.lower()):
            own.append(k)
            if ch in "aiueo":
                x = c + ch
                if len(x) == 3 and x[1] in "wy": x = x[0] + x[2]
                if x == "ye": x = "e"
                out.append((x, sorted(set(own)))); c, own = "", []
            else: c += ch
    return out
def edit(A, B):
    """A（ONCOJ）と B（仮名）の対応：A の番号 → B の番号（なければ -1），費用"""
    n, m = len(A), len(B); D = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1): D[i][0] = i * .9
    for j in range(1, m + 1): D[0][j] = j * .9
    for i in range(1, n + 1):
        for j in range(1, m + 1): D[i][j] = min(D[i-1][j-1] + subc(A[i-1], B[j-1]), D[i-1][j] + .9, D[i][j-1] + .9)
    i, j, M = n, m, [-1] * n
    while i and j:
        if abs(D[i][j] - D[i-1][j-1] - subc(A[i-1], B[j-1])) < 1e-9: M[i-1] = j - 1; i -= 1; j -= 1
        elif abs(D[i][j] - D[i-1][j] - .9) < 1e-9: i -= 1
        else: j -= 1
    return M, D[n][m]

def main():
    sys.path.insert(0, str(HERE)); import build_koui as bk
    recs = bk_recs(bk)
    on = json.loads((HERE / "oncoj_kun.json").read_text(encoding="utf-8"))
    used = sorted({v[0] for v in on.values()})
    src = {}
    for y in used:
        kun, kana = recs[y]; kana = hira(kana)
        src[y] = (kun, "".join(c for c in kana if isk(c)), kana)
    P, N, al, bd = {}, {}, {}, {}; C = defaultdict(lambda: defaultdict(set))
    def learn(its):
        nonlocal P, N, C
        for it in range(its):
            cnt, tot, ctx = defaultdict(Counter), Counter(), defaultdict(lambda: defaultdict(set)); cost = 0
            for y, (kun, kn, _) in src.items():
                sp, w = reading_align(kun, kn, P, N, bd.get(y, ())); al[y] = sp; cost += min(w, 200)
                if sp and w / max(1, len(kn)) < .9:
                    kj = [c not in SKIP and not isk(hira(c)) for c in kun] + [False]
                    for i, (c, (a, b)) in enumerate(zip(kun, sp)):
                        if kj[i] and b > a: cnt[c][kn[a:b]] += 1; tot[c] += 1; ctx[c][kn[a:b]].add((kun[i-1] if i and kj[i-1] else "", kun[i+1] if kj[i+1] else ""))
            P, N, C = cnt, tot, ctx; print("読みの推定", it + 1, round(cost), flush=True)
    learn(5); st, out, rep, qual, rgs = match(recs, on, src, al)
    for tid, (y, q, rng, _) in rgs.items():
        if q > .8: bd.setdefault(y, set()).update(x for r in rng if r for x in r)
    P, N = {}, {}; learn(6); st, out, rep, qual, rgs = match(recs, on, src, al)
    write(src, al, out, P, C, st, rep, qual)

def match(recs, on, src, al):
    st = Counter(); out = {}; rep = []; qual = []; rgs = {}
    for tid, (y, ya, segs) in on.items():
        kun, kn, raw = src[y]; sp = al[y]
        if not sp: st["訓読と仮名が合わない"] += 1; continue
        # 仮名の句：原文の句の番号 j → kn の範囲
        ku = kana_ranges(recs, y, raw)
        toks = [t for s in segs for t in s]; owner = []; kk = []
        if ku:
            js = sorted({j for _, j in ya if j in ku}, key=lambda j: ku[j][0])
            kk = [p for j in js for p in range(*ku[j])]
        if not kk or len(kk) < .5 * sum(len(moras(s)) for s in segs): kk = list(range(len(kn)))
        def span(M, A, kk, rng, base=0):
            for (_, ks), m in zip(A, M):
                if m < 0: continue
                for k in ks: a = kk[m]; r = rng[base + k]; rng[base + k] = (min(r[0], a), max(r[1], a + 1)) if r else (a, a + 1)
        A = moras(toks); M, cst = edit([a for a, _ in A], [R[kn[p]] for p in kk]); rng = [None] * len(toks); span(M, A, kk, rng)
        if cst > .12 * len(A):   # 異伝などで合いにくい歌は，句ごとに仮名の句を選びなおす
            ph, p = [], 0
            for w in raw.split(): n = sum(isk(c) for c in w); ph += [(p, p + n)] if n else []; p += n
            to = dict((a, b) for a, b in ya); rg2 = [None] * len(toks); tc = 0; base = 0; last = 0
            for si, sg in enumerate(segs):
                B = moras(sg); best = None
                for h, (a, b) in enumerate(ph):
                    m2, c2 = edit([x for x, _ in B], [R[c] for c in kn[a:b]]); near = 0 if ku.get(to.get(si)) == (a, b) else .3 + .02 * abs(h - last)
                    if best is None or c2 + near < best[0]: best = (c2 + near, c2, m2, (a, b), h)
                if best and best[1] <= .45 * max(1, len(B)): span(best[2], B, list(range(*best[3])), rg2, base); tc += best[1]; last = best[4] + 1
                else: tc += .9 * len(B)
                base += len(sg)
            if tc < cst: cst, rng = tc, rg2
        q = 1 - cst / max(1, len(A)); qual.append(q)
        rgs[tid] = (y, 1 - cst / max(1, len(A)), rng, None)
        # 字の範囲へ
        res = []
        for k, r in enumerate(rng):
            if not r: res.append(None); st["語：対応なし"] += 1; continue
            cs = [i for i, (a, b) in enumerate(sp) if a < r[1] and b > r[0] and b > a]
            if not cs: res.append(None); st["語：対応なし"] += 1; continue
            res.append((cs[0], cs[-1] + 1))
            exact = sp[cs[0]][0] >= r[0] and sp[cs[-1]][1] <= r[1]
            st["語：字の切れ目と一致" if exact else "語：漢字の途中で切れる"] += 1
        st["歌"] += 1; st["歌：音節が九割以上一致" if q >= .9 else "歌：七割以上" if q >= .7 else "歌：七割未満"] += 1
        if q < .7: rep.append((round(q, 2), tid, kun, " ".join(toks)))
        out[tid] = (y, q, res)
    return st, out, rep, qual, rgs

def write(src, al, out, P, C, st, rep, qual):
    # 訓読とふりがなは記録ごと，語の範囲は歌ごと
    ys = sorted({v[0] for v in out.values()}); ix = {y: i for i, y in enumerate(ys)}; K = []
    for y in ys:
        kun, kn, _ = src[y]; rb = []; sp = al[y]; i = 0
        while i < len(kun):
            if kun[i] in SKIP or isk(hira(kun[i])): i += 1; continue
            e = i + 1
            # 続く漢字は，読みの切れ目の確かなところで分ける
            while e < len(kun) and kun[e] not in SKIP and not isk(hira(kun[e])) and (not sure(P, C, kun[e-1], kn[slice(*sp[e-1])]) or not sure(P, C, kun[e], kn[slice(*sp[e])])): e += 1
            rb += [i, e - i, kn[sp[i][0]:sp[e-1][1]]]; i = e
        K.append([kun, rb])
    T = {t: [ix[y], [x for r in res for x in ((r[0], r[1] - r[0]) if r else (-1, 0))]] + ([1] if q < .7 else []) for t, (y, q, res) in out.items()}
    js = "/* 『万葉集テキストデータ』の訓読と，ONCOJ の語との対応 */\nwindow.KOUI_KUN=" + json.dumps({"y": ys, "k": K, "t": T}, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (OUT / "kun.js").write_text(js, encoding="utf-8")
    lines = [f"{k}\t{v}" for k, v in sorted(st.items())] + [f"音節の一致の平均\t{sum(qual)/len(qual):.3f}", "", "# 合い方の悪い歌"] + ["\t".join(map(str, r)) for r in sorted(rep)]
    (HERE / "kun_report.txt").write_text("\n".join(lines) + "\n", encoding="utf-8"); print("\n".join(lines[:14])); print(len(js))

def sure(P, C, c, r):
    """その字だけの読みと言えるか：違う字と並ぶ例がいくつもあり，まれな読みでない"""
    n = sum(P.get(c, {}).values()); x = C[c][r] if r else ()
    return bool(r and n) and P[c][r] / n >= .08 and (("", "") in x or len({a for a, _ in x}) >= 3 or len({b for _, b in x}) >= 3)
def bk_recs(bk):
    """記録ごとの (訓読, 仮名)．外字は Unicode の字に直す"""
    import csv
    d = bk.SRC; g = {}
    gt = d / "外字対応表.txt"
    for line in gt.read_text(encoding="utf-8-sig").splitlines():
        m = re.match(r"^\s*([Ａ-Ｚａ-ｚ０-９])\s*→\s*(\S+)\s*$", line)
        if m: g[m.group(1)] = m.group(2)
    fix = lambda x: bk.pua("".join(g.get(c, c) for c in (x if x != "なし" else "")))
    R_ = [r for r in csv.reader((d / "manyou_data_utf8.txt").open(encoding="utf-8-sig", newline="")) if len(r) == 9]
    bk_recs.gen = [fix(r[2]) for r in R_]
    return [(fix(r[3]), fix(r[4])) for r in R_]
def groups(toks, gen):
    """句を，本文の続きと異伝（[ ] の中）の組に分ける．原文の異伝の頭の「或云」などは除く"""
    out, br = [], False
    for j, s in enumerate(toks):
        o = s.startswith("[")
        if o: br = True; out.append([True, []]); s = s[1:]
        elif not br and (not out or out[-1][0]): out.append([False, []])
        c = "]" in s; s = s.replace("]", "")
        if s and not (gen and o and re.match(r"(或|一)\S*云", s) and len(s) <= 4): out[-1][1].append(j)
        if c: br = False
    return out
def kana_ranges(recs, y, raw):
    """原文の句の番号 → 仮名（読みの字だけをつないだもの）の範囲"""
    gen = bk_recs.gen[y].split(); ka = raw.split(); pos, p = [], 0
    for k in ka: n = sum(isk(c) for c in k); pos.append((p, p + n)); p += n
    G, K = groups(gen, True), groups(ka, False); out = {}
    if len(G) != len(K): return {}
    for g, k in zip(G, K):
        if len(g[1]) != len(k[1]): return {}
        for a, b in zip(g[1], k[1]): out[a] = pos[b]
    return out
if __name__ == "__main__": main()
