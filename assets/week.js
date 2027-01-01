/* 이번 주 엔젤프라자(/week/): 월~일 쉬는 곳·공휴일은 시간표로, 안내는 공지판, 새 글은 홈에서 읽어요. 따로 고칠 것이 없어요 */
(function () {
  var A = window.AP, box = document.getElementById("wk-days"); if (!A || !box) return;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function add(y, n) { var d = new Date(y + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function md(y) { return +y.slice(5, 7) + "월 " + +y.slice(8) + "일"; }
  var N = ["일", "월", "화", "수", "목", "금", "토"], lines = [], range = "", notes = [];
  function days() {
    var n = A.now(), mon = add(n.ymd, -((n.wd + 6) % 7)), y, i; lines = []; range = md(mon) + "부터 " + md(add(mon, 6)) + "까지";
    document.getElementById("wk-range").textContent = range; box.textContent = "";
    for (i = 0; i < 7; i++) {
      y = add(mon, i); var wd = (i + 1) % 7, hol = A.holidays.indexOf(y) >= 0 ? A.holName(y) : "", off = [], ask = [], li = el("li", (y === n.ymd ? "is-today" : y < n.ymd ? "is-past" : "") + (hol || !wd ? " is-sun" : ""));
      Object.keys(A.hours).forEach(function (s) { var r = A.ranges(s, y, wd), nm = A.hours[s].name; if (r === null) ask.push(nm); else if (!r.length) off.push(nm); });
      var h = el("p", "wk-d"); h.appendChild(el("b", "", N[wd])); h.appendChild(document.createTextNode(" " + +y.slice(5, 7) + "/" + +y.slice(8))); if (y === n.ymd) h.appendChild(el("span", "wk-now", "오늘")); if (hol) h.appendChild(el("span", "wk-hol", hol));
      var t = el("div"); t.appendChild(el("p", "", off.length ? "쉬는 곳: " + off.join(", ") : "쉬는 곳이 없어요")); if (ask.length) t.appendChild(el("p", "muted", "공휴일 시간을 가게에 물어볼 곳: " + ask.join(", ")));
      li.appendChild(h); li.appendChild(t); box.appendChild(li);
      if (y >= n.ymd && (off.length || hol)) lines.push("· " + N[wd] + "(" + +y.slice(5, 7) + "/" + +y.slice(8) + ")" + (hol ? " " + hol : "") + (off.length ? " 쉬는 곳: " + off.join(", ") : ""));
    }
    return [mon, add(mon, 6)];
  }
  function doc(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) { return new DOMParser().parseFromString(h, "text/html"); }); }
  var w = days();
  doc("/notices/").then(function (d) {
    var ul = document.getElementById("wk-notes"), day = A.now().ymd;
    d.querySelectorAll("article.notice-art").forEach(function (a) {
      var s = a.getAttribute("data-start"), e = a.getAttribute("data-end"); if ((s && s > w[1]) || (e && e < day)) return;
      var li = el("li"), x = el("a", "", a.querySelector("h2").textContent.trim()), p = a.querySelector(".notice-period"); x.href = "/notices/#" + a.id; li.appendChild(x); if (p) li.appendChild(el("p", "muted", p.textContent.trim())); ul.appendChild(li); notes.push("· " + x.textContent);
    });
    document.getElementById("wk-note-sec").hidden = !ul.children.length;
  }).catch(function () {});
  doc("/").then(function (d) {
    var ul = document.getElementById("wk-posts"); d.querySelectorAll("main ul.posts > li.post").forEach(function (li) { li.querySelectorAll("img").forEach(function (i) { i.loading = "lazy"; }); ul.appendChild(document.importNode(li, true)); });
    document.getElementById("wk-post-sec").hidden = !ul.children.length;
  }).catch(function () {});
  document.getElementById("wk-send").appendChild(A.sendBtn("이번 주 소식 보내기", function () { return { title: "이번 주 엔젤프라자", text: ["[엔젤프라자] 이번 주 안내 (" + range + ")"].concat(lines.length ? lines : ["· 남은 날에는 정해진 휴무가 없어요"], notes.slice(0, 3), "방문 전에 전화로 확인해 주세요.", "https://angelplaza.kr/week/").join("\n") }; }));
  document.addEventListener("ap:run", function () { w = days(); });
})();
