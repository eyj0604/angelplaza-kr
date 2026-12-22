/* 기간 있는 항목 자동 숨김(한국 시간 기준).
   data-start / data-end: YYYY-MM-DD, 그 날 포함. data-publish-at: ISO 시각, 그 뒤에만 보임. */
(function () {
  function kstToday() {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    return d.toISOString().slice(0, 10);
  }
  function apply() {
    var today = kstToday(), now = Date.now();
    document.querySelectorAll('[data-start],[data-end]').forEach(function (el) {
      var s = el.getAttribute('data-start'), e = el.getAttribute('data-end');
      var on = (!s || today >= s) && (!e || today <= e);
      el.hidden = !on;
    });
    document.querySelectorAll('[data-publish-at]').forEach(function (el) {
      var t = Date.parse(el.getAttribute('data-publish-at'));
      el.hidden = !(isNaN(t) || now >= t);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();

(function () {
  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }
  ready(function () {
    function syncHeroChrome() {
      var pin = document.getElementById("hero3d-pin");
      var header = document.querySelector(".top");
      if (!pin) return;
      var headerH = header ? header.getBoundingClientRect().height : 0;
      var pinTop = pin.getBoundingClientRect().top;
      var offset = pinTop > headerH ? pinTop : headerH;
      document.documentElement.style.setProperty("--hero3d-top", Math.round(headerH) + "px");
      document.documentElement.style.setProperty("--hero3d-offset", Math.round(offset) + "px");
    }
    syncHeroChrome();
    window.addEventListener("resize", syncHeroChrome, { passive: true });

    document.querySelectorAll(".banner-toggle").forEach(function (btn) {
      var box = btn.closest(".banner");
      if (!box) return;
      btn.addEventListener("click", function () {
        var open = box.classList.toggle("is-open");
        box.classList.toggle("is-collapsed", !open);
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.textContent = open ? "접기" : "자세히 보기";
        requestAnimationFrame(syncHeroChrome);
      });
    });

    document.querySelectorAll(".nav-wrap").forEach(function (wrap) {
      var nav = wrap.querySelector(".nav");
      var hint = wrap.querySelector(".nav-hint");
      if (!nav || !hint) return;
      function check() {
        var overflow = nav.scrollWidth > nav.clientWidth + 4;
        var atEnd = nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 4;
        hint.hidden = !overflow || atEnd;
      }
      check();
      window.addEventListener("resize", check, { passive: true });
      nav.addEventListener("scroll", check, { passive: true });
    });

    var dlg = document.getElementById("kakao-dlg");
    document.addEventListener("click", function (ev) {
      var openBtn = ev.target.closest("[data-kakao-open]");
      if (openBtn) {
        ev.preventDefault();
        if (dlg && dlg.showModal) dlg.showModal();
        else window.open("https://pf.kakao.com/_gmHNX/chat", "_blank", "noopener");
        return;
      }
      var typeBtn = ev.target.closest(".kakao-type");
      if (!typeBtn) return;
      var type = typeBtn.getAttribute("data-kakao-type") || "";
      var url = typeBtn.getAttribute("data-kakao-url") || "https://pf.kakao.com/_gmHNX/chat";
      var box = typeBtn.closest(".kakao-box");
      var echo = box ? box.querySelector(".kakao-echo") : null;
      if (echo) {
        echo.hidden = false;
        echo.textContent = "채팅창에 「" + type + "」라고 적어 주세요.";
      }
      window.open(url, "_blank", "noopener");
    });
  });
})();

/* 2026-12-11 지금 영업 중 표시 (한국 시간 기준, 공휴일 목록은 해마다 고쳐요)
   시간표 HOURS 는 층별 가게 페이지 글과 같이 고쳐요. sp: 특정 날짜 시간("" 이면 휴무, 공휴일 규칙보다 먼저). 임시 휴무는 /assets/shopinfo.json (디스코드 봇이 고쳐요) */
(function () {
  var HOURS = {"lotte":{"name":"롯데슈퍼 내손점","cat":"슈퍼마켓","floor":"1층","word":"영업","hol":null,"off":[[3,2],[3,4]],"d":["09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00"]},"daiso":{"name":"다이소 의왕내손점","cat":"생활용품","floor":"2층","word":"영업","hol":"open","d":["10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00"],"sp":{"2027-02-07":"","2027-09-15":""}},"ortho":{"name":"인덕원바른정형외과의원","cat":"정형외과","floor":"3층","word":"진료","hol":null,"d":["09:00-13:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-14:00"],"sp":{"2026-12-25":"09:00-13:00","2027-01-01":"09:00-13:00"}},"dental":{"name":"마음가는치과의원","cat":"치과","floor":"3층","word":"진료","hol":"closed","d":["","10:00-13:00,14:00-21:00","10:00-13:00,14:00-19:00","10:00-13:00,14:00-19:00","14:00-21:00","10:00-13:00,14:00-19:00","09:30-14:00"]},"duri-ent":{"name":"두리이비인후과의원 인덕원점","cat":"이비인후과","floor":"4층","word":"진료","hol":null,"d":["09:00-14:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-20:00","09:00-14:00"]},"pharmacy-4f":{"name":"내손우리약국","cat":"약국","floor":"4층","word":"영업","hol":null,"d":["09:00-14:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-20:00","09:00-14:00"]},"hair":{"name":"온다윤 헤어살롱","cat":"미용실","floor":"4층","word":"영업","hol":null,"d":["10:00-20:00","","","10:00-20:00","10:00-20:00","10:00-20:00","10:00-20:00"]},"oriental":{"name":"나란히 한의원","cat":"한의원","floor":"4층","word":"진료","hol":"weekend","d":["09:30-15:00","09:30-20:30","09:30-20:30","09:30-20:30","09:30-20:30","09:30-20:30","09:30-15:00"]},"kids365-clinic":{"name":"365키즈병원 외래","cat":"소아청소년과","floor":"6층","word":"진료","hol":"weekend","d":["08:30-18:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","08:30-18:00"]},"pharmacy-6f":{"name":"365천사약국","cat":"약국","floor":"6층","word":"영업","hol":"weekend","d":["08:30-18:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","08:30-18:00"]},"beauty":{"name":"오아리파인 뷰티","cat":"피부·뷰티","floor":"6층","word":"영업","hol":null,"d":["","10:30-20:00","10:30-20:00","10:30-20:00","10:30-20:00","10:30-20:00","11:00-17:00"]},"chilling":{"name":"무인카페 칠링","cat":"무인카페","floor":"루프탑","word":"영업","hol":"open","d":["09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00"]}};
  var HOLIDAYS = ["2026-12-25","2027-01-01","2027-02-06","2027-02-07","2027-02-08","2027-02-09","2027-03-01","2027-05-01","2027-05-03","2027-05-05","2027-05-13","2027-06-06","2027-07-17","2027-07-19","2027-08-15","2027-08-16","2027-09-14","2027-09-15","2027-09-16","2027-10-03","2027-10-04","2027-10-09","2027-10-11","2027-12-25","2027-12-27"]; // 2027년까지 (대체공휴일·노동절·제헌절 포함). 2028년은 2027년 말에 넣어요
  var CLOSURES = [];
  var DOW = ["일", "월", "화", "수", "목", "금", "토"];
  function seoulNow() {
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    return { ymd: o.year + "-" + o.month + "-" + o.day, wd: wd, min: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function addDays(ymd, n) { var d = new Date(ymd + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function toMin(t) { var a = t.split(":"); return +a[0] * 60 + (+a[1]); }
  function fmt(m) {
    var h = Math.floor(m / 60), mm = m % 60, ap = h < 12 ? "오전" : (h >= 21 ? "밤" : "오후");
    return ap + " " + (h % 12 === 0 ? 12 : h % 12) + "시" + (mm ? " " + mm + "분" : "");
  }
  function md(ymd) { return (+ymd.slice(5, 7)) + "/" + (+ymd.slice(8, 10)); }
  function closure(slug, ymd) {
    for (var i = 0; i < CLOSURES.length; i++) { var c = CLOSURES[i]; if (c.slug === slug && ymd >= c.from && ymd <= (c.to || c.from)) return c; }
    return null;
  }
  // 그날의 영업 구간. null이면 알 수 없음(공휴일 규칙 미확인)
  function ranges(slug, ymd, wd) {
    var spec = HOURS[slug], day = wd;
    if (closure(slug, ymd)) return [];
    if (spec.sp && Object.prototype.hasOwnProperty.call(spec.sp, ymd)) { var x = spec.sp[ymd]; return x ? x.split(",").map(function (r) { var a = r.split("-"); return [toMin(a[0]), toMin(a[1])]; }) : []; }
    (spec.off || []).forEach(function (o) { if (o[0] === wd && Math.ceil(+ymd.slice(8, 10) / 7) === o[1]) day = -1; });
    if (day < 0) return [];
    if (HOLIDAYS.indexOf(ymd) >= 0) {
      if (spec.hol === "closed") return [];
      if (spec.hol === "weekend") day = 0;
      else if (spec.hol !== "open") return null;
    }
    var s = spec.d[day] || "";
    if (!s) return [];
    return s.split(",").map(function (r) { var a = r.split("-"); return [toMin(a[0]), toMin(a[1])]; });
  }
  function status(slug) {
    var spec = HOURS[slug]; if (!spec) return null;
    var n = seoulNow(), c = closure(slug, n.ymd);
    if (c) return { cls: "is-off", text: "오늘은 임시 휴무예요" + (c.note ? " · " + c.note : "") };
    var today = ranges(slug, n.ymd, n.wd);
    if (today === null) return null;
    for (var i = 0; i < today.length; i++) {
      var r = today[i];
      if (n.min >= r[0] && n.min < r[1]) {
        var left = r[1] - n.min, next = today[i + 1];
        if (left <= 30) return { cls: "is-soon", text: "곧 " + (next ? "쉬는 시간" : "마감") + " · " + fmt(r[1]) + "까지" };
        return { cls: "is-open", text: "지금 " + spec.word + " 중 · " + fmt(r[1]) + "까지" };
      }
      if (n.min < r[0]) return { cls: "", text: (i > 0 ? "점심시간이에요" : "아직 열기 전이에요") + " · " + fmt(r[0]) + "에 열어요" };
    }
    if (!today.length && n.wd === 3 && (spec.off || []).length && !closure(slug, n.ymd)) {
      var nth = Math.ceil(+n.ymd.slice(8, 10) / 7);
      if ((spec.off || []).some(function (o) { return o[1] === nth; })) {
        var t1 = ranges(slug, addDays(n.ymd, 1), 4);
        return { cls: "is-off", text: "오늘은 정기 휴무예요" + (t1 && t1.length ? " · 내일 " + fmt(t1[0][0]) + "에 열어요" : "") };
      }
    }
    for (var k = 1; k <= 7; k++) {
      var ymd = addDays(n.ymd, k), wd = (n.wd + k) % 7, rr = ranges(slug, ymd, wd);
      if (rr === null) return { cls: "", text: "지금은 문을 닫았어요" };
      if (rr.length) return { cls: "", text: "지금은 문을 닫았어요 · " + (k === 1 ? "내일" : DOW[wd] + "요일") + " " + fmt(rr[0][0]) + "에 열어요" };
    }
    return { cls: "", text: "지금은 문을 닫았어요" };
  }
  function upcoming(slug) {
    var n = seoulNow(), soon = addDays(n.ymd, 14);
    for (var i = 0; i < CLOSURES.length; i++) {
      var c = CLOSURES[i];
      if (c.slug === slug && c.from > n.ymd && c.from <= soon) return "임시 휴무 예정 · " + md(c.from) + (c.to && c.to !== c.from ? "~" + md(c.to) : "") + (c.note ? " · " + c.note : "");
    }
    return "";
  }
  function badge(article, slug) {
    if (!HOURS[slug] || article.querySelector(".open-now")) return false;
    var st = status(slug); if (!st) return false;
    var p = document.createElement("p");
    p.className = "open-now " + st.cls; p.textContent = st.text;
    p.title = "적어 둔 시간으로 계산했어요. 공휴일이나 가게 사정에 따라 다를 수 있어요.";
    var body = article.querySelector(".shop-body") || article, anchor = article.querySelector(".shop-line");
    if (anchor && anchor.parentNode === body) body.insertBefore(p, anchor); else body.appendChild(p);
    var up = upcoming(slug);
    if (up) { var q = document.createElement("p"); q.className = "open-now open-note is-off"; q.textContent = up; p.parentNode.insertBefore(q, p.nextSibling); }
    return true;
  }
  function openCount() {
    var c = 0; Object.keys(HOURS).forEach(function (s) { var st = status(s); if (st && (st.cls === "is-open" || st.cls === "is-soon")) c++; }); return c;
  }
  function run() {
    var n = 0;
    document.querySelectorAll("article.shop[id^='s-']").forEach(function (a) { if (badge(a, a.id.slice(2))) n++; });
    var m = location.pathname.match(/^\/floors\/([^\/]+)\/?$/);
    if (m) { var a = document.querySelector("#info ~ article.shop, section article.shop"); if (a) badge(a, m[1]); }
    var first = document.querySelector("section.floor");
    if (first && n && !document.querySelector(".open-filter")) {
      var bar = document.createElement("div"); bar.className = "open-filter";
      var b = document.createElement("button"); b.type = "button";
      var cnt = document.querySelectorAll(".open-now.is-open, .open-now.is-soon").length;
      b.textContent = "지금 연 곳만 보기 (" + cnt + "곳)";
      var note = document.createElement("p"); note.innerHTML = '시간을 적어 둔 가게만 계산해요. 공휴일은 다를 수 있어요. <a class="text-link" href="/night/">밤·주말 진료 보기</a>';
      function set(on) { document.body.classList.toggle("only-open", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }
      b.addEventListener("click", function () { set(!document.body.classList.contains("only-open")); });
      bar.appendChild(b); bar.appendChild(note); first.parentNode.insertBefore(bar, first);
      set(/[?&]open=1/.test(location.search));
      if (/[?&]open=1/.test(location.search)) bar.scrollIntoView({ block: "start" });
    }
    if (location.pathname === "/" && !document.querySelector(".open-sum")) {
      var fs = document.querySelector(".fl-sum"), ul = fs && fs.closest("ol, ul");
      if (ul) {
        var c2 = openCount(), box = document.createElement("p"); box.className = "open-sum";
        box.innerHTML = '<a href="/floors/?open=1"><span class="dot"></span>지금 연 곳 <strong>' + c2 + '곳</strong> 보기</a><a href="/night/">밤·주말 진료</a>';
        ul.parentNode.insertBefore(box, ul);
      }
    }
  }
  function start() {
    fetch("/assets/shopinfo.json?t=" + Math.floor(Date.now() / 300000), { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (j) { CLOSURES = (j && j.closures) || []; }, function () {})
      .then(run, run);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  setInterval(function () {
    document.querySelectorAll(".open-now, .open-sum").forEach(function (x) { x.remove(); });
    var f = document.querySelector(".open-filter"); if (f) { document.body.classList.remove("only-open"); f.remove(); }
    run();
  }, 5 * 60 * 1000);
})();
