"""校異の表を歌の本文の位置に結びつけ，校本萬葉集のコマの見当を付けて koui/data.js に書く．
使い方: python build_koui.py [Japonesica のフォルダ]
"""
import csv, json, re, sys, unicodedata
from collections import Counter, defaultdict
from pathlib import Path
import parse_koui as P
import hz_align

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent.parent
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE.parent / "koui"
SRC = ROOT / "40_reference/万葉集_吉村誠/manyou_data2019"
UTA = set("歌謌哥")

def gfix(s, g):
    return "".join(g.get(c, c) for c in s)

def part(s):
    """印 <> を外した本文と，印の位置の一覧．（…）で引き継がれた題詞・左注の中は対象外"""
    out, marks, own, i, depth, st = [], [], [], 0, 0, None
    for ch in s:
        if ch in "（(": depth += 1
        if ch == "<": st = len(out); continue
        if ch == ">":
            if st is not None and depth == 0: marks.append((st, len(out)))
            st = None; continue
        out.append(ch); own.append(depth == 0)
        if ch in "）)": depth = max(0, depth - 1)
    return "".join(out), marks, own

# M000000 の外字は本文の中で一字として扱えるよう，私用領域に置き換えておく
# 外字（今昔文字鏡の番号）→ 同じ字形の Unicode の字．画像と漢字構成記述（cjkvi-ids）で確かめた
GA = {"M065018":"仾","M072140":"𠮧","M065120":"𡢳","M016752":"毗","M057174":"祜","M065167":"𪫧","M042492":"霺","M027978":"縵","M012808":"擎","M007421":"㝵","M067613":"𮦛","M015427":"樑","M000685":"俓",
      "M022109":"𤵜","M007161":"𡨃","M008356":"㟴","M065214":"𣋠","M015111":"楉","M031165":"䓗","M031968":"蕙","M032224":"藂","M030415":"舼","M067618":"𬦸","M065593":"𮏽","M027929":"縿","M050781":"𭞅","M058529":"蟵","M044785":"𩣭",
      "M027767":"𦃓","M065576":"𫈇","M065433":"𪾧","M023788":"矌","M067624":"䘖","M037442":"跉","M037368":"䟓","M010428":"怋"}
# 同じ字形が見つからず，通用の字で代えたもの．M067614（衤＋呆）と M006665（女＋嘆の右）は決められず，M067616（雨＋徽）は 霺 との異同が問題になる箇所（3.429）なので，外字のまま
GN = {"M067611":"缻","M029441":"胷","M067609":"垣","M013787":"昃","M050766":"幹","M003720":"哂","M067612":"霢","M067621":"蒭"}
PUA = {}
def pua(s):
    s = re.sub(r"&(M\d+);", lambda m: GA.get(m.group(1)) or GN.get(m.group(1)) or m.group(0), s)
    def f(m):
        PUA.setdefault(m.group(1), chr(0xE000 + len(PUA))); return PUA[m.group(1)]
    return re.sub(r"&(M\d+);", f, s)

EQ = {"雑":"雜","宝":"寶","雁":"鴈","勝":"勝","哥":"歌","謌":"歌"}
PAT = lambda b: " ?".join("[" + c + EQ[c] + "]" if c in EQ else re.escape(c) for c in b)

