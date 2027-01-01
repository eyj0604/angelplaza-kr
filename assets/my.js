/* 내 단골 가게: 별표로 고른 가게를 홈 맨 위에서 바로 봐요. 고른 가게는 이 휴대폰에만 남고 서버로 보내지 않아요.
   영업 여부와 쉬는 날은 dates.js(window.AP)의 시간표로 계산해요 */
(function () {
  var A = window.AP, KEY = "ap-my"; if (!A) return;
  var W = {
    ko: { add: "단골로 저장", on: "단골 가게예요", pick: "가게 고르기", done: "다 골랐어요", ask: "시간은 가게에 물어봐 주세요", off: function (d) { return "쉬는 날 " + d; }, today: "오늘", none: "자주 가는 병원이나 가게를 골라 두면, 지금 여는지와 쉬는 날이 여기에 바로 나와요." },
    en: { add: "Save as favourite", on: "Saved", pick: "Choose places", done: "Done", ask: "Please ask about the hours", off: function (d) { return "Closed " + d; }, today: "today", none: "Pick the places you visit often to see whether they’re open and when they’re closed." },
    zh: { add: "收藏", on: "已收藏", pick: "选择店铺", done: "选好了", ask: "营业时间请向店家确认", off: function (d) { return "休息日 " + d; }, today: "今天", none: "选好常去的诊所或店铺，这里会显示是否营业和休息日。" },
    ja: { add: "お気に入りに保存", on: "保存済み", pick: "お店を選ぶ", done: "選び終わりました", ask: "時間はお店にご確認ください", off: function (d) { return "休み " + d; }, today: "今日", none: "よく行く病院やお店を選ぶと、今開いているかと休みの日がここに出ます。" }
  }[A.lang], picking = false;
  function get() { try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter(function (s) { return A.hours[s]; }) : []; } catch (e) { return []; } }
  function toggle(s) { var v = get(), i = v.indexOf(s); if (i < 0) v.push(s); else v.splice(i, 1); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} draw(); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function day(ymd, n) { var d = new Date(ymd + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d; }
  function nextOff(s) { // 오늘부터 14일 안의 첫 쉬는 날. 시간을 모르는 공휴일은 건너뛰어요
    var n = A.now();
    for (var k = 0; k < 14; k++) { var d = day(n.ymd, k), y = d.toISOString().slice(0, 10), r = A.ranges(s, y, d.getUTCDay()); if (r && !r.length) return k ? A.T.date(y, d.getUTCDay()) : W.today; }
    return "";
  }
  function star(s, name) {
    var b = el("button", "my-star"); b.type = "button"; b.setAttribute("data-my-s", s); b.addEventListener("click", function () { toggle(s); }); b.setAttribute("data-n", name); return b;
  }
  function marks() { // 층별 가게 카드와 가게 페이지의 별표 단추
    document.querySelectorAll("article.shop[id^='s-']").forEach(function (c) { put(c, c.id.slice(2), c.querySelector("h3")); });
    document.querySelectorAll("li[data-shop]").forEach(function (c) { put(c, c.getAttribute("data-shop"), c.querySelector("strong")); });
    var m = location.pathname.match(/^\/floors\/([^\/]+)\/?$/), c = m && document.querySelector("#info ~ article.shop, section article.shop"); if (c) put(c, m[1], document.querySelector("h1"));
    function put(c, s, nm) { if (!A.hours[s] || !nm || c.querySelector(".my-star")) return; (c.querySelector(".shop-body") || c).appendChild(star(s, nm.textContent.trim())); }
  }
  function draw() {
    var v = get();
    document.querySelectorAll(".my-star").forEach(function (b) { var on = v.indexOf(b.getAttribute("data-my-s")) >= 0; b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = (on ? "★ " : "☆ ") + (on ? W.on : W.add); b.setAttribute("aria-label", b.getAttribute("data-n") + " " + W.add); });
    var box = document.querySelector("[data-my]"); if (!box) return;
    var list = box.querySelector(".my-list"), pick = box.querySelector(".my-pick"), b = box.querySelector(".my-edit");
    list.textContent = "";
    v.forEach(function (s) {
      var pl = A.place(s); if (!pl) return; var st = A.status(s), li = el("li"), a = el("a"), off = nextOff(s), nm = el("span", "my-n"); a.href = pl.href;
      nm.appendChild(el("span", "tn-fl", pl.floor)); nm.appendChild(el("strong", "", pl.name)); a.appendChild(nm);
      a.appendChild(el("span", "my-st " + (st ? st.cls : ""), st ? st.text : W.ask)); if (off && off !== W.today) a.appendChild(el("small", "", W.off(off)));
      li.appendChild(a); list.appendChild(li);
    });
    box.querySelector(".my-none").hidden = v.length > 0; box.querySelector(".my-none").textContent = W.none;
    b.textContent = picking ? W.done : W.pick; b.setAttribute("aria-expanded", picking ? "true" : "false"); pick.hidden = !picking;
    if (!pick.firstChild) Object.keys(A.hours).reverse().forEach(function (s) { var pl = A.place(s); if (!pl) return; var x = el("button", "chip", pl.name); x.type = "button"; x.setAttribute("data-p", s); x.addEventListener("click", function () { toggle(s); }); pick.appendChild(x); });
    [].forEach.call(pick.children, function (x) { x.setAttribute("aria-pressed", v.indexOf(x.getAttribute("data-p")) >= 0 ? "true" : "false"); });
    if (!b.onclick) b.onclick = function () { picking = !picking; draw(); };
    box.hidden = false;
  }
  function run() { marks(); draw(); }
  document.addEventListener("ap:run", run); window.addEventListener("storage", draw); run();
})();
