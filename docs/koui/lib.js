/* 萬葉集の校異：歌の詳細と写本の文字面を組み立てる．koui/index.html と言島の画面の両方から使う */
window.KOUI = (() => {
"use strict";
const EN = document.documentElement.lang === "en", TT = (ja, en) => EN ? en : ja;
/* 英語版の書名．確かな読みのないものは原語のまま */
const NE = EN ? {"西本願寺本":"Nishi Hongan-ji-bon", "元暦校本":"Genryaku kōhon", "類聚古集":"Ruijū koshū", "紀州本":"Kishū-bon", "古葉略類聚抄":"Koyō ryakuruijūshō", "細井本":"Hosoi-bon", "温故堂本":"Onkodō-bon", "嘉暦伝承本":"Karyaku denshō-bon", "天治本":"Tenji-bon", "大矢本":"Ōya-bon", "金沢本":"Kanazawa-bon", "金沢文庫本":"Kanazawa bunko-bon", "京大本":"Kyōdai-bon (Kyoto University)", "藍紙本":"Aigami-bon", "尼崎本":"Amagasaki-bon", "桂本":"Katsura-bon", "伝冷泉為頼筆本":"attr. Reizei Tameyori", "伝壬生隆祐筆本":"attr. Mibu Takasuke", "春日本":"Kasuga-bon", "寛永版本":"Kan'ei printed edition", "広瀬本（巻2 の 85〜140 番）":"Hirose-bon (MYS 2.85–140)",
"塙本":"Hanawa shobō edition", "桜楓社本":"Ōfūsha edition", "考":"Man'yōshū kō", "略解":"Ryakuge", "古義":"Kogi", "代匠記":"Daishōki", "代匠記（精撰本）":"Daishōki (seisen-bon)", "代匠記（初稿本）":"Daishōki (shokō-bon)", "定本":"Teihon", "新考（井上）":"Shinkō (Inoue)", "童蒙抄":"Dōmōshō", "大系":"Taikei", "新訓":"Shinkun", "新校":"Shinkō", "玉の小琴":"Tama no ogoto", "注釈（澤瀉）":"Chūshaku (Omodaka)", "全註釈":"Zenchūshaku", "略解（宣長説）":"Ryakuge (view of Norinaga)", "拾穂抄":"Shūsuishō", "全釈":"Zenshaku", "檜嬬手":"Hinotsumade", "菊沢季生":"Kikuzawa Sueo", "玉勝間":"Tamakatsuma", "橋本進吉":"Hashimoto Shinkichi",
"増補版（1979–80 年，岩波書店）":"Zōhoban 増補版 (Iwanami, 1979–80)", "新増補（1980–81 年，岩波書店）":"Shin zōho 新増補 (Iwanami, 1980–81)", "追補（1994 年，岩波書店）":"Tsuiho 追補 (Iwanami, 1994)", "別冊 広瀬本の影印（1994 年，岩波書店）":"Bessatsu 別冊: facsimile of Hirose-bon (Iwanami, 1994)",
"紀州本万葉集（後藤安報恩会，1941 年）":"Kishū-bon, facsimile (後藤安報恩会, 1941)", "西本願寺本万葉集（主婦の友社，1993–96 年）":"Nishi Hongan-ji-bon, facsimile (Shufunotomosha, 1993–96)", "元暦校本万葉集（晩翠軒，1922 年）":"Genryaku kōhon, facsimile (Bansuiken, 1922)", "元暦校本万葉集（勉誠社，1986 年）":"Genryaku kōhon, facsimile (Benseisha, 1986)", "類聚古集（煥文堂，1913–14 年）":"Ruijū koshū (Kanbundō, 1913–14)", "古葉略類聚鈔（佐佐木信綱，1923 年）":"Koyō ryakuruijūshō (Sasaki Nobutsuna, 1923)", "金沢本万葉集（佐佐木信綱，1924 年）":"Kanazawa-bon, facsimile (Sasaki Nobutsuna, 1924)", "伝壬生隆祐筆本万葉集（竹柏会，1941 年）":"attr. Mibu Takasuke, facsimile (Chikuhakukai, 1941)", "尼崎本万葉集（貴重図書影本刊行会，1932 年）":"Amagasaki-bon, facsimile (Kichō Tosho Eihon Kankōkai, 1932)",
"京大本（曼殊院旧蔵，京都大学附属図書館）":"Kyōdai-bon (formerly Manshu-in; Kyoto University Library)", "尼崎本（京都大学附属図書館）":"Amagasaki-bon (Kyoto University Library)", "寛永二十年版本（国文学研究資料館）":"Kan'ei 20 (1643) printed edition (National Institute of Japanese Literature)", "類聚古集の後代の写本（宮内庁書陵部，15 冊）":"Ruijū koshū, later copy (Shoryōbu, Imperial Household Agency, 15 vols)", "古葉略類聚鈔（宮内庁書陵部，5 冊）":"Koyō ryakuruijūshō (Shoryōbu, Imperial Household Agency, 5 vols)", "春日本断簡（国文学研究資料館，春日懐紙の紙背）":"Kasuga-bon fragments, verso of the Kasuga kaishi (NIJL)",
"元暦校本断簡（石水博物館）":"Genryaku kōhon fragment (Sekisui Museum)", "尼崎切（国文学研究資料館）":"Amagasaki-gire (NIJL)", "春日本断簡（関西大学図書館）":"Kasuga-bon fragment (Kansai University Library)", "柘枝切（国文学研究資料館）":"柘枝切 fragment (NIJL)", "栂きれ（国文学研究資料館）":"Toganoo-gire 栂きれ (NIJL)", "紺紙金泥の断簡（国文学研究資料館）":"fragment in gold on indigo paper (NIJL)", "全":"all"} : {};
const nm = s => NE[s] || s, nms = s => NE[s] ? `${s} ${NE[s]}` : s;
/* 校異欄の注記の用語 */
const TM = [["訂正", "corrected"], ["消去", "erased"], ["削除", "deleted"], ["復旧", "restored"], ["貼紙", "pasted slip"], ["頭書", "written in the upper margin"], ["別筆", "another hand"], ["朱", "in vermilion"], ["赭", "in red ochre"], ["左右書", "written on both sides"], ["右", "to the right"], ["左", "to the left"], ["上書", "written over"], ["下書", "underwriting"], ["挿入", "inserted"], ["補", "supplied"]];
const note = s => s && EN ? `<span title="${TM.filter(t => s.includes(t[0])).map(t => t[1]).join(", ")}">${esc(s)}</span>` : esc(s);
const D = window.KOUI_DATA, R = D.recs, PART = EN ? ["Headnote", "Text", "Endnote"] : ["題詞", "原文", "左注"], HZ = D.hz;
const MSN = Object.fromEntries(D.ms.map(x => [x[0], nms(x[1])])), EDN = new Set(D.sch.filter(x => x[2]).map(x => x[0]));
const ACC = EN ? {o:"open", s:"registered users", n:"on site only"} : {o:"公開", s:"図書館・個人送信", n:"館内限定"};
/* 試験公開の印 */
const trial = (ja, en) => ` <span class="trialtag" title="${TT("試験公開．" + ja, "Experimental: " + en)}">${TT("試験公開", "experimental")}</span>`;
const TF = trial("コマの番号は推定で，数コマずれることがある", "image numbers are estimates and may be a few images off"), TK = trial("機械で読み取ったもので，誤りや抜けがありうる", "extracted by program; may contain errors and gaps");
const esc0 = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const GNOTE = {M067614:"衤＋呆", M006665:"女＋嘆の右", M067616:"雨＋徽"};
const esc = s => esc0(s).replace(/[\u{2A700}-\u{2FFFF}]/gu, c => `<span title="${IDS[c] || ""} U+${c.codePointAt(0).toString(16).toUpperCase()}">${c}</span>`).replace(/[\ue000-\uf8ff]/g, c => { const g = window.KOUI_GAIJI, n = D.pua[c] || ""; return g && g[c] ? `<img class="gaiji" alt="〓" title="今昔文字鏡 ${n}" src="data:image/gif;base64,${g[c]}">` : `<span title="${GNOTE[n] || ""}　今昔文字鏡 ${n}">〓</span>`; });
/* 表示できる環境の少ない字には，組み立てを添える */
const IDS = {"𪫧":"⿰忄可", "𮦛":"⿱雨泳", "𬦸":"⿰足昆", "𮏽":"⿱艹叙", "𭞅":"⿰忄送", "𫈇":"⿱艹皀", "𪾧":"⿰目令"};
const kvf = s => [...s].map(c => D.kv[c] || c).join("");
/* 歌番号 → 記録 */
const IDX = new Map();
R.forEach((r, i) => { const m = /^(\d\d)\/(\d{4})(.*)$/.exec(r[0]); if (!m) return; [m[2], ...[...m[3].matchAll(/,(\d+)/g)].map(x => x[1])].forEach(n => { const k = +m[1] + "." + +n; IDX.has(k) ? IDX.get(k).push(i) : IDX.set(k, [i]); }); });
const numOf = r => { const m = /^(\d\d)\/(\d{4})/.exec(r[0]); return m ? [+m[1], +m[2]] : null; };
/* 番号のない序・書簡は次の歌の番号で呼ぶ */
const nameOf = i => { const m = /^(\d\d)\/(\d{4})(.*)$/.exec(R[i][0]); if (m) return `${+m[1]}.${+m[2]}${m[3]}`; for (let j = i + 1; j < R.length; j++){ const x = numOf(R[j]); if (x) return TT(`${x[0]}.${x[1]} の前の文`, `preface before ${x[0]}.${x[1]}`); } return TT("番号なし", "unnumbered"); };
const find = id => { const m = /^(?:MYS[. ])?(\d+)\.(\d+)([a-z]?)/i.exec(id); return m ? IDX.get(+m[1] + "." + +m[2]) || [] : []; };
/* 一つの箇所の諸本の字：[本の種類, 略号, 注記, 字] の並び．底本を先に */
function wits(l){ return [["m", "西", "", l[3], l[9] & 2 ? 1 : 0], ...l[5].map(c => ["m", "西", c[0], c[1], 0]), ...l[6].map(w => [...w, 0])]; }
const show = s => s === "" ? `<span class="kn">${TT("字なし", "no character")}</span>` : esc(s);
const wname = w => w[0] === "m" ? w[1] : w[1];
/* 写本の文字面．ms：略号，corr：西本願寺本で訂正後の字を採る */
function face(i, pi, ms, corr){
  const r = R[i], t = r[1 + pi]; if (!t) return "";
  const known = ms === "西" || ms === "広" && HZ.t[i] && pi === 1;
  const L = r[4].map((l, k) => [l, k]).filter(([l]) => l[0] === pi && !(l[9] & 4)).sort((a, b) => a[0][1] - b[0][1] || a[0][2] - b[0][2]);
  let out = "", p = 0;
  const plain = s => known ? esc(s) : `<span class="ku">${esc(s)}</span>`;
  for (const [l, k] of L){
    const id = `${i}:${k}`, at = `data-k="${id}"`;
    if (l[1] < p){ out = out.replace(/ data-h="([^"]*)"(?![\s\S]* data-h=)/, ` data-h="$1 ${id}"`); continue; }   // 前の箇所と重なるときは，同じ字を指す
    out += plain(t.slice(p, l[1])) + `<span data-h="${id}">`; p = l[2];
    if (ms === "西"){
      const fix = l[5].filter(c => /訂正|消去|削除|補/.test(c[0])), x = corr && fix.length ? fix[fix.length - 1][1] : l[3];
      if (x === l[4] && !fix.length && !(l[9] & 2)){ out += esc(x) + "</span>"; continue; }
      const note = (x !== l[4] ? TT(`本文では「${l[4] || "なし"}」．`, `Edited text: ${l[4] || "nothing"}. `) : "") + l[5].map(c => TT(`${c[0]}「${c[1] || "なし"}」`, `${c[0]}: ${c[1] || "nothing"}`)).join(TT("，", ", ")) + (l[9] & 2 ? TT("　もとの字は読めない", " (original illegible)") : "");
      out += x === "" ? `<span class="kz" ${at} title="${esc0(note)}">‸</span>` : `<span class="${l[9] & 2 && !corr ? "kq" : "kd"}" ${at} title="${esc0(note)}">${esc(x)}</span>`;
    } else {
      const w = l[6].filter(w => w[0] === "m" && w[1] === ms), m = w.find(x => !x[2]) || w[0];
      if (!m && known) out += esc(t.slice(l[1], l[2]));
      else if (!m) out += `<span class="kh" ${at} title="${TT(`この箇所に異同があるが，${esc0(MSN[ms])}の字は記されていない`, `variants exist here, but ${esc0(MSN[ms])} is not cited`)}">${esc(t.slice(l[1], l[2])) || "‸"}</span>`;
      else out += m[3] === "" ? `<span class="kz" ${at} title="${TT("この字がない", "character absent")}">‸</span>` : `<span class="kd" ${at}>${esc(m[3])}</span>`;
    }
    out += "</span>";
  }
  return out + plain(t.slice(p));
}
/* 校本萬葉集のコマ．手で直した目印（localStorage）があれば，その前後をずらす */
const AK = "koui-anchor"; let AN = {};
try { AN = JSON.parse(localStorage.getItem(AK) || "{}"); } catch (e) {}
function frame(e, v, n){
  const B = D.kb[e], E = B[1][v]; if (!E) return null;
  const at = (w, m) => B[1][w] ? B[1][w][2][m - B[1][w][1]] : undefined, f = at(v, n); if (f === undefined) return null;
  const a = Object.entries(AN).map(([k, x]) => [...k.split("|").map(Number), x]).filter(x => x[0] === e && (B[2] ? B[1][x[1]] && B[1][x[1]][0] === E[0] : x[1] === v) && at(x[1], x[2]) !== undefined).map(x => [x[2], x[3] - at(x[1], x[2])]).sort((x, y) => x[0] - y[0]);
  const vs = B[2] ? Object.values(B[1]).filter(x => x[0] === E[0]) : [E], P = [[Math.min(...vs.map(x => x[1])) - 1, 0], ...a, [Math.max(...vs.map(x => x[1] + x[2].length)), 0]]; let d = 0;
  for (let k = 0; k + 1 < P.length; k++) if (n >= P[k][0] && n <= P[k + 1][0]){ const [x0, y0] = P[k], [x1, y1] = P[k + 1]; d = n === x1 ? y1 : y0 + (y1 - y0) * (n - x0) / Math.max(1, x1 - x0); break; }
  return {pid:E[0], f:Math.max(1, Math.round(f + d)), fixed:AN[`${e}|${v}|${n}`] !== undefined, rough:!!B[2] && !a.length};
}
function setAnchor(e, v, n, f){ const k = `${e}|${v}|${n}`; if (f) AN[k] = f; else delete AN[k]; try { localStorage.setItem(AK, JSON.stringify(AN)); } catch (x) {} }
const anchorTSV = () => "# 版（0 増補版，1 新増補，2 追補，3 別冊）\t巻\t歌番号\tコマ\n" + Object.entries(AN).map(([k, x]) => k.split("|").join("\t") + "\t" + x).join("\n") + "\n";
/* k で始まるのは国書データベースの書誌ID */
const ndl = (pid, f) => pid[0] === "k" ? `https://kokusho.nijl.ac.jp/biblio/${pid.slice(1)}/${f || 1}?ln=${EN ? "en" : "ja"}` : `https://dl.ndl.go.jp/pid/${pid}/1/${f || 1}`;
const hzK = (b, f) => ndl(HZ.k[0], HZ.k[1][b - 1] + f - (b === 5 ? (f >= 87 ? 2 : f >= 32 ? 1 : 0) : 0));
const hzURL = (b, f) => `https://www.iiif.ku-orcas.kansai-u.ac.jp/books/${HZ.b[b - 1]}#?page=${f}`;
const fr = (x, near) => EN ? `image ${x}${near ? " or nearby" : ""}` : `${x} コマ${near || ""}`;
function links(v, n){
  let h = `<table class="kt"><tr><th>${TT("校本萬葉集", "Kōhon Man'yōshū")}</th><th>${TT("コマの見当", "Image (estimate)")}${TF}</th><th></th></tr>`;
  D.kb.forEach((k, e) => { const x = frame(e, v, n); if (x) h += `<tr><td>${esc(nm(k[0]))}</td><td><a href="${ndl(x.pid, x.f)}" target="_blank" rel="noopener">${fr(x.f, x.fixed ? "" : x.rough ? " 前後（粗い見当）" : " 付近")}</a></td><td><button type="button" data-an="${e}|${v}|${n}|${x.f}">${TT("コマを直す", "correct")}</button></td></tr>`; });
  h += `</table><table class="kt"><tr><th>${TT("写本の画像", "Manuscript images")}</th><th>${TT("コマの見当", "Image (estimate)")}${TF}</th><th></th></tr>`;
  const z = HZ.f[n], KU = TT("広瀬本（関西大学図書館）", "Hirose-bon (Kansai University Library)");
  h += z ? `<tr><td>${KU}</td><td><a href="${hzURL(z[0], z[1])}" target="_blank" rel="noopener">${TT(`第 ${z[0]} 冊 `, `vol. ${z[0]}, `)}${fr(z[1], z[2] ? "" : " 付近")}</a>${TT("　", ", ")}<a href="${hzK(z[0], z[1])}" target="_blank" rel="noopener">${TT("国書データベース", "Kokusho Database")}</a></td><td>${ACC.o}</td></tr>` : v === 10 && n > 1976 ? `<tr><td>${KU}</td><td colspan="2">${TT("この歌のある部分が原本に欠けている", "this part is missing from the manuscript")}</td></tr>` : "";
  D.wl.forEach(w => { const x = w[3][v]; if (!x) return; const f = x[2] ? x[2][n - x[1]] : 0; h += `<tr><td>${esc(nm(w[1]))}</td><td><a href="${ndl(x[0], f)}" target="_blank" rel="noopener">${f ? fr(f, " 付近") : TT("この巻の冊", "this volume")}</a></td><td>${ACC[w[2]]}</td></tr>`; });
  D.fg.forEach(x => { if (n >= x[2] && n <= x[3]) h += `<tr><td>${esc(nm(x[1]))}</td><td><a href="${ndl(x[4], x[5])}" target="_blank" rel="noopener">${TT("断簡", "fragment")} ${v}.${x[2]}–${x[3]}</a></td><td>${ACC.o}</td></tr>`; });
  return h + `</table><p class="km">${TT("校本萬葉集と刊行された影印は国立国会図書館デジタルコレクション，京大本・寛永版本・断簡などは国書データベース．校本萬葉集は図書館・個人送信なので，読むには利用者登録が要る．コマの番号は歌の長さをもとに推定したもので，数コマずれることがある．", "The Kōhon and the published facsimiles are in the NDL Digital Collections, the Kyōdai-bon, the Kan'ei edition and the fragments in the Union Catalogue Database of Japanese Texts (Kokusho Database). The Kōhon can be read by registered users of the NDL. Image numbers are estimated from the length of the poems and may be a few images off.")}</p>`;
}
function locTable(i){
  const r = R[i], L = r[4]; if (!L.length) return `<p class="km">${TT("校異の記載がない．", "No variants are recorded.")}</p>`;
  return `<table class="kt kl"><tr><th></th><th>${TT("本文", "Edited text")}</th><th>${TT("諸本・諸説", "Witnesses and proposals")}${TK}</th></tr>` + L.map((l, k) => {
    const g = new Map(); wits(l).forEach(w => { const a = g.get(w[3]) || g.set(w[3], []).get(w[3]); a.push(w); });
    const rd = [...g].map(([s, ws]) => `<div class="kr"><b>${show(s)}</b> ${ws.map(w => w[0] === "m" ? `<span class="ks" title="${esc0(MSN[w[1]] || "")}">${esc(w[1])}${w[2] ? `<small>${note(w[2])}</small>` : ""}${w[4] ? `<small>${TT("もとの字は読めない", "original illegible")}</small>` : ""}</span>` : w[0] === "s" ? `<span class="ks kc">${esc(nm(w[1]))}</span>` : `<span class="ks">${esc(w[1])}</span>`).join("")}</div>`).join("");
    return `<tr data-row="${i}:${k}" tabindex="0"><td>${l[0] < 0 ? TT("位置不明", "not located") : PART[l[0]]}${l[9] & 4 ? `<br><small>${TT("位置未確定", "position uncertain")}</small>` : ""}</td><td class="kb">${show(l[4])}</td><td>${rd}${l[8].length ? `<div class="km">${l[8].map(c => EN ? `${show(c[0])}: no manuscript cited here; ${c[3] ? "reading of a modern edition" : "proposed as the original before a scribal error"}${c[1].length ? ` (${esc(c[1].map(nms).join(", "))})` : ""}` : `「${show(c[0])}」は，写本・版本の例が挙がっていない${c[3] ? "校訂" : "誤写説"}${c[1].length ? `．${esc(c[1].join("，"))}` : ""}`).join("．")}</div>` : ""}${l[9] & 32 ? `<div class="km">${TT("広瀬本の翻刻と本文を比べて加えた箇所", "added by comparing the Hirose transcription with the text")}</div>` : ""}${l[9] & 1 ? `<div class="km">${TT("校異欄の書き方が変則的で，読み下しに迷いが残る：", "Irregular entry in the source; our reading of it is uncertain: ")}${esc(l[10])}</div>` : ""}</td></tr>`;
  }).join("") + `</table>`;
}
const CSS = `.kt{border-collapse:collapse;margin:6px 0 10px;font-size:13px}.kt th,.kt td{border:1px solid var(--line);padding:3px 8px;text-align:left;vertical-align:top}.kt th{background:var(--paper2);font-weight:600;white-space:nowrap}.kt a{color:var(--accent)}.kt button{background:none;border:0;color:var(--accent);font-size:12px;cursor:pointer;padding:0;text-decoration:underline}
.kb,.kr b,.kf{font-family:var(--mincho);font-size:17px;font-weight:400}.kr b{display:inline-block;min-width:1.4em;margin-right:6px}.ks{display:inline-block;border:1px solid var(--line);border-radius:3px;padding:0 4px;margin:0 3px 2px 0;background:#fffdf8;font-size:12px}.ks small,.kt small{font-size:10.5px;color:var(--muted);margin-left:2px}.kc{border-style:dashed}
.km{font-size:12.5px;color:var(--muted);margin:3px 0}.kn{font-size:12px;color:var(--muted)}.kf{line-height:2;margin:2px 0 8px;overflow-wrap:anywhere}.kd{background:var(--hit);cursor:pointer}.kq{background:var(--hit);border-bottom:2px dotted var(--accent);cursor:pointer}.kz{color:var(--accent);font-weight:700;cursor:pointer}.kh{border-bottom:2px dotted var(--accent);color:#7d7468;cursor:pointer}.ku{color:#7d7468}.kp{font-size:12px;color:var(--muted);margin-right:8px;font-family:var(--gothic)}
.trialtag{display:inline-block;margin-left:4px;padding:0 4px;border:1px solid #c98a2b;border-radius:3px;color:#9a5d00;font-family:var(--gothic);font-size:10px;font-weight:normal;line-height:1.5;vertical-align:1px;white-space:nowrap}header .trialtag{color:inherit;border-color:currentColor}.hv{background:#ffdf7e;box-shadow:0 0 0 2px var(--accent);border-radius:2px}.hv .kd,.hv .kq{background:none}.hv:empty::before{content:"‸";color:var(--accent);font-weight:700}.kl tr.hr td{background:#fff3cf}.kl tr[data-row]{cursor:pointer}.kf rt{font:10.5px var(--gothic);color:var(--muted)}.kf ruby{ruby-align:center}.gaiji{height:1em;vertical-align:-.12em}.kl tr.on td{background:#fff3cf}`;
if (!document.getElementById("koui-css")){ const s = document.createElement("style"); s.id = "koui-css"; s.textContent = CSS; document.head.append(s); }
/* 歌の詳細．box に描く */
function detail(box, is, o = {}){
  const draw = () => {
    if (!is.length){ box.innerHTML = `<p class="km">${TT("この歌の記録がない．", "No record for this poem.")}</p>`; return; }
    const st = detail.st || (detail.st = {ms:"西", corr:false});
    box.innerHTML = `<p class="km">${TT("文字面", "Text of")} <select id="kms">${D.ms.map(m => `<option value="${m[0]}"${m[0] === st.ms ? " selected" : ""}>${esc(nms(m[1]))}</option>`).join("")}</select>${st.ms === "西" ? ` <label><input type="checkbox" id="kco"${st.corr ? " checked" : ""}> ${TT("訂正後の字で出す", "after correction")}</label>` : ""}</p>` + legend(st.ms) +
      is.map(i => { const v = numOf(R[i]); return `<h3>${esc(nameOf(i))}</h3>` + [0, 1, 2].map(p => R[i][1 + p] ? `<div class="kf"><span class="kp">${PART[p]}</span>${face(i, p, st.ms, st.corr)}</div>${p === 1 && o.kun ? `<div class="kf" data-kun="${i}" hidden></div>` : ""}` : "").join("") + (st.ms === "広" && HZ.t[i] ? `<div class="kf"><span class="kp">${TT("訓", "Reading")}</span>${esc(HZ.t[i][1])}</div>` : "") + R[i][5].map(x => `<p class="km">${esc(x)}</p>`).join("") + locTable(i) + (v ? links(v[0], v[1]) : ""); }).join("") + (window.JIKOU ? `<h3>${TT("作者・事項", "Author and subject labels")}</h3><div id="kjk"></div>` : "") +
      `<p class="km">${TT("校異と訓読は吉村誠『万葉集テキストデータ』（2019 年）から．底本は西本願寺本．広瀬本の翻刻は関西大学 KU-ORCAS の『廣瀬本万葉集』TEI データ（CC BY 4.0）から．", "Variants and kundoku: Yoshimura Makoto, <i>Man'yōshū tekisuto dēta</i> (2019); base text Nishi-Honganji-bon. Hirose transcription: TEI data by KU-ORCAS, Kansai University (CC BY 4.0).")}${o.page ? ` <a href="${o.page}#MYS.${esc0((numOf(R[is[0]]) || [""]).join("."))}" target="_blank" rel="noopener" style="color:var(--accent)">${TT("校異の画面で開く", "Open in the variants page")}</a>` : ""}</p>`;
    const J = window.JIKOU, jc = box.querySelector("#kjk"); if (J && jc) is.forEach(i => jc.append(J.card(i, o.pick || (() => {}))));
    box.querySelector("#kms").onchange = e => { st.ms = e.target.value; draw(); };
    const c = box.querySelector("#kco"); if (c) c.onchange = () => { st.corr = c.checked; draw(); };
    bind(box, draw);
    if (o.kun) o.kun().then(Q => box.querySelectorAll("[data-kun]").forEach(e => { const h = ruby(Q, +e.dataset.kun); if (h){ e.innerHTML = `<span class="kp">${TT("訓読", "Kundoku")}</span>${h}`; e.hidden = false; } })).catch(() => {});
  };
  draw();
}
/* 訓読（漢字仮名まじり）に，漢字の読みを仮名で振る */
function ruby(Q, i){
  if (!Q.ix) Q.ix = new Map(Q.y.map((y, k) => [y, k])); const x = Q.k[Q.ix.get(i)]; if (!x) return "";
  const [s, rb] = x; let out = "", p = 0;
  for (let k = 0; k < rb.length; k += 3){ out += esc(s.slice(p, rb[k])); p = rb[k] + rb[k + 1]; const b = esc(s.slice(rb[k], p)); out += rb[k + 2] ? `<ruby>${b}<rt>${esc(rb[k + 2])}</rt></ruby>` : b; }
  return out + esc(s.slice(p));
}
function legend(ms){
  const k = (c, x) => `<span class="${c}">${x || "字"}</span> `;
  if (ms === "広") return `<p class="km">${k("kd")}${TT("校訂本文とちがう字など，異同のある箇所の字　訂正のあるものは初めの字．翻刻があるのは巻2 の 85〜140 番のうち 55 首", "characters at places with variants. Transcribed: 55 poems among MYS 2.85–140")}</p>`;
  return ms === "西" ? `<p class="km">${k("kd")}${TT("校訂本文とちがう字，書き入れのある字", "differs from the edited text, or annotated")}　${k("kq")}${TT("訂正された字だけがわかり，もとの字が読めない", "corrected; original illegible")}　${k("kz", "‸")}${TT("底本に字がない", "no character in the base text")}</p>`
    : `<p class="km">${k("kd")}${TT(esc(MSN[ms]) + "の字として記されているもの", "recorded for this manuscript")}　${k("kh")}${TT("異同のある箇所だが，この本の字は記されていない", "variants exist, but this manuscript is not cited")}　${k("ku")}${TT("校異の記載がない．校訂本文の字で，この本がこの歌を伝えるとは限らない", "no variant recorded: the edited text, not evidence for this manuscript")}</p>`;
}
function bind(box, redraw){
  /* 表の行と，題詞・原文の中の箇所を互いに示す．触れているあいだは仮に，押すと押した行に固定する */
  const spot = k => box.querySelectorAll(`[data-h~="${k}"]`), rows = [...box.querySelectorAll("tr[data-row]")]; let held = "";
  const light = k => { box.querySelectorAll(".hv").forEach(x => x.classList.remove("hv")); box.querySelectorAll("tr.hr").forEach(x => x.classList.remove("hr")); if (!k) return; spot(k).forEach(x => x.classList.add("hv")); const t = rows.find(x => x.dataset.row === k); if (t) t.classList.add("hr"); };
  const hold = k => { held = k; box.querySelectorAll("tr.on").forEach(x => x.classList.remove("on")); const t = rows.find(x => x.dataset.row === k); if (t) t.classList.add("on"); light(k); return t; };
  box.kouiHold = hold;
  rows.forEach(t => { const k = t.dataset.row; t.onmouseenter = t.onfocus = () => light(k); t.onmouseleave = t.onblur = () => light(held);
    t.onclick = () => { if (held === k){ hold(""); return; } hold(k); const e = spot(k)[0]; if (e) e.scrollIntoView({block:"nearest"}); }; t.onkeydown = e => { if (e.key === "Enter") t.click(); }; });
  box.querySelectorAll("[data-h]").forEach(e => { const k = e.dataset.h.split(" ")[0]; e.onmouseenter = () => light(k); e.onmouseleave = () => light(held); });
  box.querySelectorAll("[data-k]").forEach(e => { if (!e.closest(".kf")) return; e.onclick = () => { const t = hold(e.dataset.k); if (t) t.scrollIntoView({block:"nearest"}); }; });
  box.querySelectorAll("[data-an]").forEach(b => b.onclick = () => { const [e, v, n, f] = b.dataset.an.split("|").map(Number), td = b.parentElement;
    td.innerHTML = `<form><input type="number" min="1" value="${f}" aria-label="${TT("正しいコマ番号", "correct image number")}" style="width:5em"> <button type="submit">${TT("保存", "Save")}</button> <button type="button">${TT("取り消す", "Undo")}</button></form>`;
    const fm = td.firstChild; fm.onsubmit = ev => { ev.preventDefault(); setAnchor(e, v, n, +fm.querySelector("input").value || 0); redraw(); }; fm.querySelector('[type="button"]').onclick = () => { setAnchor(e, v, n, 0); redraw(); }; fm.querySelector("input").select(); });
}
return {TF, TK, D, R, EN, TT, nm, nms, note, HZ, hzURL, PART, MSN, EDN, ACC, esc, esc0, kvf, find, numOf, nameOf, wits, show, face, detail, links, ndl, anchorTSV, legend, anchors:() => Object.keys(AN).length};
})();