def place(texts, its):
    """texts: [(本文, 印, own)…]（題詞・原文・左注）．項目ごとに (部, 始, 終, 確か) を返す"""
    slots = []                                     # 順に並べた印
    for pi, (t, M, own) in enumerate(texts):
        for a, b in M: slots.append((pi, a, b, t[a:b].replace(" ", "").strip("[]")))
    N, K = len(its), len(slots)
    eq = lambda it, s: it["b"].replace(" ", "") == s[3]
    arrow = lambda it: it["a"] is not None or "->" in it["raw"]
    # 印と項目の単調な対応（LCS）．矢印のある項目を優先し，矢印のない項目も印に対応できる
    S = [[0] * (K + 1) for _ in range(N + 1)]
    for i in range(N - 1, -1, -1):
        for j in range(K - 1, -1, -1):
            S[i][j] = max(S[i+1][j], S[i][j+1], S[i+1][j+1] + (10 if arrow(its[i]) else 1) if eq(its[i], slots[j]) else 0)
    pos, i, j, used = [None] * N, 0, 0, set()
    while i < N and j < K:
        v = (10 if arrow(its[i]) else 1)
        if eq(its[i], slots[j]) and S[i][j] == S[i+1][j+1] + v: pos[i] = (*slots[j][:3], 2); used.add(j); i += 1; j += 1
        elif S[i][j] == S[i+1][j]: i += 1
        else: j += 1
    # 対応のない項目と印が，同じ区間に同じ数だけ残れば，順に対応させる（印の字と項目の字が食い違う箇所）
    mism = []
    ia = [k for k in range(N) if pos[k]]; lo = [(-1, -1)] + [(k, next(q for q in sorted(used) if slots[q][:3] == pos[k][:3] )) for k in ia] + [(N, K)]
    for (i0, j0), (i1, j1) in zip(lo, lo[1:]):
        ii = [k for k in range(i0 + 1, i1) if arrow(its[k])]; jj = [q for q in range(j0 + 1, j1)]
        if ii and len(ii) == len(jj):
            for k, q in zip(ii, jj):
                pi, x, y, c = slots[q]; b = its[k]["b"]; o = b.find(c)
                if o >= 0 and texts[pi][0][x-o:x-o+len(b)] == b: pos[k] = (pi, x-o, x-o+len(b), 2)
                else: pos[k] = (pi, x, y, 1); mism.append((its[k]["raw"], c))
                used.add(q)
    # 矢印のない項目：前後の位置のあいだで本文の字を探す
    key = lambda p: (p[0], p[1])
    k = 0
    while k < N:
        if pos[k]: k += 1; continue
        e = k
        while e < N and not pos[e]: e += 1
        run = list(range(k, e))
        L = pos[k-1] if k else (0, -1, 0); H = pos[e] if e < N else (len(texts), 0, 0)
        cand = []
        for q in run:
            b, c = its[q]["b"], []
            if b:
                for pi, (t, M, own) in enumerate(texts):
                    for m in re.finditer("(?=" + PAT(b) + ")", t):
                        m2 = re.compile(PAT(b)).match(t, m.start()); s0, s1 = m2.start(), m2.end()
                        if not own[s0]: continue
                        if (pi, s0) >= (L[0], max(L[2], L[1])) and (pi, s1) <= (H[0], H[1]) or (pi, s0) >= (L[0], max(L[2], L[1])) and pi < H[0]: c.append((pi, s0, s1))
            cand.append(c)
        # 単調な割り当ての数え上げ（上限つき）．候補のない項目は飛ばす
        have = [n for n in range(len(run)) if cand[n]]
        sols = []
        def rec(n, last, acc):
            if len(sols) > 400: return
            if n == len(have): sols.append(list(acc)); return
            for c in cand[have[n]]:
                if c[:2] >= last: rec(n + 1, (c[0], c[2]), acc + [c])
        if have: rec(0, (-1, -1), [])
        if sols:
            for h, n in enumerate(have):
                q = run[n]; opts = {s[h] for s in sols}
                # 題詞・左注の「歌」で候補がいくつもあるときは位置未確定とし，仮に最後のものに置く
                if len(opts) > 1 and set(its[q]["b"]) & UTA: pos[q] = (*max(opts), 0)
                else: pos[q] = (*min(opts), 2 if len(opts) == 1 else 0)
        else:
            for n in have:
                if len(set(cand[n])) == 1: pos[run[n]] = (*cand[n][0], 1)
        k = e
    for k in range(N):                              # 順序が前後している項目：同じ字の，まだ使っていない印
        if not pos[k] and arrow(its[k]):
            q = next((q for q in range(K) if q not in used and eq(its[k], slots[q])), None)
            if q is not None: pos[k] = (*slots[q][:3], 1); used.add(q)
    return pos, mism, [s for q, s in enumerate(slots) if q not in used and not any(p and p[:3] == s[:3] for p in pos)]

