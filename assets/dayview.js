/* 연휴 날짜 골라 보기(/seollal/): <section data-dayview="날짜,날짜">. 시간은 dates.js 시간표로, 전화는 층별 가게 페이지에서 읽어요. 추석 때는 날짜만 바꾸면 돼요 */
(function () {
  var A = window.AP, box = document.querySelector("[data-dayview]"); if (!A || !box) return;
  var days = box.getAttribute("data-dayview").split(","), tabs = box.querySelector(".dv-t"), out = box.querySelector(".dv-b"), tel = {}, W = ["일", "월", "화", "수", "목", "금", "토"], cur = days.indexOf(A.now().ymd) >= 0 ? A.now().ymd : days[0];
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function wd(y) { return new Date(y + "T12:00:00Z").getUTCDay(); }
  function hm(m) { var h = Math.floor(m / 60), k = m % 60, n = h % 12 || 12; return (h < 12 ? "오전 " : "오후 ") + n + "시" + (k ? " " + k + "분" : ""); }
  function group(title, list) {
    if (!list.length) return; out.appendChild(el("h3", "", title)); var ul = el("ul");
    list.forEach(function (x) {
      var li = el("li"), d = el("div"), a = el("a", "", A.hours[x.s].name); a.href = "/floors/" + x.s + "/"; d.appendChild(a); d.appendChild(el("p", x.o ? "dv-o" : "", x.t)); d.appendChild(el("p", "", A.hours[x.s].floor)); li.appendChild(d);
      if (tel[x.s]) { var c = el("a", "dv-c", "전화"); c.href = tel[x.s][0]; c.setAttribute("aria-label", A.hours[x.s].name + " 전화 " + tel[x.s][1]); li.appendChild(c); }
      ul.appendChild(li);
    }); out.appendChild(ul);
  }
  function draw() {
    var med = [], shop = [], ask = [], off = []; out.textContent = "";
    [].forEach.call(tabs.children, function (b) { b.setAttribute("aria-pressed", b.value === cur ? "true" : "false"); });
    Object.keys(A.hours).forEach(function (s) {
      var h = A.hours[s], r = A.ranges(s, cur, wd(cur)), m = h.word === "진료" || h.cat === "약국";
      if (r === null) ask.push({ s: s, t: "연휴 시간을 아직 확인하지 못했어요" }); else if (!r.length) off.push({ s: s, t: "쉬어요" });
      else (m ? med : shop).push({ s: s, o: true, t: r.map(function (x) { return hm(x[0]) + "부터 " + hm(x[1]) + "까지"; }).join(", ") });
    });
    group("여는 병원·약국", med); group("여는 가게", shop); group("가게에 시간을 물어봐 주세요", ask); group("쉬는 곳", off);
  }
  days.forEach(function (y) { var b = el("button", "", +y.slice(5, 7) + "/" + +y.slice(8) + " " + W[wd(y)]); b.type = "button"; b.value = y; b.appendChild(el("small", "", A.holName(y).replace("설날 연휴", "연휴").replace("추석 연휴", "연휴").replace("대체공휴일", "대체휴일"))); b.addEventListener("click", function () { cur = y; draw(); }); tabs.appendChild(b); });
  draw(); box.hidden = false;
  fetch("/floors/").then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
    var d = new DOMParser().parseFromString(h, "text/html"); Object.keys(A.hours).forEach(function (s) { var a = d.querySelector("#s-" + s + " a[href^='tel:']"); if (a) tel[s] = [a.getAttribute("href"), a.textContent.trim()]; }); draw();
  }).catch(function () {});
})();
