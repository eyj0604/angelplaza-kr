/* 그림으로 보는 휴대폰 순서: <div data-steps="home"> 홈 화면에 추가, "wall" 배경화면으로 설정. 쓰는 휴대폰에 맞는 순서를 먼저 보여 줘요 */
(function () {
  var ua = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), SAM = /SamsungBrowser|SM-[A-Z]/.test(ua), AND = /Android/.test(ua);
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 11) + '" fill="' + (o.f || "#1c1b19") + '"' + (o.b ? ' font-weight="700"' : "") + ' text-anchor="' + (o.a || "start") + '">' + s + "</text>"; }
  function r(x, y, w, h, f, q, k) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q || 0) + '" fill="' + f + '"' + (k ? ' stroke="' + k + '"' : "") + "/>"; }
  function ring(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(h / 2, 12) + '" fill="none" stroke="#c0392b" stroke-width="3"/>'; }
  function phone(b) { return '<svg viewBox="0 0 160 250" aria-hidden="true" focusable="false">' + r(3, 3, 154, 244, "#fff", 18, "#8f877b") + b + '<rect x="3" y="3" width="154" height="244" rx="18" fill="none" stroke="#1b2232" stroke-width="4"/></svg>'; }
  var site = r(12, 34, 136, 50, "#e9e1d2", 6) + r(12, 92, 90, 7, "#cfc6b6", 3) + r(12, 105, 124, 7, "#e4ddd0", 3) + r(12, 118, 110, 7, "#e4ddd0", 3) + t(80, 63, "엔젤프라자", { a: "middle", b: 1, s: 13 });
  var share = '<path d="M76 222v9h11v-9M81.500 226v-12M78 217l3.500-3.500L85 217" fill="none" stroke="#1b2232" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>';
  var dots = function (x, y) { return [0, 5, 10].map(function (d) { return '<circle cx="' + x + '" cy="' + (y + d) + '" r="1.800" fill="#1b2232"/>'; }).join(""); };
  function rows(a, hit, y) { return a.map(function (s, i) { var Y = (y || 120) + i * 30; return r(12, Y, 136, 26, "#f3efe7", 7) + t(22, Y + 17, s, { b: i === hit }) + (i === hit ? ring(10, Y - 2, 140, 30) : ""); }).join(""); }
  function dialog(title, ok, no) { return site + r(3, 130, 154, 117, "#fff", 14, "#cfc6b6") + t(18, 154, title, { b: 1, s: 12 }) + r(18, 164, 26, 26, "#1b2232", 6) + t(52, 181, "엔젤프라자") + t(66, 224, no || "취소", { a: "middle", f: "#6b655b" }) + t(122, 224, ok, { a: "middle", b: 1 }) + ring(98, 208, 48, 26); }
  function icons() { var s = r(3, 3, 154, 244, "#dfe6ee", 18), i; for (i = 0; i < 12; i++) s += r(18 + (i % 4) * 33, 36 + Math.floor(i / 4) * 44, 25, 25, "#b9c6d4", 7); return s + '<image href="/assets/img/apple-touch-icon.png" x="51" y="124" width="25" height="25"/>' + t(63.500, 162, "엔젤프라자", { a: "middle", s: 8.500, b: 1 }) + ring(43, 117, 41, 51); }
  var art = function (x, y, w, h) { return r(x, y, w, h, "#26335c", 4) + r(x, y + h * .6, w, h * .4, "#4d6b3c", 0) + '<circle cx="' + (x + w * .62) + '" cy="' + (y + h * .48) + '" r="' + w * .12 + '" fill="#e8702e"/>'; };
  var got = phone(r(3, 3, 154, 244, "#1f1d1b", 18) + art(50, 28, 60, 128) + r(20, 176, 120, 34, "#f2d48a", 17) + t(80, 197, "배경화면 받기", { a: "middle", b: 1, s: 12 }) + ring(16, 172, 128, 42));
  var D = {
    home: [
      { k: "ios", n: "아이폰", s: "사파리에서 열어 주세요.", l: [
        [phone(site + r(3, 205, 154, 42, "#f3efe7", 0) + share + ring(66, 207, 31, 30)), "공유 버튼을 눌러요", "공유 버튼이 안 보이면 주소 옆의 메뉴 버튼을 누르고 ‘공유’를 골라요."],
        [phone(site + r(3, 84, 154, 163, "#fff", 14, "#cfc6b6") + rows(["복사", "책갈피에 추가", "홈 화면에 추가"], 2, 120)), "‘홈 화면에 추가’를 눌러요", "목록을 아래로 내리면 있어요."],
        [phone(r(3, 3, 154, 50, "#f3efe7", 18) + t(16, 36, "취소", { f: "#6b655b" }) + t(80, 36, "홈 화면에 추가", { a: "middle", b: 1, s: 10.500 }) + t(132, 36, "추가", { a: "middle", b: 1 }) + ring(114, 20, 36, 25) + r(16, 68, 30, 30, "#1b2232", 7) + t(56, 88, "엔젤프라자")), "오른쪽 위 ‘추가’를 눌러요", ""],
        [phone(icons()), "이제 아이콘을 누르면 열려요", ""]] },
      { k: "sam", n: "갤럭시(삼성 인터넷)", s: "삼성 인터넷에서 열어 주세요.", l: [
        [phone(site + r(3, 205, 154, 42, "#f3efe7", 0) + '<path d="M128 217h14M128 222.500h14M128 228h14" stroke="#1b2232" stroke-width="2"/>' + ring(120, 207, 30, 31)), "오른쪽 아래 줄 세 개 버튼을 눌러요", ""],
        [phone(site + r(3, 84, 154, 163, "#fff", 14, "#cfc6b6") + rows(["공유", "현재 페이지 추가", "다운로드"], 1, 120)), "‘현재 페이지 추가’를 눌러요", ""],
        [phone(site + r(3, 84, 154, 163, "#fff", 14, "#cfc6b6") + rows(["북마크", "빠른 실행", "홈 화면"], 2, 120)), "‘홈 화면’을 고르고 ‘추가’를 눌러요", "‘추가’를 한 번 더 물어보면 또 눌러요."],
        [phone(icons()), "이제 아이콘을 누르면 열려요", ""]] },
      { k: "and", n: "안드로이드(크롬)", s: "크롬에서 열어 주세요.", l: [
        [phone(site + r(3, 3, 154, 27, "#f3efe7", 16) + dots(140, 12) + ring(128, 5, 24, 25)), "오른쪽 위 점 세 개 버튼을 눌러요", ""],
        [phone(site + r(56, 30, 98, 180, "#fff", 8, "#cfc6b6") + t(66, 54, "새 탭") + t(66, 84, "방문 기록") + t(66, 114, "공유") + t(66, 144, "홈 화면에 추가", { b: 1 }) + ring(58, 127, 94, 27)), "‘홈 화면에 추가’를 눌러요", "‘설치 및 바로가기 만들기’라고 나오기도 해요."],
        [phone(dialog("홈 화면에 추가", "추가")), "‘추가’나 ‘설치’를 눌러요", ""],
        [phone(icons()), "이제 아이콘을 누르면 열려요", ""]] }],
    wall: [
      { k: "ios", n: "아이폰", s: "", l: [
        [got, "‘배경화면 받기’를 누르고 ‘이미지 저장’을 골라요", "그림이 사진 앱에 들어가요."],
        [phone(r(3, 3, 154, 244, "#f3efe7", 18) + t(16, 44, "설정", { b: 1, s: 17 }) + [["일반", 0], ["손쉬운 사용", 0], ["배경화면", 1]].map(function (x, i) { var Y = 64 + i * 36; return r(12, Y, 136, 31, "#fff", 8) + t(24, Y + 20, x[0], { b: x[1] }) + (x[1] ? ring(10, Y - 2, 140, 35) : ""); }).join("")), "설정 앱에서 ‘배경화면’을 눌러요", ""],
        [phone(r(3, 3, 154, 244, "#f3efe7", 18) + r(12, 40, 136, 32, "#fff", 8) + t(80, 60, "새로운 배경화면 추가", { a: "middle", b: 1 }) + ring(10, 38, 140, 36) + r(12, 92, 62, 32, "#fff", 8) + t(43, 112, "사진", { a: "middle", b: 1 }) + ring(10, 90, 66, 36) + art(12, 140, 40, 84) + r(58, 140, 40, 84, "#ddd5c6", 4) + r(104, 140, 40, 84, "#ddd5c6", 4)), "‘새로운 배경화면 추가’, ‘사진’을 차례로 누르고 받은 그림을 골라요", ""],
        [phone(art(3, 3, 154, 244) + t(80, 62, "9:41", { a: "middle", b: 1, s: 32, f: "#fff" }) + r(110, 12, 38, 20, "#fff", 10) + t(129, 26, "추가", { a: "middle", b: 1, s: 10.500 }) + ring(107, 9, 44, 26) + r(12, 186, 136, 30, "#fff", 9) + t(80, 205, "한 쌍의 배경화면으로 설정", { a: "middle", b: 1, s: 10 }) + ring(10, 184, 140, 34)), "‘추가’, ‘한 쌍의 배경화면으로 설정’을 눌러요", ""]] },
      { k: "and", n: "안드로이드(갤럭시)", s: "", l: [
        [got, "‘배경화면 받기’를 눌러요", "그림이 휴대폰에 바로 저장돼요."],
        [phone(t(16, 36, "갤러리", { b: 1, s: 16 }) + art(12, 52, 42, 88) + r(59, 52, 42, 42, "#ddd5c6", 4) + r(106, 52, 42, 42, "#ddd5c6", 4) + r(59, 98, 42, 42, "#ddd5c6", 4) + r(106, 98, 42, 42, "#ddd5c6", 4) + ring(9, 49, 48, 94)), "갤러리 앱에서 받은 그림을 열어요", "안 보이면 ‘다운로드’ 앨범을 봐 주세요."],
        [phone(art(50, 20, 60, 128) + r(3, 215, 154, 32, "#f3efe7", 0) + dots(140, 224) + ring(128, 216, 24, 27) + r(30, 160, 118, 46, "#fff", 8, "#cfc6b6") + t(89, 187, "배경화면으로 설정", { a: "middle", b: 1 }) + ring(33, 169, 112, 28)), "더보기(점 세 개)에서 ‘배경화면으로 설정’을 눌러요", ""],
        [phone(r(3, 3, 154, 244, "#f3efe7", 18) + rows(["잠금화면", "홈 화면", "잠금화면 및 홈 화면"], 0, 70) + r(96, 190, 50, 28, "#1b2232", 14) + t(121, 208, "적용", { a: "middle", b: 1, f: "#fff" }) + ring(93, 187, 56, 34)), "넣을 곳을 고르고 ‘적용’을 눌러요", ""]] }]
  };
  function el(g, c, x) { var e = document.createElement(g); if (c) e.className = c; if (x) e.textContent = x; return e; }
  window.apSteps = function (box) {
    var d = D[box.getAttribute("data-steps")]; if (!d || box.firstChild) return; var tabs = el("div", "ps-t"), out = el("div");
    tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "휴대폰 고르기");
    function show(p) {
      [].forEach.call(tabs.children, function (b) { b.setAttribute("aria-pressed", b.value === p.k ? "true" : "false"); }); out.textContent = ""; if (p.s) out.appendChild(el("p", "ps-s", p.s));
      var ol = el("ol", "ps"); p.l.forEach(function (x, i) { var li = el("li"), g = el("span", "ps-p"), w = el("div"); g.innerHTML = x[0]; li.appendChild(g); w.appendChild(el("b", "", i + 1 + ". " + x[1])); if (x[2]) w.appendChild(el("p", "", x[2])); li.appendChild(w); ol.appendChild(li); }); out.appendChild(ol);
    }
    d.forEach(function (p) { var b = el("button", "chip", p.n); b.type = "button"; b.value = p.k; b.addEventListener("click", function () { show(p); }); tabs.appendChild(b); });
    box.appendChild(tabs); box.appendChild(out); box.appendChild(el("p", "ps-m", "휴대폰과 버전에 따라 버튼 이름이나 자리가 조금 다를 수 있어요."));
    var want = IOS ? "ios" : AND && SAM && d.length > 2 ? "sam" : AND ? "and" : "ios"; show(d.filter(function (p) { return p.k === want; })[0] || d[0]);
  };
  window.AP_IOS = IOS;
  document.querySelectorAll("[data-steps]").forEach(window.apSteps);
})();
