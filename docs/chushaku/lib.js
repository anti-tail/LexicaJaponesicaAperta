/* 上代文献の注釈書のデータを読む共通の部分．chushaku/index.html と言島の検索結果の両方が使う */
window.CHULIB = (() => {
"use strict";
const VER = "20261230g";   // データを作り直したら変える（前の版がブラウザに残って食い違うのを防ぐ）
const BASE = document.currentScript.src.replace(/[^/]*$/, "");
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* データの読み込み：data/*.js が CHK(名前, gzip の base64) を呼ぶ */
const WAIT = new Map(), CACHE = new Map();
window.CHK = (n, s) => { const w = WAIT.get(n); if (w){ WAIT.delete(n); w(s); } };
function raw(n){
  if (CACHE.has(n)) return CACHE.get(n);
  const p = new Promise((ok, ng) => {
    WAIT.set(n, ok); const s = document.createElement("script"); s.src = `${BASE}data/${n}.js?v=${VER}`;
    s.onload = () => s.remove(); s.onerror = () => { s.remove(); WAIT.delete(n); CACHE.delete(n); ng(new Error(n)); }; document.head.append(s);
  }).then(async b => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)); return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); });
  CACHE.set(n, p); if (CACHE.size > 400) CACHE.delete(CACHE.keys().next().value);
  return p;
}
const jsn = async n => JSON.parse(new TextDecoder().decode(await raw(n)));
let ME;
/* 正規化：build の nc と同じ */
const DK = {}; [..."がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽゔゞ"].forEach((c, i) => DK[c] = [..."かきくけこさしすせそたちつてとはひふへほはひふへほうゝ"][i]);
const KEEP = /[0-9A-Za-zぁ-ゖゝゞァ-ヺヽヾ々〻\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}]/u, MEMO = new Map();
function nc(c){
  let r = MEMO.get(c); if (r !== undefined) return r; r = "";
  for (let x of c.normalize("NFKC")){
    const o = x.codePointAt(0); if ((o >= 0x30a1 && o <= 0x30f6) || x === "ヽ" || x === "ヾ") x = String.fromCodePoint(o - 0x60);
    x = DK[x] || x; x = ME.vm[x] || x; if (KEEP.test(x)) r += x.toLowerCase();
  }
  MEMO.set(c, r); return r;
}
const norm = s => [...s].map(nc).join("");
async function postings(bg){
  const [a, b] = [...bg].map(c => c.codePointAt(0)), u = await raw("i" + (a * 31 + b) % ME.ns);
  if (!u.H){ const n = new DataView(u.buffer).getUint32(0, true), [k, l] = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), g = [...k]; u.H = new Map(); let o = 4 + n; l.forEach((x, i) => { u.H.set(g[2 * i] + g[2 * i + 1], [o, x]); o += x; }); }
  const h = u.H.get(bg); if (!h) return [];
  const r = []; let d = -1, i = h[0]; const e = i + h[1];
  while (i < e){ let v = 0, s = 0, x; do { x = u[i++]; v |= (x & 127) << s; s += 7; } while (x > 127); d += v + 1; r.push(d); }
  return r;
}
const vix = d => { let a = 0, b = ME.vols.length - 1; while (a < b){ const m = (a + b + 1) >> 1; if (ME.vols[m][3] <= d) a = m; else b = m - 1; } return a; };
async function koma(vi, k){ const c = await jsnc(`t${ME.vols[vi][1]}_${Math.floor((k - 1) / ME.ch)}`); return c[(k - 1) % ME.ch] || []; }
const JC = new Map(); function jsnc(n){ if (!JC.has(n)){ JC.set(n, jsn(n)); if (JC.size > 200) JC.delete(JC.keys().next().value); } return JC.get(n); }
const ndl = (vi, k) => `https://dl.ndl.go.jp/pid/${ME.vols[vi][1]}/1/${k}`;
/* 1 コマの本文をつないで，正規化した文字列と元の位置を対応させる */
function flat(L){ let s = "", n = ""; const at = [], ln = []; L.forEach((q, li) => { for (const c of q[0]){ const p = s.length; for (const x of nc(c)){ n += x; for (let i = 0; i < x.length; i++) at.push(p); } s += c; for (let i = 0; i < c.length; i++) ln.push(li); } }); return {s, n, at, ln}; }
function find(F, terms, ex){
  const H = [];
  for (const t of terms){ let c = 0; const hay = ex ? F.s : F.n; for (let i = hay.indexOf(t); i >= 0; i = hay.indexOf(t, i + 1)){ c++; if (ex) H.push([i, i + t.length]); else { const z = F.at[i + t.length - 1]; H.push([F.at[i], z + (F.s.codePointAt(z) > 0xffff ? 2 : 1)]); } } if (!c) return []; }
  H.sort((a, b) => a[0] - b[0]); const o = []; for (const h of H){ const l = o[o.length - 1]; if (l && h[0] <= l[1]) l[1] = Math.max(l[1], h[1]); else o.push(h.slice()); } return o;
}
const hl = (s, a, b, H) => { let r = "", p = a; for (const [x, y] of H){ if (y <= a || x >= b) continue; const u = Math.max(x, a), v = Math.min(y, b); r += esc(s.slice(p, u)) + "<mark>" + esc(s.slice(u, v)) + "</mark>"; p = v; } return r + esc(s.slice(p, b)); };
function crop(vi, k, L, li){
  const q = li.map(i => L[i]).filter(q => q[3]); if (!q.length) return "";
  const m = Math.max(...q.map(x => x[3])), x0 = Math.max(0, Math.min(...q.map(x => x[1])) - 2 * m), x1 = Math.max(...q.map(x => x[1] + x[3])) + 2 * m, y0 = Math.max(0, Math.min(...q.map(x => x[2])) - m), y1 = Math.max(...q.map(x => x[2] + x[4])) + m;
  return `https://dl.ndl.go.jp/api/iiif/${ME.vols[vi][1]}/R${String(k).padStart(7, "0")}/${x0},${y0},${x1 - x0},${y1 - y0}/,${Math.min(900, y1 - y0)}/0/default.jpg`;
}

