/* 注釈書を集める文献の表と，文献を選ぶタブ．list.html と pick.js の両方が使う
   文献の範囲は『時代別国語大辞典 上代編』の「資料解説」に載るもので，藤氏家伝を加えた
   [内部名, 画面の名, 英語名, ジャンル, 韻文 v／散文 p, ONCOJ に歌がある] */
window.CHUTX = (() => {
"use strict";
const TX = [
["萬葉集","萬葉集","Man'yōshū","uta","v",1],
["歌謡","古代歌謡","Ancient songs","uta","v",1],
["仏足石歌","仏足石歌","Bussokuseki-ka","uta","v",1],
["歌経標式","歌経標式","Kakyō hyōshiki","uta","v",1],
["琴歌譜","琴歌譜","Kinkafu","uta","v",0],
["神楽歌・催馬楽","神楽歌・催馬楽","Kagura-uta and saibara","uta","v",0],
["日本紀竟宴和歌","日本紀竟宴和歌","Nihongi kyōen waka","uta","v",0],
["懐風藻","懐風藻","Kaifūsō","uta","v",0],
["古事記","古事記","Kojiki","shi","p",1],
["日本書紀","日本書紀","Nihon shoki","shi","p",1],
["日本書紀・古事記","記紀","Kojiki and Nihon shoki","shi","p",1],
["続日本紀","続日本紀","Shoku Nihongi","shi","p",1],
["日本後紀","日本後紀","Nihon kōki","shi","p",0],
["続日本後紀","続日本後紀","Shoku Nihon kōki","shi","p",0],
["文徳実録","文徳実録","Montoku jitsuroku","shi","p",0],
["三代実録","三代実録","Sandai jitsuroku","shi","p",0],
["類聚国史","類聚国史","Ruijū kokushi","shi","p",0],
["先代旧事本紀","先代旧事本紀","Sendai kuji hongi","shi","p",0],
["古語拾遺","古語拾遺","Kogo shūi","shi","p",0],
["風土記","風土記","Fudoki","chi","p",1],
["祝詞・宣命","祝詞・宣命","Norito and senmyō","nori","p",0],
["上宮聖徳法王帝説","上宮聖徳法王帝説","Jōgū Shōtoku hōō teisetsu","den","p",1],
["藤氏家伝","藤氏家伝","Tōshi kaden","den","p",0],
["高橋氏文","高橋氏文","Takahashi ujibumi","den","p",0],
["新撰亀相記","新撰亀相記","Shinsen kisōki","den","p",0],
["住吉大社神代記","住吉大社神代記","Sumiyoshi taisha jindaiki","den","p",0],
["丹生祝氏本系帳","丹生祝氏本系帳","Niu no hafuri-shi honkeichō","den","p",0],
["新撰姓氏録","新撰姓氏録","Shinsen shōjiroku","den","p",0],
["倭姫命世記","倭姫命世記","Yamatohime no mikoto seiki","den","p",0],
["熱田縁起","熱田太神宮縁起","Atsuta daijingū engi","den","p",0],
["元興寺縁起","元興寺縁起","Gangōji engi","den","p",0],
["聖徳太子伝暦","聖徳太子伝暦","Shōtoku taishi denryaku","den","p",0],
["唐大和上東征伝","唐大和上東征伝","Tō daiwajō tōseiden","den","p",0],
["律令","律令（令義解・令集解）","Ritsuryō codes","hou","p",0],
["延喜式","延喜式","Engishiki","hou","p",0],
["延暦儀式帳","延暦儀式帳","Enryaku gishikichō","hou","p",0],
["本朝月令","本朝月令","Honchō gatsuryō","hou","p",0],
["日本霊異記","日本霊異記","Nihon ryōiki","setsu","p",0],
["日本感霊録","日本感霊録","Nihon kanryōroku","setsu","p",0],
["東大寺諷誦文稿","東大寺諷誦文稿","Tōdaiji fujumonkō","setsu","p",0],
["金石文","金石文","Inscriptions","kin","p",0],
["正倉院文書","正倉院文書","Shōsōin documents","kin","p",0],
["新撰字鏡","新撰字鏡","Shinsen jikyō","ji","p",0],
["和名類聚抄","和名類聚抄","Wamyō ruijushō","ji","p",0],
["類聚名義抄","類聚名義抄","Ruiju myōgishō","ji","p",0],
["色葉字類抄","色葉字類抄","Iroha jiruishō","ji","p",0],
["本草和名","本草和名","Honzō wamyō","ji","p",0],
["医心方","医心方","Ishinpō","ji","p",0],
["華厳経音義私記","華厳経音義私記","Kegonkyō ongi shiki","ji","p",0],
["大般若経音義","大般若経音義","Daihannyakyō ongi","ji","p",0],
["最勝王経音義","最勝王経音義","Saishōōkyō ongi","ji","p",0],
["遊仙窟","遊仙窟","You xian ku","kan","p",0],
["翰苑","翰苑","Han yuan","kan","p",0],
["訓点資料","そのほかの訓点資料","Other glossed texts","kan","p",0],
["選集","選集","Anthologies","sen","",0]];
const GE = [["uta","歌・詩","Poetry and song"],["shi","史書","Histories"],["chi","地誌","Gazetteers"],["nori","祝詞・宣命","Norito and senmyō"],["den","氏文・縁起・伝記","Clan records, temple origins, biographies"],["hou","法制・儀式","Law and ritual"],["setsu","説話・仏教","Buddhist narrative"],["kin","金石文・文書","Inscriptions and documents"],["ji","辞書・音義・医書","Dictionaries, glosses, medicine"],["kan","漢籍・訓点資料","Chinese texts and glossed texts"],["sen","選集","Anthologies"]];
const SC = [["all", "すべての文献", "All texts", () => true], ["oncoj", "ONCOJ にある文献", "Texts in ONCOJ", x => x[5]], ["v", "韻文", "Verse", x => x[4] === "v"], ["p", "散文", "Prose", x => x[4] === "p"]];
const css = document.createElement("style");
css.textContent = `.txs{display:flex;flex-wrap:wrap;margin:6px 0 8px}.txs button{background:#fffdf8;border:1px solid var(--line,#d9cdb6);border-left-width:0;border-radius:0;color:var(--ink,#2b2622);padding:4px 11px;font:13px var(--gothic,sans-serif);cursor:pointer}.txs button:first-child{border-left-width:1px;border-radius:4px 0 0 4px}.txs button:last-child{border-radius:0 4px 4px 0}
.txs button[aria-pressed=true]{background:var(--accent,#8e2b2b);border-color:var(--accent,#8e2b2b);color:#fff}
.txt{display:flex;flex-wrap:wrap;gap:4px 5px;margin:0 0 9px}.txt button{background:none;border:1px solid transparent;border-radius:4px;color:var(--ink,#2b2622);padding:2px 8px;font:13px var(--gothic,sans-serif);cursor:pointer}.txt small{color:var(--muted,#6f655a);margin-left:4px}
.txt button[aria-pressed=true]{background:#f7e4dc;border-color:var(--accent,#8e2b2b);color:var(--accent,#8e2b2b);font-weight:600}
@media(max-width:560px){.txs button{padding:4px 7px;font-size:12.5px}}`;
document.head.append(css);
const by = new Map(TX.map(x => [x[0], x])), order = TX.map(x => x[0]), name = (k, EN) => by.has(k) ? by.get(k)[EN ? 2 : 1] : k;
const inScope = (sc, k) => { const x = by.get(k); return sc === "all" || !!x && !!SC.find(s => s[0] === sc)[3](x); };
/* box に，範囲・ジャンル・文献の三段を描く．st は {sc, f}．has は並べる文献，num(文献の配列) は添える数 */
function draw(box, st, o){
  const all = [...o.has].sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999)), e = o.esc, t = x => x[o.EN ? 2 : 1];
  let V = all.filter(k => inScope(st.sc, k)); if (!V.length){ st.sc = "all"; V = all; } if (!V.includes(st.f)) st.f = V[0];
  const g = k => by.has(k) ? by.get(k)[3] : "sen", G = GE.filter(x => V.some(k => g(k) === x[0])), cur = g(st.f), H = V.filter(k => g(k) === cur);
  const S = SC.filter(s => s[0] === "all" || all.some(k => inScope(s[0], k)));
  box.innerHTML = `<div class="txs" role="group" aria-label="${o.EN ? "Range of texts" : "文献の範囲"}">${S.map(s => `<button type="button" data-sc="${s[0]}" aria-pressed="${s[0] === st.sc}">${t(s)}</button>`).join("")}</div><div class="tabs" role="tablist">${G.map(x => `<button type="button" role="tab" data-g="${x[0]}" aria-selected="${x[0] === cur}">${t(x)}<small>${o.num(V.filter(k => g(k) === x[0]))}</small></button>`).join("")}</div>${H.length > 1 ? `<div class="txt">${H.map(k => `<button type="button" data-f="${e(k)}" aria-pressed="${k === st.f}">${e(name(k, o.EN))}<small>${o.num([k])}</small></button>`).join("")}</div>` : ""}`;
  const go = (a, v) => { o.change(); const n = [...box.querySelectorAll(`[data-${a}]`)].find(b => b.dataset[a] === v); if (n) n.focus({preventScroll:true}); };
  box.querySelectorAll("[data-sc]").forEach(b => b.onclick = () => { st.sc = b.dataset.sc; go("sc", st.sc); });
  box.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { st.f = V.find(k => g(k) === b.dataset.g); go("g", b.dataset.g); });
  box.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { st.f = b.dataset.f; go("f", st.f); });
  return {scope:V, genre:H, gname:t(GE.find(x => x[0] === cur)), sname:t(SC.find(s => s[0] === st.sc))};
}
return {TX, name, order, inScope, draw};
})();
