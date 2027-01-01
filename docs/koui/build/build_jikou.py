"""吉村誠『万葉集テキストデータ』の事項欄を，作者・部立・年・場所・人物・主題・表現に分けて koui/jikou.js に書く．
分け方と表記のまとめ方はこのファイルの表で決める．もとの語は変えず，まとめたものだけ代表の形にする"""
import csv, json, re, sys
from collections import Counter
from pathlib import Path
import parse_koui as P
HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent.parent
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE.parent / "koui"
SRC = ROOT / "40_reference/万葉集_吉村誠/manyou_data2019"

# 2019 年版で漢字に化けた仮名を戻す（外字対応表で仮名に当たる漢字）
def kana_back():
    out = {}
    for line in (SRC / "外字対応表.txt").read_text(encoding="utf-8-sig").splitlines():
        m = re.match(r"^\s*([ぁ-んァ-ヶ])\s*→\s*(\S)\s*$", line)
        if m: out.setdefault(m.group(2), m.group(1))
    return out

# 作者：同じ人の別表記をまとめる（別人かもしれないものはまとめない）
AU = {"安倍蟲麻呂":"安倍虫麻呂","阿倍虫麻呂":"安倍虫麻呂","安倍広庭":"阿倍広庭","石川廣成":"石川広成","土師水道":"土師水通","土理宣令":"刀理宣令","藤井広成":"葛井広成",
 "長忌寸意吉麻呂":"長意吉麻呂","駿河釆女":"駿河婇女","巨曽倍對馬":"巨曽倍津嶋","三形沙弥":"三方沙弥","春日蔵首老":"春日老","舎人親王":"舎人皇子","大伴田村大嬢":"田村大嬢",
 "紀少鹿女郎":"紀女郎","紀郎女":"紀女郎","笠郎女":"笠女郎","持統":"持統天皇","舒明":"舒明天皇","文武":"文武天皇","元明":"元明天皇","中大兄：天智":"天智天皇","大海人":"天武天皇","大海人：天武":"天武天皇",
 "橘諸兄：葛城王":"橘諸兄","日並皇子：草壁皇子":"草壁皇子"}