def kind(a, b):
    if a == b: return ""
    if not a or not b: return "有無"
    if set(a) <= UTA and set(b) <= UTA or len(a) == len(b) and all(x == y or {x, y} <= UTA for x, y in zip(a, b)): return "歌"
    if sorted(a) == sorted(b): return "顛倒"
    if len(a) == len(b): return "字"
    if (a in b or b in a): return "有無"
    return "ほか"

def nishi(p):
    """底本（西本願寺本）の字：(初めの字, 書き入れ・訂正 [(注記, 字)], 初めの字がわかるか)"""
    W = [w for w in p["w"] if w[0] == "m" and w[1] == "西"]
    corr = [(w[2], w[3]) for w in W if w[2]]
    plain = [w[3] for w in W if not w[2]]
    if p["a"] is not None: return p["a"], corr, not any(r == p["a"] for _, r in corr)
    if plain: return plain[0], corr, True
    lost = any(r == p["b"] for _, r in corr)        # 訂正した字だけが記され，もとの字が読めない
    return p["b"], corr, not lost

# ---------------------------------------------------------------- 校本萬葉集のコマ（国立国会図書館デジタルコレクション，図書館・個人送信）
# 巻の始まりは目次から（巻10 だけは目次がないので，1925 年版の巻9 の丁数から）
KB = {"ed": [["増補版（1979–80 年，岩波書店）", {1:[12451971,5,127],2:[12451971,130,282],3:[12451972,5,184],4:[12451972,185,339],5:[12451973,5,114],6:[12451973,115,251],7:[12451974,5,140],8:[12451974,141,273],9:[12451975,5,118],10:[12451975,119,299],11:[12451976,5,164],12:[12451976,165,286],13:[12451976,287,377],14:[12451977,5,81],15:[12451977,82,153],16:[12451977,154,230],17:[12451977,231,341],18:[12451978,5,81],19:[12451978,82,193],20:[12451978,194,340]}],
             ["新増補（1980–81 年，岩波書店）", {1:[12451980,41,90],2:[12451980,91,158],3:[12451980,159,249],4:[12451981,5,88],5:[12451981,89,156],6:[12451982,5,73],7:[12451982,74,143],8:[12451982,144,220],9:[12451983,5,61],10:[12451983,62,151],11:[12451983,152,236],12:[12451984,5,68],13:[12451984,69,112],14:[12451984,113,154],15:[12451984,155,199],16:[12451984,200,244],17:[12451985,5,64],18:[12451985,65,107],19:[12451985,108,164],20:[12451985,165,239]}]]}

# 巻の区切りが目次から取れない版．冊ごとに (pid, 始まりのコマ, 終わりのコマ, [巻…])．巻の中は歌の長さ，巻の大きさは SZ（広瀬本の原本の見開き数）で割りふる
SZ = {1:35,2:51,3:70,4:74,5:48,6:53,7:46,8:68,9:45,10:31,11:77,12:59,13:38,14:56,15:58,16:31,17:57,18:42,19:43,20:69}
ROUGH = [["追補（1994 年，岩波書店）", [[13435780, 8, 425, list(range(1, 21))]], 0],
         ["別冊 広瀬本の影印（1994 年，岩波書店）", [[13441519, 8, 341, [1, 2, 3, 4, 5, 6]], [13440766, 7, 333, [7, 8, 9, 10, 11, 12]], [13440668, 6, 394, [13, 14, 15, 16, 17, 18, 19, 20]]], 1]]
