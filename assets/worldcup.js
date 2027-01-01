/* 칠링 메뉴 월드컵(/chilling/worldcup/). 메뉴 이름은 /chilling/ 메뉴판에서 읽어요(메뉴판을 고치면 여기도 같이 바뀌어요). 결과는 이 휴대폰에만 남아요 */
(function () {
  var box = document.getElementById("wc"); if (!box) return;
  var KEY = "ap-worldcup", all = [], size = 8, hist = [], cur = null;
  var I = { // 종류를 나타내는 그림. 실제 음료 사진이 아니에요
    coffee: '<path d="M14 26h34v16a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14Z" fill="#fff"/><path d="M17 31h28v11a11 11 0 0 1-11 11h-6a11 11 0 0 1-11-11Z" fill="#6b4226" stroke="none"/><path d="M48 31h4a6 6 0 0 1 0 12h-4M24 12v7M31 9v10M38 12v7"/>',
    latte: '<path d="M14 26h34v16a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14Z" fill="#fff"/><path d="M17 31h28v11a11 11 0 0 1-11 11h-6a11 11 0 0 1-11-11Z" fill="#cfa67a" stroke="none"/><path d="M48 31h4a6 6 0 0 1 0 12h-4"/><path d="M31 47c-5-3-7-6-5-9 2-2 4-1 5 1 1-2 3-3 5-1 2 3 0 6-5 9Z" fill="#fff" stroke="none"/>',
    tea: '<path d="M12 26h38l-4 24a8 8 0 0 1-8 6H24a8 8 0 0 1-8-6Z" fill="#fff"/><path d="m16 33 2.600 16a6 6 0 0 0 6 4h12.800a6 6 0 0 0 6-4L46 33Z" fill="#e0a458" stroke="none"/><path d="M36 26v14M32 40h8v8h-8ZM24 12v7M31 9v10"/>',
    ade: '<path d="M16 18h30l-4 38H20Z" fill="#fff"/><path d="M18 28h26l-2.700 25H20.700Z" fill="#f2c94c" stroke="none"/><path d="M23 32h7v7h-7ZM32 40h7v7h-7Z" fill="#fff" stroke-width="1.500"/><path d="m34 18 5-12h6"/>'
  };
  function kind(n) { return /에이드/.test(n) ? "ade" : /라떼/.test(n) ? "latte" : /티$/.test(n) ? "tea" : /아메리카노|스타벅스|디카페인/.test(n) ? "coffee" : "tea"; }
  function pic(n) { var d = document.createElement("span"); d.className = "wc-i"; d.setAttribute("aria-hidden", "true"); d.innerHTML = '<svg viewBox="0 0 64 64">' + I[kind(n)] + "</svg>"; return d; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function btn(c, x, f) { var b = el("button", c, x); b.type = "button"; b.addEventListener("click", f); return b; }
  function saved() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function wa(w) { var c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 ? "이에요" : "예요"; }
  function home() {
    box.textContent = ""; var s = saved(), old = s && all.filter(function (x) { return x.n === s.n && x.m === s.m; })[0];
    if (old) box.appendChild(el("p", "wc-old", "지난번에 고른 메뉴는 " + old.n + "(" + old.m + ")" + wa(old.n) + "."));
    var r = el("div", "wc-s"); [[8, "짧게 하기", "8가지 메뉴, 7번 눌러요"], [16, "길게 하기", "16가지 메뉴, 15번 눌러요"]].forEach(function (x) { var b = btn("", "", function () { size = x[0]; cur = { list: mix(all).slice(0, size), i: 0, next: [] }; hist = []; play(true); }); b.appendChild(el("b", "", x[1])); b.appendChild(el("small", "", x[2])); r.appendChild(b); });
    box.appendChild(r); box.appendChild(el("p", "muted", "칠링 커피 메뉴 " + all.length + "가지 가운데 할 때마다 다른 메뉴가 나와요."));
  }
  function choose(x) {
    hist.push(JSON.stringify(cur)); cur.next.push(x); cur.i += 2;
    if (cur.i >= cur.list.length) { if (cur.next.length === 1) return done(x); cur = { list: cur.next, i: 0, next: [] }; }
    play(true);
  }
  function play(focus) {
    box.textContent = ""; var n = cur.list.length, h = el("h2", "wc-r", (n === 2 ? "결승" : n === 4 ? "4강" : n + "강") + (n > 2 ? " " + (cur.i / 2 + 1) + "/" + n / 2 : "")); h.tabIndex = -1; box.appendChild(h);
    var bar = el("div", "wc-bar"), f = el("span"); f.style.width = Math.round(hist.length / (size - 1) * 100) + "%"; bar.appendChild(f); box.appendChild(bar);
    box.appendChild(el("p", "wc-q", "지금 더 마시고 싶은 쪽을 눌러요."));
    var r = el("div", "wc-2"); [0, 1].forEach(function (k) { var x = cur.list[cur.i + k], b = btn("wc-c", "", function () { choose(x); }); b.appendChild(pic(x.n)); b.appendChild(el("b", "", x.n)); b.appendChild(el("small", "", x.m)); r.appendChild(b); }); box.appendChild(r);
    var t = el("div", "fun-b"); if (hist.length) t.appendChild(btn("chip", "앞으로 되돌리기", function () { cur = JSON.parse(hist.pop()); play(true); })); t.appendChild(btn("chip", "처음으로", home)); box.appendChild(t);
    if (focus) h.focus({ preventScroll: true });
  }
  function done(x) {
    try { localStorage.setItem(KEY, JSON.stringify({ n: x.n, m: x.m })); } catch (e) {}
    box.textContent = ""; var c = el("div", "wc-win"), h = el("h2", "", x.n); h.tabIndex = -1; c.appendChild(el("p", "wc-k", "내 취향 1등")); c.appendChild(pic(x.n)); c.appendChild(h); c.appendChild(el("p", "", "칠링 " + x.m + "에서 고를 수 있어요.")); box.appendChild(c);
    var p = el("p", "ask-row"), a = el("a", "btn btn-dark", x.m + " 쓰는 순서 보기"); a.href = "/chilling/#" + x.id; p.appendChild(a); p.appendChild(btn("btn wc-again", "다시 하기", home)); box.appendChild(p);
    if (window.AP && AP.sendBtn) { var s = el("p"); s.appendChild(AP.sendBtn("친구에게 보내기", function () { return { title: "칠링 메뉴 월드컵", text: "칠링 메뉴 월드컵에서 내 1등은 " + x.n + wa(x.n) + ". 같이 골라 봐요.\nhttps://angelplaza.kr/chilling/worldcup/" }; })); box.appendChild(s); }
    h.focus({ preventScroll: true });
  }
  fetch("/chilling/").then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
    var d = new DOMParser().parseFromString(t, "text/html"); // 커피 기계 두 대만. 쏙이는 대표 상품만 적혀 있어서 뺐어요
    d.querySelectorAll(".menu-col").forEach(function (c) { var h = (c.querySelector("h3") || {}).textContent || "", m = /^톡이/.test(h) ? ["톡이", "toki"] : /^꾹이/.test(h) ? ["꾹이", "kkugi"] : null; if (m) c.querySelectorAll(".menu li").forEach(function (li) { all.push({ n: li.textContent.trim(), m: m[0], id: m[1] }); }); });
    if (all.length < 16) throw 0; home();
  }).catch(function () { box.textContent = ""; var p = el("p", "", "메뉴를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요. "), a = el("a", "text-link", "칠링 메뉴 보기"); a.href = "/chilling/"; p.appendChild(a); box.appendChild(p); });
})();