/* ---------------- 検索結果との接続 ----------------
   歌の注の範囲（その歌の引用から次の歌の引用まで）の中で，当たった語・句に触れているところを探す */
const TAB = {"":"あいうえお",k:"かきくけこ",g:"かきくけこ",s:"さしすせそ",z:"さしすせそ",t:"たちつてと",d:"たちつてと",n:"なにぬねの",p:"はひふへほ",b:"はひふへほ",m:"まみむめも",y:"やいゆえよ",r:"らりるれろ",w:"わゐうゑを"};
const kana = r => [...r.toLowerCase().replace(/-/g, "").matchAll(/([kgsztdnpbmyrw]?)([yw]?)([aiueo])/g)].map(m => [...TAB[m[1]]]["aiueo".indexOf(m[3])]).join("");
const HEAD = "○◯〇●◎「『【〔";
const tri = s => { const c = [...s].filter(x => x >= "㐀"), o = new Set(); for (let i = 0; i + 2 < c.length; i++) o.add(c[i] + c[i + 1] + c[i + 2]); return o; };
/* 歌の原文が引かれている範囲（正規化した文字列の中の位置）．見つからなければ null */
function quote(n, orig, from = 0){
  const len = [...orig].length, G = tri(orig); if (!G.size) return null;
  let a = -1, b = -1, c = 0;
  for (let i = from; i + 2 < n.length; i++) if (G.has(n.slice(i, i + 3))){ if (a >= 0 && i - b > Math.max(24, len)) { if (c >= Math.min(4, G.size)) break; a = -1; c = 0; } if (a < 0) a = i; b = i + 3; c++; if (b - a > 2.2 * len + 20) break; }
  return a >= 0 && c >= Math.min(4, G.size) ? [a, b] : null;
}
function termsOf(T, h){
  const end = Math.max(h.b, h.a + 1), W = T.toks.slice(h.a, end), segs = [...new Set(W.map(t => t.seg))].slice(0, 4), L = [];
  const add = (t, w, k) => { t = norm(t); if ([...t].length >= (k ? 3 : 2) && !L.some(x => x[0] === t)) L.push([t, w, k]); };
  const word = W.length <= 4;
  segs.forEach(s => add(T.segs[s], 4, 0));
  if (word){ const by = new Map(); W.forEach(t => { if (t.c){ const r = by.get(t.seg) || [99, 0]; by.set(t.seg, [Math.min(r[0], t.c[0]), Math.max(r[1], t.c[1])]); } }); by.forEach((r, s) => add(T.segs[s].slice(r[0], r[1]), 3, 0)); add(kana(W.map(t => t.f).join("")), 2, 1); }
  segs.forEach(s => add(kana(T.toks.filter(t => t.seg === s).map(t => t.f).join("")), 1, 1));
  segs.forEach(s => { const c = [...norm(T.segs[s])]; if (c.length >= 4){ L.push([c.slice(0, 3).join(""), 0, 2]); L.push([c.slice(-3).join(""), 0, 2]); } });
  return L;
}
/* 歌の ID → [対応表の名前, 番号]．萬葉集は巻ごと（p1〜p20），ほかは資料ごと（pKK, pNSK…） */
const SRCS = ["KK", "NSK", "FK", "BS", "SNK", "JSHT", "KH"];
const FIELD1 = {pKK:"古事記", pNSK:"日本書紀", pFK:"風土記"};
const FIELDS = {MYS:["萬葉集"], KK:["古事記", "日本書紀・古事記", "歌謡"], NSK:["日本書紀", "日本書紀・古事記", "歌謡"], FK:["風土記", "歌謡"], BS:["仏足石歌", "金石文", "歌謡", "選集"], SNK:["続日本紀", "歌謡", "選集"], JSHT:["上宮聖徳法王帝説", "歌謡"], KH:["歌経標式", "選集"]};   // 資料ごとの，注を載せる分野
/* 画面に出す文献名．データの中の名前とちがうものだけ */
const FJA = {"日本書紀・古事記":"記紀", "歌謡":"古代歌謡"};
const FEN = {"萬葉集":"Man'yōshū", "日本書紀":"Nihon shoki", "古事記":"Kojiki", "日本書紀・古事記":"Kojiki and Nihon shoki", "歌謡":"Ancient songs", "風土記":"Fudoki", "仏足石歌":"Bussokuseki-ka", "歌経標式":"Kakyō hyōshiki", "続日本紀":"Shoku Nihongi", "祝詞・宣命":"Norito and senmyō", "古語拾遺":"Kogo shūi", "上宮聖徳法王帝説":"Jōgū Shōtoku hōō teisetsu", "金石文":"Inscriptions", "選集":"Anthologies"};
const numOf = id => { let m = /^MYS\.(\d+)\.(\d+)/.exec(id); if (m) return ["p" + +m[1], +m[2]]; m = /^([A-Z]+)\.(\d+)/.exec(id); return m && SRCS.includes(m[1]) ? ["p" + m[1], +m[2]] : null; };
async function places(T, books){
  const N = numOf(T.id); if (!N) return null;
  const V = await jsn1(N[0]), e = V[N[1]]; if (!e) return [];
  const ks = Object.keys(V).map(Number), pf = FIELD1[N[0]], rk = r => { const b = ME.books[ME.vols[r.vi][0]]; return (pf && b.f !== pf ? 10 : 0) + ({print:0, old:1, alt:2}[b.k] || 0); };
  return e[1].filter(r => !books || books.has(ME.vols[r[0]][0])).map(r => {
    let nx = null; for (const n of ks){ if (n <= N[1]) continue; const q = V[n][1].find(x => x[0] === r[0] && x[1] >= r[1]); if (q){ nx = [n, q[1], V[n][0].map(o => o[1]).join("")]; break; } if (n > N[1] + 12) break; }
    return {vi:r[0], k:r[1], ap:!!r[2], k2:Math.min(ME.vols[r[0]][4], nx ? Math.min(nx[1], r[1] + 14) : r[1] + 2), nx};
  }).sort((a, b) => rk(a) - rk(b) || a.vi - b.vi || a.k - b.k);
}
const J1 = new Map(); const jsn1 = n => { if (!J1.has(n)) J1.set(n, jsn(n)); return J1.get(n); };
/* i からの並びが歌の続きと同じか（歌の引用かどうか） */
const cont = (o, t, n, i, m) => { const j = o.indexOf(t); return j >= 0 && o.length >= j + t.length + m && n.substr(i + t.length, m) === o.substr(j + t.length, m); };
/* 漢字まじりの訓：後の 16 字のかなが，歌のよみの続きの中にこの順で現れるか */
function reads(rd, t, n, i){
  const j = rd.indexOf(t); if (j < 0) return false;
  const nx = [...n.slice(i + t.length, i + t.length + 16)].filter(c => c >= "ぁ" && c <= "ゞ"), bf = [...n.slice(Math.max(0, i - 16), i)].filter(c => c >= "ぁ" && c <= "ゞ");
  const sub = (x, y) => { let p = 0; for (const c of y) if (p < x.length && x[p] === c) p++; return p; };
  const a = rd.slice(j + t.length), b = rd.slice(0, j);
  if (a.length >= 5) return nx.length >= 4 && sub(nx.slice(0, 7), a) >= Math.min(nx.length, 7) - 1;
  return bf.length >= 4 && sub(bf.slice(-7), b) >= Math.min(bf.length, 7) - 1;
}
/* 1 冊の中で，当たった語に触れている箇所を一つ選ぶ */
async function passage(T, h, P){
  const orig = norm(T.segs.join("")), terms = termsOf(T, h), rd = kana(T.toks.map(t => t.f).join("")); let best = null, seen = false;
  for (let k = P.k; k <= P.k2; k++){
    const L = await koma(P.vi, k), F = flat(L); let a = 0, z = F.n.length, qe = 0;
    if (!seen){ const q = quote(F.n, orig); if (q){ a = q[0]; qe = q[1]; seen = true; } else if (k === P.k && P.k2 > P.k && !P.ap) { a = 0; } }
    if (P.nx && k === P.nx[1]){ const q = quote(F.n, norm(P.nx[2]), qe); if (q) z = q[0]; }
    for (const [t, w, kn] of terms) for (let i = F.n.indexOf(t, a); i >= 0 && i < z; i = F.n.indexOf(t, i + 1)){
      if (i < qe) continue;                                             // 歌の引用そのもの
      const s0 = F.at[i], pre = F.s.slice(Math.max(0, s0 - 2), s0), hd = [...HEAD].some(c => pre.includes(c)), ls = s0 === 0 || F.ln[s0] !== F.ln[s0 - 1];
      if (kn === 2 && !hd) continue;
      if (kn === 0 ? cont(orig, t, F.n, i, 2) : kn === 1 && reads(rd, t, F.n, i)) continue;   // 歌の原文や訓がそのまま続くところ
      const sc = w * 2 + (hd ? 7 : ls ? 2 : 0) - (k - P.k) * .1;
      if (!best || sc > best.sc){ const e0 = F.at[i + t.length - 1] + 1; best = {sc, k, L, F, a:s0, b:e0, hd, z:z < F.n.length ? F.at[z] : F.s.length}; }
    }
    if (best && best.sc >= 13) break;
  }
  if (!best) return null;
  const S = best.F.s; let e = best.b, z = best.z;
  if (P.nx) for (const x of [String(P.nx[0]), [...String(P.nx[0])].map(c => "〇一二三四五六七八九"[c]).join("")]) if (x.length > 1){ const q = S.indexOf(x, best.b + 4); if (q > 0 && q < z) z = q; }
  const mx = Math.min(z, best.a + 170);
  while (e < mx && !(e > best.b + 10 && "○◯●◎【".includes(S[e]))) e++;
  let b = best.a; if (!best.hd){ const c = Math.max(0, best.a - 40); b = Math.max(c, S.lastIndexOf("。", best.a - 1) + 1); }
  return Object.assign(best, {from:b, to:e, more:e < z && e === mx});
}
/* 歌の注の書き出し：歌の引用の後ろから */
async function lead(T, P){
  const L = await koma(P.vi, P.k), F = flat(L), q = quote(F.n, norm(T.segs.join("")));
  let z = F.s.length; if (P.nx && P.nx[1] === P.k){ const w = quote(F.n, norm(P.nx[2]), q ? q[1] : 0); if (w) z = F.at[w[0]]; }
  const a = q ? F.at[Math.min(q[1], F.at.length - 1)] : 0, e = Math.min(z, a + 170);
  return e - a < 8 ? null : {k:P.k, L, F, a, b:a, from:a, to:e, more:e < z, hd:!!q};
}
const ready = jsn("meta").then(m => { m.books.forEach(b => b.f = b.f || "萬葉集"); return ME = m; });
return {ready, BASE, get ME(){ return ME; }, raw, jsn, nc, norm, postings, vix, koma, ndl, flat, find, hl, crop, places, passage, lead, esc, numOf, SRCS, FIELDS, FEN, FJA};
})();
