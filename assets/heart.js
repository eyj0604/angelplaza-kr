/* ART WALK 하트와 이달의 작품. 이달 하트는 서버가 달마다 따로 세요. 누른 표시는 이 휴대폰에, 모두의 숫자는 서버(/hearts)에서. 서버가 답하지 않으면 숫자 없이 표시만 돼요 */
(function () {
  var KEY = "ap-heart", st = { who: "", my: [] }, n = null, mo = "", now = {}, live = /(^|\.)angelplaza\.kr$/.test(location.hostname), qs = live ? "" : ((location.search.match(/[?&](day=[\d-]+)/) || [])[1] || ""); if (qs) qs = "?" + qs; // ?day= 는 미리보기에서만
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  if (!Array.isArray(st.my)) st.my = [];
  if (!st.m || !Array.isArray(st.m.a)) st.m = { k: "2027-01", a: st.my.slice() }; // 하트는 2027년 1월에 시작했으니 전에 누른 것은 1월 하트예요
  function voted(id) { return !mo || (st.m.k === mo && st.m.a.indexOf(id) >= 0); }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function rnd() { var a = new Uint8Array(24); crypto.getRandomValues(a); return btoa(String.fromCharCode.apply(null, a)).replace(/\+/g, "-").replace(/\//g, "_"); }
  function paint() {
    document.querySelectorAll(".heart").forEach(function (b) {
      var id = b.getAttribute("data-h"), on = st.my.indexOf(id) >= 0, c = n ? n[id] || 0 : 0;
      b.setAttribute("aria-pressed", on ? "true" : "false"); var re = on && !voted(id); b.textContent = (on ? "♥ " : "♡ ") + (c ? c : "마음에 들어요") + (re ? " · 이달에도 누르기" : ""); b.setAttribute("aria-label", (re ? "이달에도 마음에 들어요" : "마음에 들어요") + (c ? ", 지금 " + c + "명" : ""));
    });
    document.querySelectorAll("[data-now]").forEach(function (e) { var c = now[e.getAttribute("data-now")] || 0, top = Math.max.apply(null, [0].concat(Object.keys(now).map(function (k) { return now[k]; }))); e.textContent = mo ? "이달 하트 " + c + (c && c === top ? " · 지금 1등" : "") : ""; e.classList.toggle("is-top", !!c && c === top); });
  }
  function make(id) {
    var b = document.createElement("button"); b.type = "button"; b.className = "heart"; b.setAttribute("data-h", id);
    b.addEventListener("click", function (e) {
      e.stopPropagation(); var id = b.getAttribute("data-h"), i = st.my.indexOf(id), again = i >= 0 && !voted(id), on = i < 0 || again; if (!st.who) st.who = rnd();
      if (i < 0) st.my.push(id); else if (!on) st.my.splice(i, 1);
      if (mo) { if (st.m.k !== mo) st.m = { k: mo, a: [] }; var q = st.m.a.indexOf(id); if (on && q < 0) st.m.a.push(id); if (!on && q >= 0) st.m.a.splice(q, 1); now[id] = Math.max(0, (now[id] || 0) + (on ? 1 : -1)); }
      keep(); if (n && !again) n[id] = Math.max(0, (n[id] || 0) + (on ? 1 : -1)); paint();
      fetch(window.AP_API + "/heart" + qs, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ art: id, on: on, who: st.who }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (typeof j.n === "number" && n) { n[id] = j.n; if (typeof j.now === "number") now[id] = j.now; paint(); } }).catch(function () {});
    });
    return b;
  }
  document.querySelectorAll(".piece[id] .lb").forEach(function (lb) { var p = document.createElement("p"); p.appendChild(make(lb.closest(".piece").id)); lb.appendChild(p); });
  document.querySelectorAll("[data-heart]").forEach(function (p) { p.appendChild(make(p.getAttribute("data-heart"))); });
  var cap = document.querySelector("#viewer figcaption"), a = cap && cap.querySelector("a"); // 크게 보기에서 넘길 때마다 그 작품의 하트로
  if (a) { var vb = make(""), wrap = document.createElement("p"), sync = function () { var m = (a.getAttribute("href") || "").match(/\/art\/([^\/]+)\//); if (m) { vb.setAttribute("data-h", m[1]); paint(); } }; wrap.appendChild(vb); cap.appendChild(wrap); new MutationObserver(sync).observe(a, { attributes: true, attributeFilter: ["href"] }); }
  var tip = document.querySelector(".gal-tip"), first = document.querySelector("[data-view]");
  if (tip && first) { var go = document.createElement("button"); go.type = "button"; go.className = "btn gal-btn"; go.textContent = "한 장씩 넘겨 보기"; go.addEventListener("click", function () { first.click(); }); tip.parentNode.insertBefore(go, tip.nextSibling); }
  function el(g, c, x) { var e = document.createElement(g); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function link(c, x, h) { var a = el("a", c, x); a.href = h + (qs && h.indexOf("#") < 0 ? qs : ""); return a; }
  function ym(m) { return +m.slice(0, 4) + "년 " + +m.slice(5) + "월"; }
  function nextDay() { var y = +mo.slice(0, 4), m = +mo.slice(5) + 1; return (m > 12 ? y + 1 + "년 1" : m) + "월 1일"; }
  function script(src, f) { var s = document.createElement("script"); s.src = src; s.onload = f; document.head.appendChild(s); }
  if (tip) { var vt = link("btn gal-btn vt-go", "이달의 작품 투표", "/art/vote/"); tip.parentNode.insertBefore(vt, document.querySelector(".gal-hero .gal-btn") ? document.querySelector(".gal-hero .gal-btn").nextSibling : tip.nextSibling); }
  function won(j) { // 1등이었던 작품 페이지: 배경화면 받기
    var p = document.querySelector("[data-heart]"); if (!p) return; var id = p.getAttribute("data-heart"), w = (j.winners || []).filter(function (x) { return x.arts.indexOf(id) >= 0; }); if (!w.length) return;
    var s = el("section", "wl-sec"); s.id = "wall"; s.hidden = true; s.appendChild(el("h2", "one-h", ym(w[0].m) + "의 작품" + (w[0].arts.length > 1 ? " (함께 1등)" : ""))); p.parentNode.insertBefore(s, p.nextSibling);
    script("/assets/steps.js", function () { script("/assets/wallpaper.js", function () { window.apWall(s, id, document.querySelector("h1").textContent); }); });
  }
  function vote(j) { // 투표 페이지(/art/vote/): 작품 목록은 전시장 페이지에서 읽어요
    var list = document.getElementById("vt-list"), win = document.getElementById("vt-win"); if (!list) return;
    fetch("/art/").then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, "text/html"), W = {}, seen = [];
      d.querySelectorAll(".piece[id], a.mini[href^='/art/']").forEach(function (e) { var id = e.id || e.getAttribute("href").split("/")[2], im = e.querySelector("img"), ti = e.querySelector(".lb-t, .mini-t"); if (W[id] || !im || !ti) return; W[id] = { t: ti.textContent.trim(), i: e.querySelector("source").getAttribute("srcset").split(" ")[0], a: im.alt, past: !!e.closest(".past") }; seen.push(id); });
      win.textContent = ""; var L = j.winners || [], last = L[0];
      if (!j.month) win.appendChild(el("p", "", "지금은 이달 하트를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요."));
      else if (!last) { win.appendChild(el("h2", "", "첫 1등은 " + nextDay() + "에 정해져요")); win.appendChild(el("p", "", "1등 작품은 휴대폰 배경화면으로 나눠 드려요.")); }
      else {
        win.appendChild(el("h2", "", ym(last.m) + "의 작품")); if (last.arts.length > 1) win.appendChild(el("p", "", "하트 수가 같아서 " + last.arts.length + "점이 함께 1등이에요."));
        var ul = el("ul", "vt-w"); last.arts.forEach(function (id) { var w = W[id] || { t: id }, li = el("li"); if (w.i) { var im = new Image(); im.src = w.i; im.alt = w.a; li.appendChild(im); } li.appendChild(el("b", "", w.t)); li.appendChild(el("span", "", "하트 " + last.n + "개")); li.appendChild(link("btn gal-btn", "배경화면 받으러 가기", "/art/" + id + "/" + qs + "#wall")); ul.appendChild(li); }); win.appendChild(ul);
        if (L.length > 1) { var de = el("details", "vt-old"), o = el("ul"); de.appendChild(el("summary", "", "지난 1등 모두 보기")); L.slice(1).forEach(function (x) { x.arts.forEach(function (id) { var li = el("li", "", ym(x.m) + " "); li.appendChild(link("", (W[id] || { t: id }).t, "/art/" + id + "/" + qs + "#wall")); o.appendChild(li); }); }); de.appendChild(o); win.appendChild(de); }
      }
      if (j.sample) win.appendChild(el("p", "vt-ex", "미리보기라서 하트 수는 예시예요."));
      if (j.month) document.getElementById("vt-h").textContent = +j.month.slice(5) + "월의 작품을 골라 주세요";
      list.textContent = ""; seen.filter(function (id) { return !W[id].past; }).forEach(function (id) { var w = W[id], li = el("li"), a = link("", "", "/art/" + id + "/"), im = new Image(), p = el("p"), c = el("span", "vt-n"); im.loading = "lazy"; im.width = 720; im.height = 509; im.src = w.i; im.alt = w.a; a.appendChild(im); a.appendChild(el("b", "", w.t)); li.appendChild(a); c.setAttribute("data-now", id); p.appendChild(make(id)); p.appendChild(c); li.appendChild(p); list.appendChild(li); }); paint();
    }).catch(function () { list.textContent = ""; list.appendChild(el("li", "", "작품을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.")); });
  }
  paint();
  fetch(window.AP_API + "/hearts" + qs).then(function (r) { return r.json(); }).then(function (j) { if (!j.hearts) throw 0; n = j.hearts; mo = j.month || ""; now = j.now || {}; paint(); won(j); vote(j); }).catch(function () { vote({}); });
})();