# 広瀬本の原本（関西大学デジタルアーカイブ，パブリックドメイン）．(巻, 始めの歌, 終わりの歌, 冊, 始まりのコマ, 終わりのコマ)．
# 第2冊は巻3前半・巻4後半・巻4前半・巻3後半の順に綴じられ，第5冊は巻10 の後ろを欠いて巻17 の終わりが入り，第10冊は巻20・巻19 の順．境目は画像で確かめた
HB = [210464810,210464828,210464836,210464844,210464852,210464861,210464879,210464887,210464895,210464909]
HSEG = [(1,1,84,1,9,36),(2,85,140,1,44,60),(2,141,234,1,61,87),(3,235,376,2,14,43),(4,520,792,2,43,96),(4,484,519,2,108,116),(3,377,483,2,116,143),(5,793,906,3,5,49),(6,907,1067,3,58,101),(7,1068,1417,4,4,47),(8,1418,1663,4,62,115),
        (9,1664,1811,5,8,46),(10,1812,1976,5,52,78),(17,4004,4031,5,78,91),(11,2351,2840,6,2,78),(12,2841,3220,6,78,136),(13,3221,3347,7,2,39),(14,3348,3577,7,41,95),(15,3578,3785,8,6,59),(16,3786,3889,8,60,90),(17,3890,4003,9,2,45),(18,4032,4138,9,45,87),(20,4293,4516,10,2,70),(19,4139,4292,10,71,113)]

# 写本の影印（国立国会図書館デジタルコレクション．2027-01-01 に公開区分を確認）．o 公開，s 図書館・個人送信，n 館内
NISHI = [13445845,13445317,13444444,13445731,13463879,13445728,13444730,13446335,13446025,13444148,13445925,13443845,13443841,13444042,13444819,13445392,13446208,13445523,13445813,13443732]
KISHU = [(1142998,46),(1143004,56),(1143015,76),(1143026,90),(1143032,53),(1143039,61),(1143049,52),(1143061,84),(1143069,46),(1143085,74),(1143095,50),(1143102,44),(1143109,44),(1143116,49),(1143121,53),(1143124,38),(1143131,69),(1143134,47),(1143141,57),(1143150,92)]
WL = [["紀", "紀州本万葉集（後藤安報恩会，1941 年）", "o", {v + 1: [p, 4, n - 3] for v, (p, n) in enumerate(KISHU)}, []],
      ["西", "西本願寺本万葉集（主婦の友社，1993–96 年）", "n", {v + 1: [p] for v, p in enumerate(NISHI)}, []],
      ["元", "元暦校本万葉集（晩翠軒，1922 年）", "o", {4: [1185464], 9: [1185469]}, [["巻13・14 上", 1185475], ["巻13・14 下", 1185477]]],
      ["元", "元暦校本万葉集（勉誠社，1986 年）", "s", {v: [p] for p, vs in ((12452091, (1, 2, 4, 6)), (12452092, (7, 9, 10)), (12452093, (11, 12, 13, 14)), (12452094, (17, 18, 19, 20))) for v in vs}, []],
      ["類", "類聚古集（煥文堂，1913–14 年）", "o", {}, [["第1", 1262900], ["第2", 1262904], ["第3", 1262917], ["第4", 1262920], ["第5", 1262934], ["第6", 1262938], ["第7", 1262942], ["第8", 1262949], ["第11", 1262954], ["第12", 1262965]]],
      ["古", "古葉略類聚鈔（佐佐木信綱，1923 年）", "o", {}, [["巻第8", 1245467], ["巻第9", 1245471], ["巻第10", 1245474], ["巻第12", 1245476], ["巻名未詳", 1245479]]],
      ["金", "金沢本万葉集（佐佐木信綱，1924 年）", "o", {}, [["正巻", 1245962]]],
      ["壬", "伝壬生隆祐筆本万葉集（竹柏会，1941 年）", "o", {}, [["全", 1141570]]],
      ["尼", "尼崎本万葉集（貴重図書影本刊行会，1932 年）", "s", {16: [3439771]}, []]]
