/* 作者・部立・年・場所・人物・主題・表現で歌を絞る．言島の検索と校異の画面の両方から使う．データは jikou.js */
window.JIKOU = (() => {
"use strict";
const D = window.JIKOU_DATA; if (!D) return null;
const EN = document.documentElement.lang === "en";
const F = [["au", "作者", "Author"], ["bu", "部立", "Section"], ["th", "主題", "Theme"], ["sh", "歌の種類・成り立ち", "Type and origin"], ["y", "年", "Year"], ["pl", "場所", "Place"], ["pe", "人物", "People"], ["hy", "表現・素材", "Expression"], ["et", "そのほか", "Other"]];
const TABS = F.filter(f => f[0] !== "et");
const KEY = F.map(f => f[0]), NAME = Object.fromEntries(F.map(f => [f[0], EN ? f[2] : f[1]])), NOAU = "作者の記載なし";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const IX = Object.fromEntries(Object.entries(D.v).map(([k, v]) => [k, new Map(v.map((x, i) => [x, i]))]));
/* 英語版では読みと訳を添える．表にないものは原語のまま */
const G = window.JIKOU_GLOSS || {}, gl = (k, v) => v === NOAU ? "no author recorded" : (G[k] || {})[v] || "";
/* 歌人の読みと生没年（people.js）：名 → [読み, 姓を含む読み, 生年, 没年, 注] */
const PP = window.JIKOU_PEOPLE || {}, ppl = (k, v) => (k === "au" || k === "pe") && Object.prototype.hasOwnProperty.call(PP, v) ? PP[v] : null;
const life = p => !p || !p[3] ? "" : p[2] ? `${p[2]}–${p[3]}` : EN ? `d. ${p[3]}` : `${p[3]} 年没`;
const yomi = (k, v) => { const p = ppl(k, v); return !p || EN ? "" : p[0]; };
const disp = (k, v) => EN && gl(k, v) ? `${v === NOAU ? "" : v + " "}${gl(k, v)}` : v;
const dispH = (k, v) => EN && gl(k, v) ? `${v === NOAU ? "" : esc(v) + " "}<span class="gl" lang="en">${esc(gl(k, v))}</span>` : esc(v) + (yomi(k, v) ? `<span class="gl">${esc(yomi(k, v))}</span>` : "");
/* 一首の詳細では，姓を含む読みと生没年も出す */
const dispL = (k, v) => { const p = ppl(k, v); if (!p) return dispH(k, v); const o = EN ? "" : p[1] && p[1] !== p[0] ? "　" + esc(p[1]) : "", l = life(p); return dispH(k, v) + (o || l || p[4] ? `<span class="gl">${o}${l ? `　<span title="${EN ? "born – died" : "生年–没年"}">${l}</span>` : ""}${p[4] && !EN ? "　" + esc(p[4]) : ""}</span>` : ""); };
/* 一覧の中を探すときの照合：字体・ローマ字・かなの違いを越える */
const OLD = {廣:"広", 國:"国", 眞:"真", 嶋:"島", 邊:"辺", 櫻:"桜", 縣:"県", 龍:"竜", 圓:"円", 澤:"沢", 蟲:"虫", 對:"対", 惠:"恵", 靜:"静", 釆:"采", 豐:"豊", 譽:"誉", 戀:"恋", 羇:"羈", 皈:"帰"};
const KR = (() => { const m = {}, r = (k, c) => [...k].forEach((x, i) => { m[x] = c + "aiueo"[i]; }); r("あいうえお", ""); r("かきくけこ", "k"); r("がぎぐげご", "g"); r("さしすせそ", "s"); r("ざじずぜぞ", "z"); r("たちつてと", "t"); r("だぢづでど", "d"); r("なにぬねの", "n"); r("はひふへほ", "h"); r("ばびぶべぼ", "b"); r("ぱぴぷぺぽ", "p"); r("まみむめも", "m"); r("らりるれろ", "r");
  return Object.assign(m, {し:"shi", じ:"ji", ち:"chi", ぢ:"ji", つ:"tsu", づ:"zu", ふ:"fu", や:"ya", ゆ:"yu", よ:"yo", わ:"wa", ゐ:"i", ゑ:"e", を:"o", ん:"n"}); })();
const rom = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "").replace(/o[ou]/g, "o").replace(/uu/g, "u").replace(/mb/g, "nb").replace(/mm/g, "nm");
const kan = s => [...s.replace(/麿/g, "麻呂")].map(c => OLD[c] || c).join("");
const k2r = s => [...s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))].map(c => KR[c] || c).join("").replace(/(sh|ch|j)i([ゃゅょ])/g, (_, a, b) => a + {ゃ:"a", ゅ:"u", ょ:"o"}[b]).replace(/i([ゃゅょ])/g, (_, b) => "y" + {ゃ:"a", ゅ:"u", ょ:"o"}[b]).replace(/っ(.)/g, "$1$1");
function finder(q){ const a = kan(q.trim()), h = /[ぁ-ゖァ-ヶ]/.test(a) && !/[\u3400-\u9fff]/.test(a) ? k2r(a) : a, r = /^[\x00-\x7f\u00c0-\u024f\s']+$/.test(h) ? rom(h) : "";
  return (k, v) => kan(v).includes(a) || r.length > 1 && !!ppl(k, v) && [ppl(k, v)[0], ppl(k, v)[1]].some(x => x && (rom(k2r(x)).includes(r) || rom(k2r(x.replace(/の/g, ""))).includes(r))) || r.length > 1 && !!gl(k, v) && v !== NOAU && (rom(gl(k, v)).includes(r) || rom(gl(k, v).replace(/ no /g, " ")).includes(r)); }
const rec = id => D.on[id];
/* 条件の書き方：au:大伴家持|笠女郎;th:望郷&宴席;-hy:枕詞;y:730-740　| は「どれか」，& は「すべて」 */
const allDef = k => k !== "au" && k !== "bu";   // 作者と部立は一首に一つなので「どれか」，ほかは「すべて」から始める
function parse(s){
  const S = []; String(s || "").split(";").forEach(p => { const m = /^(-?)([a-z]{1,2}):(.*)$/.exec(p.trim()); if (!m || !KEY.includes(m[2])) return;
    if (m[2] === "y"){ const y = /^(\d{3})?-?(\d{3})?$/.exec(m[3]); if (y && (y[1] || y[2])) S.push({k:"y", lo:+(y[1] || 0), hi:/-/.test(m[3]) ? +(y[2] || 999) : +y[1], t:m[3]}); return; }
    const v = m[3].split(/[|&]/).filter(Boolean); if (v.length) S.push({k:m[2], neg:!!m[1], v, all:v.length > 1 ? !m[3].includes("|") : allDef(m[2])}); });
  return S;
}
const write = S => S.filter(x => x.k === "y" || x.v.length).map(x => x.k === "y" ? "y:" + x.t : (x.neg ? "-" : "") + x.k + ":" + x.v.join(x.all && !x.neg ? "&" : "|")).join(";");
function test(S, skip){
  const C = S.filter(x => x.k !== skip || x.neg || x.all).map(x => x.k === "y" ? x : {...x, i:x.v.map(v => v === NOAU ? -1 : IX[x.k].has(v) ? IX[x.k].get(v) : -2)});
  return n => { const r = D.r[n]; if (!r) return false;
    return C.every(c => { if (c.k === "y") return (r.y || []).some(y => y[0] >= c.lo && y[0] <= c.hi); const a = r[c.k] || [], h = i => i === -1 ? !a.length : a.includes(i); return c.neg ? !c.i.some(h) : c.all ? c.i.every(h) : c.i.some(h); }); };
}
/* 検索から使う形：歌の ID（MYS.1.15）で確かめる */
function filter(s){ const S = parse(s); if (!S.length) return null; const t = test(S); return id => { const n = rec(id); return n !== undefined && t(n); }; }
const label = s => parse(s).map(x => x.k === "y" ? (EN ? `${x.t}` : `${x.t} 年`) : (x.neg ? (EN ? "not " : "除く ") : "") + x.v.map(v => disp(x.k, v)).join(x.neg || x.v.length < 2 ? (EN ? ", " : "・") : x.all ? (EN ? " and " : " かつ ") : (EN ? " or " : " または ")));
/* 条件を一つ足す（歌の詳細の作者・事項を押したとき） */
function add(s, one){ const S = parse(s), a = parse(one)[0]; if (!a) return s; if (a.k === "y") return write([...S.filter(x => x.k !== "y"), a]);
  S.forEach(x => { if (x.k === a.k && x.neg) x.v = x.v.filter(v => v !== a.v[0]); }); const g = S.find(x => x.k === a.k && !x.neg && x.v.length); if (!g) S.push(a); else if (!g.v.includes(a.v[0])) g.v.push(a.v[0]); return write(S); }
const vals = (n, k) => k === "y" ? (D.r[n].y || []).map(y => y[1]) : (D.r[n][k] || []).map(i => D.v[k][i]);
const author = id => { const n = rec(id); return n === undefined ? null : vals(n, "au")[0] || NOAU; };
const CSS = `.jk{border:1px solid var(--line);border-radius:4px;background:#fffdf8;padding:8px 10px;font-size:13px;flex:1 1 100%}.jk .tb{display:flex;flex-wrap:wrap;gap:2px;border-bottom:1px solid var(--line);margin-bottom:6px}.jk .tb button{border:0;background:none;padding:4px 9px;font:13px var(--gothic);color:var(--muted);cursor:pointer;border-bottom:2px solid transparent}.jk .tb button.on{color:var(--accent);border-color:var(--accent);font-weight:600}
.jk .ls{max-height:160px;overflow:auto;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start}.jk .it{border:1px solid var(--line);border-radius:12px;background:var(--paper);padding:2px 9px;font:13px/1.5 var(--gothic);color:var(--ink);cursor:pointer}.jk .it small{color:var(--muted);margin-left:4px}.jk .it.in{background:var(--accent);color:#fff;border-color:var(--accent)}.jk .it.in small{color:#fff}.jk .gl,.jkv .gl{font-style:normal;color:var(--muted);font-size:.94em}.jk .it.in .gl{color:#fff}.jk .sc{display:inline-flex;border:1px solid var(--accent);border-radius:12px;overflow:hidden;background:var(--accent);color:#fff;font-size:13px;line-height:1.5}.jk .sc.ex{background:#fffdf8;color:var(--accent)}.jk .sc>span{padding:2px 4px 2px 10px}.jk .sc.ex>span{text-decoration:line-through}.jk .sc .gl{color:inherit}.jk .sc button{border:0;border-left:1px solid currentColor;background:none;color:inherit;font:12px var(--gothic);padding:2px 8px;cursor:pointer}.jk .jkh{margin:5px 0 0;font-size:12px;color:var(--muted)}.jk .jkh summary{cursor:pointer}.jkb{display:inline-flex;align-items:center}.jkb .ad{font:11px var(--gothic);padding:0 5px;margin-left:-1px;color:var(--accent);text-decoration:none}.jk h4{font:600 12.5px var(--gothic);margin:6px 0 3px;color:var(--muted);flex:1 1 100%;display:flex;gap:8px;align-items:center}.jk .qb{width:min(24em,100%)}.jk .mode{font-size:12.5px;display:inline-flex;gap:10px;align-items:center}.jk .mode label{display:inline-flex;gap:4px;align-items:center}.jk .mode input{width:auto}.jk .lk2{border:0;background:none;color:var(--accent);text-decoration:underline;font:12.5px var(--gothic);cursor:pointer;padding:0}.jk .it.ex{text-decoration:line-through;border-color:var(--accent);color:var(--accent)}
.jk .sl{margin-bottom:6px;display:flex;flex-wrap:wrap;gap:4px;align-items:center}.jk .sl:empty{display:none}.jk input{font:14px var(--gothic);padding:3px 7px;border:1px solid var(--line);border-radius:4px;background:#fff;width:12em}.jk input.yr{width:5em}.jk p{margin:4px 0;font-size:12px;color:var(--muted)}.jkv{display:flex;flex-wrap:wrap;gap:3px 4px;margin:0}.jkv button{border:1px solid var(--line);border-radius:12px;background:#fffdf8;padding:1px 9px;font:12.5px var(--gothic);color:var(--ink);cursor:pointer}`;
if (!document.getElementById("jk-css")){ const s = document.createElement("style"); s.id = "jk-css"; s.textContent = CSS; document.head.append(s); }
/* 絞り込みの画面．get() は今の条件，set(s) で書き戻す．set のたびに呼び手が結果を出しなおす */
function panel(box, get, set, o = {}){
  let tab = "au", q = "", hlp = false; const mode = {};
  const all = o.all || Object.values(D.on);   // 言島では異伝を分けて数える（検索結果の首数とそろえる）
  const it = (S, k, v, n) => { const a = S.find(x => x.k === k && x.v && x.v.includes(v)); return `<button type="button" class="it ${a ? a.neg ? "ex" : "in" : ""}" aria-pressed="${!!a}" data-k="${k}" data-v="${esc(v)}">${dispH(k, v)}<small>${n.toLocaleString()}</small></button>`; };
  const count = (S, k) => { const t = test(S, k), c = new Map(); all.forEach(n => { if (t(n)){ const a = D.r[n][k] || []; (a.length ? a : k === "au" ? [-1] : []).forEach(i => c.set(i, (c.get(i) || 0) + 1)); } }); return [...c].map(([i, n]) => [i < 0 ? NOAU : D.v[k][i], n]).sort((a, b) => b[1] - a[1]); };
  function draw(keep){
    const S = parse(get()); S.forEach(x => { if (x.v && !x.neg && x.v.length === 1 && mode[x.k] !== undefined) x.all = mode[x.k]; });
    let h = `<div class="sl"><input type="text" id="jkq" class="qb" value="${esc(q)}" placeholder="${EN ? "find an author, theme, place … (e.g. Yakamochi, 望郷)" : "作者・主題・場所・人物などを探す　例：家持，やかもち，望郷"}" aria-label="${EN ? "find a label" : "作者・主題などを探す"}">${q ? `<button type="button" class="lk2" id="jkqx">${EN ? "back to the lists" : "一覧に戻る"}</button>` : ""}</div>`;
    h += `<div class="sl" id="jksel">${S.flatMap(x => x.k === "y" ? [`<span class="sc"><span>${esc(x.t)}${EN ? " CE" : " 年"}</span><button type="button" data-rm="y" aria-label="${EN ? "remove" : "外す"}">×</button></span>`] : x.v.map(v => `<span class="sc${x.neg ? " ex" : ""}"><span>${dispH(x.k, v)}</span><button type="button" data-ng="${x.k}" data-v="${esc(v)}" title="${x.neg ? (EN ? "show poems with this label" : "これに当たる歌を出す") : (EN ? "leave out poems with this label" : "これに当たる歌を除く")}">${x.neg ? (EN ? "include" : "含める") : (EN ? "exclude" : "除く")}</button><button type="button" data-rm="${x.k}" data-v="${esc(v)}" aria-label="${EN ? "remove" : "外す"}">×</button></span>`)).join("")}${S.length ? `<b id="jkn">${all.filter(test(S)).length.toLocaleString()} ${EN ? "poems" : "首"}</b>${o.go ? ` <button type="button" class="lk2" id="jkgo">${EN ? "see results" : "結果を見る"}</button>` : ""}` : ""}</div>`;
    if (q){
      const f = finder(q), L = TABS.filter(t => t[0] !== "y").map(t => [t[0], count(S, t[0]).filter(x => f(t[0], x[0]))]).filter(x => x[1].length);
      h += `<div class="ls">${L.map(([k, l]) => `<h4>${NAME[k]}${l.length > 1 ? ` <button type="button" class="lk2" data-all="${k}">${EN ? `any of these ${l.length}` : `この ${l.length} 項目のどれかで絞る`}</button>` : ""}</h4>${l.slice(0, 200).map(x => it(S, k, x[0], x[1])).join("")}`).join("") || `<p>${S.length ? (EN ? "Nothing found among the poems that meet the conditions." : "いまの条件に当たる歌の中には見つからない．") : (EN ? "Nothing found." : "見つからない．")}</p>`}</div>`;
    } else {
      h += `<div class="tb" role="tablist">${TABS.map(f => `<button type="button" role="tab" aria-selected="${f[0] === tab}" data-tb="${f[0]}"${f[0] === tab ? ' class="on"' : ""}>${NAME[f[0]]}</button>`).join("")}</div>`;
      if (tab === "y"){
        const t = test(S.filter(x => x.k !== "y")), c = new Map(); all.filter(t).forEach(n => new Set((D.r[n].y || []).map(y => y[0])).forEach(y => c.set(y, (c.get(y) || 0) + 1)));
        const y = S.find(x => x.k === "y"); h += `<div class="sl"><input type="number" class="yr" id="jky0" min="690" max="770" value="${y && y.lo ? y.lo : ""}" placeholder="730" aria-label="${EN ? "from" : "始まりの年"}"> – <input type="number" class="yr" id="jky1" min="690" max="770" value="${y && y.hi < 999 ? y.hi : ""}" placeholder="740" aria-label="${EN ? "to" : "終わりの年"}"> ${EN ? "CE" : "年（西暦）"} <button type="button" class="it" id="jkyg">${EN ? "Apply" : "絞る"}</button></div><div class="ls">${[...c].sort((a, b) => a[0] - b[0]).map(([v, n]) => `<button type="button" class="it${y && v >= y.lo && v <= y.hi ? " in" : ""}" data-y="${v}">${v}<small>${n}</small></button>`).join("")}</div><p>${EN ? "Only poems for which a year is recorded." : "年の記された歌だけが対象．"}</p>`;
      } else {
        const g = S.find(x => x.k === tab && !x.neg), a = g ? g.all : mode[tab] !== undefined ? mode[tab] : allDef(tab), L = count(S, tab);
        if (tab !== "au" && tab !== "bu") h += `<div class="sl"><span class="mode" role="radiogroup">${EN ? "With several chosen here:" : "この欄で二つ以上選んだとき"} <label><input type="radio" name="jkmode" value="1"${a ? " checked" : ""}> ${EN ? "all of them" : "すべてに当たる歌"}</label><label><input type="radio" name="jkmode" value="0"${a ? "" : " checked"}> ${EN ? "any of them" : "どれかに当たる歌"}</label></span></div>`;
        h += `<div class="ls">${L.slice(0, 500).map(([v, n]) => it(S, tab, v, n)).join("") || `<p>${EN ? "No labels for these poems." : "いまの条件に当たる歌には，この欄の記載がない．"}</p>`}</div>`;
      }
    }
    h += `<details class="jkh"${hlp ? " open" : ""}><summary>${EN ? "About these labels" : "この欄の使い方と出典"}</summary>${EN ? "Click a label to choose it, click again to remove it. Different fields are combined with AND. Numbers are poems under the present conditions. The labels were assigned by Yoshimura Makoto (<i>Man'yōshū tekisuto dēta</i>, 2019) at his discretion and are not exhaustive; labels without an established translation are left in Japanese. Dates of poets follow Nakanishi Susumu, <i>Man'yōshū kajin shūsei</i> (1990); years of birth are counted back from the age at death." : "押すと選び，もう一度押すと外れる．ちがう欄どうしは，両方に当たる歌に絞る．数字は，いまの条件に当たる歌の数．作者と事項は吉村誠『万葉集テキストデータ』（2019 年）による．事項は校訂者の判断で付けたもので，網羅的ではない．歌人の読みと没年は中西進『萬葉集歌人集成』（講談社，1990 年）により，生年は享年から逆算した．"}</details>`;
    const sc = box.querySelector(".ls"), top = keep && sc ? sc.scrollTop : 0;
    box.innerHTML = h; box.className = "jk"; if (keep && box.querySelector(".ls")) box.querySelector(".ls").scrollTop = top;
    const on = (s, f) => box.querySelectorAll(s).forEach(b => b.onclick = () => f(b));
    const upd = S2 => { set(write(S2)); draw(true); };
    const off = (k, v) => S.map(x => x.k === k && x.v ? {...x, v:x.v.filter(y => y !== v)} : x).filter(x => x.k === "y" || x.v.length);
    const put = (S2, k, v, neg) => { const g = S2.find(x => x.k === k && !!x.neg === neg); g ? g.v.push(v) : S2.push({k, neg, v:[v], all:!neg && (mode[k] !== undefined ? mode[k] : allDef(k))}); return S2; };
    const dh = box.querySelector(".jkh"); dh.ontoggle = () => { hlp = dh.open; }; const go = box.querySelector("#jkgo"); if (go) go.onclick = o.go;
    on("[data-tb]", b => { tab = b.dataset.tb; draw(); });
    on("[data-rm]", b => upd(b.dataset.rm === "y" ? S.filter(x => x.k !== "y") : off(b.dataset.rm, b.dataset.v)));
    on("[data-ng]", b => { const k = b.dataset.ng, v = b.dataset.v, neg = S.some(x => x.k === k && x.neg && x.v.includes(v)); upd(put(off(k, v), k, v, !neg)); });
    on(".ls [data-v]", b => { const k = b.dataset.k, v = b.dataset.v, has = S.some(x => x.k === k && x.v && x.v.includes(v)); upd(has ? off(k, v) : put(off(k, v), k, v, false)); });
    on("[data-all]", b => { const k = b.dataset.all, f = finder(q); mode[k] = false; upd([...S.filter(x => x.k !== k || x.neg), {k, neg:false, all:false, v:count(S, k).filter(x => f(k, x[0])).map(x => x[0])}]); });
    box.querySelectorAll('[name="jkmode"]').forEach(r => r.onchange = () => { mode[tab] = r.value === "1"; S.forEach(x => { if (x.k === tab && !x.neg) x.all = mode[tab]; }); upd(S); });
    const yr = (a, b) => upd([...S.filter(x => x.k !== "y"), ...(a || b ? parse("y:" + (a === b ? a : `${a}-${b}`)) : [])]);
    on("[data-y]", b => { const y = S.find(x => x.k === "y"); y && y.lo === +b.dataset.y && y.hi === y.lo ? yr("", "") : yr(b.dataset.y, b.dataset.y); });
    const g = box.querySelector("#jkyg"); if (g) g.onclick = () => yr(box.querySelector("#jky0").value, box.querySelector("#jky1").value);
    const back = box.querySelector("#jkqx"); if (back) back.onclick = () => { q = ""; draw(); };
    box.querySelectorAll("input").forEach(i => i.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); if (g) g.click(); } });
    const qi = box.querySelector("#jkq"), typed = () => { const p = qi.selectionStart; q = qi.value; if (!q.trim()) q = ""; draw(); const i = box.querySelector("#jkq"); i.focus(); i.setSelectionRange(p, p); };
    qi.oninput = e => { if (!e.isComposing) typed(); }; qi.addEventListener("compositionend", typed);
  }
  draw(); return () => draw(true);
}
/* 一首の作者・事項．押すとその値で絞る */
/* 項目を押すと，それに当たる歌だけを探しなおす．pick.active() が真なら，いまの条件に足すボタンも出す．pick.list は言島の歌の一覧への入口 */
function card(n, pick){
  const d = document.createElement("table"); d.className = "kt"; const r = D.r[n] || {}, act = pick.active && pick.active();
  const b = (k, v, h) => { const a = `data-k="${k}" data-v="${esc(v)}"`; return `<span class="jkb"><button type="button" ${a} title="${EN ? "find the poems with this label" : "これに当たる歌を探す"}">${h}</button>${act ? `<button type="button" class="ad" ${a} data-ad="1" title="${EN ? "add to the present conditions" : "いまの条件に足して絞る"}">＋</button>` : ""}${pick.list ? `<a class="ad" href="${esc(pick.list + encodeURIComponent(k + ":" + v))}" title="${EN ? "list the poems in the corpus search" : "言島で歌の一覧を開く"}">${EN ? "poems" : "歌"}</a>` : ""}</span>`; };
  d.innerHTML = KEY.filter(k => r[k] && r[k].length && k !== "et").map(k => `<tr><th>${NAME[k]}</th><td><div class="jkv">${k === "y" ? r.y.map(y => b("y", y[0], `${esc(y[1])}　${y[0]}`)).join("") : vals(n, k).map(v => b(k, v, dispL(k, v))).join("")}</div></td></tr>`).join("");
  d.querySelectorAll("button").forEach(x => x.onclick = () => pick(`${x.dataset.k}:${x.dataset.v}`, !!x.dataset.ad)); return d;
}
/* いまの結果をさらに絞る候補：ids は結果の歌（D.r の番号），S は今の条件．全部には当たらない項目を多い順に */
function suggest(ids, s){
  const S = parse(s), out = []; if (ids.length < 2) return out;
  [["bu", 2], ["au", 3], ["th", 4], ["pl", 3], ["pe", 3]].forEach(([k, m]) => { const c = new Map(), sel = new Set(S.filter(x => x.k === k && x.v).flatMap(x => x.v));
    ids.forEach(n => new Set((D.r[n] || {})[k] || []).forEach(i => c.set(i, (c.get(i) || 0) + 1)));
    [...c].map(([i, n]) => [D.v[k][i], n]).filter(([v, n]) => n > 1 && n < ids.length && !sel.has(v)).sort((a, b) => b[1] - a[1]).slice(0, m).forEach(([v, n]) => out.push({k, v, n, q:`${k}:${v}`, h:dispH(k, v)})); });
  return out;
}
return {D, parse, write, add, suggest, disp, test, filter, label, vals, author, rec, panel, card, NAME, KEY, NOAU};
})();
