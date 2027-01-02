/* 本文の字や語をなぞって選ぶと，用字・用例・辞書・注釈書の検索や zi.tools へ進める小さなメニューを出す．
   言島，校異の画面，注釈書の画面が共通に使う．KNSSEL({EN, home, chu, go}) で始める．go があれば同じ画面の中で動かす */
window.KNSSEL = o => {
  "use strict";
  const EN = o.EN, T = (j, e) => EN ? e : j, CJK = /[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{323af}]/u, KANA = /[\u3041-\u3096\u30a1-\u30fa]/;
  const css = document.createElement("style");
  css.textContent = `#knsel{position:absolute;z-index:70;max-width:min(430px,calc(100vw - 16px));background:#fffdf8;color:#2b2622;border:1px solid #d9cdb6;border-radius:7px;box-shadow:0 4px 16px rgba(0,0,0,.2);padding:6px 8px;font:13px/1.5 "Hiragino Sans","Yu Gothic UI","Noto Sans JP",sans-serif;text-align:left}
#knsel b{font:600 15px/1.4 "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;margin-right:6px}#knsel div{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:3px}#knsel div>span{color:#6f655a;font-size:12px;min-width:3.2em}
#knsel button{font:inherit;cursor:pointer;background:#f6f1e7;color:#2b2622;border:1px solid #d9cdb6;border-radius:4px;padding:3px 9px}#knsel a{background:#f6f1e7;color:#2b2622;border:1px solid #d9cdb6;border-radius:4px;padding:3px 9px;text-decoration:none}#knsel a span{color:inherit;font-size:inherit;min-width:0}#knsel a:hover,#knsel a:focus-visible{border-color:#8e2b2b;color:#8e2b2b}#knsel button:hover,#knsel button:focus-visible{border-color:#8e2b2b;color:#8e2b2b}`;
  document.head.append(css);
  let pop = null, tm = 0, down = null;
  const close = () => { if (pop){ pop.remove(); pop = null; } };
  const open = (kind, s) => { close(); const h = {g:"#g=" + encodeURIComponent(s), w:"#q=" + encodeURIComponent(s) + "&m=nl", o:"#q=" + encodeURIComponent(s) + "&m=mg", d:"#d=" + encodeURIComponent(s), c:"#q=" + encodeURIComponent(s)}[kind];
    if (kind === "c"){ if (o.chuGo) o.chuGo(s); else window.open(o.chu + h, "_blank", "noopener"); return; }
    if (o.go) o.go(h); else window.open(o.home + h, "kotonosima"); };
  function show(){
    const g = window.getSelection(); if (!g || g.isCollapsed || !g.rangeCount){ return; }
    const r = g.getRangeAt(0), n = r.commonAncestorContainer, el = n.nodeType === 1 ? n : n.parentElement; if (!el || el.closest("#knsel,input,textarea,select,button,[contenteditable]") || (o.skip && el.closest(o.skip))) return;
    /* ふりがな・行番号などは除いて読む */
    const f = r.cloneContents(); f.querySelectorAll("rt,rp,.ref,.no,button").forEach(x => x.remove());
    const s = f.textContent.replace(/[\s　．，、。・「」『』（）()〔〕【】\[\]<>]+/g, ""); if (!s || s.length > 24) return close();
    const kj = [...new Set([...s].filter(c => CJK.test(c) && c !== "々"))], kana = KANA.test(s), lat = /^[A-Za-z’'-]+$/.test(s); if (!kj.length && !kana && !lat) return close();
    close(); pop = document.createElement("div"); pop.id = "knsel"; pop.setAttribute("role", "menu");
    const B = (k, v, t) => `<button type="button" role="menuitem" data-k="${k}" data-v="${v}">${t}</button>`, esc = x => x.replace(/[&<>"]/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"}[c])), S = esc(s);
    pop.innerHTML = `<b lang="ja">${S}</b>` + (s.length <= 12 ? `<div><span>${T("語", "Word")}</span>${B("d", S, T("辞書で引く", "Dictionary"))}${B("w", S, T("用例を探す", "Examples"))}${!lat ? B("c", S, T("注釈書の全文から探す", "Commentaries")) : ""}</div>` : "") +
      (kj.length ? `<div><span>${T("用字", "Writing")}</span>${kj.slice(0, 6).map(c => B("g", esc(c), `<span lang="ja">${esc(c)}</span>`)).join("")}${kj.length > 1 && kj.length <= 6 ? B("g", esc(kj.join("")), T("まとめて", "All")) : ""}</div>` : "") +
      (kj.length ? `<div><span>${T("字典", "Glyph")}</span>${kj.slice(0, 6).map(c => `<a href="https://zi.tools/zi/${encodeURIComponent(c)}" target="_blank" rel="noopener" role="menuitem" title="${T("zi.tools（字統網）で字形・字音・構造を見る", "Glyphs, readings and structure in zi.tools")}"><span lang="ja">${esc(c)}</span> zi.tools</a>`).join("")}</div>` : "") +
      (kj.length && !kana ? `<div><span>${T("原文", "Text")}</span>${B("o", S, T(`「${S}」を含む歌`, `Poems written with “${S}”`))}</div>` : "");
    document.body.append(pop);
    const q = [...r.getClientRects()], a = q[q.length - 1] || r.getBoundingClientRect(), w = pop.offsetWidth, ph = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(a.left, innerWidth - w - 8)) + scrollX + "px"; const below = a.bottom + 8 + ph < innerHeight; pop.style.top = (below ? a.bottom + 8 : Math.max(8, (q[0] || a).top - ph - 8)) + scrollY + "px";
    pop.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); });
    pop.addEventListener("click", ev => { ev.stopPropagation(); const b = ev.target.closest("[data-k]"); if (b) open(b.dataset.k, b.dataset.v); });
  }
  document.addEventListener("selectionchange", () => { clearTimeout(tm); tm = setTimeout(() => { const g = window.getSelection(); if (!g || g.isCollapsed){ if (!down) close(); return; } if (!down) show(); }, 300); });
  document.addEventListener("pointerdown", ev => { down = [ev.clientX, ev.clientY]; if (pop && !pop.contains(ev.target)) close(); }, true);
  document.addEventListener("pointerup", () => { down = null; clearTimeout(tm); tm = setTimeout(show, 60); }, true); document.addEventListener("pointercancel", () => { down = null; }, true);
  /* なぞり終わりの「押した」は，行や語を開く操作とみなさない */
  let d0 = null; document.addEventListener("mousedown", ev => { d0 = [ev.clientX, ev.clientY]; }, true);
  document.addEventListener("click", ev => { const g = window.getSelection(); if (d0 && g && !g.isCollapsed && Math.abs(ev.clientX - d0[0]) + Math.abs(ev.clientY - d0[1]) > 5 && !(pop && pop.contains(ev.target)) && !ev.target.closest("button,input,select,textarea,summary")){ ev.stopPropagation(); ev.preventDefault(); } }, true);
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") close(); });
  document.addEventListener("scroll", () => { if (pop && !down) close(); }, true);
  return {close};
};