# 人物欄だけで使うまとめ
PE = {**AU, "天智":"天智天皇","中大兄":"天智天皇","天武":"天武天皇","仁徳":"仁徳天皇","孝徳":"孝徳天皇","皇極":"皇極天皇","大伴坂上大嬢":"坂上大嬢","藤井大成":"葛井大成","憶良":"山上憶良","黒人":"高市黒人","穂積王":"穂積皇子","不比等":"藤原不比等"}
NOTPERSON = set("妻歌 妹 妻 娘子 童女 遊行女婦 防人 遣新羅使 遣唐使 入唐使 尼 采女 内舎人 逃亡民 母親 織女 天武朝 古歌集 古集 柿本人麻呂歌集 桜井市笠 桜井 高安 村国 肥人 大宅 丹比家 丹比氏 藤原 防人妻 旅人従者 志賀白水郎 佐為王婢 高橋 坂門氏 家主".split())
BU = "雑歌 相聞 挽歌 譬喩歌 問答 春雑歌 夏雑歌 秋雑歌 冬雑歌 春相聞 夏相聞 秋相聞 冬相聞".split()
SHU = "東歌 防人歌 旋頭歌 仏足石歌体 略体 非略体 連歌 古歌 古歌集 古集 柿本人麻呂歌集 歌謡 民謡 古歌謡 謡物 童謡 漢詩 沈痾自哀文 書簡 代作 転用 異伝 或本歌 或本 一書 重出 伝誦 誦詠 誦唱 伝承 作者異伝 誤伝 推敲 創作 改作 添削 予作 預作 儲作 未奏 不奏 未誦 不誦 題詠 応詔 独詠 即興 即興的 臨時 依興 贈答 唱和 奉和 追和 追同 和 和歌 答歌 与歌 掛け合い 掛け合い歌 献呈歌 献呈挽歌".split()
HYO = "枕詞 序詞 掛詞 比喩 譬喩 寓意 風喩 見立て 物名 戯書 難訓 難解 意味難解 訓義未詳 反実仮想 臨場表現 国見表現 挽歌発想 挽歌的手法 神話発想 叙景 属目 方言 地名 植物 動物 季節 鳥 衣 紐 弓 鏡 花 雪 月 春 秋 散る花 魚 麻 繭 帯 襷 針 剣 涙 髪 色 景物 風物 詠物 詠物歌 詠物詩 諸物 寄物陳思 歌枕 二重 曖昧 名 名前 年齢 比較 遊仙窟 玉台新詠 琴賦 琴歌譜 中国文学 情詩 閨房詩 閨怨 諧謔 皮肉 架空 仮託 虚構 屏風歌 秋七草 尺度 花".split()
PREF = "奈良 富山 大阪 福岡 和歌山 京都 兵庫 滋賀 群馬 長崎 静岡 千葉 広島 茨城 山口 島根 神奈川 三重 福井 埼玉 大分 栃木 愛知 長野 佐賀 石川 福島 東京 岐阜 香川 愛媛 熊本 岡山 鹿児島 宮崎 宮城 高知 新潟 山梨 鳥取".split()
PLM = {p + s: p for p in PREF for s in "県府都"}
PLM.update({"桜井市":"桜井","大津市":"大津","高崎市":"高崎","神戸市":"神戸","福山市":"福山","武生市":"武生","橿原市":"橿原","田辺市":"田辺","倉敷市":"倉敷","斑鳩町":"斑鳩","唐津市":"唐津"})
PL = set((" ".join(PREF) + """ 高岡 太宰府 飛鳥 吉野 難波 桜井 氷見 久邇京 紀州 離宮 対馬 明日香 高円 島の宮 琵琶湖 大津 志賀島 伊勢 殯宮 倉橋島 三輪山 筑波山 玉島川 富士山 能登 中津市 壱岐 葛飾 天理 姫路 伊香保 初瀬 紀伊 播磨 三輪 淡路 上関町 引津亭 唐津 神集島 恭仁京 五条市 宇陀 鏡山 佐保 住吉 平城京 木津川 芦屋 足柄 岩国 韓亭 阿騎野 御井 榛原 春日野 筑波 土佐 巻向 龍田 橿原 春日 東国 関東 福山 北九州市 東北地方 武生 道後温泉 二上山 佐田岡 沙弥島 奈良都 飛鳥川 敦賀 田辺 高田 高向 高屋 高麗 香椎 塩津 豊浦寺 箱根 御所市 生駒郡 田原本 鎌倉 高崎 明石 三原 砺波 巨勢 伊勢神宮 真弓岡 名張 姫島 水俣 黒瀬戸 宇治 名古屋 伊予温泉 神丘 神奈備山 縄の浦 越前 三笠山 養老瀧 高円山 龍王山 神戸 鞆の浦 摂津 斑鳩 九州 若狭 鹿島 大阪市 関ヶ原 海南市 近江 北陸 加古川 市原市 浜名市 伊豆 木更津 市川 千曲川 多胡 吉井町 太田市 金山 二本松市 安達太良山 蒲原町 佐野市 古河 武庫川 西宮 安芸津町 大畠瀬戸 能許島 可也山 川原寺 中島町 越後 朝倉宮 熟田津 近江朝 亦打山 唐 東市 豊前国 能登瀬川 津乎 静の岩屋 武庫の浦 阿倍の島 明石海峡 高天原 丹波 丹生 奥嶋 大道 関門海峡 二日市温泉 長門 春日山 香具山 王寺町 香芝町 松坂 小八賀川 葛城 東大阪市日下町 生駒山 広陵町 竜田川 大野城 粟島 内部川 高石市 肥前 薩摩 長谷 大阪府池田市 彦根市 菅島 西浅井町 牛窓町 比良 相生市 有馬 佐紀町 室生 伏見 室津 御津町 金ヶ崎 君島 戸畑 和歌の浦 岬町深日 松山 神山 桂浜 呉市 姫川 米原 葛飾区 真田町 菅平 天城山 駿河湾 丹沢 稲村が崎 稲背川 湯河原町 大磯 多摩川 入間 行田 足尾山 北浦 埴科 木曽路 碓氷 赤城山 利根川 佐野 太田和山 会津 磐梯山 筑紫 浜名湖 真壁郡 浮島沼 新道 引佐郡 三日ヶ町 尾奈山 古川市 白根山 白山 赤見町 子持村 川崎市 上野原町 小菅町 子飼山 韓国 倉敷 船場川 大和 羽栗 堺市 須弥山 能登島 北九州 響灘 羽咋 布施 清見 木津 意宇浦 桜井市笠 桜井 村国 高安 藤原 日本 高 志賀 三野 杵島 和 娉""").split()) - {"和", "娉", "日本", "高", "石川県"}
ETC = set("年紀 以下、錯簡により「藤原卿作」左注の該当歌を変更する なし 13/3260 13/3293 神亀 和銅 天平勝宝２ 必登 阿刀 阿曇 史部 荒木 荒田 新井田 稲布 小野 太田 矢田 義道 榎本 榎室 村山 彼方 高 日本 桜井市笠 丹比家 丹比氏 坂門氏 家主 高橋 肥人 大宅 古歌 和 大名兒".split()) - {"古歌", "和"}
ERA = {"大宝":701,"慶雲":704,"和銅":708,"霊亀":715,"養老":717,"神亀":724,"天平感宝":749,"天平勝宝":749,"天平宝字":757,"天平":729}
# 事項の書き方のゆれをまとめる（意味の近いだけのものはまとめない）
VAR = {"明日香":"飛鳥", "恭仁京":"久邇京", "雨隠":"雨隠り", "部内巡航":"部内巡行", "神祭":"神祭り", "怨み":"恨み", "隠り妻":"隠妻", "比喩":"譬喩", "掛け合い歌":"掛け合い", "預作":"予作", "即興的":"即興", "或本":"或本歌", "国見歌":"国見"}
# 梅花の宴の歌（5/815〜849）では，地名に見えるこれらは作者の氏
UJI = set("高田 高向 高屋 高安 高麗 奥嶋 丹波 丹生 三野 大道 村国 田辺".split())
FAC = ["bu", "sh", "pl", "pe", "th", "hy", "et"]

