"""ONCOJ の語釈（英語）の単語ベクトルから，言島の「意味の近い語」に使う sem.js を作る．

  python3 build_sem.py <oncoj.json か LEX の json> <wink-embeddings-sg-100d.json> <WordNet の dict フォルダ> <出力 sem.js>

GloVe 6B 100 次元（Pennington, Socher & Manning 2014，PDDL 1.0．npm の wink-embeddings-sg-100d に入っているもの）を，
WordNet の同義語・上位語で補正し（retrofitting：Faruqui et al. 2015），語釈に出る語とよく使う英語だけを 1 成分 1 バイトで書き出す．
語釈ごとのベクトルは，画面の側で語の重み付き平均として作る．"""
import base64, collections, json, math, re, sys
from pathlib import Path
import numpy as np

STOP = set("a an the of to in on at by for with from as and or but is are was were be been being it its one's one oneself someone something some so that this these those into onto upon who which what etc e.g i.e eg ie sth sb not no".split())
TOK = re.compile(r"[a-z]+(?:-[a-z]+)*")


def toks(s: str):
    s = re.sub(r"\[[^\]]*\]", " ", s.lower().replace("’", "'")).replace("'s", "")
    out = []
    for w in TOK.findall(s):
        out.append(w)
    return out


def wordnet(d: Path):
    """語 → その同義語・直接の上位語"""
    nb = collections.defaultdict(set); syn = {}
    rows = []
    for p in ("verb", "noun", "adj", "adv"):
        for ln in open(d / f"data.{p}", encoding="latin-1"):
            if ln.startswith("  "):
                continue
            f = ln.split("|")[0].split(); off, n = f[0], int(f[3], 16)
            ws = [re.sub(r"\(.*\)", "", f[4 + 2 * i]).lower().replace("_", "-") for i in range(n)]
            syn[p[0] if p != "adv" else "r", off] = ws; k = 4 + 2 * n; m = int(f[k]); ptr = [f[k + 1 + 4 * i:k + 5 + 4 * i] for i in range(m)]
            rows.append((p[0] if p != "adv" else "r", ws, ptr))
    # よく使う語義ほど重くするため，index の語義の順と用例数（tag count）を使う
    for p, ws, ptr in rows:
        for w in ws:
            nb[w].update(x for x in ws if x != w)
            for sym, off, pos, st in ptr:
                if sym in ("&", "$") or (sym == "@" and p == "v"):
                    nb[w].update(x for x in syn.get((pos.replace("s", "a"), off), []) if x != w)
    return nb


def main():
    src, glove, wn, out = map(Path, sys.argv[1:5])
    lex = json.loads(src.read_text(encoding="utf-8")); lex = lex.get("lex", lex)
    G = json.loads(glove.read_text(encoding="utf-8")); words = G["words"]; V = G["vectors"]; rank = {w: i + 1 for i, w in enumerate(words)}
    need = collections.Counter(w for e in lex.values() for w in toks(e[2]))
    def has(w): return w in V
    vocab = [w for w in need if has(w) or ("-" in w and any(has(x) for x in w.split("-")))]
    nb = wordnet(wn)
    common = [w for w in words[:16000] if re.fullmatch(r"[a-z]{2,}", w) and w in nb][:6500]
    wide = list(dict.fromkeys(vocab + common + [y for w in list(vocab) + common for y in nb.get(w, ()) if has(y) and rank[y] < 60000]))
    def vec(w):
        if has(w): return np.array(V[w][:100])
        ps = [np.array(V[x][:100]) for x in w.split("-") if has(x)]; return np.mean(ps, 0)
    X = np.stack([vec(w) for w in wide]); X -= X.mean(0)
    u, s, vt = np.linalg.svd(X, full_matrices=False); X -= (X @ vt[:2].T) @ vt[:2]      # 共通の向きを除く（all-but-the-top）
    X /= np.linalg.norm(X, axis=1, keepdims=True) + 1e-9
    ix = {w: i for i, w in enumerate(wide)}; Q = X.copy(); A = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
    N = [[ix[y] for y in nb.get(w, ()) if y in ix] for w in wide]
    for _ in range(10):
        for i, l in enumerate(N):
            if l: Q[i] = (A * X[i] + Q[l].mean(0)) / (A + 1)
    Q /= np.linalg.norm(Q, axis=1, keepdims=True) + 1e-9
    u, s, vt = np.linalg.svd(Q - Q.mean(0), full_matrices=False); K = 72; Q = Q @ vt[:K].T; Q /= np.linalg.norm(Q, axis=1, keepdims=True) + 1e-9
    keep = list(dict.fromkeys(vocab + common)); M = Q[[ix[w] for w in keep]]
    sc = 127 / np.abs(M).max(); B = np.clip(np.round(M * sc), -127, 127).astype(np.int8)
    wt = [0 if w in STOP else round(100 * 1e-3 / (1e-3 + 0.1 / rank.get(w, 20000))) for w in keep]   # 頻度の高い語ほど軽く（SIF）
    o = {"dim": K, "w": " ".join(keep), "f": wt, "v": base64.b64encode(B.tobytes()).decode(), "n": len(vocab)}
    out.write_text("/* 英語の単語ベクトル（GloVe 6B 100d，PDDL 1.0．WordNet で補正）．build_sem.py で作る */\nwindow.KNS_SEM=" + json.dumps(o, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    miss = [w for w in need if w not in ix and w not in STOP]; print("語", len(keep), "語釈の語", len(need), "ベクトルのない語", len(miss), miss[:30], out.stat().st_size)


if __name__ == "__main__":
    main()
