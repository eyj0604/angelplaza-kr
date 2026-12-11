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

/* 2026-12-11 지금 영업 중 표시 (한국 시간 기준, 공휴일 목록은 해마다 고쳐요) */
(function () {
  var HOURS = {"chilling":{"word":"영업","hol":"open","d":["09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00"]},"daiso":{"word":"영업","hol":"open","d":["10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00"]},"dental":{"word":"진료","hol":"closed","d":["","10:00-13:00,14:00-21:00","10:00-13:00,14:00-19:00","10:00-13:00,14:00-19:00","14:00-21:00","10:00-13:00,14:00-19:00","09:30-14:00"]},"duri-ent":{"word":"진료","hol":null,"d":["09:00-14:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-20:00","09:00-14:00"]},"kids365-clinic":{"word":"진료","hol":"weekend","d":["08:30-18:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","08:30-18:00"]},"oriental":{"word":"진료","hol":"weekend","d":["09:30-15:00","09:30-20:30","09:30-20:30","09:30-20:30","09:30-20:30","09:30-20:30","09:30-15:00"]},"ortho":{"word":"진료","hol":null,"d":["09:00-13:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-14:00"]},"pharmacy-4f":{"word":"영업","hol":"closed","d":["","09:00-18:00","09:00-18:00","09:00-18:00","09:00-18:00","09:00-18:00","09:00-13:00"]}};
  var HOLIDAYS = ["2026-12-25", "2027-01-01"];
  function seoulNow() {
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    var hh = +o.hour % 24;
    return { ymd: o.year + "-" + o.month + "-" + o.day, wd: wd, min: hh * 60 + (+o.minute) };
  }
  function addDays(ymd, n) {
    var d = new Date(ymd + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function toMin(t) { var a = t.split(":"); return +a[0] * 60 + (+a[1]); }
  function fmt(m) {
    var h = Math.floor(m / 60), mm = m % 60, ap = h < 12 ? "오전" : (h >= 21 ? "밤" : "오후");
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return ap + " " + h12 + "시" + (mm ? " " + mm + "분" : "");
  }
  // 그날의 영업 구간. null이면 알 수 없음(공휴일 규칙 미확인)
  function ranges(spec, ymd, wd) {
    var day = wd;
    if (HOLIDAYS.indexOf(ymd) >= 0) {
      if (spec.hol === "closed") return [];
      if (spec.hol === "weekend") day = 0;
      else if (spec.hol !== "open") return null;
    }
    var s = spec.d[day] || "";
    if (!s) return [];
    return s.split(",").map(function (r) { var a = r.split("-"); return [toMin(a[0]), toMin(a[1])]; });
  }
  function status(spec) {
    var n = seoulNow();
    var today = ranges(spec, n.ymd, n.wd);
    if (today === null) return null;
    var word = spec.word;
    for (var i = 0; i < today.length; i++) {
      var r = today[i];
      if (n.min >= r[0] && n.min < r[1]) {
        var left = r[1] - n.min;
        var next = today[i + 1];
        if (left <= 30) return { cls: "is-soon", text: "곧 " + (next ? "쉬는 시간" : "마감") + " · " + fmt(r[1]) + "까지" };
        return { cls: "is-open", text: "지금 " + word + " 중 · " + fmt(r[1]) + "까지" };
      }
      if (n.min < r[0]) {
        var gap = i > 0 ? "점심시간이에요" : "아직 열기 전이에요";
        return { cls: "", text: gap + " · " + fmt(r[0]) + "에 열어요" };
      }
    }
    for (var k = 1; k <= 7; k++) {
      var ymd = addDays(n.ymd, k), wd = (n.wd + k) % 7;
      var rr = ranges(spec, ymd, wd);
      if (rr === null) return { cls: "", text: "지금은 문을 닫았어요" };
      if (rr.length) {
        var when = k === 1 ? "내일" : ["일", "월", "화", "수", "목", "금", "토"][wd] + "요일";
        return { cls: "", text: "지금은 문을 닫았어요 · " + when + " " + fmt(rr[0][0]) + "에 열어요" };
      }
    }
    return { cls: "", text: "지금은 문을 닫았어요" };
  }
  function badge(article, slug) {
    var spec = HOURS[slug];
    if (!spec || article.querySelector(".open-now")) return false;
    var st = status(spec);
    if (!st) return false;
    var p = document.createElement("p");
    p.className = "open-now " + st.cls;
    p.textContent = st.text;
    p.title = "적어 둔 시간으로 계산했어요. 공휴일이나 가게 사정에 따라 다를 수 있어요.";
    var anchor = article.querySelector(".shop-line");
    var body = article.querySelector(".shop-body") || article;
    if (anchor && anchor.parentNode === body) body.insertBefore(p, anchor); else body.appendChild(p);
    return true;
  }
  function run() {
    var n = 0;
    document.querySelectorAll("article.shop[id^='s-']").forEach(function (a) { if (badge(a, a.id.slice(2))) n++; });
    var m = location.pathname.match(/^\/floors\/([^\/]+)\/?$/);
    if (m) { var a = document.querySelector("#info ~ article.shop, section article.shop"); if (a) badge(a, m[1]); }
    var first = document.querySelector("section.floor");
    if (first && n && !document.querySelector(".open-filter")) {
      var bar = document.createElement("div");
      bar.className = "open-filter";
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-pressed", "false");
      var openCount = document.querySelectorAll(".open-now.is-open, .open-now.is-soon").length;
      b.textContent = "지금 연 곳만 보기 (" + openCount + "곳)";
      var note = document.createElement("p");
      note.textContent = "시간을 적어 둔 가게만 계산해요. 공휴일은 다를 수 있어요.";
      b.addEventListener("click", function () {
        var on = document.body.classList.toggle("only-open");
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      bar.appendChild(b); bar.appendChild(note);
      first.parentNode.insertBefore(bar, first);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  setInterval(function () {
    document.querySelectorAll(".open-now").forEach(function (x) { x.remove(); });
    run();
  }, 5 * 60 * 1000);
})();