# 国書データベース（k＋書誌ID）．2027-01-01 に書誌と画像を確かめた．巻の境は画像の番号（京大本）と表紙の画像（寛永版本）から取った
KYO = [1,35,78,129,178,218,261,294,344,378,428,469,501,536,573,614,646,696,735,780,850]
KAN = [1,39,87,153,215,258,308,353,415,454,520,572,617,655,694,736,770,824,865,916,989]
WL += [["京", "京大本（曼殊院旧蔵，京都大学附属図書館）", "o", {v: ["k100385596", KYO[v-1] + 1, KYO[v] - 2] for v in range(1, 21)}, []],
       ["尼", "尼崎本（京都大学附属図書館）", "o", {16: ["k100385223"]}, []],
       ["寛", "寛永二十年版本（国文学研究資料館）", "o", {v: ["k200001729", KAN[v-1] + 1, KAN[v] - 2] for v in range(1, 21)}, []],
       ["類", "類聚古集の後代の写本（宮内庁書陵部，15 冊）", "o", {}, [["全", "k100375503"]]],
       ["古", "古葉略類聚鈔（宮内庁書陵部，5 冊）", "o", {}, [["全", "k100350169"]]],
       ["春", "春日本断簡（国文学研究資料館，春日懐紙の紙背）", "o", {}, [["99-87", "k200007743"], ["99-183", "k200019975"], ["99-196", "k200021062"]]]]
# 歌のわかる断簡：略号，名，歌番号の初めと終わり，書誌ID，コマ
FG = [["元", "元暦校本断簡（石水博物館）", 1865, 1866, "k300128542", 1], ["尼", "尼崎切（国文学研究資料館）", 2938, 2940, "k200017724", 2], ["春", "春日本断簡（関西大学図書館）", 4288, 4291, "k100252165", 1],
      ["", "柘枝切（国文学研究資料館）", 265, 267, "k200022522", 1], ["", "栂きれ（国文学研究資料館）", 1215, 1216, "k200036539", 1], ["", "紺紙金泥の断簡（国文学研究資料館）", 1963, 1964, "k200035776", 1]]
HK = ["k300153435", [0, 96, 241, 344, 461, 553, 692, 791, 883, 972]]   # 広瀬本：国書データベースでの各冊の初めまでのコマ数．第5冊だけ途中で 1 コマずつ二度ずれる（lib.js の hzK）

def spread(ws, pts, mok):
    """歌の長さに応じて巻の中のコマを割りふる．pts は (歌番号, コマ) の目印"""
    d = defaultdict(float)
    for n, w in ws: d[n] += w
    ns = sorted(d); tot = sum(d.values()); m = mok * tot; cum, c = {}, 0
    for n in ns: cum[n] = c + m; c += d[n]
    a, b, mid = pts
    P_ = [(0, a)] + sorted((cum[n], f) for n, f in mid if n in cum) + [(c + m, b)]
    fr = []
    for n in ns:
        x = cum[n]
        for (x0, y0), (x1, y1) in zip(P_, P_[1:]):
            if x0 <= x <= x1: fr.append(round(y0 + (y1 - y0) * (x - x0) / max(1e-9, x1 - x0))); break
    return ns, fr

