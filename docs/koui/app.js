"use strict";
/* 萬葉集の校異の画面．index.html と en/index.html の両方から読む */
const K = window.KOUI, {D, R, esc, esc0, PART, MSN, EN, TT, nm, nms, note} = K, $ = s => document.querySelector(s), fmt = n => n.toLocaleString(EN ? "en-US" : "ja-JP");
const KINDS = [["字", TT("字が違う", "different character")], ["有無", TT("字の有無", "character present or absent")], ["顛倒", TT("順序が逆", "transposed (tentō)")], ["ほか", TT("そのほか", "other")], ["歌", "歌・謌・哥"]];
$("#qk").innerHTML = TT("種類", "Kind") + " " + KINDS.map(k => `<label><input type="checkbox" value="${k[0]}"${k[0] === "歌" ? "" : " checked"}> ${k[1]}</label>`).join("");
$("#qm").innerHTML = `<option value="">${TT("どれでも", "any")}</option>` + D.ms.map(m => `<option value="${m[0]}">${esc(nms(m[1]))}</option>`).join("");
$("#fm").innerHTML = D.ms.map(m => `<option value="${m[0]}">${esc(nms(m[1]))}${TT("（", " (")}${fmt(m[2])}${TT("）", ")")}</option>`).join("");
$("#fv").innerHTML = `<option value="">${TT("すべて", "all")}</option>` + Array.from({length:20}, (_, i) => `<option${i ? "" : " selected"}>${i + 1}</option>`).join("");
$("#cw").innerHTML = `<option value="">${TT("すべて", "all")}</option>` + D.sch.map(x => `<option value="${esc0(x[0])}">${esc(nms(x[0]))}</option>`).join("");
const volSet = s => { const o = new Set(); s.normalize("NFKC").split(/[,、\s]+/).filter(Boolean).forEach(x => { const m = /^(\d+)(?:[-–〜~](\d+))?$/.exec(x); if (m) for (let v = +m[1]; v <= +(m[2] || m[1]); v++) o.add(v); }); return o; };
const volOf = i => { for (let j = i; j < R.length; j++){ const x = K.numOf(R[j]); if (x) return x[0]; } return 0; };
function ctx(i, l, a){ const t = l[0] < 0 ? "" : R[i][1 + l[0]]; return l[0] < 0 ? `<span class="km">${TT("本文に該当する字が見つからない", "not located in the text")}</span>` : `${esc(t.slice(Math.max(0, l[1] - 7), l[1]))}<mark>${K.show(a)}</mark>${esc(t.slice(l[2], l[2] + 7))}`; }
const ctxT = (i, l) => l[0] < 0 ? "" : R[i][1 + l[0]].slice(Math.max(0, l[1] - 10), l[1]) + "【" + l[3] + "】" + R[i][1 + l[0]].slice(l[2], l[2] + 10);
const gt = s => s.replace(/[\ue000-\uf8ff]/g, c => "&" + D.pua[c] + ";");
function save(name, rows){ const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(x => gt(String(x)).replace(/[\t\n]/g, " ")).join("\t")).join("\n") + "\n"], {type:"text/tab-separated-values"})); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
const sigs = ws => ws.map(w => `<span class="ks${w[0] === "s" ? " kc" : ""}" title="${esc0(MSN[w[1]] || nms(w[1]))}">${esc(w[0] === "s" ? nm(w[1]) : w[1])}${w[2] ? `<small>${note(w[2])}</small>` : ""}</span>`).join("");
/* 箇所 × 異文の字 に開く */
const V = [];
R.forEach((r, i) => r[4].forEach((l, k) => { const g = new Map(); K.wits(l).slice(1).forEach(w => { if (w[3] !== l[3]) (g.get(w[3]) || g.set(w[3], []).get(w[3])).push(w); }); g.forEach((ws, s) => V.push({i, k, l, a:l[3], b:s, ws, v:volOf(i)})); }));
/* 手元で開いたときは，フォルダへのリンクを index.html に向ける */
if (location.protocol === "file:") document.querySelectorAll("header a").forEach(a => { if (/\/$/.test(a.getAttribute("href"))) a.href += "index.html"; });
document.querySelector("header h1").insertAdjacentHTML("beforeend", K.TK);
let LAST = [], N = 200, ONE = null;   // ONE：番号で開いた歌．左の一覧をその歌の校異だけにする
/* 作者・主題：三つの画面に共通の絞り込み */
const J = window.JIKOU; let JF = "", jt = () => true;
function setJF(s){ ONE = null; if (s && !JF) $("#fv").value = ""; JF = s; jt = s ? J.test(J.parse(s)) : () => true; $("#jks").textContent = J.label(s).join(TT("　", "; ")); const t = document.querySelector("#tabs .on").dataset.t; if (t === "q"){ N = 200; search(); } else if (t === "c") conj(); else if (t === "f"){ FN = 40; faces(); } }
function search(){
  const nf = $("#qv").checked ? K.kvf : x => x, A = nf($("#qa").value.trim()), B = nf($("#qb").value.trim()), m = $("#qm").value, ex = $("#qx").checked, rv = $("#qr").checked, vs = volSet($("#qn").value), p = $("#qp").value, ks = new Set([...document.querySelectorAll("#qk input:checked")].map(x => x.value));
  const t = (q, s) => !q || (ex ? nf(s) === q : nf(s).includes(q));
  if (ONE){ LAST = V.filter(x => ONE.includes(x.i)); drawQ(); return; }
  LAST = V.filter(x => jt(x.i) && ks.has(x.l[7] || "ほか") && (!p || x.l[0] === +p) && (!vs.size || vs.has(x.v)) && (!m || x.ws.some(w => w[0] === "m" && w[1] === m)) && (t(A, x.a) && t(B, x.b) || rv && t(A, x.b) && t(B, x.a)));
  if ((A || B) && !LAST.length && !ks.has("歌") && /[歌謌哥]/.test(A + B)){ $("#rq").innerHTML = `<p>${TT("見つからない．「歌・謌・哥」の種類を選ぶと探せる．", "Nothing found. Tick the kind 歌・謌・哥 to search these.")}</p>`; return; }
  drawQ();
}
function drawQ(){
  const box = $("#rq"), one = ONE ? `<p class="one"><b>${esc(K.nameOf(ONE[0]))}</b> ${LAST.length ? TT("の校異だけを出している．", ": only the variants of this poem are shown.") : TT("には校異の記載がない．", ": no variants are recorded for this poem.")} <button type="button" class="b" id="allp">${TT("すべての歌の校異を見る", "Show all poems")}</button></p>` : "";
  const all = () => { if ($("#allp")) $("#allp").onclick = () => { ONE = null; N = 200; search(); }; };
  if (!LAST.length){ box.innerHTML = one || `<p>${TT("当てはまる異同はない．", "No variants meet the conditions.")}</p>`; all(); return; }
  const np = new Set(LAST.map(x => x.i + ":" + x.k)).size; let h = one + `<p class="km">${TT(`${fmt(LAST.length)} 件（${fmt(np)} 箇所）`, `${fmt(LAST.length)} variant readings at ${fmt(np)} places`)}</p>`;
  if ($("#qg").value === "g"){
    const g = new Map(); LAST.forEach(x => { const k = x.a + "\t" + x.b; (g.get(k) || g.set(k, []).get(k)).push(x); });
    const rows = [...g].sort((a, b) => b[1].length - a[1].length);
    h += `<table class="r"><tr><th>${TT("底本", "Base text")}</th><th>${TT("異文", "Variant")}</th><th class="num">${TT("箇所", "Places")}</th><th>${TT("異文をもつ本", "Witnesses")}</th></tr>` + rows.slice(0, 500).map(([k, xs]) => { const [a, b] = k.split("\t"), c = new Map(); xs.forEach(x => new Set(x.ws.map(w => w[1])).forEach(s => c.set(s, (c.get(s) || 0) + 1))); return `<tr data-i="g" data-a="${esc0(a)}" data-b="${esc0(b)}"><td class="cx">${K.show(a)}</td><td class="cx">${K.show(b)}</td><td class="num">${xs.length}</td><td>${[...c].sort((x, y) => y[1] - x[1]).map(x => `<span class="ks">${esc(x[0])} ${x[1]}</span>`).join("")}</td></tr>`; }).join("") + `</table>` + (rows.length > 500 ? `<p class="km">${TT("多い順に 500 組まで．全部は TSV で．", "The 500 most frequent pairs. Save as TSV for all.")}</p>` : "");
    box.innerHTML = h; all(); box.querySelectorAll("[data-i]").forEach(t => t.onclick = () => { const a = t.dataset.a, b = t.dataset.b; $("#qg").value = "l"; LAST = LAST.filter(x => x.a === a && x.b === b); drawQ(); }); return;
  }
  h += `<table class="r"><tr><th>${TT("歌", "Poem")}</th><th class="ho">${TT("部分", "Part")}</th><th>${TT("底本の字と前後", "Base text in context")}</th><th>${TT("異文", "Variant")}</th><th>${TT("異文をもつ本", "Witnesses")}</th></tr>` + LAST.slice(0, N).map(x => `<tr data-i="${x.i}:${x.k}" tabindex="0"><td class="id">${esc(K.nameOf(x.i))}</td><td class="ho">${PART[x.l[0]] || ""}</td><td class="cx">${ctx(x.i, x.l, x.a)}</td><td class="cx">${K.show(x.b)}</td><td>${sigs(x.ws)}</td></tr>`).join("") + `</table>` + (LAST.length > N ? `<p><button class="b" id="more">${TT("続きを出す", "Show more")}</button></p>` : "");
  box.innerHTML = h; rowBind(box); all(); if ($("#more")) $("#more").onclick = () => { N += 400; drawQ(); };
}
function rowBind(box){ box.querySelectorAll("tr[data-i]").forEach(t => { t.onclick = () => { box.querySelectorAll("tr.sel").forEach(x => x.classList.remove("sel")); t.classList.add("sel"); const [i, k] = t.dataset.i.split(":"); open1([+i], k); }; t.onkeydown = e => { if (e.key === "Enter") t.click(); }; }); }
/* 訓読のデータは大きいので，歌を開いたときに読む */
let KUN_P = null; const BASE = document.currentScript.src.replace(/app\.js.*$/, "");
const kunLoad = () => KUN_P || (KUN_P = new Promise((ok, ng) => { const s = document.createElement("script"); s.src = BASE + "kun.js"; s.onload = () => ok(window.KOUI_KUN); s.onerror = () => { KUN_P = null; ng(Error("kun.js")); }; document.head.append(s); }));
const pick = (s, add) => { $("#jkd").open = true; setJF(add ? J.add(JF, s) : s); if (!document.querySelector("#t-a").hidden) tab("q"); JP(); }; pick.active = () => !!JF; pick.list = $("#home").href.replace(/#.*$/, "") + "#x=";
function open1(is, k){ const r = $("#right"); K.detail(r, is, {kun:kunLoad, pick}); if (k !== undefined){ const t = r.querySelector(`[data-row="${is[0]}:${k}"]`); if (t) r.kouiHold(t.dataset.row); } r.scrollTop = 0; if (innerWidth <= 800) r.scrollIntoView(); const n = K.numOf(R[is[0]]); if (n) history.replaceState(null, "", `#MYS.${n[0]}.${n[1]}`); }
$("#fq").onsubmit = e => { e.preventDefault(); ONE = null; N = 200; search(); }; $("#qg").onchange = drawQ;
$("#qt").onclick = () => save("koui.tsv", [EN ? ["poem", "part", "context", "base text", "variant", "witnesses", "edited text", "kind", "entry in the source"] : ["歌", "部分", "前後", "底本の字", "異文", "本", "本文の字", "種類", "もとの記載"], ...LAST.map(x => [K.nameOf(x.i), PART[x.l[0]] || "", ctxT(x.i, x.l), x.a, x.b, x.ws.map(w => w[1] + (w[2] ? `（${w[2]}）` : "")).join(" "), x.l[4], x.l[7], x.l[10]])]);
/* 誤写説 */
const CJ = []; R.forEach((r, i) => r[4].forEach((l, k) => l[8].forEach(c => CJ.push({i, k, l, c})))); let CL = [];
function conj(){
  const w = $("#cw").value, s = $("#cs").value, q = $("#cq").value.trim(), ed = $("#ce").checked || K.EDN.has(w);
  CL = CJ.filter(x => jt(x.i) && (ed || !x.c[3]) && (!w || x.c[1].includes(w)) && (s === "" || x.c[2] === +s) && (!q || (x.c[0] + x.l[3]).includes(q)));
  $("#rc").innerHTML = `<p class="km">${TT(`${fmt(CL.length)} 件`, `${fmt(CL.length)} proposals`)}</p><table class="r"><tr><th>${TT("歌", "Poem")}</th><th>${TT("底本の字と前後", "Base text in context")}</th><th>${TT("説", "Proposed")}</th><th>${TT("立てた人・本", "Proposed by")}</th><th>${TT("写本の異文", "Variants in manuscripts")}</th></tr>` + CL.map(x => { const o = x.l[6].filter(w => w[0] === "m" && w[3] !== x.l[3]); return `<tr data-i="${x.i}:${x.k}" tabindex="0"><td class="id">${esc(K.nameOf(x.i))}</td><td class="cx">${ctx(x.i, x.l, x.l[3])}</td><td class="cx">${K.show(x.c[0])}${x.c[2] ? `<br><small class="km">${TT("本文に採用", "adopted")}</small>` : ""}</td><td>${esc(x.c[1].map(nms).join(TT("，", ", "))) || `<span class="km">${TT("記載なし", "not stated")}</span>`}</td><td>${o.length ? [...new Set(o.map(w => w[3]))].map(s => `<span class="cx">${K.show(s)}</span> ${sigs(o.filter(w => w[3] === s))}`).join("<br>") : ""}</td></tr>`; }).join("") + `</table>`; rowBind($("#rc"));
}
$("#fc").onsubmit = e => { e.preventDefault(); conj(); }; ["#cw", "#cs", "#ce"].forEach(s => $(s).onchange = conj);
$("#ct").onclick = () => save("gosha_setsu.tsv", [EN ? ["poem", "context", "base text", "proposed", "proposed by", "adopted in the edited text", "entry in the source"] : ["歌", "前後", "底本の字", "説の字", "立てた人・本", "本文に採用", "もとの記載"], ...CL.map(x => [K.nameOf(x.i), ctxT(x.i, x.l), x.l[3], x.c[0], x.c[1].join(" "), x.c[2] ? "○" : "", x.l[10]])]);
/* 写本の文字面 */
let FN = 40;
function faces(){
  const ms = $("#fm").value, v = +$("#fv").value || 0, m = /^(\d+)(?:\D+(\d+))?$/.exec($("#fn").value.normalize("NFKC").trim()), co = $("#fco").checked; $("#fcl").hidden = ms !== "西"; $("#fol").hidden = ms === "西";
  const L = []; R.forEach((r, i) => { const n = K.numOf(r); if (!jt(i) || v && volOf(i) !== v || m && (!n || n[1] < +m[1] || n[1] > +(m[2] || m[1]))) return; if (ms !== "西" && $("#fo").checked && !(ms === "広" ? K.HZ.t[i] : r[4].some(l => l[6].some(w => w[0] === "m" && w[1] === ms)))) return; L.push(i); });
  const wl = D.wl.filter(w => w[0] === ms && (w[3][v] || w[4].length || !v && Object.keys(w[3]).length));
  $("#rf").innerHTML = K.legend(ms) + (wl.length ? `<p class="km">${TT("影印・画像：", "Facsimiles and images: ")}${wl.map(w => (w[3][v] ? `<a href="${K.ndl(w[3][v][0])}" target="_blank" rel="noopener" style="color:var(--accent)">${esc(nm(w[1]))}</a>` : esc(nm(w[1])) + " " + [...(v ? [] : Object.entries(w[3]).map(([a, x]) => [TT("巻" + a, "bk " + a), x[0], w[3][a][1]])), ...w[4]].map(x => `<a href="${K.ndl(x[1])}" target="_blank" rel="noopener" style="color:var(--accent)">${x[0]}</a>`).join(" ")) + ` (${K.ACC[w[2]]})`).join(TT("　", "; "))}</p>` : "") + `<p class="km">${TT(`${fmt(L.length)} 件`, `${fmt(L.length)} records`)}</p>` + L.slice(0, FN).map(i => `<div class="poem"><button data-o="${i}">${esc(K.nameOf(i))}</button>${[0, 1, 2].map(p => R[i][1 + p] ? `<div class="kf"><span class="kp">${PART[p]}</span>${K.face(i, p, ms, co)}</div>` : "").join("")}</div>`).join("") + (L.length > FN ? `<p><button class="b" id="fmore">${TT("続きを出す", "Show more")}</button></p>` : "");
  $("#rf").querySelectorAll("[data-o]").forEach(b => b.onclick = () => { const s = K.detail.st || (K.detail.st = {corr:false}); s.ms = ms; s.corr = co; open1([+b.dataset.o]); });
  $("#rf").querySelectorAll("[data-k]").forEach(e => e.onclick = () => { const [i, k] = e.dataset.k.split(":"); const s = K.detail.st || (K.detail.st = {corr:false}); s.ms = ms; s.corr = co; open1([+i], k); });
  if ($("#fmore")) $("#fmore").onclick = () => { FN += 80; faces(); };
}
$("#ff").onsubmit = e => { e.preventDefault(); FN = 40; faces(); }; ["#fm", "#fv", "#fco", "#fo"].forEach(s => $(s).onchange = () => { FN = 40; faces(); });
/* 諸本と校本 */
function about(){
  $("#t-a").innerHTML = (EN ? `<h2>What this is${K.TK}</h2>
<p>The variants are an experimental release. They were extracted by program from the collation column of the source, and errors or gaps may remain. Please check them against the Kōhon Man'yōshū or images of the manuscripts before using them in research.</p>
<p>The variants (<i>kōi</i> 校異) come from the collation column of Yoshimura Makoto, <i>Man'yōshū tekisuto dēta</i> 万葉集テキストデータ (revised May 2019), rearranged by place, witness and character. The base text (<i>teihon</i> 底本) is the Nishi Hongan-ji-bon 西本願寺本. There are ${fmt(R.reduce((a, r) => a + r[4].length, 0))} entries.</p>
<ul><li>This is not a complete collation. It records places where the text was emended and selected variants. If a witness is not cited, that does not mean that it agrees with the base text.</li>
<li>The text of the Nishi Hongan-ji-bon was made by putting the emended characters back to those of the base text. Forms such as 乗, 傳, 兩 and 國 are normalized, so a study of character forms needs the facsimile.</li>
<li>External characters (gaiji 外字) in the source were replaced by Unicode characters of the same shape. Eight without an equivalent were replaced by the usual form, and three are shown as 〓.</li>
<li>For the other manuscripts only the characters cited are known. Characters in grey are those of the edited text, not of the manuscript.</li>
<li>For the Hirose-bon 広瀬本, the 55 poems (MYS 2.85–140) transcribed in the TEI data of KU-ORCAS, Kansai University, were compared with the text and the differences added, except for mere differences of character form.</li>
<li>The place of each variant was read by program from the notation of the source; some twenty irregular entries were read by hand. Where the same character occurs several times, as with 歌・謌・哥, the place may remain undecided.</li></ul>
<h2>Terms</h2><table class="kt">${[["底本", "teihon, base text"], ["異文", "ibun, variant reading"], ["誤写説", "goshasetsu, proposal that the transmitted text goes back to a scribal error"], ["題詞", "daishi, headnote"], ["左注", "sachū, endnote"], ["訂正", "corrected in the manuscript"], ["右書・左書", "written to the right or left of the line"], ["上書", "written over the original character"], ["頭書", "written in the upper margin"], ["貼紙", "on a pasted slip"], ["別筆", "in another hand"], ["朱書・朱筆", "in vermilion"]].map(x => `<tr><td class="kb">${x[0]}</td><td>${x[1]}</td></tr>`).join("")}</table>
<h2>Using the Kōhon Man'yōshū 校本萬葉集</h2>
<p>The Kōhon takes the Kan'ei printed edition 寛永版本 as its base text and collects the variants of the witnesses. A page of the text volumes has, from the top:</p>
<ul><li>Top margin: the sigla of the witnesses collated for each poem or headnote.</li><li>Upper register: bibliographic notes, such as readings written in vermilion, losses and annotations. Headnotes and endnotes of the Ruijū koshū and Koyō ryakuruijūshō are given here and are easily missed.</li><li>Main register: variants of the kanji text ［本文］, of the readings ［訓］, and the views of commentaries ［諸説］.</li></ul>
<p>Points to note:</p>
<ul><li>Variant character forms and interchangeable characters are in principle not reported. See first the table 「校異を出さざる異体字ならびに通用字の表」 in the introductory volume.</li><li>The supplements are in separate volumes, so look up each poem in the main part, the Shin zōho 新増補 and the Tsuiho 追補. The three Bessatsu 別冊 are a facsimile of the Hirose-bon.</li><li>The Tsuiho gives the collation of the Hirose-bon but leaves out small differences. Always check the facsimile or the images.</li><li>In the Shin zōho, the Yōmei-bon 陽明本 is reported only where it differs from the Onkodō-bon 温故堂本, and the Konoe-bon 近衛本 only where it differs from the Ōya-bon 大矢本. The absence of a siglum is meaningful.</li><li>In the Shin zōho, sigla with a prime denote other books: 元′ a traced or facsimile copy, 天′ Ban Nobutomo's <i>Ken Tenji-bon</i> 検天治本, 類′ <i>Ruijū Man'yō</i> 類聚萬葉.</li></ul>
<p class="km">After Ogawa Yasuhiko 小川靖彦, 「『校本萬葉集』の理念と方法」 (in 『萬葉写本学入門』, Kasama Shoin), pp. 18–25, and Sasahara Hiroyuki 笹原宏之, 「上代の字体入門」, p. 26.</p>
<p>Image numbers are estimated from the beginning of each book and the length of the poems, and may be a few images off${K.TF}. Those for the Tsuiho and the Bessatsu are especially rough, since their tables of contents do not show where the books begin. If you enter the right number with “correct” in the right-hand column, the neighbouring poems are shifted as well. For the Hirose-bon the misbinding was checked on the images: volume 2 runs book 3 first half, book 4 second half, book 4 first half, book 3 second half; the end of book 17 is in volume 5; book 10 survives only up to 1976. Corrections entered so far: ${K.anchors()}. <button class="b" id="an">Save corrections (kohon_anchor.tsv)</button></p>
<p>To compare the Kōhon with images of the manuscripts, see the <a href="https://www.manyou.gr.jp/SMAN_1/" target="_blank" rel="noopener">万葉集校本データベース</a> (registration required, in Japanese).</p>
` : `<h2>この資料の性格${K.TK}</h2>
<p>校異は試験公開．元の校異欄から機械で読み取ったもので，読み取りの誤りや抜けが残っている可能性がある．研究に使うときは，校本萬葉集や写本の画像で確かめてほしい．</p>
<p>校異は，吉村誠『万葉集テキストデータ』（2019 年 5 月改訂）の校異欄を，箇所・本・字に分けて組み直したもの．底本は西本願寺本で，${fmt(R.reduce((a, r) => a + r[4].length, 0))} 項目ある．</p>
<ul><li>異同を網羅したものではない．本文を改めた箇所と，参考になる異文が選ばれている．ある本が挙がっていないことは，その本が底本と同じ字であることを意味しない．</li>
<li>西本願寺本の文字面は，改めた字を底本の字に戻して作った．乗・傳・兩・國などは一つの字体に統一されているので，字体の研究には影印を見る必要がある．</li>
<li>元の資料の外字は，同じ字形の Unicode の字に置き換えた．見つからない 8 字種は通用の字で代え，残る 3 字種は〓で示す．</li>
<li>ほかの写本は，記された字だけがわかる．灰色の字は校訂本文の字で，その本の字ではない．</li>
<li>広瀬本は，関西大学 KU-ORCAS の『廣瀬本万葉集』TEI データに翻刻のある 55 首（巻2 の 85〜140 番）を本文と比べ，違うところを加えた．字体だけの違いは除いた．</li>
<li>略号の付く位置は，校異欄の書き方と本文の印から機械で読み取り，変則的な書き方の 20 余りは手で読み下した．歌・謌・哥のように同じ字が何度も出る箇所では，位置が定まらないことがある．</li></ul>
<h2>校本萬葉集の引き方</h2>
<p>校本萬葉集は寛永版本を底本にして，諸本の異文を集めている．本文編の一頁は，上から次のようになっている．</p>
<ul><li>上の欄外：歌や題詞ごとに，校合に使った本の略号．</li><li>上欄：訓を朱で書くといった書誌情報，欠損，書き入れなど．類聚古集と古葉略類聚鈔の題詞・左注はここに出るので，見落としやすい．</li><li>本欄：［本文］に漢字本文の異同，［訓］に訓の異同，［諸説］に注釈書などの説．</li></ul>
<p>引くときの注意</p>
<ul><li>異体字・通用字の違いは原則として校異に出ない．首巻の「校異を出さざる異体字ならびに通用字の表」を先に見る．</li><li>増補・新増補・追補は別の冊になっているので，同じ歌を本編・新増補・追補で引く．別冊三冊は広瀬本の影印．</li><li>追補は広瀬本との校合を載せるが，細かな異同は省かれているので，別冊の影印か関西大学の画像を必ず見る．</li><li>新増補の陽明本は温故堂本と，近衛本は大矢本と違うところだけを記す．略号がないことに意味がある．</li><li>新増補でダッシュの付く略号は別の本を指す．元′ は影写本か模写，天′ は伴信友『検天治本』，類′ は『類聚萬葉』．</li></ul>
<p class="km">小川靖彦「『校本萬葉集』の理念と方法」（『萬葉写本学入門』笠間書院）pp. 18–25，笹原宏之「上代の字体入門」p. 26 による．</p>
<p>コマの番号は，巻の始まりの位置と歌の長さをもとに推定したもので，数コマずれることがある${K.TF}．追補と別冊は目次から巻の区切りが取れなかったので，とくに粗い．右の欄の「コマを直す」で正しい番号を入れると，前後の歌も合わせてずれる．広瀬本の原本は，綴じ違いを画像で確かめたうえで対応づけた．第2冊は巻3前半・巻4後半・巻4前半・巻3後半の順，巻17 の終わりは第5冊，巻10 は 1976 番までしか残らない．いま ${K.anchors()} 件の直しがある．<button class="b" id="an">直しを保存（kohon_anchor.tsv）</button></p>
<p>校本萬葉集を写本の画像で対照したいときは，<a href="https://www.manyou.gr.jp/SMAN_1/" target="_blank" rel="noopener">万葉集校本データベース</a>（登録制）がある．</p>
`) + `<h2>${TT("諸本", "Witnesses")}</h2><p class="km">${TT("画像は国立国会図書館デジタルコレクションと国書データベース．国書データベースには，ほかにも『万葉集』の写本・版本が多くある", "Images are in the NDL Digital Collections and the Kokusho Database, which has many more manuscripts and printed editions of the Man'yōshū")}${TT("（", " (")}<a href="https://kokusho.nijl.ac.jp/work/7341?ln=${EN ? "en" : "ja"}" target="_blank" rel="noopener">${TT("一覧", "list")}</a>${TT("）．", ").")}</p><table class="kt"><tr><th>${TT("略号", "Siglum")}</th><th>${TT("本", "Witness")}</th><th>${TT("記された箇所", "Places cited")}</th><th>${TT("影印・画像", "Facsimiles and images")}</th></tr>${D.ms.map(m => `<tr><td class="kb">${m[0]}</td><td>${esc(nms(m[1]))}</td><td class="num">${fmt(m[2])}</td><td>${D.wl.filter(w => w[0] === m[0]).map(w => `${esc(nm(w[1]))} (${K.ACC[w[2]]})<br>${Object.entries(w[3]).map(([v, x]) => `<a href="${K.ndl(x[0], x[2] ? x[2][0] : 1)}" target="_blank" rel="noopener">${TT("巻" + v, v)}</a>`).join(" ")} ${w[4].map(x => `<a href="${K.ndl(x[1])}" target="_blank" rel="noopener">${x[0]}</a>`).join(" ")}`).join("<br>")}${m[0] === "広" ? `<a href="${K.ndl(K.HZ.k[0])}" target="_blank" rel="noopener">${TT("国書データベース", "Kokusho Database")}</a>${TT("，", ", ")}<a href="${K.hzURL(1, 1)}" target="_blank" rel="noopener">${TT("関西大学デジタルアーカイブ", "Kansai University Digital Archives")}</a> (${K.ACC.o})` : ""}${D.fg.filter(x => x[0] === m[0]).map(x => `<br><a href="${K.ndl(x[4], x[5])}" target="_blank" rel="noopener">${esc(nm(x[1]))}</a> ${x[2]}–${x[3]}`).join("")}</td></tr>`).join("")}</table>` + (EN ? `
<h2>Sources and terms of use</h2><p>Hirose-bon transcription: 『廣瀬本万葉集』翻刻＆TEI化プロジェクト, Kansai University Asia Open Research Center (<a href="https://github.com/KU-ORCAS/manyoshuTEI" target="_blank" rel="noopener">source</a>), CC BY 4.0. Marginal additions were left out and the text was compared with the edited text.</p><p>Yoshimura Makoto 吉村誠, <i>Man'yōshū tekisuto dēta</i> 万葉集テキストデータ (<a href="http://c-able.ne.jp/~y_mura/" target="_blank" rel="noopener">source</a>). The collation column was adapted. Its notice permits redistribution, states that distribution is “in accordance with the GPL”, and asks that adapted texts acknowledge the source. Author and subject labels were repaired where characters were garbled, and their spellings unified and classified. Readings (kundoku, kana) are not included. The data in this folder are distributed under the GNU GPL. <a href="${$("#readme") ? $("#readme").href : "../README.md"}">README</a></p>` : `
<h2>出典と利用条件</h2><p>広瀬本の翻刻：関西大学アジア・オープン・リサーチセンター『廣瀬本万葉集』翻刻＆TEI化プロジェクト（<a href="https://github.com/KU-ORCAS/manyoshuTEI" target="_blank" rel="noopener">配布元</a>），CC BY 4.0．書き入れを除き，本文と比べて加工した．</p><p>吉村誠『万葉集テキストデータ』（<a href="http://c-able.ne.jp/~y_mura/" target="_blank" rel="noopener">配布元</a>）を延用し，校異欄を加工した．元の説明文は，再配布を自由とし，配布を「GPL準拠」とするとともに，加工したテキストを流布させるときは延用を明示するよう求めている．作者と事項は，文字化けを直し，表記をまとめて分類した．訓読・仮名は含めていない．このフォルダのデータは GNU GPL で配布する．<a href="README.md">README</a></p>`);
  $("#an").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([K.anchorTSV()])); a.download = "kohon_anchor.tsv"; a.click(); };
}
function tab(t){ document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === t)); ["q", "c", "f", "a"].forEach(x => $("#t-" + x).hidden = x !== t); if (t === "c") conj(); if (t === "f") faces(); if (t === "a") about(); }
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => tab(b.dataset.t));
function hash(){ const h = decodeURIComponent(location.hash.slice(1)), is = /^MYS/.test(h) ? K.find(h) : []; if (!is.length) return; ONE = is; N = 200; tab("q"); search(); open1(is); }
addEventListener("hashchange", hash); $("#fco").checked = false; const JP = J.panel($("#jkp"), () => JF, setJF, {all:R.map((_, i) => i).filter(i => K.numOf(R[i]))}); search(); hash();