def year(z):
    m = re.match(r"^(天平感宝|天平勝宝|天平宝字|天平|神亀|和銅|慶雲|大宝|霊亀|養老)(\d+)年", z)
    return ERA[m.group(1)] + int(m.group(2)) - 1 if m else None

def main():
    back = kana_back(); un = lambda s: "".join(back.get(c, c) for c in s)
    R = [r for r in csv.reader((SRC / "manyou_data_utf8.txt").open(encoding="utf-8-sig", newline="")) if len(r) == 9]
    names = set()
    for l in (SRC / "kazin.txt").read_text(encoding="utf-8-sig").splitlines() if (SRC / "kazin.txt").exists() else []:
        names |= {q for q in re.split("[：（）()]", un(l.strip()).replace("作者：", "")) if q}
    for r in R:
        for x in r[7].split():
            if x.startswith("作者：") : names |= {q for q in re.split("[：（）()]", un(x)[3:]) if q}
    V = {k: {} for k in ["au", *FAC]}; C = {k: Counter() for k in V}; rows = []; merged = Counter(); EXTRA = set("十市皇女 大伴道足 大伴佐提比古 大伴熊凝 多治比広成 県犬養浄人 荒雄 荒雄妻 大伴荘園".split()) - {"大伴荘園"}
    def add(k, v, row):
        i = V[k].setdefault(v, len(V[k]))
        if i not in row.setdefault(k, []): row[k].append(i); C[k][v] += 1
    for r in R:
        row, ys = {}, []
        for x in un(r[7]).replace("#[訓異]", "").split():
            if x == "なし": continue
            x = re.sub(r"#\[訓異\]?$", "", x)
            if x.startswith("作者："):
                a = x[3:]
                if a in AU: merged[a, AU[a]] += 1; a = AU[a]
                add("au", a, row); continue
            z = x.replace("龜", "亀").translate(str.maketrans("０１２３４５６７８９", "0123456789")); y = year(z)
            if y: ys.append([y, z]); continue
            x = PLM.get(x, x); x = VAR.get(x, x)
            if x in UJI and re.match(r"^0*5/0*8(1[5-9]|[234]\d)", r[0]): add("et", x, row); continue
            if x in ETC: add("et", x, row)
            elif x in BU: add("bu", x, row)
            elif x in SHU: add("sh", x, row)
            elif x in HYO: add("hy", x, row)
            elif x in PL: add("pl", x, row)
            elif (x in names or x in PE or x in EXTRA) and x not in NOTPERSON: add("pe", PE.get(x, x), row)
            else: add("th", x, row)
        out = {k: v for k, v in row.items()}
        if ys: out["y"] = ys
        rows.append(out)
    # 出現の多い順に番号を振りなおす
    vocab = {}
    for k in V:
        order = [v for v, _ in C[k].most_common()]; mp = {V[k][v]: n for n, v in enumerate(order)}; vocab[k] = order
        for o in rows:
            if k in o: o[k] = sorted(mp[i] for i in o[k])
    on = {}
    lk = HERE / "oncoj_link.json"                                  # ONCOJ の歌 → 記録（build_corpus_search.py が書き出す）
    if lk.exists(): on = json.loads(lk.read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True, parents=True)
    (OUT / "jikou.js").write_text("window.JIKOU_DATA=" + json.dumps({"v": vocab, "r": rows, "on": on}, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    (HERE / "jikou_report.txt").write_text("# まとめた作者の表記\n" + "\n".join(f"{a}\t→ {b}\t{n}" for (a, b), n in sorted(merged.items())) + "\n\n" + "\n\n".join(f"# {k}（{len(vocab[k])}）\n" + " ".join(f"{v}{C[k][v]}" for v in vocab[k]) for k in vocab) + "\n", encoding="utf-8")
    print({k: len(vocab[k]) for k in vocab}, "歌の対応", len(on), (OUT / "jikou.js").stat().st_size)

if __name__ == "__main__": main()
