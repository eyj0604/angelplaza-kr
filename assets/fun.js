/* 오늘의 한 잔 · 오늘의 문제. 날짜(한국 시간)로 정해서 누가 봐도 그날은 같아요. 푼 기록은 이 휴대폰에만 남아요 */
(function () {
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function kst(n) { return new Date(Date.now() + 324e5 + (n || 0) * 864e5).toISOString().slice(0, 10); }
  function num(y) { return Math.round(Date.parse(y + "T00:00:00Z") / 864e5); }
  function eul(w) { var c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? "을" : "를"); }

  /* ---------- 오늘의 한 잔 ---------- 이름은 /chilling/ 메뉴판과 똑같이. 메뉴가 바뀌면 여기도 고쳐요 */
  var DRINK = {
    cold: [["초코 라떼", "꾹이"], ["카페 라떼", "꾹이"], ["유자레몬티", "꾹이"], ["제주말차라떼", "꾹이"], ["스타벅스 하우스 블렌드", "꾹이"], ["오미자티", "꾹이"], ["스타벅스 프렌치로스트", "톡이"]],
    hot: [["망고 에이드", "꾹이"], ["레몬 에이드", "꾹이"], ["청포도 에이드", "꾹이"], ["자몽 에이드", "꾹이"], ["트리플H 피치티", "톡이"], ["트리플H 샤인머스캣", "톡이"]],
    wet: [["카페퍼민 바닐라라떼", "꾹이"], ["일리 아메리카노", "꾹이"], ["자몽티", "꾹이"], ["스타벅스 파이크플레이스", "톡이"], ["초코 라떼", "꾹이"]],
    mild: [["할리스 아메리카노", "꾹이"], ["바나나 라떼", "꾹이"], ["트리플H 망고티", "톡이"], ["청포도티", "꾹이"], ["스타벅스 베란다블랜드", "톡이"], ["트리플H 레몬티", "톡이"], ["카페 라떼", "꾹이"]]
  }, WHY = { cold: "쌀쌀한 날이라 ", hot: "더운 날이라 ", wet: "비나 눈이 오는 날이라 ", mild: "오늘은 " };
  function drink() {
    var box = document.querySelector("[data-drink]"); if (!box) return;
    var day = kst(), done = false;
    function show(w) {
      if (done) return; done = true;
      var k = !w ? "mild" : w.rain > 0 ? "wet" : w.temp < 10 ? "cold" : w.temp >= 24 ? "hot" : "mild", keep = null;
      try { keep = JSON.parse(localStorage.getItem("ap-drink") || "null"); } catch (e) {}
      if (keep && keep.d === day && DRINK[keep.k]) k = keep.k; else if (w) try { localStorage.setItem("ap-drink", JSON.stringify({ d: day, k: k })); } catch (e) {} // 하루 안에는 추천이 바뀌지 않아요
      var p = DRINK[k][num(day) % DRINK[k].length];
      box.querySelector(".dk-n").textContent = p[0]; box.querySelector(".dk-w").textContent = WHY[k] + eul(p[0]) + " 골랐어요. " + p[1] + "에서 고를 수 있어요.";
      box.querySelector("a").href = "/chilling/#" + (p[1] === "톡이" ? "toki" : "kkugi");
    }
    if (window.AP_WX) show(window.AP_WX); else { document.addEventListener("ap:wx", function () { show(window.AP_WX); }); setTimeout(show, 3500, null); }
  }

  /* ---------- 오늘의 문제 ---------- [문제, 보기 3개, 답 번호, 풀이, 링크]. 사이트에 적힌 사실만. 시간처럼 자주 바뀌는 것은 넣지 않아요 */
  var Q = [
    ["다이소는 몇 층에 있을까요?", ["1층", "2층", "3층"], 1, "다이소 의왕내손점은 2층이에요.", "/floors/daiso/"],
    ["칠링의 세 기계 가운데 AI 냉장고의 이름은?", ["톡이", "꾹이", "쏙이"], 2, "쏙이에서 마카롱과 쿠키, 케이크를 만나요.", "/chilling/"],
    ["「인상, 해 뜨는 루프탑」은 어느 화가의 그림에서 나왔을까요?", ["클로드 모네", "가쓰시카 호쿠사이", "카미유 피사로"], 0, "모네의 《인상, 해돋이》에서 빛과 색을 가져왔어요.", "/art/AAW-DOT-003/"],
    ["루프탑에 가려면 엘리베이터에서 무엇을 누를까요?", ["7", "R", "T"], 1, "R층에서 내리면 칠링과 옥상정원이 있어요.", "/chilling/"],
    ["건물 안에 약국은 몇 곳일까요?", ["한 곳", "두 곳", "세 곳"], 1, "4층 내손우리약국과 6층 365천사약국, 두 곳이에요.", "/floors/#pharmacy"],
    ["엔젤프라자의 도로명 주소는?", ["평의길 34", "평의길 43", "평촌길 34"], 0, "의왕시 내손동 평의길 34예요.", "/#visit"],
    ["캡슐을 직접 넣어 커피를 내리는 기계는?", ["톡이", "꾹이", "쏙이"], 0, "톡이는 캡슐 커피 기계예요. 캡슐의 인쇄면을 위로 해서 넣어요.", "/chilling/#toki"],
    ["주차장은 지하 몇 층에 있을까요?", ["지하 1층만", "지하 1층과 2층", "지하 3층까지"], 1, "지하 1·2층에 차를 대고 엘리베이터로 올라오세요.", "/parking/"],
    ["「구름 걷히는 아침, 루프탑」은 어느 화가의 그림에서 나왔을까요?", ["클로드 모네", "카스파르 다비트 프리드리히", "빌헬름 하메르스회"], 1, "프리드리히의 《안개 바다 위의 방랑자》에서 나왔어요.", "/art/AAW-DOT-009/"],
    ["롯데슈퍼는 몇 층에 있을까요?", ["지하 1층", "1층", "2층"], 1, "롯데슈퍼 내손점은 1층이에요.", "/floors/lotte/"],
    ["칠링 기계는 왼쪽부터 어떤 순서일까요?", ["톡이, 꾹이, 쏙이", "쏙이, 톡이, 꾹이", "꾹이, 쏙이, 톡이"], 0, "왼쪽부터 톡이, 꾹이, 쏙이예요. 기계마다 이름표가 있어요.", "/chilling/"],
    ["365키즈병원 외래는 몇 층일까요?", ["4층", "5층", "6층"], 2, "외래는 6층, 입원병동은 5층이에요.", "/floors/kids365-clinic/"],
    ["ART WALK 작품은 무엇을 하나하나 찍어 그렸을까요?", ["네모", "둥근 점", "별"], 1, "작은 원형 점을 찍어 그린 디지털 점묘화예요.", "/art/"],
    ["온다윤은 어떤 가게일까요?", ["미용실", "빵집", "서점"], 0, "4층에 있는 헤어살롱이고 예약제예요.", "/floors/hair/"],
    ["「맑은 바람, 붉은 능선 루프탑」은 어느 화가의 그림에서 나왔을까요?", ["가쓰시카 호쿠사이", "클로드 모네", "카미유 피사로"], 0, "호쿠사이의 《개풍쾌청(붉은 후지)》에서 나왔어요.", "/art/AAW-DOT-004/"],
    ["무료 주차는 최대 몇 시간일까요?", ["1시간", "2시간", "3시간"], 1, "이용한 병원·가게마다 1시간씩, 최대 2시간까지예요.", "/parking/"],
    ["인덕원바른정형외과의원은 몇 층일까요?", ["2층", "3층", "4층"], 1, "정형외과와 치과가 3층에 있어요.", "/floors/ortho/"],
    ["가장 가까운 지하철역으로 안내하는 곳은?", ["인덕원역", "의왕역", "안양역"], 0, "4호선 인덕원역에서 버스를 타면 돼요.", "/#transit"],
    ["「겨울 아침, 루프탑 아래 길」은 어느 화가의 그림에서 나왔을까요?", ["빌헬름 하메르스회", "가쓰시카 호쿠사이", "카미유 피사로"], 2, "피사로의 《몽마르트르 대로, 겨울 아침》에서 나왔어요.", "/art/AAW-DOT-005/"],
    ["지하 사전정산기에 붙은 카카오T주차 스티커는 무슨 색일까요?", ["파란색", "노란색", "초록색"], 1, "노란 스티커를 찾으면 돼요. 나가기 전에 미리 정산해 보세요.", "/parking/"],
    ["엔젤프라자가 온라인으로 내는 월간지 이름은?", ["내손 일기", "평의길 34 월간", "옥상 신문"], 1, "2026년 12월에 창간호가 나왔어요.", "/zine/"],
    ["두리이비인후과의원 인덕원점은 몇 층일까요?", ["3층", "4층", "6층"], 1, "4층에는 이비인후과와 약국, 한의원, 미용실이 있어요.", "/floors/duri-ent/"],
    ["칠링에 가장 가까운 화장실은 몇 층에 있을까요?", ["6층", "3층", "1층"], 0, "6층 엘리베이터 맞은편 안쪽에 있어요.", "/chilling/"]
  ];
  function quiz() {
    var box = document.querySelector("[data-quiz]"); if (!box) return;
    var day = kst(), s = { d: "", n: 0, pick: -1 }, q = Q[(num(day) * 7) % Q.length]; // 7은 문제 수와 나누어떨어지지 않아서 모든 문제가 한 번씩 돌아요
    try { s = Object.assign(s, JSON.parse(localStorage.getItem("ap-quiz") || "{}")); } catch (e) {}
    function draw(now) {
      var done = s.d === day, out = el("div", "qz-out"); box.textContent = ""; box.appendChild(el("p", "qz-q", q[0]));
      var row = el("div", "qz-row"); box.appendChild(row);
      q[1].forEach(function (t, i) {
        var b = el("button", "chip" + (done && i === q[2] ? " is-ok" : done && i === s.pick ? " is-no" : ""), t); b.type = "button"; b.disabled = done;
        b.addEventListener("click", function () { var ok = i === q[2]; s = { d: day, pick: i, n: ok ? (s.d === kst(-1) ? s.n : 0) + 1 : 0 }; try { localStorage.setItem("ap-quiz", JSON.stringify(s)); } catch (e) {} draw(true); });
        row.appendChild(b);
      });
      out.setAttribute("role", "status"); box.appendChild(out); if (!done) return;
      var ok = s.pick === q[2], a = el("a", "text-link", "자세히 보기"); a.href = q[4];
      out.appendChild(el("p", "qz-r", ok ? (s.n > 1 ? s.n + "일 연속으로 맞혔어요!" : "맞혔어요!") : "아쉬워요. 답은 ‘" + q[1][q[2]] + "’예요."));
      out.appendChild(el("p", "", q[3] + " ")).appendChild(a); out.appendChild(el("p", "muted", "내일 새 문제가 나와요."));
      if (now) { out.tabIndex = -1; out.focus({ preventScroll: true }); }
    }
    draw();
  }
  window.AP_FUN = { Q: Q, DRINK: DRINK };
  function start() { drink(); quiz(); document.querySelectorAll("[data-send]").forEach(function (p) { if (!p.firstChild && window.AP) p.appendChild(window.AP.sendBtn("친구에게 보내기", function () { return { title: document.title, text: p.getAttribute("data-send") + "\nhttps://angelplaza.kr" + location.pathname }; })); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
