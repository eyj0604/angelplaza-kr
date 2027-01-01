/* 기다리는 동안(/play/): 짝 맞추기 · 숨은그림찾기 · 색칠하기. 소리가 나지 않고, 기록은 이 휴대폰에만 남아요.
   말은 네 가지(?l=en·zh·ja), 그림은 모두 여기서 그려요 */
(function () {
  var l = (location.search.match(/[?&]l=(en|zh|ja)\b/) || [])[1] || "ko", NS = "http://www.w3.org/2000/svg";
  var W = {
    ko: { h: "기다리는 동안", lead: "진료를 기다리며 아이와 함께 해 보세요. 소리가 나지 않아요.", m: "짝 맞추기", ml: "같은 그림 두 장을 찾아요.", lv: ["쉽게", "보통", "어렵게"], mv: function (n, b) { return n + "번 뒤집었어요" + (b ? " · 가장 잘한 기록 " + b + "번" : ""); }, win: "모두 찾았어요!", again: "새로 하기", card: "카드", back: "뒤집힌 카드", f: "숨은그림찾기", fl: "옥상 그림 속에 숨은 물건 6개를 찾아 눌러요. 할 때마다 자리가 바뀌어요.", left: function (n) { return n ? n + "개 남았어요" : "모두 찾았어요!"; }, hint: "힌트", it: { cup: "커피잔", umb: "우산", key: "열쇠", fish: "물고기", star: "별", sock: "양말" }, c: "색칠하기", cl: "색을 고르고 그림을 눌러요.", pic: ["옥상정원", "칠링 세 기계", "눈 오는 날"], undo: "되돌리기", clear: "모두 지우기", save: "그림 저장", print: "인쇄", color: "색", part: "칸" },
    en: { h: "While you wait", lead: "Quiet little games to play with your child in the waiting room. No sound.", m: "Matching pairs", ml: "Find two cards with the same picture.", lv: ["Easy", "Medium", "Hard"], mv: function (n, b) { return n + " turns" + (b ? " · best " + b : ""); }, win: "You found them all!", again: "New game", card: "Card", back: "Face-down card", f: "Hidden objects", fl: "Tap the 6 things hidden on the rooftop. They move every time.", left: function (n) { return n ? n + " left" : "You found them all!"; }, hint: "Hint", it: { cup: "coffee cup", umb: "umbrella", key: "key", fish: "fish", star: "star", sock: "sock" }, c: "Colouring", cl: "Pick a colour, then tap the picture.", pic: ["Rooftop garden", "Three café machines", "Snowy day"], undo: "Undo", clear: "Clear all", save: "Save picture", print: "Print", color: "Colour", part: "Area" },
    zh: { h: "等候时间", lead: "候诊时和孩子一起玩的小游戏，没有声音。", m: "翻牌配对", ml: "找出两张相同的图。", lv: ["简单", "普通", "困难"], mv: function (n, b) { return "翻了" + n + "次" + (b ? " · 最好成绩" + b + "次" : ""); }, win: "全部找到了！", again: "再来一次", card: "卡片", back: "背面朝上的卡片", f: "找隐藏物品", fl: "点出藏在屋顶图中的6样东西，每次位置都不同。", left: function (n) { return n ? "还剩" + n + "个" : "全部找到了！"; }, hint: "提示", it: { cup: "咖啡杯", umb: "雨伞", key: "钥匙", fish: "鱼", star: "星星", sock: "袜子" }, c: "涂色", cl: "先选颜色，再点图画。", pic: ["屋顶花园", "三台咖啡机", "下雪天"], undo: "撤销", clear: "全部清除", save: "保存图画", print: "打印", color: "颜色", part: "区域" },
    ja: { h: "待ち時間に", lead: "診察を待つ間、お子さんと遊べます。音は出ません。", m: "絵合わせ", ml: "同じ絵を2枚見つけてください。", lv: ["かんたん", "ふつう", "むずかしい"], mv: function (n, b) { return n + "回めくりました" + (b ? " · 最高記録 " + b + "回" : ""); }, win: "全部見つけました！", again: "もう一度", card: "カード", back: "裏向きのカード", f: "かくし絵", fl: "屋上の絵にかくれた6つのものを押してください。毎回場所が変わります。", left: function (n) { return n ? "あと" + n + "個" : "全部見つけました！"; }, hint: "ヒント", it: { cup: "コーヒーカップ", umb: "傘", key: "鍵", fish: "魚", star: "星", sock: "靴下" }, c: "ぬりえ", cl: "色を選んで、絵を押してください。", pic: ["屋上庭園", "3台の機械", "雪の日"], undo: "元に戻す", clear: "全部消す", save: "絵を保存", print: "印刷", color: "色", part: "場所" }
  }[l];
  function $(id) { return document.getElementById(id); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function sv(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function btn(t, c, f) { var b = el("button", c, t); b.type = "button"; b.addEventListener("click", f); return b; }
  if (l !== "ko") { document.documentElement.lang = l === "zh" ? "zh-Hans" : l; document.title = W.h + " | Angel Plaza"; document.querySelectorAll("[data-ko]").forEach(function (e) { e.hidden = true; }); }
  document.querySelectorAll("[data-t]").forEach(function (e) { e.textContent = W[e.getAttribute("data-t")]; });

  /* ---------- 짝 맞추기 ---------- */
  var ICON = ["spring", "summer", "autumn", "winter", "christmas", "children", "parents", "hangul", "chuseok-2027", "seollal-2027", "buddha-2027", "arbor"], lv = 0, timer = 0;
  function memory() {
    clearTimeout(timer);
    var n = [6, 8, 10][lv], grid = $("mm-grid"), say = $("mm-say"), open = [], found = 0, moves = 0, key = "ap-mm-" + n, best = 0, busy = false;
    try { best = +localStorage.getItem(key) || 0; } catch (e) {}
    var pick = mix(ICON).slice(0, n); grid.textContent = ""; grid.className = "mm-grid n" + n; say.textContent = W.mv(0, best);
    mix(pick.concat(pick)).forEach(function (id, i) {
      var b = btn("", "mm-c", function () {
        if (busy || b.classList.contains("is-up")) return; up(b, true); open.push(b); if (open.length < 2) return;
        moves++; var a = open[0]; open = [];
        if (a.getAttribute("data-i") === id) { a.classList.add("is-ok"); b.classList.add("is-ok"); found++; }
        else { busy = true; timer = setTimeout(function () { up(a, false); up(b, false); busy = false; }, 900); }
        if (found === n) { if (!best || moves < best) { best = moves; try { localStorage.setItem(key, moves); } catch (e) {} } say.textContent = W.win + " " + W.mv(moves, best); } else say.textContent = W.mv(moves, best);
      }), im = el("img"); im.src = "/assets/season/icon-" + id + ".svg"; im.alt = ""; im.width = im.height = 64;
      b.setAttribute("data-i", id); b.setAttribute("data-k", i + 1); b.appendChild(im); up(b, false); grid.appendChild(b);
    });
    function up(b, on) { b.classList.toggle("is-up", on); b.setAttribute("aria-label", W.card + " " + b.getAttribute("data-k") + ", " + (on ? String(ICON.indexOf(b.getAttribute("data-i")) + 1) : W.back)); }
  }
  W.lv.forEach(function (t, i) { $("mm-lv").appendChild(btn(t, "chip", function () { lv = i; lvs(); memory(); })); });
  function lvs() { [].forEach.call($("mm-lv").children, function (b, i) { b.setAttribute("aria-pressed", i === lv ? "true" : "false"); }); }
  $("mm-new").textContent = W.again; $("mm-new").addEventListener("click", memory); lvs(); memory();

  /* ---------- 숨은그림찾기 ---------- 그림은 360x300, 물건은 24x24 */
  var THING = {
    cup: "M4 7h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M8 2v3M12 2v3", umb: "M2 12a10 10 0 0 1 20 0ZM12 12v8a2.5 2.5 0 0 1-5 0M12 1v2", key: "M7 7a4 4 0 1 0 .1 0ZM11 11h11M18 11v4M22 11v3",
    fish: "M2 12c4-7 11-7 15 0-4 7-11 7-15 0ZM17 12l5-5v10ZM7 10.5h.1", star: "m12 2 3 7 7 .6-5.4 4.7 1.7 7.2L12 17.5 5.7 21.5l1.7-7.2L2 9.6 9 9Z", sock: "M8 2h7v10l5 4a3.5 3.5 0 0 1-4 5.5L8 15ZM8 6h7"
  };
  // 자리: [x, y, 크기, 돌림, 선 색] 배경의 잎·나무·바닥 무늬 색에 맞췄어요
  var SPOT = [[28, 38, 1.05, -12, "#9db0c4"], [132, 26, 1, 20, "#9db0c4"], [302, 30, 1.05, -25, "#9db0c4"], [36, 128, 1.1, 15, "#4f7a55"], [66, 156, 1, -30, "#4f7a55"], [316, 132, 1.1, 25, "#4f7a55"], [290, 168, 1, -10, "#4f7a55"], [118, 92, 1, 0, "#8a673c"], [214, 92, 1, 35, "#8a673c"], [128, 172, 1, 12, "#a58a63"], [226, 176, 1, -18, "#a58a63"], [24, 226, 1.1, 30, "#6f9a5c"], [92, 246, 1.1, -14, "#6f9a5c"], [166, 232, 1.05, 8, "#6f9a5c"], [248, 250, 1.1, -35, "#6f9a5c"], [312, 226, 1.1, 18, "#6f9a5c"]];
  function scene(s) {
    sv("rect", { width: 360, height: 300, fill: "#dfe9f1" }, s);
    [[60, 44, 30], [170, 34, 38], [306, 48, 34]].forEach(function (c) { sv("path", { d: "M" + (c[0] - c[2]) + " " + (c[1] + 14) + "q-4-16 14-17 6-17 24-9 16-8 22 7 16 2 10 19Z", fill: "#f6f9fb", stroke: "#b7c6d4", "stroke-width": 1.5 }, s); });
    for (var i = 0; i < 9; i++) sv("rect", { x: i * 42 - 6, y: 112 - (i * 37 % 46), width: 34, height: 110, fill: "#c9d3dd", stroke: "#b1bfcc" }, s);
    for (i = 0; i < 9; i++) for (var j = 0; j < 4; j++) sv("path", { d: "M" + (i * 42 + 2) + " " + (126 + j * 14) + "h6M" + (i * 42 + 14) + " " + (126 + j * 14) + "h6", stroke: "#a9b8c6", "stroke-width": 3 }, s);
    sv("rect", { y: 196, width: 360, height: 104, fill: "#a9c68e" }, s);
    for (i = 0; i < 70; i++) sv("path", { d: "M" + (i * 53 % 356) + " " + (208 + i * 29 % 88) + "q2-7 5-8M" + (i * 53 % 356 + 3) + " " + (208 + i * 29 % 88) + "q3-5 7-5", stroke: "#7fa569", "stroke-width": 1.6, fill: "none" }, s);
    [[48, 150, 44], [322, 154, 42]].forEach(function (t) { sv("rect", { x: t[0] - 5, y: t[1] + 20, width: 10, height: 44, fill: "#8a673c" }, s); sv("circle", { cx: t[0], cy: t[1], r: t[2], fill: "#7ea77c", stroke: "#5c8660", "stroke-width": 2 }, s); for (var k = 0; k < 16; k++) sv("path", { d: "M" + (t[0] - 32 + k * 17 % 62) + " " + (t[1] - 28 + k * 23 % 58) + "q5-7 10 0", stroke: "#5c8660", "stroke-width": 1.8, fill: "none" }, s); });
    sv("path", { d: "M100 78h160l10 16H90Z", fill: "#b98d57", stroke: "#8a673c", "stroke-width": 2 }, s); for (i = 0; i < 8; i++) sv("path", { d: "M" + (108 + i * 20) + " 78v-7M" + (100 + i * 22) + " 94l3-16", stroke: "#8a673c", "stroke-width": 3 }, s);
    sv("path", { d: "M104 94v112M256 94v112", stroke: "#8a673c", "stroke-width": 7 }, s); sv("path", { d: "M104 100q38 24 76 2 38 22 76-2", stroke: "#b08a4f", fill: "none", "stroke-width": 1.5 }, s);
    [118, 142, 166, 194, 218, 242].forEach(function (x, k) { sv("circle", { cx: x, cy: 109 + (k % 3 === 1 ? 4 : 0), r: 3.5, fill: "#f2d48a", stroke: "#b08a4f" }, s); });
    sv("path", { d: "M112 206h136l16 18H96Z", fill: "#d8bd93", stroke: "#a58a63", "stroke-width": 1.5 }, s); sv("path", { d: "M128 206l-8 18M152 206l-4 18M180 206v18M208 206l4 18M232 206l8 18", stroke: "#a58a63" }, s);
    sv("rect", { x: 128, y: 166, width: 104, height: 34, fill: "#eadcc4", stroke: "#a58a63", "stroke-width": 2 }, s); [140, 156, 172, 188, 204, 220].forEach(function (x) { sv("path", { d: "M" + x + " 168v30", stroke: "#cdb48b", "stroke-width": 1.5 }, s); });
  }
  var left = 0;
  function hidden() {
    var s = $("hd-pic"), ul = $("hd-list"), ids = Object.keys(THING), sp = mix(SPOT); left = ids.length; s.textContent = ""; ul.textContent = ""; scene(s);
    ids.forEach(function (id, i) {
      var p = sp[i], g = sv("g", { class: "hd-t", tabindex: 0, role: "button", "aria-label": W.it[id], "data-t1": id, transform: "translate(" + p[0] + " " + p[1] + ") rotate(" + p[3] + ") scale(" + p[2] + ")" }, s), li = el("li"), m = document.createElementNS(NS, "svg");
      sv("circle", { r: 23, fill: "transparent", class: "hd-hit" }, g); sv("path", { d: THING[id], transform: "translate(-12 -12)", fill: "none", stroke: p[4], "stroke-width": 1.9, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
      m.setAttribute("viewBox", "0 0 24 24"); m.setAttribute("aria-hidden", "true"); sv("path", { d: THING[id] }, m); li.appendChild(m); li.appendChild(el("span", "", W.it[id])); ul.appendChild(li);
      function hit() { if (g.classList.contains("is-ok")) return; g.classList.add("is-ok"); g.removeAttribute("tabindex"); li.className = "is-ok"; left--; $("hd-say").textContent = W.left(left); }
      g.addEventListener("click", hit); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(); } });
    });
    $("hd-say").textContent = W.left(left);
  }
  $("hd-new").textContent = W.again; $("hd-new").addEventListener("click", hidden); $("hd-hint").textContent = W.hint;
  $("hd-hint").addEventListener("click", function () { var g = $("hd-pic").querySelector(".hd-t:not(.is-ok)"); if (!g) return; g.classList.remove("is-hint"); g.getBoundingClientRect(); g.classList.add("is-hint"); setTimeout(function () { g.classList.remove("is-hint"); }, 1800); });
  hidden();

  /* ---------- 색칠하기 ---------- 칸마다 d(모양), 밑선은 마지막에 */
  function circ(x, y, r) { return "M" + (x - r) + " " + y + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0Z"; }
  function rect(x, y, w, h) { return "M" + x + " " + y + "h" + w + "v" + h + "h" + -w + "Z"; }
  function flower(x, y) { var o = []; for (var i = 0; i < 5; i++) { var a = i * 1.2566 - 1.57; o.push(circ(Math.round(x + 10 * Math.cos(a)), Math.round(y + 10 * Math.sin(a)), 7)); } return [rect(x - 1.5, y + 8, 3, 30), o.join(""), circ(x, y, 6)]; }
  function machine(x, top, kind) {
    var a = [rect(x, 70, 92, 180), rect(x + 8, 82, 76, 46), rect(x + 8, 138, 76, 62), circ(x + 24, 222, 10), circ(x + 46, 222, 10), circ(x + 68, 222, 10), rect(x + 6, 250, 18, 14), rect(x + 68, 250, 18, 14), top];
    if (kind === 1) a.push("M" + (x + 28) + " 160h30v14a15 15 0 0 1-15 15 15 15 0 0 1-15-15Z", "M" + (x + 58) + " 163h6a7 7 0 0 1 0 14h-6Z"); if (kind === 2) a.push(rect(x + 30, 150, 32, 46), "M" + (x + 26) + " 143h40v8h-40Z", rect(x + 30, 166, 32, 14));
    if (kind === 3) a.push(circ(x + 28, 162, 11), circ(x + 62, 162, 11), rect(x + 10, 180, 72, 5), rect(x + 30, 186, 32, 13)); return a;
  }
  var PIC = [
    [rect(0, 0, 360, 190), circ(306, 46, 24), "M34 62q-4-18 16-18 8-18 28-8 18-6 22 10 18 2 10 16Z", "M200 48q-4-14 12-14 8-14 24-6 14-4 18 8 14 2 8 12Z", rect(0, 190, 360, 110), rect(104, 96, 10, 118), rect(246, 96, 10, 118), "M92 78h176l12 20H80Z", rect(128, 160, 104, 34), rect(120, 194, 120, 14), rect(128, 208, 8, 22), rect(224, 208, 8, 22), rect(38, 150, 14, 66), circ(45, 126, 40), rect(308, 156, 14, 60), circ(315, 134, 36)].concat(flower(40, 244), flower(96, 252), flower(276, 252), flower(328, 242), ["M150 300q30-62 60 0Z"]),
    [rect(0, 0, 360, 264), rect(0, 264, 360, 36)].concat(machine(18, "M18 70q46-34 92 0Z", 1), machine(134, "M134 70l14-26h64l14 26Z", 2), machine(250, rect(262, 46, 68, 24), 3)),
    [rect(0, 0, 360, 300), "M0 210q90-40 180 0t180 0v90H0Z", "M52 214l44-120 44 120Z", "M62 160l34-84 34 84Z", "M72 110l24-60 24 60Z", rect(88, 214, 16, 24), circ(250, 226, 46), circ(250, 156, 32), rect(222, 112, 56, 14), rect(232, 72, 36, 42), "M222 178q28 18 56 0l4 12q-32 20-64 0Z", "M266 186l18 40h-16l-12-34Z", "M250 156l30 6-30 6Z", circ(250, 214, 5), circ(250, 236, 5)].concat([[30, 40], [150, 46], [190, 110], [318, 56], [336, 130], [26, 130], [166, 170]].map(function (p) { return circ(p[0], p[1], 9); }))
  ], COLORS = ["#e2574c", "#f08a3c", "#f7cf4d", "#8fc15a", "#3f8f5f", "#7cc4e8", "#3b6fb5", "#8a63b8", "#f2a3bd", "#a8744a", "#8d949c", "#ffffff"], pic = 0, color = 0, undo = [];
  function paint() {
    var s = $("cl-pic"), saved = {}; undo = []; try { saved = JSON.parse(localStorage.getItem("ap-cl-" + pic) || "{}") || {}; } catch (e) {} s.textContent = "";
    PIC[pic].forEach(function (d, i) {
      var p = sv("path", { d: d, fill: COLORS.indexOf(saved[i]) >= 0 ? saved[i] : "#ffffff", stroke: "#1c1b19", "stroke-width": 2.2, "stroke-linejoin": "round", tabindex: 0, role: "button", "aria-label": W.part + " " + (i + 1) }, s);
      function go() { var o = p.getAttribute("fill"); if (o === COLORS[color]) return; undo.push([p, o]); p.setAttribute("fill", COLORS[color]); keep(); }
      p.addEventListener("click", go); p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    s.setAttribute("aria-label", W.pic[pic]); [].forEach.call($("cl-pick").children, function (b, i) { b.setAttribute("aria-pressed", i === pic ? "true" : "false"); });
  }
  function keep() { var o = {}; [].forEach.call($("cl-pic").children, function (p, i) { var f = p.getAttribute("fill"); if (f !== "#ffffff") o[i] = f; }); try { localStorage.setItem("ap-cl-" + pic, JSON.stringify(o)); } catch (e) {} }
  function pal() { [].forEach.call($("cl-pal").children, function (b, i) { b.setAttribute("aria-pressed", i === color ? "true" : "false"); }); }
  W.pic.forEach(function (t, i) { $("cl-pick").appendChild(btn(t, "chip", function () { pic = i; paint(); })); });
  COLORS.forEach(function (c, i) { var b = btn("", "cl-c", function () { color = i; pal(); }); b.style.background = c; b.setAttribute("aria-label", W.color + " " + (i + 1)); $("cl-pal").appendChild(b); });
  [["undo", function () { var u = undo.pop(); if (u) { u[0].setAttribute("fill", u[1]); keep(); } }], ["clear", function () { [].forEach.call($("cl-pic").children, function (p) { p.setAttribute("fill", "#ffffff"); }); undo = []; keep(); }],
    ["save", function () {
      var c = $("cl-pic").cloneNode(true), im = new Image(); c.setAttribute("xmlns", NS); c.setAttribute("width", 1440); c.setAttribute("height", 1200); c.removeAttribute("class");
      im.onload = function () { var v = document.createElement("canvas"); v.width = 1440; v.height = 1200; v.getContext("2d").drawImage(im, 0, 0, 1440, 1200); var a = el("a"); a.href = v.toDataURL("image/png"); a.download = "angelplaza-coloring.png"; document.body.appendChild(a); a.click(); a.remove(); };
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c));
    }], ["print", function () { print(); }]].forEach(function (x) { $("cl-acts").appendChild(btn(W[x[0]], "chip", x[1])); });
  pal(); paint();
})();
