/* 注釈書を選ぶ画面と，権利の表示．chushaku/index.html と言島の検索結果の両方が使う（lib.js のあとに読む）
   手元で開いたときだけ，../chushaku_local/list.js があれば読み，まだ本文のない注釈書と手元の PDF も並べる */
window.CHUPICK = (() => {
"use strict";
const C = window.CHULIB, esc = C.esc;
const css = document.createElement("style");
css.textContent = `.pk{--pk:var(--accent,#8e2b2b);--ln:var(--line,#d9cdb6);--mu:var(--muted,#6f655a);font-size:13px}
.pk button{font:inherit;cursor:pointer}.pk [hidden]{display:none!important}
.pk .tabs{display:flex;flex-wrap:wrap;gap:0 2px;border-bottom:1px solid var(--ln);margin:6px 0 8px}
.pk .tabs button{background:none;border:0;border-bottom:3px solid transparent;border-radius:0;color:var(--mu);padding:5px 9px 4px}
.pk .tabs button[aria-selected=true]{border-color:var(--pk);color:var(--ink,#2b2622);font-weight:600}
.pk .tabs small,.pk h4 small{font-weight:400;color:var(--mu);margin-left:4px}
.pk .bar{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin-bottom:6px}
.pk .bar input[type=search]{flex:1 1 150px;min-width:120px;max-width:260px;padding:4px 8px;border:1px solid var(--ln);border-radius:4px;background:#fffdf8;font:14px var(--gothic,sans-serif)}
.pk .bar label{display:inline-flex;gap:4px;align-items:center;margin:0}
.pk .acts{display:grid;gap:1px;margin-bottom:4px}.pk .acts span{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 10px}.pk .acts b{font-weight:600;min-width:7em}
.pk .lk{background:none;border:0;color:var(--pk);text-decoration:underline;padding:2px}
.pk .wrap{max-height:min(56vh,560px);overflow:auto;padding-right:4px;scrollbar-gutter:stable}
.pk h4{font:600 12.5px var(--gothic,sans-serif);margin:10px 0 5px}
.pk .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:5px;margin:0}
.pk .c{text-align:left;background:#fffdf8;border:1px solid var(--ln);border-radius:4px;padding:3px 7px 4px;color:var(--ink,#2b2622);line-height:1.35;min-width:0;position:relative}
.pk .c b{display:block;font:600 14.5px/1.4 var(--mincho,serif);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:13px}
.pk .c span{display:block;font-size:11px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pk .c[aria-pressed=true]{background:#f7e4dc;border-color:var(--pk)}.pk .c[aria-pressed=true] b{color:var(--pk)}.pk .c[aria-pressed=true]::after{content:"✓";position:absolute;right:5px;bottom:2px;font:600 12px var(--gothic,sans-serif);color:var(--pk)}.pk .c[aria-pressed=true] span{padding-right:12px}
.pk .c.pdf{border-left-width:4px;border-left-color:#7a8f6a}
.pk .c.plan{background:none;border-style:dashed;color:var(--mu)}
.pk .c.cur{outline:2px solid var(--pk);outline-offset:1px}
.pk .c i{position:absolute;right:5px;top:3px;font:normal 11px var(--gothic,sans-serif);opacity:.85}
.pk .key{display:flex;flex-wrap:wrap;gap:4px 14px;color:var(--mu);font-size:12px;margin:8px 0 0}.pk .key s{text-decoration:none;display:inline-block;width:20px;height:12px;border:1px solid var(--ln);border-radius:3px;background:#fffdf8;vertical-align:-1px;margin-right:4px}
.pk .key s.p{border-left:4px solid #7a8f6a}.pk .key s.n{border-style:dashed;background:none}
.pk .inf{border-top:1px solid var(--ln);margin-top:8px;padding-top:7px;line-height:1.6}.pk .inf b{font:600 15px var(--mincho,serif)}
.pk .inf .ed{display:flex;flex-wrap:wrap;gap:2px 12px;margin:3px 0}.pk .inf .ed label{margin:0;display:inline-flex;gap:4px;align-items:center}
.pk .nd{margin:4px 0;max-height:11em;overflow:auto}.pk .nd b{font:600 12.5px var(--gothic,sans-serif)}.pk .nd div{display:flex;flex-wrap:wrap;gap:1px 12px}.pk .nd div span{color:var(--mu)}
.pk .inf a,.rt a{color:var(--pk,#8e2b2b)}
.cpr{font:normal 11px var(--gothic,sans-serif);border:1px solid currentColor;border-radius:3px;padding:0 4px;color:#7a5a16;white-space:nowrap}
.rt{font-size:12.5px;color:var(--muted,#6f655a);line-height:1.65}`;
document.head.append(css);
let EN = false, LOC = null, WK = null;
const T = (j, e) => EN ? e : j;
/* 権利の区分．rightsstatements.org の区分に合わせる：PDM パブリックドメイン，InC 著作権保護期間中，UND 未確認 */
const PDM = () => `https://creativecommons.org/publicdomain/mark/1.0/${EN ? "" : "deed.ja"}`, INC = "https://rightsstatements.org/page/InC/1.0/", CNE = "https://rightsstatements.org/page/CNE/1.0/";
const ln = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
function rights(w){
  const r = w.r || {}, who = !r.d ? "" : r.w ? T(`${esc(r.w)}，${r.d} 年没`, `${esc(r.w)}, d. ${r.d}`) : T(`最後に没した著者 ${r.d} 年没`, `last surviving author d. ${r.d}`);
  if (w.eds.length && !w.L) return T(`著作権の保護期間が満了した資料（国会図書館がインターネット公開）${who ? "．" + who : ""}．本文は ${ln(PDM(), "パブリックドメイン")} で，自由に使える．`, `Out of copyright (published online by the National Diet Library)${who ? "; " + who : ""}. The text is in the ${ln(PDM(), "public domain")} and may be freely reused.`);
  if (r.s === "pd") return T(`著作権の保護期間は満了している${who ? "（" + who + "）" : ""}．本文が整えば，公開版にも載せられる．`, `Out of copyright${who ? " (" + who + ")" : ""}. The text can be published once it is ready.`);
  if (r.s === "c") return T(`${ln(INC, "著作権保護期間中")}${r.u ? `（${who ? who + "，" : ""}${r.u} 年末まで）` : ""}．手元だけで使い，本文も画像も公開しない．引用は，出典を明らかにして必要な範囲で．`, `${ln(INC, "In copyright")}${r.u ? ` (${who ? who + "; " : ""}until the end of ${r.u})` : ""}. For local use only; neither text nor images are published.`);
  return T(`${ln(CNE, "権利は未確認")}．確かめるまでは保護期間中のものとして扱う．`, `${ln(CNE, "Copyright not evaluated")}; treated as in copyright until checked.`);
}
const prot = w => !w.eds.length && (w.r || {}).s !== "pd";
const ERA = [[1600, "中世まで", "Up to 1600"], [1868, "江戸時代", "Edo period"], [1946, "明治から 1945 年", "1868–1945"], [2000, "1946 年から 1999 年", "1946–1999"], [9999, "2000 年から", "2000 onwards"]];
/* 本ごとにまとめる：同じ注釈書のいくつかの版は一つのボタンにする */
function works(){
  if (WK) return WK;
  const M = new Map(), get = (f, a) => { const k = f + "|" + a; if (!M.has(k)) M.set(k, {k, f, a, t:"", au:"", y:0, eds:[]}); return M.get(k); };
  C.ME.books.forEach((b, i) => { const w = get(b.f, b.w || b.a); w.eds.push(i); w.t = w.t || b.t; w.au = w.au || b.au; const y = b.wy || parseInt(b.y) || 0; if (y && (!w.y || y < w.y)) w.y = y; if (b.r) w.r = w.r || b.r; });
  if (LOC) LOC.works.forEach(x => { const w = get(x.f, x.a); if (x.in && !w.eds.length) w.eds = get(x.f, x.in).eds.slice(); if (!w.eds.length || !w.t) w.t = x.t; if (x.au) w.au = x.au; if (x.y) w.y = x.y; if (x.r) w.r = x.r; w.n = x.n; w.p = x.p; w.nn = x.nn; w.m = x.m; w.vp = x.vp; w.e = x.e; w.z = x.z; w.k2 = x.k; w.yr = x.yr; w.bk = x.bk; w.go = x.go; if (x.L !== undefined) w.L = x.L; });
  WK = [...M.values()].sort((a, b) => (a.y || a.e || 9998) - (b.y || b.e || 9998));
  return WK;
}
const fname = x => EN ? C.FEN[x] || x : (C.FJA || {})[x] || x;
const X = window.CHUTX, FO = X.order;
const NDL = {"公開":["インターネット公開", "open online"], "送信":["図書館・個人送信", "digitized transmission service"], "館内":["国会図書館内だけ", "on site at the NDL only"]};
/* box の中に作る．sel は版の番号（と，手元の PDF は "L:略称"）の Set．main(w) は，ボタンを押したときに選ぶ版 */
function mount(box, o){
  const st = {sc:"all", f:o.field}, multi = !o.fields; let f = o.field, now = null, q = "", rd = false, min = false, cur = null;
  const W = works().filter(w => !o.fields || o.fields.includes(w.f)), fs = [...new Set([...FO, ...W.map(w => w.f)])].filter(x => W.some(w => w.f === x)); if (!fs.includes(f)) f = fs[0]; st.f = f;
  const ids = w => [...(o.main ? o.main(w) : w.eds), ...(w.L !== undefined ? ["L:" + w.a] : [])], on = w => w.eds.some(i => o.sel.has(i)) || (w.L !== undefined && o.sel.has("L:" + w.a)), can = w => w.eds.length || w.L !== undefined;
  const hit = w => { if (!q) return true; const s = C.norm(w.a + w.t + w.au + w.eds.map(i => C.ME.books[i].t + C.ME.books[i].au + C.ME.books[i].e).join("")); return q.split(/[\s　]+/).filter(Boolean).every(x => s.includes(C.norm(x))); };
  const plans = W.some(w => !can(w)), cop = W.some(prot), pdfs = W.some(w => w.L !== undefined);
  box.classList.add("pk");
  box.innerHTML = `${multi ? '<div class="txx"></div>' : '<div class="tabs" role="tablist"></div>'}<div class="bar"><input type="search" placeholder="${T("書名・著者で探す", "Title or author")}" aria-label="${T("書名・著者で探す", "Title or author")}">${plans ? `<label><input type="checkbox" data-r>${T("読める本だけ", "Available only")}</label>` : ""}<label class="mn" hidden><input type="checkbox" data-m><span></span></label></div><div class="acts"></div><div class="wrap"></div><div class="key">${`<span><s></s>${T("本文を検索できる", "Full text")}</span>`}${pdfs ? `<span><s class="p"></s>${T("手元の PDF を開ける", "Opens the local PDF")}</span>` : ""}${plans ? `<span><s class="n"></s>${T("これから加える", "To be added")}</span>` : ""}${cop ? `<span>© ${T("著作権保護期間中，または未確認", "In copyright, or not yet checked")}</span>` : `<span>${T("ここに並ぶ本は，どれも著作権の保護期間が満了している．", "All of these works are out of copyright.")}</span>`}</div><div class="inf" hidden></div>`;
  const tabs = box.querySelector(multi ? ".txx" : ".tabs"), wrap = box.querySelector(".wrap"), inf = box.querySelector(".inf");
  const nice = s => String(s || "").replace(/・.*?(編|校|補).*$/, "").replace(/（コメント参照）/, "");
  const short = w => { const m = /^(.+)（([^）]+)）\d?$/.exec(w.a); return m && (w.au.replace(/[（）]/g, "").startsWith(m[2]) || m[2] === "未詳") ? m[1] : w.a; };
  function draw(){
    const cnt = F => { const v = W.filter(w => F.includes(w.f) && can(w)); return `${v.filter(on).length}/${v.length}`; };
    if (multi){ now = X.draw(tabs, st, {EN, esc, has:fs, num:cnt, change:() => { f = st.f; cur = null; inf.hidden = true; draw(); wrap.scrollTop = 0; }}); f = st.f; }
    else { tabs.innerHTML = fs.map(x => `<button type="button" role="tab" aria-selected="${x === f}" data-f="${esc(x)}">${esc(fname(x))}<small>${cnt([x])}</small></button>`).join(""); tabs.hidden = fs.length < 2; tabs.querySelectorAll("button").forEach(b => b.onclick = () => { f = b.dataset.f; cur = null; inf.hidden = true; draw(); wrap.scrollTop = 0; }); now = {scope:fs, genre:[f], sname:T("すべての文献", "All texts")}; }
    /* まとめて選ぶ・外す：開いている文献，そのジャンル，いまの範囲の三通り．絞り込んでいるときは，当てはまる本だけを動かす */
    const nh = q ? W.filter(w => w.f === f && can(w) && hit(w)).length : 0, L = [["f", [f], q ? T(`${fname(f)}のうち当てはまる ${nh} 点`, `${nh} matching in ${fname(f)}`) : fname(f)]];
    if (now.genre.length > 1 && now.genre.length < now.scope.length) L.push(["g", now.genre, now.gname]); if (now.scope.length > 1) L.push(["s", now.scope, now.sname]);
    const ac = box.querySelector(".acts"); ac.innerHTML = L.map(([k, , n]) => `<span><b>${esc(n)}</b><button type="button" class="lk" data-a="${k}-on">${T("全部選ぶ", "Select all")}</button><button type="button" class="lk" data-a="${k}-off">${T("全部外す", "Clear")}</button>${fs.length > 1 && !(k === "s" && (!multi || st.sc === "all")) ? `<button type="button" class="lk" data-a="${k}-only">${T("これだけ選ぶ", "Only these")}</button>` : ""}</span>`).join("");
    ac.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
      const [k, a] = b.dataset.a.split("-"), F = L.find(x => x[0] === k)[1], all = W.filter(can);
      if (a === "only") all.forEach(w => put(w, false)); all.filter(w => F.includes(w.f) && hit(w)).forEach(w => put(w, a !== "off"));
      const t = wrap.scrollTop, id = b.dataset.a; draw(); wrap.scrollTop = t; const n = box.querySelector(`[data-a="${id}"]`); if (n) n.focus({preventScroll:true}); if (o.change) o.change();
    });
    const mz = W.filter(w => w.f === f && w.z).length, ml = box.querySelector(".mn"); ml.hidden = !mz || rd; ml.querySelector("span").textContent = T(`写本の少ないものも出す（${mz}）`, `Include rare manuscripts (${mz})`);
    const V = W.filter(w => w.f === f && hit(w) && (!rd || can(w)) && (!w.z || min || q)), yo = w => w.y || w.e || 9998; let lo = -1;
    wrap.innerHTML = ERA.map(([hi, j, e]) => { const L = V.filter(w => yo(w) >= lo && yo(w) < hi && yo(w) < 9998); lo = hi; return grp(EN ? e : j, L); }).join("") + grp(T("年のわからないもの", "Undated"), V.filter(w => !w.y && !w.e)) || `<p class="meta">${T("当てはまる本はありません．", "No matching works.")}</p>`;
    wrap.querySelectorAll(".c").forEach(b => b.onclick = () => { const w = W.find(x => x.k === b.dataset.k); if (can(w)) { const v = on(w); w.eds.forEach(i => o.sel.delete(i)); o.sel.delete("L:" + w.a); if (!v) ids(w).forEach(i => o.sel.add(i)); } cur = w.k; const t = wrap.scrollTop; draw(); wrap.scrollTop = t; info(w); const n = [...wrap.querySelectorAll(".c")].find(x => x.dataset.k === cur); if (n) n.focus({preventScroll:true}); if (can(w) && o.change) o.change(); });
  }
  const grp = (h, L) => L.length ? `<h4>${h}<small>${L.length}</small></h4><div class="g">${L.map(w => `<button type="button" class="c${can(w) ? w.eds.length ? "" : " pdf" : " plan"}${w.k === cur ? " cur" : ""}" ${can(w) ? `aria-pressed="${on(w)}"` : ""} data-k="${esc(w.k)}" title="${esc(w.t + "　" + w.au)}"><b>${esc(short(w))}</b><span>${esc([nice(w.au), w.y || ""].filter(Boolean).join(" "))}</span>${prot(w) ? `<i title="${T("著作権保護期間中，または未確認", "In copyright, or not yet checked")}">©</i>` : ""}</button>`).join("")}</div>` : "";
  /* 国会図書館デジタルコレクションへのリンク．本文を収めた本は版ごと，冊ごとに，ほかは公開されているものだけ */
  const ndlk = w => {
    const V = C.ME.vols, B = C.ME.books, a = (p, t) => ln(`https://dl.ndl.go.jp/pid/${p}`, esc(t));
    if (!w.eds.length) return w.p && w.n === "公開" ? `<div class="nd">${a(w.p, T("国立国会図書館デジタルコレクションで開く", "Open in the NDL Digital Collections"))}</div>` : "";
    if (w.eds.length === 1){ const L = V.filter(v => v[0] === w.eds[0]); if (L.length === 1) return `<div class="nd">${a(L[0][1], T("国立国会図書館デジタルコレクションで開く", "Open in the NDL Digital Collections"))}</div>`; }
    return `<div class="nd"><b>${T("国立国会図書館デジタルコレクションで開く", "Open in the NDL Digital Collections")}</b>${w.eds.map(i => { const L = V.filter(v => v[0] === i); return `<div>${w.eds.length > 1 ? `<span>${esc([B[i].e, B[i].y].join(" "))}</span>` : ""}${L.map((v, k) => a(v[1], v[2] || (L.length > 1 ? T(`${k + 1} 冊目`, `Vol. ${k + 1}`) : T("開く", "Open")))).join("")}</div>`; }).join("")}</div>`;
  };
  function info(w){
    const B = C.ME.books, v = w.n && NDL[w.n]; inf.hidden = false;
    inf.innerHTML = `<b>${esc(w.t || w.a)}</b>　${esc(w.au)}${w.y ? "　" + w.y : ""}${w.eds.length > 1 ? `<div class="ed">${w.eds.map(i => `<label><input type="checkbox" value="${i}"${o.sel.has(i) ? " checked" : ""}>${esc([B[i].e, B[i].y].join(" "))}</label>`).join("")}</div>` : w.eds.length ? `<div class="meta">${esc(B[w.eds[0]].e)} ${esc(B[w.eds[0]].y)}</div>` : ""}${w.bk ? `<div class="meta">${esc(w.bk)}</div>` : ""}${ndlk(w)}<div class="rt">${rights(w)}</div>${w.go ? `<div class="meta">${T("国会図書館の全文テキストがあり，次に取りこむ．", "Full text is available from the NDL and will be added next.")}</div>` : ""}${w.k2 !== undefined ? `<div class="meta">${T(`国書データベースに伝本 ${w.k2} 点${w.yr ? "．成立・刊行 " + esc(w.yr) : ""}`, `${w.k2} copies in the Union Catalogue of Early Japanese Books`)}</div>` : ""}${w.nn || v ? `<div class="meta">${T("国会図書館", "NDL")}：${v ? esc(T(...v)) + "　" : ""}${esc(w.nn || "")}${w.p && w.n !== "公開" ? "　" + ln(`https://dl.ndl.go.jp/pid/${w.p}`, T("開く", "Open")) : ""}</div>` : ""}`;
    inf.querySelectorAll("input").forEach(c => c.onchange = () => { c.checked ? o.sel.add(+c.value) : o.sel.delete(+c.value); const t = wrap.scrollTop; draw(); wrap.scrollTop = t; if (o.change) o.change(); });
  }
  box.querySelector("[type=search]").oninput = e => { q = e.target.value; draw(); };
  const r = box.querySelector("[data-r]"); if (r) r.onchange = () => { rd = r.checked; draw(); };
  box.querySelector("[data-m]").onchange = e => { min = e.target.checked; draw(); };
  const put = (w, v) => { w.eds.forEach(i => o.sel.delete(i)); o.sel.delete("L:" + w.a); if (v) ids(w).forEach(i => o.sel.add(i)); };
  draw(); return {draw};
}
/* 手元の一覧（file: で開いたときだけ） */
const ready = C.ready.then(() => location.protocol !== "file:" ? null : new Promise(ok => { window.CHULOCAL = d => { LOC = d; }; const s = document.createElement("script"); s.src = C.BASE + "../chushaku_local/list.js"; s.onload = s.onerror = () => ok(); document.head.append(s); }));
/* 手元の PDF で，その歌を扱う頁 */
function pdfs(id){
  if (!LOC) return []; const m = /^MYS\.\d+\.(\d+)/.exec(id), L = m ? LOC.poems[+m[1]] : LOC.other && LOC.other[id]; if (!L) return [];
  return L.map(([fi, pp, bp, ap]) => { const [a, lab, rel] = LOC.files[fi]; return {a, lab, pp, bp, ap, u:encodeURI(rel.startsWith("KATO/") ? LOC.kato + rel.slice(5) : LOC.base + rel).replace(/#/g, "%23") + "#page=" + pp}; });
}
/* これから加える本のうち，この巻を扱うもの */
const rest = id => { const m = /^MYS\.(\d+)/.exec(id); return LOC && m ? works().filter(w => w.f === "萬葉集" && !w.eds.length && w.L === undefined && w.m && w.m[+m[1] - 1] === "1") : []; };
return {ready, mount, works, rights, pdfs, rest, prot, lang:v => { EN = v; }, get LOC(){ return LOC; }, mark:() => `<span class="cpr" title="${T("著作権保護期間中，または未確認．手元だけで使う", "In copyright, or not yet checked; for local use only")}">© ${T("保護期間中", "in copyright")}</span>`};
})();
