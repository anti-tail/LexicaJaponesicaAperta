"""廣瀬本の翻刻を吉村データの本文と並べ，校異の箇所に廣瀬本の字を加える"""
import difflib, re
from hirose_tei import load
# 翻刻と本文のあいだの字体だけの違い（別の字とみなさないもの）
SAME = [set(x) for x in ["往徃", "将將", "黒黑", "嶋島", "埼崎", "壮壯", "来來", "乱亂", "戀恋", "礒磯", "経經", "縁縁", "鷄鶏", "児兒", "尓爾", "勢勢", "弥彌", "祢禰", "寐寢", "篋篋", "氣気", "國国", "徹徹", "袂袂", "雖雖", "盖蓋", "益益", "塵塵", "無无", "萬万", "与與", "珠珠", "歸帰", "髪髮", "礼禮", "鴨鴨", "牟牟", "苅刈", "曽曾", "為爲", "渡渡", "靡靡", "騰騰", "滷潟", "淺浅", "廻迴", "涙淚", "聞聞", "巻卷", "圓円", "覆覆", "瀉潟"]]
NM = {}
for s in SAME:
    r = min(s)
    for c in s: NM[c] = r
def run(D, recs, find, kind):
    """D: 歌番号 → 翻刻．recs の箇所の並び（L）に書き足し，文字面 {記録番号: [原文, 訓, コマ]} を返す"""
    out, log = {}, []
    nm = lambda s: "".join(NM.get(c, c) for c in s)
    for n, d in sorted(D.items()):
        if not d["g"] or n > 4516: continue
        i = find(n); r = recs[i]; T = r[2]; H = re.sub("[ァ-ヶー]", "", "".join(d["g"]))
        idx, br = [], 0                                        # 空白と［一云…］を除いた位置
        for p, c in enumerate(T):
            if c == "[": br += 1
            if c not in " []" and not br: idx.append(p)
            if c == "]": br -= 1
        S = "".join(T[p] for p in idx)
        ops = difflib.SequenceMatcher(None, nm(S), nm(H), autojunk=False).get_opcodes()
        m0 = {}
        L = [l for l in r[4] if l[0] == 1 and not l[9] & 4]
        done = set()
        for t, a0, a1, b0, b1 in ops:
            if t == "equal":
                for l in L:
                    k = [q for q, p in enumerate(idx) if l[1] <= p < l[2]]
                    if k and a0 <= k[0] and k[-1] < a1 and id(l) not in done:
                        l[6].append(["m", "広", "", H[b0 + k[0] - a0:b0 + k[-1] - a0 + 1]]); done.add(id(l))
                    elif not k and l[1] == l[2] and id(l) not in done:          # 本文に字のない箇所
                        q = next((q for q, p in enumerate(idx) if p >= l[1]), len(idx))
                        if a0 < q < a1: l[6].append(["m", "広", "", ""]); done.add(id(l))
                continue
            p0 = idx[a0] if a0 < len(idx) else len(T); p1 = idx[a1 - 1] + 1 if a1 > a0 else p0; rd = H[b0:b1]
            hit = [l for l in L if l[1] < p1 and l[2] > p0 or l[1] == l[2] == p0 == p1]
            if len(hit) == 1 and (hit[0][1], hit[0][2]) == (p0, p1): hit[0][6].append(["m", "広", "", rd]); done.add(id(hit[0])); log.append((n, "既", S[a0:a1], rd)); continue
            if hit:
                lo, hi = min(l[1] for l in hit), max(l[2] for l in hit); log.append((n, "重", T[p0:p1], rd, [(l[3], l[4], T[l[1]:l[2]]) for l in hit]))
                if len(hit) == 1 and lo <= p0 and hi >= p1:       # 箇所の一部だけが違う
                    l = hit[0]; k = [q for q, p in enumerate(idx) if l[1] <= p < l[2]]
                    l[6].append(["m", "広", "", H[b0 - (a0 - k[0]):b1 + (k[-1] + 1 - a1)]]); done.add(id(l)); continue
                if len(hit) == 1 and p0 <= lo and hi <= p1:       # 違いの方が広い：箇所とは別に立てる
                    done.add(id(hit[0]))
            b = T[p0:p1]
            r[4].append([1, p0, p1, b, b, [], [["m", "広", "", rd]], kind(b.replace(" ", ""), rd), [], 32, ""]); log.append((n, "新", T[max(0, p0-3):p0] + "[" + b + "]" + T[p1:p1+3], rd))
        for l in L:
            if id(l) not in done: log.append((n, "未", l[3], l[4]))
        r[4].sort(key=lambda l: (l[0], l[1]) if l[0] >= 0 else (9, 0))
        out[i] = [H, "".join(d["k"]), d["p"], [[a[-4:], x, y] for a, x, y in d["c"]]]
    return out, log