def main():
    g, R = P.load(SRC)
    gz = {k: v for k, v in g.items()}
    data, rep, mm, unused, C, seen = [], [], [], [], Counter(), Counter()
    weight = defaultdict(list)
    for ri, r in enumerate(R):
        cols = [pua(gfix("" if r[c] == "なし" else r[c], gz)) for c in (1, 2, 5)]
        T = [part(c) for c in cols]
        its, notes = P.items(r)
        for p in its:
            if p["a"] is not None: p["a"] = pua(gfix(p["a"], gz))
            p["b"] = pua(gfix(p["b"], gz))
            for w in p["w"]: w[3] = pua(gfix(w[3], gz))
        # 番号のない序・書簡の校異は，次の歌の記録に書かれていることがある
        pv = ri and R[ri-1][0] == "なし" and R[ri-1][6].strip() in ("", "なし") and r[0] != "なし"
        if pv:
            pos, mis, un = place(PT + T, its)
        else: pos, mis, un = place(T, its)
        un = [s if not pv else (s[0] - 3, *s[1:]) for s in un if not (pv and s[0] < 3)]
        mm += [(r[0], *x) for x in mis]; unused += [(r[0], "題詞 原文 左注".split()[s[0]], s[3]) for s in un]
        PT = T; L = []; LP = data[-1][4] if pv else None
        for p, q in zip(its, pos):
            n0, corr, known = nishi(p)
            fl = (1 if p["warn"] else 0) | (0 if known else 2) | (4 if q and q[3] == 0 else 0) | (8 if q and q[3] == 1 else 0) | (16 if p["a"] is not None else 0)
            W = [[w[0], w[1], w[2], w[3]] for w in p["w"]]
            rds = {x for x in [n0, p["b"]] + [w[3] for w in W]}
            ks = {kind(x, y) for x in rds for y in rds if x != y} - {""}
            k = "歌" if ks == {"歌"} else next((z for z in ("字", "顛倒", "有無", "ほか") if z in ks), "")
            # 誤写説：写本・版本に例が挙がっていない字を，注釈書・研究者が立てたもの
            ms = {w[3] for w in W if w[0] == "m"} | {n0}
            conj = {}
            for w in W:
                if w[0] == "s" and w[3] not in ms: conj.setdefault(w[3], []).append(w[1])
            cj = [[rd, by, 1 if rd == p["b"] else 0, 1 if all(x in P.EDN for x in by) else 0] for rd, by in conj.items()]
            if p["a"] is not None and p["a"] != p["b"] and not W: cj.append([p["b"], [], 1, 1])
            C["項目"] += 1; C["種類 " + k] += 1; C["位置 " + (str(q[3]) if q else "なし")] += 1; C["誤写説" if cj else "校異だけ"] += 1
            if not q: rep.append((r[0], p["raw"]))
            tgt = L
            if pv and q:
                if q[0] < 3: tgt = LP
                else: q = (q[0] - 3, *q[1:])
            tgt.append([q[0] if q else -1, q[1] if q else 0, q[2] if q else 0, n0, p["b"], [list(c) for c in corr], [w for w in W if not (w[0] == "m" and w[1] == "西")], k, cj, fl, p["raw"]])
        data.append([r[0], T[0][0], T[1][0], T[2][0], L, notes])
        m = re.match(r"(\d\d)/(\d{4})", r[0])
        if m: weight[int(m.group(1))].append((int(m.group(2)), 30 + len(T[1][0]) * 1.6 + sum(1.3 * sum(t[2]) for t in (T[0], T[2])) + 6 * len(L)))
    # コマの見当：歌の長さで巻の中を割りふる．kohon_anchor.tsv（版・巻・歌番号・コマ）があれば，その間を補間する
    anc = defaultdict(list); af = HERE / "kohon_anchor.tsv"
    if af.exists():
        for l in af.read_text(encoding="utf-8").splitlines():
            if l and not l.startswith("#"):
                e, v, n, f = l.split("\t")[:4]; anc[int(e), int(v)].append((int(n), float(f)))
    kb = []
    for ei, (nm, V) in enumerate(KB["ed"]):
        E = {}
        for v, (pid, a, b) in V.items():
            ns, fr = spread(weight[v], (a, b, anc[ei, v]), 0.055)
            assert len(fr) == len(ns), v
            f2, last = dict(zip(ns, fr)), fr[0]                     # 欠番（6.1021 など，一つの記録に二首のもの）は前の歌と同じ
            fr = [last := f2.get(n, last) for n in range(ns[0], ns[-1] + 1)]
            E[v] = [pid, ns[0], fr, a, b]
        kb.append([nm, E])
    for nm, B, mok in ROUGH:
        E = {}
        for pid, a, b, vs in B:
            W = {v: (SZ[v] if mok else sum(w for _, w in weight[v])) for v in vs}; u = (b - a) / sum(W.values()); c = a
            for v in vs:
                wv = [x for x in weight[v] if not (mok and v == 10 and x[0] > 1976)]
                ns, fr = spread(wv, (c, c + W[v] * u, []), 0.12 if mok and v not in (11, 12, 13, 16, 17, 18, 19, 20) else 0.03)
                f2, last = dict(zip(ns, fr)), fr[0]; E[v] = [pid, ns[0], [last := f2.get(n, last) for n in range(ns[0], ns[-1] + 1)], a, b]; c += W[v] * u
        kb.append([nm, E, 1])
    # 広瀬本の原本：歌番号 → (冊, コマ)．翻刻のある歌は翻刻の示すコマ
    TEI = hz_align.load(HERE / "manyo_hirose_v02_85_140a.xml")
    hz = {}
    for v, n0, n1, bk, f0, f1 in HSEG:
        ns, fr = spread([(n, 20 + w) for n, w in weight[v] if n0 <= n <= n1], (f0, f1 + 0.4, [(n, d["p"]) for n, d in TEI.items() if n0 <= n <= n1 and d["p"]]), 0.0)
        for n, f in zip(ns, fr): hz[n] = [bk, max(f0, min(f1, f)), 1 if n in TEI and TEI[n]["p"] else 0]
    nix = {}
    for i, r in enumerate(data):
        m = re.match(r"^\d\d/(\d{4})$", r[0])
        if m: nix[int(m.group(1))] = i
    face, hlog = hz_align.run(TEI, data, lambda n: nix[n], kind)
    wl = []
    for sgm, nm, acc, V, ex in WL:
        V2 = {}
        for v, x in V.items():
            if len(x) == 3:
                ns, fr = spread([(n, 20 + w) for n, w in weight[v]], (x[1], x[2], []), 0.05); f2, last = dict(zip(ns, fr)), fr[0]; V2[v] = [x[0], ns[0], [last := f2.get(n, last) for n in range(ns[0], ns[-1] + 1)]]
            else: V2[v] = x
        wl.append([sgm, nm, acc, V2, ex])
    kvf = HERE.parent / "kana_variants.tsv"; kv = {}
    if kvf.exists():
        kv = {r["字"]: r["代表"] for r in csv.DictReader(kvf.open(encoding="utf-8-sig"), delimiter="\t") if r["字"] != r["代表"]}
    sg = Counter((w[0], w[1]) for d in data for l in d[4] for w in l[6]); sg["m", "西"] = sum(1 for d in data for l in d[4])
    js = {"recs": data, "pua": {v: k for k, v in PUA.items()}, "ms": [[k, n, sg["m", k]] for k, n in [*P.MSS.items(), ("広", "広瀬本（巻2 の 85〜140 番）")] if sg["m", k]],
          "sch": sorted([[k[1], n, 1 if k[1] in P.EDN else 0] for k, n in sg.items() if k[0] == "s"], key=lambda x: -x[1]), "kb": kb, "wl": wl, "fg": FG, "kv": kv, "hz": {"k": HK, "b": HB, "f": hz, "t": face}}
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "data.js").write_text("window.KOUI_DATA=" + json.dumps(js, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    import base64
    im = {v: base64.b64encode((SRC / "img" / f"&{k}_.gif").read_bytes()).decode() for k, v in PUA.items() if (SRC / "img" / f"&{k}_.gif").exists()}
    LOC = OUT.parent / "koui_local"; LOC.mkdir(exist_ok=True)
    (LOC / "gaiji.js").write_text("window.KOUI_GAIJI=" + json.dumps(im, separators=(",", ":")) + ";\n", encoding="utf-8")
    lines = [f"{k}\t{v}" for k, v in C.most_common()]
    (HERE / "report.txt").write_text("\n".join(lines) + "\n\n# 位置が決まらない項目\n" + "\n".join("\t".join(x) for x in rep) + "\n\n# 校異欄の字と本文の印の字が食い違う箇所（番号・校異欄・本文の印）\n" + "\n".join("\t".join(x) for x in mm) + "\n\n# 広瀬本の翻刻と本文のちがい（番号・既にある箇所か・本文・広瀬本）\n" + "\n".join("\t".join(map(str, x)) for x in hlog) + "\n\n# 校異欄に項目のない印（番号・部分・字）\n" + "\n".join("\t".join(x) for x in unused) + "\n", encoding="utf-8")
    print("\n".join(lines)); print("位置なし", len(rep), "食い違い", len(mm), "項目のない印", len(unused)); print((OUT / "data.js").stat().st_size)
    return js

if __name__ == "__main__":
    main()
