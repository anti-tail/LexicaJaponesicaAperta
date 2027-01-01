# 萬葉集の校異 / Man'yōshū variants

<https://anti-tail.github.io/LexicaJaponesicaAperta/koui/>　English: <https://anti-tail.github.io/LexicaJaponesicaAperta/koui/en/>

萬葉集の諸本の異同を，箇所・本・字に分けて引く．言島の歌の詳細「作者・校異」からも開ける．

- 異同を探す：底本の字，異文の字，本，種類，巻で絞る．字の組ごとの数も出せる．
- 誤写説：注釈書や研究者が立てた字のうち，この資料に写本・版本の例が挙がっていないもの．
- 諸本・諸説の行に触れると，原文・題詞の当たる箇所に色が付く．押すと固定する．本文の字をなぞって選ぶと，用字・用例・辞書・注釈書の検索へ進める．
- 写本の文字面：西本願寺本は，改めた字を底本の字に戻した全文．ほかの写本は記された字だけを示す．広瀬本は翻刻のある 55 首の全文．
- 作者・部立・年・場所・人物・主題・表現で歌を絞る．言島の検索とも共通．
- 校本萬葉集（増補版・新増補・追補・別冊）と写本の画像（国立国会図書館デジタルコレクション，国書データベース，関西大学デジタルアーカイブ）の，該当するコマへのリンク．コマの番号は歌の長さをもとに推定したもので，数コマずれることがある．
- `#MYS.1.15` で歌を直接開ける．

校異とコマの番号は試験公開．校異は機械で読み取ったもので，誤りや抜けがありうる．
異同を網羅したものではない．ある本が挙がっていないことは，その本が底本と同じ字であることを意味しない．

## ファイル

| ファイル | 中身 |
| --- | --- |
| `data.js` | 題詞・原文・左注，校異，コマの対応表，広瀬本の翻刻 |
| `jikou.js` | 作者と事項 |
| `kun.js` | 訓読（漢字仮名まじり）と，その字が ONCOJ のどの語に当たるか |
| `gloss.js` | 英語版で添える，作者・事項の読みと訳．確かなものだけで，ないものは原語のまま出る |
| `people.js`，`build/people.tsv` | 歌人の読みと生没年．中西進『萬葉集歌人集成』（講談社，1990）から，読みと年だけを取った |
| `places.js`，`build/places.tsv` | 事項の地名の座標．Wikidata（CC0 1.0，2027-01-02 取得） |
| `leaflet/` | Leaflet 1.9.4（BSD 2-Clause）．地図の画像は国土地理院の地理院タイル |
| `index.html`，`en/index.html`，`app.js`，`lib.js`，`facet.js` | 画面 |
| `build/` | 元の資料から上のデータを作るプログラム．`source/` の zip を `<フォルダ>/40_reference/万葉集_吉村誠/` に展開し，`python build_koui.py <フォルダ> <書き出し先>`，`python build_jikou.py <フォルダ> <書き出し先>`，`python build_gloss.py <書き出し先>`，`python build_kun.py <フォルダ> <書き出し先>` の順に動かす．広瀬本の XML は `build/` に置く |
| `source/` | 元の資料．`manyou_data2019.zip` は配布されたままのもの |

## 出典とライセンス / Sources and licence

このフォルダは [GNU GPL](COPYING) で配布する．版は 3 以降．リポジトリのほかの部分のライセンス（CC BY 4.0）とは別である．

1. **吉村誠『万葉集テキストデータ』**（2019 年 5 月改訂，<http://c-able.ne.jp/~y_mura/>）を延用した．著作権は校訂者にある．
   元の説明文は「本テキストの配布は、GPL準拠とします」とし，再配布のときは元のアーカイブとセットにすること，加工したテキストを流布させるときは延用を明示することを求めている．元のアーカイブを `source/` に置いた．GPL の版は指定されていない．
   加工した点：校異欄を箇所・本・字に分解し，原文の中の位置に結びつけた．底本の字に戻した本文を作れるようにした．注釈書の略称をそろえた．作者と事項は，仮名が漢字に化けたところを直し，同じ人の別表記をまとめ，分類した．訓読は画面に出す．仮名は訓読と ONCOJ の語を対応づけるのに使った．訓異は使っていない．
   外字（今昔文字鏡の画像）は同じ字形の Unicode の字に置き換え，見つからないものは通用の字で代えた．対応は `build/build_koui.py` の `GA` と `GN`．残る 3 字種は 〓 で示す．
2. **『廣瀬本万葉集』翻刻＆TEI化プロジェクト**（関西大学アジア・オープン・リサーチセンター，<https://github.com/KU-ORCAS/manyoshuTEI>），[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)．巻2 の 85〜140 番．
   加工した点：書き入れを除き，訂正のある字は初めの字を採り，1 の本文と比べて違うところを取り出した．
3. 歌の対応表は ONCOJ（Frellesvig, Horn et al. 2026，CC BY 4.0）の番号による．
4. 画像は持たず，国立国会図書館デジタルコレクション，国書データベース（国文学研究資料館），関西大学デジタルアーカイブへリンクする．画像の利用条件は所蔵者ごとに違う．

This folder is distributed under the GNU GPL, version 3 or later, separately from the rest of the repository (CC BY 4.0). It adapts
Yoshimura Makoto, *Man'yōshū tekisuto dēta* (2019), whose author states that it is distributed "in accordance with the GPL" (no version given) and asks
that redistribution include the original archive (`source/`) and that adapted texts acknowledge the source. The Hirose manuscript transcription is adapted from TEI data
by KU-ORCAS, Kansai University (CC BY 4.0). Changes: the collation notes were split into place, witness and character; author and subject labels were cleaned and classified; the kundoku text is displayed, with its characters aligned to ONCOJ words by means of the kana readings.

## 訓読と ONCOJ の対応

`kun.js` は 4,693 首．訓読の漢字の読みを仮名の本文から推定し，仮名と ONCOJ の語形を音節ごとに突き合わせて，語ごとに訓読の字の範囲を決めた．
音節の一致は平均 98.4%．語の切れ目が漢字の途中に来るものが 592 語，当たる字の見つからないものが 692 語ある．本文の立て方が違って対応づけられない歌は 16 首で，全文だけを出す．
訓読は吉村誠の校訂本文のもので，ONCOJ の読みと違うことがある．
