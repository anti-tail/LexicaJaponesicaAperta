/* 言島の検索結果と詳細に，萬葉集の注釈書の該当箇所を出す．言島の画面が必要なときに読み込む */
window.CHUHITS = (() => {
"use strict";
const C = window.CHULIB, esc = C.esc, DEFBOOK = ["略解|日本古典全集", "古義|精文館", "井上新考|国民図書", "全釋|広文堂書店", "山田講義|宝文館"], PS = 20;
const st = document.createElement("style");
st.textContent = `.chi{border-top:1px solid var(--line);padding:7px 0}.chi .bk{font-size:12.5px;color:var(--muted);display:flex;gap:3px 9px;flex-wrap:wrap;align-items:center}.chi .bk b{color:var(--ink)}.chi .sn{font:15.5px/1.75 var(--mincho);margin:1px 0;overflow-wrap:anywhere}.chi mark{background:var(--hit)}
.chi a,.chn2 a{color:var(--accent)}.chi button,.chb button{background:#fffdf8;color:var(--accent);border:1px solid var(--line);border-radius:4px;padding:1px 8px;font:12px var(--gothic);cursor:pointer}.chi img{display:block;max-width:100%;max-height:60vh;border:1px solid var(--line);background:#fff;margin:4px 0}
.chh{margin:14px 0 2px;font:16px/1.6 var(--mincho);cursor:pointer}.chh .id{font:12px var(--gothic);color:var(--muted);margin-right:8px}.chh b{color:var(--accent)}.chh:hover{background:#fff8e6}.chb{border:1px solid var(--line);border-radius:4px;padding:4px 10px;margin:4px 0 8px;background:#fffdf8;font-size:12.5px}.chb summary{cursor:pointer}.chb label{display:inline-flex;gap:3px;align-items:center;margin:0 10px 2px 0}.chb .g{margin:5px 0}.chn2{font-size:12.5px;color:var(--muted);margin:3px 0}`;
document.head.append(st);
let SEL = null;
function sel(){ if (SEL) return SEL; let v = null; try { v = JSON.parse(localStorage.getItem("kns-chu")); } catch (e) {} v = Array.isArray(v) && v.length ? v : DEFBOOK; SEL = new Set(C.ME.books.map((b, i) => v.includes(b.a + "|" + b.e) ? i : -1).filter(i => i >= 0)); return SEL; }
const save = () => { try { localStorage.setItem("kns-chu", JSON.stringify([...SEL].map(i => C.ME.books[i].a + "|" + C.ME.books[i].e))); } catch (e) {} };
const nm = (vi, EN) => { const v = C.ME.vols[vi], b = C.ME.books[v[0]]; return `<b title="${esc(b.t + "　" + b.e + "　" + b.y)}">${esc(b.a)}</b>${v[2] ? ` <span>${esc(v[2])}</span>` : ""}`; };
const kom = (k, EN) => EN ? `frame ${k}` : `${k} コマ`;
function item(P, x, o){
  const u = `${o.dir}${o.file ? "index.html" : ""}${o.EN ? "?lang=en" : ""}#k=${C.ME.vols[P.vi][1]}.${x.k}`;
  const d = document.createElement("div"); d.className = "chi";
  const s = x.F.s, m0 = Math.max(x.from, x.a), m1 = x.b;
  d.innerHTML = `<div class="bk">${nm(P.vi)} <span>${kom(x.k, o.EN)}</span><button type="button">${o.EN ? "Image" : "画像"}</button><a href="${u}" target="_blank" rel="noopener">${o.EN ? "Read in context" : "前後を読む"}</a><a href="${C.ndl(P.vi, x.k)}" target="_blank" rel="noopener">${o.EN ? "Open at NDL" : "国会図書館で開く"}</a></div><div class="sn">${x.from && !x.hd ? "…" : ""}${esc(s.slice(x.from, m0))}<mark>${esc(s.slice(m0, m1))}</mark>${esc(s.slice(m1, x.to))}${x.more ? "…" : ""}</div><div class="im"></div>`;
  const im = d.querySelector(".im");
  d.querySelector("button").onclick = ev => { ev.stopPropagation(); if (im.firstChild){ im.textContent = ""; return; } const i = new Image(); i.alt = o.EN ? "Image from the NDL Digital Collections" : "国会図書館デジタルコレクションの画像"; i.onerror = () => { im.textContent = o.EN ? "The image could not be loaded." : "画像を読み込めませんでした．"; }; i.src = C.crop(P.vi, x.k, x.L, [...new Set(x.F.ln.slice(x.a, Math.max(x.a + 1, x.to)))]); im.append(i); };
  return d;
}
const rest = (Ps, o) => Ps.map(P => `<a href="${o.dir}${o.file ? "index.html" : ""}${o.EN ? "?lang=en" : ""}#k=${C.ME.vols[P.vi][1]}.${P.k}" target="_blank" rel="noopener">${esc(C.ME.books[C.ME.vols[P.vi][0]].a)}</a>`).join(o.EN ? ", " : "，");
async function run(h, books){
  const Ps = await C.places(h.T, books); if (!Ps) return null;
  const R = await Promise.all(Ps.map(P => C.passage(h.T, h, P))), yes = [], no = []; Ps.forEach((P, i) => R[i] ? yes.push([P, R[i]]) : no.push(P));
  return {yes, no};
}
const fail = (box, o) => e => { box.textContent = (o.EN ? "The commentaries could not be loaded. " : "注釈書のデータを読み込めませんでした．") + e.message; };
/* 出典と，自由に二次利用できることの表記（NDL ラボが保持を求めている） */
const credit = o => `<p class="chn2">${o.EN ? `Commentary text: full text of the <a href="https://lab.ndl.go.jp/dl/" target="_blank" rel="noopener">Next Digital Library</a>, National Diet Library, Japan, processed for Kätö nö Sıma. It is in the public domain (<a href="https://creativecommons.org/publicdomain/mark/1.0/" target="_blank" rel="noopener">PDM</a>) and may be freely reused.` : `注釈書の本文：<a href="https://lab.ndl.go.jp/dl/" target="_blank" rel="noopener">次世代デジタルライブラリー</a>（国立国会図書館）の全文テキストを言島で加工したもの．パブリックドメイン（<a href="https://creativecommons.org/publicdomain/mark/1.0/deed.ja" target="_blank" rel="noopener">PDM</a>）で，自由に二次利用できる．`}</p>`;
/* 詳細：選んでいる用例について，すべての注釈書の該当箇所 */
let DT = 0;
async function detail(box, h, o){
  const t = ++DT; box.innerHTML = `<p class="chn2">${o.EN ? "Loading…" : "読み込んでいます…"}</p>`;
  try {
    await C.ready; const books = new Set(C.ME.books.map((b, i) => b.k === "alt" ? -1 : i)), g = h.browse ? null : await run(h, books); if (t !== DT) return;
    const page = `${o.dir}${o.file ? "index.html" : ""}${o.EN ? "?lang=en" : ""}#${h.T.id}`;
    const all = `<a href="${page}" target="_blank" rel="noopener">${o.EN ? "All commentaries on this poem" : "この歌の注の一覧"}</a>`;
    if (h.browse){ const Ps = await C.places(h.T, books); if (t !== DT) return; const R = await Promise.all(Ps.map(P => C.lead(h.T, P))); if (t !== DT) return; box.innerHTML = `<p class="chn2">${o.EN ? `Commentary on this poem: ${Ps.length}.` : `この歌の注：${Ps.length} 箇所．`} ${all}</p>`; const no = []; Ps.forEach((P, i) => R[i] ? box.append(item(P, R[i], o)) : no.push(P)); if (no.length) box.insertAdjacentHTML("beforeend", `<p class="chn2">${rest(no, o)}</p>`); if (Ps.length) box.insertAdjacentHTML("beforeend", credit(o)); return; }
    box.innerHTML = `<p class="chn2">${o.EN ? `Passages discussing this hit: ${g.yes.length}.` : `該当箇所の語句に触れた注：${g.yes.length} 箇所．`} ${all}</p>`;
    g.yes.forEach(([P, x]) => box.append(item(P, x, o)));
    if (g.no.length) box.insertAdjacentHTML("beforeend", `<p class="chn2">${o.EN ? "These comment on the poem, but no passage on this hit was located: " : "この歌の注はあるが，語句に触れた箇所が見つからないもの："}${rest(g.no, o)}</p>`);
    if (g.yes.length) box.insertAdjacentHTML("beforeend", credit(o));
  } catch (e) { if (t === DT) fail(box, o)(e); }
}
/* 一覧：用例ごとに，選んだ注釈書の該当箇所を並べる */
let LT = 0, PG = {src:null, p:0};
async function list(box, hits, o){
  const t = ++LT; if (PG.src !== o.src || PG.n !== hits.length) PG = {src:o.src, n:hits.length, p:0};
  box.innerHTML = `<p class="chn2">${o.EN ? "Loading…" : "読み込んでいます…"}</p>`;
  try {
    await C.ready; if (t !== LT) return; sel(); box.innerHTML = "";
    const B = C.ME.books, G = [["print", o.EN ? "Modern printed editions" : "活字本"], ["old", o.EN ? "Manuscripts and woodblock-printed books" : "写本・版本"], ["alt", o.EN ? "Other editions of the same works" : "ほかの版"]];
    const ds = document.createElement("details"); ds.className = "chb"; ds.open = !!list.open; ds.ontoggle = () => { list.open = ds.open; };
    ds.innerHTML = `<summary>${o.EN ? "Commentaries" : "並べる注釈書"}　${[...SEL].sort((a, b) => a - b).map(i => esc(B[i].a)).join(o.EN ? ", " : "，")}</summary>` + G.map(([k, l]) => `<div class="g"><b>${l}</b><br>${B.map((b, i) => b.k === k ? `<label title="${esc(b.t)}"><input type="checkbox" value="${i}"${SEL.has(i) ? " checked" : ""}>${esc(b.a)}<span class="meta">${esc(b.e)}</span></label>` : "").join("")}</div>`).join("");
    ds.querySelectorAll("input").forEach(c => c.onchange = () => { c.checked ? SEL.add(+c.value) : SEL.delete(+c.value); if (!SEL.size){ SEL.add(+c.value); } save(); list(box, hits, o); });
    box.append(ds);
    const N = Math.ceil(hits.length / PS), nav = () => { const d = document.createElement("div"); d.className = "status pager"; d.innerHTML = `<button type="button" class="sub"${PG.p ? "" : " disabled"}>${o.EN ? "Previous" : "前へ"}</button> ${PG.p * PS + 1}–${Math.min((PG.p + 1) * PS, hits.length)} ／ ${hits.length.toLocaleString()}${o.EN ? "" : " 件"} <button type="button" class="sub"${PG.p < N - 1 ? "" : " disabled"}>${o.EN ? "Next" : "次へ"}</button>`; const b = d.querySelectorAll("button"); b[0].onclick = () => { PG.p--; list(box, hits, o); }; b[1].onclick = () => { PG.p++; list(box, hits, o); box.scrollIntoView(); }; return d; };
    if (o.total > hits.length) box.insertAdjacentHTML("beforeend", `<p class="chn2">${o.EN ? `${hits.length.toLocaleString()} of ${o.total.toLocaleString()} hits are in the Man'yōshū and are listed here.` : `${o.total.toLocaleString()} 件のうち，萬葉集の ${hits.length.toLocaleString()} 件について並べる．`}</p>`);
    if (!hits.length) return;
    if (N > 1) box.append(nav());
    const slots = hits.slice(PG.p * PS, PG.p * PS + PS).map(h => {
      const T = h.T.toks, e = Math.max(h.b, h.a + 1), f = (a, b) => esc(T.slice(a, b).map(x => x.f).join(" ")), sg = [...new Set(T.slice(h.a, e).map(x => x.seg))].map(s => h.T.segs[s]).join("　");
      const d = document.createElement("div"); d.innerHTML = `<div class="chh"><span class="id">${esc(h.T.id)}</span>${f(Math.max(0, h.a - 5), h.a)} <b>${f(h.a, e)}</b> ${f(e, e + 5)}　<span class="meta">${esc(sg)}</span></div><div class="r"><p class="chn2">…</p></div>`;
      d.querySelector(".chh").onclick = () => o.open(h); box.append(d); return [h, d.querySelector(".r")];
    });
    if (N > 1) box.append(nav());
    for (const [h, r] of slots){
      const g = await run(h, SEL); if (t !== LT) return; r.innerHTML = ""; g.yes.forEach(([P, x]) => r.append(item(P, x, o)));
      if (g.no.length) r.insertAdjacentHTML("beforeend", `<p class="chn2">${o.EN ? "No passage on this hit located in: " : "語句に触れた箇所が見つからないもの："}${rest(g.no, o)}</p>`);
      if (!g.yes.length && !g.no.length) r.innerHTML = `<p class="chn2">${o.EN ? "No commentary on this poem has been located in the chosen works." : "選んだ注釈書には，この歌の注が見つかっていません．"}</p>`;
    }
    box.insertAdjacentHTML("beforeend", `<p class="chn2">${o.EN ? "Passages are located automatically from the original spelling and the reading of the hit. The text was produced by OCR; check it against the image before quoting." : "該当箇所は，当たった語句の原文とよみを手がかりに機械で探したもの．本文も機械による読み取りなので，引用するときは画像で確かめてください．"}</p>` + credit(o));
  } catch (e) { if (t === LT) fail(box, o)(e); }
}
return {detail, list};
})();
