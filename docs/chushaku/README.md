# 上代文献の注釈書 / Commentaries on Old Japanese texts

<https://anti-tail.github.io/LexicaJaponesicaAperta/chushaku/>

国立国会図書館がインターネット公開している上代文献の注釈書 278 版 924 冊（105,198 コマ）を，語と歌番号で引く．
内訳は，萬葉集 91，古事記 42，日本書紀 32，記紀 5，風土記 23，古代歌謡 9，仏足石歌 1，歌経標式 2，続日本紀 1，祝詞・宣命 11，古語拾遺 9，上宮聖徳法王帝説 3，金石文 2，選集 2（版の数）．
把握している注釈書すべての書誌は [`list.html`](https://anti-tail.github.io/LexicaJaponesicaAperta/chushaku/list.html) に載せた（書誌だけで，本文のない本は検索できない）．載っていない注釈書は，そこから知らせてもらえる．
文献の範囲は『時代別国語大辞典 上代編』の「資料解説」に載るもので，藤氏家伝を加えた．文献の表は `texts.js`．
画像は持たず，国立国会図書館デジタルコレクションの該当コマへリンクする．

- `#MYS.2.105`，`#KK.12`（古事記歌謡），`#NSK.5`（日本書紀歌謡）などで歌を，`#q=うつたへに` で語を直接開ける．
- 文字は機械で読み取られたもので，誤りを含む．引用するときは画像で確かめること．
- 散文の箇所は全文検索で引く．歌とコマの対応は，引かれた歌の原文・よみと印刷された歌番号から機械で付けた．「付近」は前後の歌から補ったもの．

- 言島の検索結果とつながっている．用例の「注」か，表示の「注釈書」で，当たった語句に触れた注を注釈書ごとに出す（`lib.js`，`hits.js`，注釈書を選ぶ画面は `pick.js`）．
  該当箇所は，当たった語句の原文とよみを手がかりに機械で探したもの．

## 出典とライセンス / Source and licence

- 注釈書の本文：次世代デジタルライブラリー（国立国会図書館，<https://lab.ndl.go.jp/dl/>）の全文テキスト．2026 年 12 月 30 日取得．**パブリックドメイン**（[PDM 1.0](https://creativecommons.org/publicdomain/mark/1.0/deed.ja)）で，**自由に二次利用できる**．国立国会図書館は，この表記を保持するよう求めている．本文を再配布するときは，この表記と加工した点も添えること．
  加工した点：読み順の選択，空白の除去，検索のための字体の統一．国立国会図書館が加工したものではない．
- 歌の本文：ONCOJ（Frellesvig, Horn et al. 2026），CC BY 4.0．
- 歌とコマの対応表，検索の索引，画面：[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)．

**The commentary text is in the public domain (PDM 1.0) and may be freely reused.** Please keep this statement, and the list of changes, when you redistribute it.
It is the full text from the Next Digital Library of the National Diet Library, Japan, with the
reading order chosen, spaces removed and character variants unified for searching; the NDL did not make these changes.
The table linking poems to pages, the index and the interface are CC BY 4.0.
- 萬葉集の歌には，訓読（振り仮名つき）と校異・作者事項を添える．データは隣の `koui/` にあり，要るときに読む．検索結果の「このコマの歌」は，歌とコマの対応を逆に引いたもので，前後にずれることがある．
