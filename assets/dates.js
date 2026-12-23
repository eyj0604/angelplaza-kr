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
   시간표 HOURS 는 층별 가게 페이지 글(한국어·/en/·/zh/)과 같이 고쳐요. 임시 휴무는 /assets/shopinfo.json (디스코드 봇이 고쳐요)
   d: 일~토 영업 구간, off: [요일, 몇째 주] 정기 휴무, sp: 특정 날짜 시간("" 이면 휴무, 공휴일 규칙보다 먼저),
   hol: 공휴일 규칙 open(평소대로)·closed(휴무)·weekend(주말 시간)·null(가게에 문의 → 배지 안 띄움)
   2026-12-23 온다윤 헤어살롱 추가, 정형외과 성탄절·신정, 다이소 설날·추석 당일, 영어·중국어 페이지 배지 */
(function () {
  var HOURS = {"lotte":{"name":"롯데슈퍼 내손점","cat":"슈퍼마켓","floor":"1층","word":"영업","hol":null,"off":[[3,2],[3,4]],"d":["09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00"]},"daiso":{"name":"다이소 의왕내손점","cat":"생활용품","floor":"2층","word":"영업","hol":"open","d":["10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00","10:00-22:00"],"sp":{"2027-02-07":"","2027-09-15":""}},"ortho":{"name":"인덕원바른정형외과의원","cat":"정형외과","floor":"3층","word":"진료","hol":null,"d":["09:00-13:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-14:00"],"sp":{"2026-12-25":"09:00-13:00","2027-01-01":"09:00-13:00"}},"dental":{"name":"마음가는치과의원","cat":"치과","floor":"3층","word":"진료","hol":"closed","d":["","10:00-13:00,14:00-21:00","10:00-13:00,14:00-19:00","10:00-13:00,14:00-19:00","14:00-21:00","10:00-13:00,14:00-19:00","09:30-14:00"]},"duri-ent":{"name":"두리이비인후과의원 인덕원점","cat":"이비인후과","floor":"4층","word":"진료","hol":null,"d":["09:00-14:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-20:00","09:00-14:00"]},"pharmacy-4f":{"name":"내손우리약국","cat":"약국","floor":"4층","word":"영업","hol":null,"d":["09:00-14:00","09:00-13:00,14:00-20:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-19:00","09:00-13:00,14:00-20:00","09:00-14:00"]},"hair":{"name":"온다윤 헤어살롱","cat":"미용실","floor":"4층","word":"영업","hol":null,"d":["10:00-20:00","","","10:00-20:00","10:00-20:00","10:00-20:00","10:00-20:00"]},"oriental":{"name":"나란히 한의원","cat":"한의원","floor":"4층","word":"진료","hol":"weekend","d":["09:30-15:00","09:30-20:30","09:30-20:30","09:30-20:30","09:30-20:30","09:30-20:30","09:30-15:00"]},"kids365-clinic":{"name":"365키즈병원 외래","cat":"소아청소년과","floor":"6층","word":"진료","hol":"weekend","d":["08:30-18:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","08:30-18:00"]},"pharmacy-6f":{"name":"365천사약국","cat":"약국","floor":"6층","word":"영업","hol":"weekend","d":["08:30-18:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","09:00-23:00","08:30-18:00"]},"beauty":{"name":"오아리파인 뷰티","cat":"피부·뷰티","floor":"6층","word":"영업","hol":null,"d":["","10:30-20:00","10:30-20:00","10:30-20:00","10:30-20:00","10:30-20:00","11:00-17:00"]},"chilling":{"name":"무인카페 칠링","cat":"무인카페","floor":"루프탑","word":"영업","hol":"open","d":["09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00","09:00-22:00"]}};
  var HOLIDAYS = ["2026-12-25","2027-01-01","2027-02-06","2027-02-07","2027-02-08","2027-02-09","2027-03-01","2027-05-01","2027-05-03","2027-05-05","2027-05-13","2027-06-06","2027-07-17","2027-07-19","2027-08-15","2027-08-16","2027-09-14","2027-09-15","2027-09-16","2027-10-03","2027-10-04","2027-10-09","2027-10-11","2027-12-25","2027-12-27"]; // 2027년까지 (대체공휴일·노동절·제헌절 포함). 2028년은 2027년 말에 넣어요
  // 공휴일 달력(/holidays/, 영어·중국어 페이지)에 쓰는 이름. 날짜가 해마다 바뀌는 것만 HOLNAME 에 넣어요(HOLIDAYS 와 같이 고쳐요)
  var HOLFIX = { "01-01": "newyear", "03-01": "samil", "05-01": "labor", "05-05": "child", "06-06": "memorial", "07-17": "consti", "08-15": "liber", "10-03": "found", "10-09": "hangul", "12-25": "xmas" };
  var HOLNAME = {"2027-02-06":"seolE","2027-02-07":"seol","2027-02-08":"seolE","2027-02-09":"sub","2027-05-03":"sub","2027-05-13":"buddha","2027-07-19":"sub","2027-08-16":"sub","2027-09-14":"chuE","2027-09-15":"chu","2027-09-16":"chuE","2027-10-04":"sub","2027-10-11":"sub","2027-12-27":"sub"};
  var CLOSURES = [];

  var LANG = (document.documentElement.lang || "ko").slice(0, 2);
  if (LANG !== "en" && LANG !== "zh" && LANG !== "ja") LANG = "ko";
  function hm(m) { var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm; }
  var T = {
    ko: {
      t: function (m) { var h = Math.floor(m / 60), mm = m % 60, ap = h < 12 ? "오전" : (h >= 21 ? "밤" : "오후"); return ap + " " + (h % 12 === 0 ? 12 : h % 12) + "시" + (mm ? " " + mm + "분" : ""); },
      day: function (k, wd) { return k === 1 ? "내일" : ["일", "월", "화", "수", "목", "금", "토"][wd] + "요일"; },
      md: function (y) { return (+y.slice(5, 7)) + "/" + (+y.slice(8, 10)); },
      open: function (w, t) { return "지금 " + w + " 중 · " + t + "까지"; },
      soonClose: function (t) { return "곧 마감 · " + t + "까지"; },
      soonBreak: function (t) { return "곧 쉬는 시간 · " + t + "까지"; },
      before: function (t) { return "아직 열기 전이에요 · " + t + "에 열어요"; },
      lunch: function (t) { return "점심시간이에요 · " + t + "에 열어요"; },
      closed: function (n) { return "지금은 문을 닫았어요" + (n ? " · " + n.day + " " + n.t + "에 열어요" : ""); },
      regular: function (n) { return "오늘은 정기 휴무예요" + (n ? " · " + n.day + " " + n.t + "에 열어요" : ""); },
      temp: function (note) { return "오늘은 임시 휴무예요" + (note ? " · " + note : ""); },
      upcoming: function (r, note) { return "임시 휴무 예정 · " + r + (note ? " · " + note : ""); },
      title: "적어 둔 시간으로 계산했어요. 공휴일이나 가게 사정에 따라 다를 수 있어요.",
      filter: function (c) { return "지금 연 곳만 보기 (" + c + "곳)"; },
      hol: { newyear: "신정", samil: "삼일절", labor: "노동절", child: "어린이날", buddha: "부처님오신날", memorial: "현충일", consti: "제헌절", liber: "광복절", found: "개천절", hangul: "한글날", xmas: "성탄절", seol: "설날", seolE: "설날 연휴", chu: "추석", chuE: "추석 연휴", sub: "대체공휴일", etc: "공휴일" },
      date: function (y, wd) { return (+y.slice(5, 7)) + "월 " + (+y.slice(8, 10)) + "일(" + ["일", "월", "화", "수", "목", "금", "토"][wd] + ")"; },
      year: function (y) { return y + "년"; },
      cal: { open: "여는 곳", ask: "가게에 문의", off: "쉬는 곳", count: function (n) { return "여는 곳 " + n + "곳"; }, none: "아직 올라온 공휴일이 없어요." },
      map: { clinic: "병원", pharm: "약국", shop: "가게", rest: "쉼터", park: "주차", lease: "임대", open: "지금 열림" },
      tonight: ["오늘 밤 진료", "지금 문 연 병원과 약국이에요.", '<a class="text-link" href="/night/">밤·주말 진료 전체 보기</a>'],
      note: '시간을 적어 둔 가게만 계산해요. 공휴일은 다를 수 있어요. <a class="text-link" href="/night/">밤·주말 진료 보기</a>'
    },
    en: {
      t: hm,
      day: function (k, wd) { return k === 1 ? "tomorrow" : "on " + ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][wd]; },
      md: function (y) { return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+y.slice(5, 7) - 1] + " " + (+y.slice(8, 10)); },
      open: function (w, t) { return "Open now · until " + t; },
      soonClose: function (t) { return "Closing soon · at " + t; },
      soonBreak: function (t) { return "Lunch break soon · at " + t; },
      before: function (t) { return "Not open yet · opens at " + t; },
      lunch: function (t) { return "Lunch break · reopens at " + t; },
      closed: function (n) { return "Closed now" + (n ? " · opens " + n.day + " at " + n.t : ""); },
      regular: function (n) { return "Closed today (regular day off)" + (n ? " · opens " + n.day + " at " + n.t : ""); },
      temp: function () { return "Closed today"; },
      upcoming: function (r) { return "Closing temporarily · " + r; },
      title: "Worked out from the hours listed here, in Korea time. Holidays and shop circumstances may change this.",
      filter: function (c) { return "Show only places open now (" + c + ")"; },
      hol: { newyear: "New Year’s Day", samil: "Independence Movement Day", labor: "Labor Day", child: "Children’s Day", buddha: "Buddha’s Birthday", memorial: "Memorial Day", consti: "Constitution Day", liber: "Liberation Day", found: "National Foundation Day", hangul: "Hangeul Day", xmas: "Christmas Day", seol: "Seollal (Lunar New Year)", seolE: "Seollal holiday", chu: "Chuseok", chuE: "Chuseok holiday", sub: "Substitute holiday", etc: "Public holiday" },
      date: function (y, wd) { return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][wd] + ", " + T.md(y); },
      year: function (y) { return y; },
      cal: { open: "Open", ask: "Ask the shop", off: "Closed", count: function (n) { return n + " open"; }, none: "No public holidays listed yet." },
      map: { clinic: "Clinic", pharm: "Pharmacy", shop: "Shop", rest: "Relax", park: "Parking", lease: "For lease", open: "Open now" },
      tonight: ["Open tonight", "Clinics and pharmacies open right now.", ""],
      note: "Worked out from the hours listed below, in Korea time. Public holidays may differ."
    },
    zh: {
      t: hm,
      day: function (k, wd) { return k === 1 ? "明天" : ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][wd]; },
      md: function (y) { return (+y.slice(5, 7)) + "月" + (+y.slice(8, 10)) + "日"; },
      open: function (w, t) { return (w === "진료" ? "诊疗中" : "营业中") + " · 到" + t; },
      soonClose: function (t) { return "即将结束 · " + t + "关门"; },
      soonBreak: function (t) { return "即将午休 · " + t + "开始"; },
      before: function (t) { return "还没开门 · " + t + "开门"; },
      lunch: function (t) { return "午休中 · " + t + "恢复"; },
      closed: function (n) { return "已关门" + (n ? " · " + n.day + " " + n.t + "开门" : ""); },
      regular: function (n) { return "今天固定休息" + (n ? " · " + n.day + " " + n.t + "开门" : ""); },
      temp: function () { return "今天临时休息"; },
      upcoming: function (r) { return "将临时休息 · " + r; },
      title: "按这里写的时间（韩国时间）计算。公休日或店家情况可能不同。",
      filter: function (c) { return "只看现在营业的地方（" + c + "家）"; },
      hol: { newyear: "元旦", samil: "三一节", labor: "劳动节", child: "儿童节", buddha: "佛诞节", memorial: "显忠日", consti: "制宪节", liber: "光复节", found: "开天节", hangul: "韩文节", xmas: "圣诞节", seol: "春节（设日）", seolE: "春节连休", chu: "中秋节（秋夕）", chuE: "中秋连休", sub: "替代公休日", etc: "公休日" },
      date: function (y, wd) { return T.md(y) + "（" + ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][wd] + "）"; },
      year: function (y) { return y + "年"; },
      cal: { open: "营业·接诊", ask: "请向店家确认", off: "休息", count: function (n) { return n + "家营业"; }, none: "还没有公休日信息。" },
      map: { clinic: "诊所·医院", pharm: "药店", shop: "店铺", rest: "休息", park: "停车", lease: "招租", open: "营业中" },
      tonight: ["今晚接诊", "现在开着的诊所和药店。", ""],
      note: "按下面写的时间（韩国时间）计算。公休日可能不同。"
    },
    ja: {
      t: hm,
      day: function (k, wd) { return k === 1 ? "明日" : ["日", "月", "火", "水", "木", "金", "土"][wd] + "曜日"; },
      md: function (y) { return (+y.slice(5, 7)) + "月" + (+y.slice(8, 10)) + "日"; },
      open: function (w, t) { return (w === "진료" ? "診療中" : "営業中") + " · " + t + "まで"; },
      soonClose: function (t) { return "まもなく終了 · " + t + "まで"; },
      soonBreak: function (t) { return "まもなく休憩 · " + t + "まで"; },
      before: function (t) { return "開店前 · " + t + "から"; },
      lunch: function (t) { return "昼休み · " + t + "に再開"; },
      closed: function (n) { return "本日は終了" + (n ? " · " + n.day + " " + n.t + "から" : ""); },
      regular: function (n) { return "本日は定休日" + (n ? " · " + n.day + " " + n.t + "から" : ""); },
      temp: function () { return "本日は臨時休業"; },
      upcoming: function (r) { return "臨時休業の予定 · " + r; },
      title: "ここに書いてある時間（韓国時間）で計算しています。祝日やお店の都合で変わることがあります。",
      filter: function (c) { return "今開いているところだけ見る（" + c + "か所）"; },
      hol: { newyear: "元日", samil: "三一節", labor: "労働節", child: "こどもの日", buddha: "釈迦誕生日", memorial: "顕忠日", consti: "制憲節", liber: "光復節", found: "開天節", hangul: "ハングルの日", xmas: "クリスマス", seol: "ソルラル（旧正月）", seolE: "ソルラル連休", chu: "チュソク（秋夕）", chuE: "チュソク連休", sub: "振替休日", etc: "祝日" },
      date: function (y, wd) { return T.md(y) + "（" + ["日", "月", "火", "水", "木", "金", "土"][wd] + "）"; },
      year: function (y) { return y + "年"; },
      cal: { open: "開いているところ", ask: "お店にご確認ください", off: "休み", count: function (n) { return n + "か所オープン"; }, none: "祝日の情報はまだありません。" },
      map: { clinic: "病院", pharm: "薬局", shop: "お店", rest: "休憩", park: "駐車場", lease: "テナント募集", open: "営業中" },
      tonight: ["今夜診てもらえるところ", "今開いている病院と薬局です。", ""],
      note: "下に書いてある時間（韓国時間）で計算しています。祝日は異なることがあります。"
    }
  }[LANG];

  function seoulNow() {
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    return { ymd: o.year + "-" + o.month + "-" + o.day, wd: wd, min: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function addDays(ymd, n) { var d = new Date(ymd + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function toMin(t) { var a = t.split(":"); return +a[0] * 60 + (+a[1]); }
  function closure(slug, ymd) {
    for (var i = 0; i < CLOSURES.length; i++) { var c = CLOSURES[i]; if (c.slug === slug && ymd >= c.from && ymd <= (c.to || c.from)) return c; }
    return null;
  }
  function regularOff(spec, ymd, wd) {
    var nth = Math.ceil(+ymd.slice(8, 10) / 7);
    return (spec.off || []).some(function (o) { return o[0] === wd && o[1] === nth; });
  }
  // 그날의 영업 구간. null이면 알 수 없음(공휴일 규칙 미확인)
  function ranges(slug, ymd, wd) {
    var spec = HOURS[slug], day = wd, s;
    if (closure(slug, ymd)) return [];
    if (spec.sp && Object.prototype.hasOwnProperty.call(spec.sp, ymd)) s = spec.sp[ymd];
    else {
      if (regularOff(spec, ymd, wd)) return [];
      if (HOLIDAYS.indexOf(ymd) >= 0) {
        if (spec.hol === "closed") return [];
        if (spec.hol === "weekend") day = 0;
        else if (spec.hol !== "open") return null;
      }
      s = spec.d[day] || "";
    }
    if (!s) return [];
    return s.split(",").map(function (r) { var a = r.split("-"); return [toMin(a[0]), toMin(a[1])]; });
  }
  function nextOpen(slug, n) {
    for (var k = 1; k <= 7; k++) {
      var ymd = addDays(n.ymd, k), wd = (n.wd + k) % 7, rr = ranges(slug, ymd, wd);
      if (rr === null) return null;
      if (rr.length) return { day: T.day(k, wd), t: T.t(rr[0][0]) };
    }
    return null;
  }
  function status(slug) {
    var spec = HOURS[slug]; if (!spec) return null;
    var n = seoulNow(), c = closure(slug, n.ymd);
    if (c) return { cls: "is-off", text: T.temp(c.note) };
    var today = ranges(slug, n.ymd, n.wd);
    if (today === null) return null;
    for (var i = 0; i < today.length; i++) {
      var r = today[i];
      if (n.min >= r[0] && n.min < r[1]) {
        var left = r[1] - n.min, next = today[i + 1];
        if (left <= 30) return { cls: "is-soon", text: next ? T.soonBreak(T.t(r[1])) : T.soonClose(T.t(r[1])) };
        return { cls: "is-open", text: T.open(spec.word, T.t(r[1])) };
      }
      if (n.min < r[0]) return { cls: "", text: i > 0 ? T.lunch(T.t(r[0])) : T.before(T.t(r[0])) };
    }
    var isSp = spec.sp && Object.prototype.hasOwnProperty.call(spec.sp, n.ymd);
    if (!today.length && !isSp && regularOff(spec, n.ymd, n.wd)) return { cls: "is-off", text: T.regular(nextOpen(slug, n)) };
    return { cls: "", text: T.closed(nextOpen(slug, n)) };
  }
  function upcoming(slug) {
    var n = seoulNow(), soon = addDays(n.ymd, 14);
    for (var i = 0; i < CLOSURES.length; i++) {
      var c = CLOSURES[i];
      if (c.slug === slug && c.from > n.ymd && c.from <= soon) return T.upcoming(T.md(c.from) + (c.to && c.to !== c.from ? "~" + T.md(c.to) : ""), c.note);
    }
    return "";
  }
  // 한국어: article.shop 의 .shop-line 앞, 영어·중국어: li[data-shop] 의 이름 줄 아래(시간 글 위)
  function badge(el, slug) {
    if (!HOURS[slug] || el.querySelector(".open-now")) return false;
    var st = status(slug); if (!st) return false;
    var p = document.createElement("p");
    p.className = "open-now " + st.cls; p.textContent = st.text; p.title = T.title;
    var body = el.querySelector(".shop-body") || el, anchor = el.querySelector(".shop-line") || el.querySelector(":scope > p");
    if (anchor && anchor.parentNode === body) body.insertBefore(p, anchor); else body.appendChild(p);
    var up = upcoming(slug);
    if (up) { var q = document.createElement("p"); q.className = "open-now open-note is-off"; q.textContent = up; p.parentNode.insertBefore(q, p.nextSibling); }
    return true;
  }
  function openCount() {
    var c = 0; Object.keys(HOURS).forEach(function (s) { var st = status(s); if (st && (st.cls === "is-open" || st.cls === "is-soon")) c++; }); return c;
  }
  // 가게 이름·층·링크. 영어·중국어는 그 페이지의 층별 안내 글에서 가져와요
  function place(slug) {
    var spec = HOURS[slug];
    if (LANG === "ko") return { name: spec.name, floor: spec.floor, href: "/floors/" + slug + "/" };
    var row = document.querySelector('li[data-shop="' + slug + '"]'); if (!row) return null;
    row.id = "s-" + slug;
    return { name: row.querySelector("strong").textContent, floor: row.querySelector(".fl").textContent, href: "#s-" + slug };
  }
  function kind(slug) { return HOURS[slug].word === "진료" ? 0 : HOURS[slug].cat === "약국" ? 1 : 2; }
  // 공휴일 달력: HOURS 의 hol·sp·off 와 HOLIDAYS 로 계산. 공휴일 규칙을 모르는 곳(null)은 "가게에 문의"
  function holidays() {
    var box = document.querySelector("[data-holidays]"); if (!box || box.children.length) return;
    var today = seoulNow().ymd, year = "", first = true;
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    HOLIDAYS.filter(function (y) { return y >= today; }).forEach(function (ymd) {
      var wd = new Date(ymd + "T12:00:00Z").getUTCDay(), g = { open: [], ask: [], off: [] };
      Object.keys(HOURS).reverse().sort(function (a, b) { return kind(a) - kind(b); }).forEach(function (slug) {
        var pl = place(slug), rr = ranges(slug, ymd, wd); if (!pl) return;
        pl.time = rr && rr.map(function (r) { return T.t(r[0]) + "~" + T.t(r[1]); }).join(", ");
        g[rr === null ? "ask" : rr.length ? "open" : "off"].push(pl);
      });
      if (ymd.slice(0, 4) !== year) { year = ymd.slice(0, 4); box.appendChild(el("h2", "hol-year", T.year(year))); }
      var d = el("details", "hol"), sm = el("summary"); d.id = "d-" + ymd; d.open = first; first = false;
      sm.appendChild(el("span", "hol-date", T.date(ymd, wd)));
      sm.appendChild(el("span", "hol-name", T.hol[HOLNAME[ymd] || HOLFIX[ymd.slice(5)] || "etc"]));
      sm.appendChild(el("span", "hol-n", T.cal.count(g.open.length)));
      d.appendChild(sm);
      ["open", "ask", "off"].forEach(function (k) {
        if (!g[k].length) return;
        var sec = el("div", "hol-g is-" + k), ul = el("ul");
        sec.appendChild(el("h3", "", T.cal[k]));
        g[k].forEach(function (pl) {
          var li = el("li"), a = el("a", "", pl.name); a.href = pl.href;
          li.appendChild(el("span", "tn-fl", pl.floor)); li.appendChild(a);
          if (k === "open") li.appendChild(el("span", "hol-t", pl.time));
          ul.appendChild(li);
        });
        sec.appendChild(ul); d.appendChild(sec);
      });
      box.appendChild(d);
    });
    if (first) box.appendChild(el("p", "", T.cal.none));
  }
  // 홈 맨 위 "오늘 밤 진료": 저녁 6시부터, 지금 연 병원·약국이 있을 때만. 데이터는 HOURS 그대로
  function tonight() {
    var hero = document.querySelector(".home-hero");
    if (!hero || document.querySelector(".tonight") || seoulNow().min < 18 * 60) return;
    var ul = document.createElement("ul");
    Object.keys(HOURS).reverse().sort(function (a, b) { return (HOURS[a].cat === "약국") - (HOURS[b].cat === "약국"); }).forEach(function (slug) {
      var spec = HOURS[slug], st, li, a, pl, name, floor;
      if (spec.word !== "진료" && spec.cat !== "약국") return;
      st = status(slug);
      if (!st || (st.cls !== "is-open" && st.cls !== "is-soon")) return;
      pl = place(slug); if (!pl) return;
      a = document.createElement("a"); a.href = pl.href; name = pl.name; floor = pl.floor;
      [["tn-fl", floor], ["tn-name", name], ["tn-st " + st.cls, st.text]].forEach(function (x) {
        var e = document.createElement("span"); e.className = x[0]; e.textContent = x[1]; a.appendChild(e);
      });
      li = document.createElement("li"); li.appendChild(a); ul.appendChild(li);
    });
    if (!ul.children.length) return;
    var box = document.createElement("section"); box.className = "tonight"; box.setAttribute("aria-label", T.tonight[0]);
    box.innerHTML = '<div class="wrap"><div class="tn-head"><h2>' + T.tonight[0] + "</h2><p>" + T.tonight[1] + "</p>" + T.tonight[2] + "</div></div>";
    box.firstChild.appendChild(ul); hero.parentNode.insertBefore(box, hero);
  }
  // 예약제 가게: 문을 열었어도 예약이 필요해서 안내도와 "어디로 가면 돼요?"에 같이 적어요. 가게가 바뀌면 여기와 가게 카드를 고쳐요
  var RSV = ["hair", "beauty"], RSVT = { ko: "예약제", en: "By appointment", zh: "需预约", ja: "予約制" }[LANG];
  // 건물 안내도: 이 페이지의 층별 가게 카드(영어·중국어는 목록)를 읽어서 그려요. 가게가 바뀌면 저절로 따라가요
  function mapKind(id, cat) {
    var spec = HOURS[id];
    if (id.indexOf("lease") === 0) return "lease";
    if (id === "parking") return "park";
    if (id === "chilling" || id === "garden") return "rest";
    if (spec && spec.word === "진료" || id.indexOf("kids365") === 0) return "clinic";
    if (spec && spec.cat === "약국" || /약국/.test(cat)) return "pharm";
    return /과$|과 |의원|병원|병동/.test(cat) ? "clinic" : "shop";
  }
  function buildMap() {
    var box = document.querySelector("[data-bmap]"); if (!box || box.querySelector(".bm-row")) return;
    var rows = [], used = {};
    function add(floor, id, name, cat) {
      var r = rows[rows.length - 1];
      if (!r || r.floor !== floor) rows.push(r = { floor: floor, units: [] });
      r.units.push({ id: id, name: name, kind: mapKind(id, cat) });
    }
    document.querySelectorAll("section.floor article.shop[id^='s-']").forEach(function (a) {
      var c = a.querySelector(".shop-cat");
      add(a.closest("section.floor").querySelector("h2").textContent, a.id.slice(2), a.querySelector("h3").textContent, c ? c.textContent : "");
    });
    if (!rows.length) document.querySelectorAll(".i18n-list li[id^='s-']").forEach(function (li) {
      add(li.querySelector(".fl").textContent, li.id.slice(2), li.querySelector("strong").textContent, "");
    });
    if (!rows.length) return;
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    var ol = el("ol", "bm");
    rows.forEach(function (r) {
      var li = el("li", "bm-row"), ul = el("ul", "bm-units");
      if (r.units.some(function (u) { return u.id === "chilling" || u.id === "garden"; })) li.className += " is-roof";
      if (r.units.some(function (u) { return u.id === "parking"; })) li.className += " is-under";
      li.appendChild(el("span", "bm-fl", r.floor));
      r.units.forEach(function (u) {
        var it = el("li"), a = el("a", "bm-u k-" + u.kind); used[u.kind] = 1;
        a.href = "#s-" + u.id; a.setAttribute("data-st", u.id);
        a.appendChild(el("span", "bm-k", T.map[u.kind])); a.appendChild(el("span", "bm-n", u.name)); if (RSV.indexOf(u.id) >= 0) a.appendChild(el("span", "bm-r", RSVT));
        it.appendChild(a); ul.appendChild(it);
      });
      li.appendChild(ul); ol.appendChild(li);
    });
    // "지금 연 곳만 보기"로 숨은 카드도 안내도에서 누르면 보이게
    ol.addEventListener("click", function () { var b = document.querySelector(".open-filter button[aria-pressed='true']"); if (b) b.click(); });
    box.appendChild(ol); box.hidden = false;
  }
  function markMap() {
    document.querySelectorAll(".bm-u").forEach(function (a) {
      var old = a.querySelector(".bm-st"), st = status(a.getAttribute("data-st")); if (old) old.remove();
      if (!st || (st.cls !== "is-open" && st.cls !== "is-soon")) return;
      var e = document.createElement("span"); e.className = "bm-st"; e.textContent = T.map.open; a.appendChild(e);
    });
  }
  // 공휴일 미리 알림: 홈(영어·중국어 포함) 맨 위. 7일 안에 공휴일이 있을 때만, 날짜와 가게 수는 공휴일 달력과 같은 계산
  window.apHours = function (slug) { // 오늘 여는 시간(분). 옥상 날씨 상자가 써요
    var n = seoulNow(), r = ranges(slug, n.ymd, n.wd); return { min: n.min, ymd: n.ymd, open: r && r.length ? r[0] : null };
  };
  // 홈 위쪽 "오늘" 띠: 도장 받는 날(여기)과 공기·비·눈(api.js)이 같이 써요
  window.apToday = function (cls, text, href, onClose) {
    var hero = document.querySelector(".home-hero"); if (!hero) return;
    var box = document.querySelector(".td-bar"); if (!box) { box = document.createElement("section"); box.className = "td-bar"; box.setAttribute("aria-label", { ko: "오늘 알림", en: "Today", zh: "今日提示", ja: "今日のお知らせ" }[LANG]); hero.parentNode.insertBefore(box, document.querySelector(".hol-soon") || hero); }
    var old = box.querySelector("." + cls); if (old) old.remove();
    var row = document.createElement("div"), t = document.createElement(href ? "a" : "p"); row.className = "wrap " + cls; t.className = "td-t"; t.textContent = text; if (href) t.href = href; row.appendChild(t);
    if (onClose) { var b = document.createElement("button"); b.type = "button"; b.textContent = "닫기"; b.setAttribute("aria-label", text + " 닫기"); b.addEventListener("click", function () { onClose(); row.remove(); if (!box.children.length) box.remove(); }); row.appendChild(b); }
    if (cls === "td-wx") box.insertBefore(row, box.firstChild); else box.appendChild(row);
  };
  window.apStampToday = function () { // 받을 도장이 있는 날만. 이미 받았거나 닫았으면 안 보여요
    if (LANG !== "ko" || !document.querySelector(".home-hero") || !window.APSeason || !window.AP_SEASONS) return;
    var END = "2027-06-30", LATE = "2027-03-01", day = seoulNow().ymd, at = function (d) { return Date.parse(d + "T12:00:00+09:00"); }, token, got = null, hide;
    if (day < "2026-12-23" || day > END) return;
    try { token = localStorage.getItem("ap-stamp"); got = JSON.parse(localStorage.getItem("ap-stamp-got") || "null"); hide = localStorage.getItem("ap-stamp-hide"); } catch (e) { return; }
    if (token ? !got || got.done : day >= LATE) return; // LATE 부터 새로 시작하면 10개를 모을 수 없어서 권하지 않아요
    var id = window.APSeason.pick(at(day)); if (!id || id === "memorial" || hide === id || (token && got.s.indexOf(id) >= 0)) return;
    var last = day, n = day; while (n < END) { n = addDays(n, 1); if (window.APSeason.pick(at(n)) === id) last = n; }
    var name = AP_SEASONS.filter(function (s) { return s.id === id; })[0].name.replace(/^20\d\d /, "");
    window.apToday("td-st", name + " 도장 받는 날이에요 · " + (last === day ? "오늘까지" : +last.slice(5, 7) + "월 " + +last.slice(8) + "일까지"), "/stamps/", function () { try { localStorage.setItem("ap-stamp-hide", id); } catch (e) {} });
  };
  function holidaySoon() {
    var hero = document.querySelector(".home-hero"); if (!hero || document.querySelector(".hol-soon")) return;
    var W = { ko: ["다가오는 공휴일", "오늘은 공휴일이에요"], en: ["Coming public holidays", "Today is a public holiday"], zh: ["即将到来的公休日", "今天是公休日"], ja: ["もうすぐ祝日です", "今日は祝日です"] }[LANG];
    var today = seoulNow().ymd, last = addDays(today, 7);
    var days = HOLIDAYS.filter(function (y) { return y >= today && y <= last; }); if (!days.length) return;
    var box = document.createElement("section"), wrap = document.createElement("div"), h = document.createElement("h2");
    box.className = "hol-soon"; wrap.className = "wrap"; h.textContent = days[0] === today ? W[1] : W[0]; box.setAttribute("aria-label", h.textContent); wrap.appendChild(h);
    days.forEach(function (ymd) {
      var wd = new Date(ymd + "T12:00:00Z").getUTCDay(), a = document.createElement("a");
      var c = Object.keys(HOURS).filter(function (s) { var r = ranges(s, ymd, wd); return r && r.length; }).length;
      a.href = (LANG === "ko" ? "/holidays/" : "") + "#d-" + ymd;
      [["", T.date(ymd, wd) + " " + T.hol[HOLNAME[ymd] || HOLFIX[ymd.slice(5)] || "etc"]], ["hs-n", T.cal.count(c)]].forEach(function (x) {
        var e = document.createElement("span"); e.className = x[0]; e.textContent = x[1]; a.appendChild(e);
      });
      wrap.appendChild(a);
    });
    box.appendChild(wrap); hero.parentNode.insertBefore(box, hero);
  }
  // 임시 휴무 알림: 홈(외국어 포함)과 밤·주말 진료 맨 위. 오늘부터 3일 안의 assets/shopinfo.json closures 만 (디스코드 봇이 넣어요)
  function closedNotice() {
    var at = document.querySelector(".home-hero") || (location.pathname === "/night/" && document.querySelector(".page-head"));
    if (!at || document.querySelector(".clo")) return;
    var W = { ko: ["임시 휴무 안내", "오늘 쉬어요"], en: ["Temporary closures", "closed today"], zh: ["临时休息通知", "今天休息"], ja: ["臨時休業のお知らせ", "本日休業"] }[LANG];
    var n = seoulNow(), last = addDays(n.ymd, 3);
    var list = CLOSURES.filter(function (c) { return HOURS[c.slug] && c.from <= last && (c.to || c.from) >= n.ymd; }); if (!list.length) return;
    var box = document.createElement("section"), wrap = document.createElement("div"), h = document.createElement("h2"), ul = document.createElement("ul");
    box.className = "clo"; wrap.className = "wrap"; h.textContent = W[0]; box.setAttribute("aria-label", W[0]);
    list.forEach(function (c) {
      var pl = place(c.slug); if (!pl) return;
      var li = document.createElement("li"), a = document.createElement("a"), t = document.createElement("span"), to = c.to || c.from;
      a.href = pl.href; a.textContent = pl.floor + " " + pl.name;
      t.textContent = (c.from <= n.ymd ? W[1] + (to > n.ymd ? " (~" + T.md(to) + ")" : "") : T.md(c.from) + (to !== c.from ? "~" + T.md(to) : "") + (LANG === "ko" ? "에 쉬어요" : "")) + (LANG === "ko" && c.note ? " · " + c.note : "");
      li.appendChild(a); li.appendChild(t); ul.appendChild(li);
    });
    if (!ul.children.length) return;
    wrap.appendChild(h); wrap.appendChild(ul); box.appendChild(wrap); at.parentNode.insertBefore(box, at);
  }
  // /holidays/#d-2026-12-25 처럼 날짜로 들어오면 그날을 펼쳐요
  function openDay() {
    var d = location.hash.indexOf("#d-") === 0 && document.getElementById(location.hash.slice(1));
    if (d) { d.open = true; d.scrollIntoView(); }
  }
  window.addEventListener("hashchange", openDay);
  // "어디로 가면 돼요?" 상황별 찾기: 진료과·가게만 안내해요. 가게가 바뀌면 아래 목록의 영문 이름(slug)만 고쳐요
  var FIND = [
    ["아이가 아파요", "My child is sick", "孩子不舒服", ["kids365-clinic", "pharmacy-6f"], "子どもの具合が悪い"],
    ["귀·코·목이 불편해요", "Ear, nose or throat trouble", "耳鼻喉不舒服", ["duri-ent"], "耳・鼻・のどがつらい"],
    ["허리·관절이 아파요", "Back or joint pain", "腰或关节疼", ["ortho", "oriental"], "腰や関節が痛い"],
    ["이가 아파요", "Toothache", "牙疼", ["dental"], "歯が痛い"],
    ["한의원에 가고 싶어요", "Korean medicine", "想看韩医", ["oriental"], "韓医院に行きたい"],
    ["약이 필요해요", "I need a pharmacy", "想买药", ["pharmacy-6f", "pharmacy-4f"], "薬がほしい"],
    ["머리·피부를 가꾸고 싶어요", "Hair or skin care", "美发、美容", ["hair", "beauty"], "髪・肌のお手入れ"],
    ["장을 보고 싶어요", "Shopping", "想购物", ["lotte", "daiso"], "買い物がしたい"],
    ["쉬고 싶어요", "I want to take a break", "想休息一下", ["chilling"], "ひと休みしたい"]
  ], findAt = -1, findTel = null;
  function telOf(root, sel, slug) { var a = root.querySelector(sel.replace("%", slug) + " a[href^='tel:']"); return a && a.getAttribute("href"); }
  function finder() {
    var box = document.querySelector("[data-finder]"); if (!box) return;
    var W = { ko: ["공휴일 시간은 가게에 물어봐 주세요", "전화하기", "가게 정보"], en: ["Please ask about public holiday hours", "Call", "Details"], zh: ["公休日时间请向店家确认", "打电话", "详情"], ja: ["祝日の時間はお店にご確認ください", "電話する", "詳細"] }[LANG];
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    var btns = box.querySelector(".fd-btns"), out = box.querySelector(".fd-out");
    function show() {
      out.textContent = ""; if (findAt < 0) return;
      var list = FIND[findAt][3].map(function (slug, i) {
        var st = status(slug); return { slug: slug, st: st, i: i, on: st && (st.cls === "is-open" || st.cls === "is-soon") ? 0 : 1 };
      }).sort(function (a, b) { return a.on - b.on || a.i - b.i; });
      list.forEach(function (x) {
        var pl = place(x.slug); if (!pl) return;
        var li = el("li"), acts = el("p", "fd-acts"), tel = LANG === "ko" ? findTel && findTel[x.slug] : telOf(document, "#s-%", x.slug), a;
        var nm = el("p", "fd-name"); nm.appendChild(el("span", "tn-fl", pl.floor)); nm.appendChild(el("strong", "", pl.name)); if (RSV.indexOf(x.slug) >= 0) nm.appendChild(el("span", "bm-r", RSVT)); li.appendChild(nm);
        li.appendChild(el("p", "fd-st " + (x.st ? x.st.cls : ""), x.st ? x.st.text : W[0]));
        if (tel) { a = el("a", "chip", W[1]); a.href = tel; a.setAttribute("aria-label", pl.name + " " + W[1]); acts.appendChild(a); }
        a = el("a", "chip", W[2]); a.href = pl.href; a.setAttribute("aria-label", pl.name + " " + W[2]); acts.appendChild(a);
        li.appendChild(acts); out.appendChild(li);
      });
    }
    if (!btns.children.length) {
      FIND.forEach(function (f, i) {
        var b = el("button", "", f[{ ko: 0, en: 1, zh: 2, ja: 4 }[LANG]]); b.type = "button"; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          findAt = findAt === i ? -1 : i;
          [].forEach.call(btns.children, function (c, k) { c.setAttribute("aria-pressed", k === findAt ? "true" : "false"); });
          show();
          // 한국어 홈에는 전화번호가 없어서 층별 가게 페이지에서 한 번만 읽어 와요
          if (LANG === "ko" && !findTel) {
            findTel = {};
            fetch("/floors/").then(function (r) { return r.text(); }).then(function (h) {
              var d = new DOMParser().parseFromString(h, "text/html");
              Object.keys(HOURS).forEach(function (s) { findTel[s] = telOf(d, "#s-%", s); });
              show();
            }).catch(function () { findTel = null; });
          }
        });
        btns.appendChild(b);
      });
      box.hidden = false;
    }
    show();
  }
  function copyText(text, done) {
    function old() {
      var t = document.createElement("textarea"), ok = false; t.value = text; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select();
      try { ok = document.execCommand("copy"); } catch (e) {}
      t.remove(); done(ok);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done(true); }, old); else old();
  }
  window.apCopy = copyText;
  // 누르면 공유 창(안 되는 브라우저는 복사). make 는 {title, text} 를 돌려줘요
  function sendBtn(label, make) {
    var b = document.createElement("button"); b.type = "button"; b.className = "share"; b.textContent = label;
    b.addEventListener("click", function () {
      var o = make();
      function done(ok) { b.textContent = ok ? "복사했어요. 카톡이나 문자에 붙여 넣으세요" : "복사하지 못했어요"; setTimeout(function () { b.textContent = label; }, 4000); }
      if (navigator.share) navigator.share(o).catch(function (e) { if (e.name !== "AbortError") copyText(o.text, done); }); else copyText(o.text, done);
    });
    return b;
  }
  // 연휴 특집: <div data-days="날짜,날짜"> 에 가게별 시간표를 그려요. 추석 때는 날짜만 바꿔서 새 페이지를 만들면 돼요
  function dayTable() {
    var box = document.querySelector("[data-days]"); if (!box) return;
    var days = box.getAttribute("data-days").split(","), wd = ["일", "월", "화", "수", "목", "금", "토"], lines = [];
    function wdOf(y) { return new Date(y + "T12:00:00Z").getUTCDay(); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    var t = el("table", "dt"), th = el("thead"), tb = el("tbody"), tr = el("tr");
    tr.appendChild(el("th", "", "가게")); tr.firstChild.scope = "col";
    days.forEach(function (d) { var h = el("th", d === seoulNow().ymd ? "is-today" : ""); h.scope = "col"; h.appendChild(el("span", "", (+d.slice(5, 7)) + "/" + (+d.slice(8)) + "(" + wd[wdOf(d)] + ")")); h.appendChild(el("small", "", T.hol[HOLNAME[d] || HOLFIX[d.slice(5)] || "etc"].replace("설날 연휴", "연휴").replace("추석 연휴", "연휴").replace("대체공휴일", "대체휴일"))); tr.appendChild(h); });
    th.appendChild(tr); t.appendChild(th);
    Object.keys(HOURS).reverse().sort(function (a, b) { return kind(a) - kind(b); }).forEach(function (s) {
      var r = el("tr"), h = el("th"), a = el("a", "", HOURS[s].name), txt = []; h.scope = "row"; a.href = "/floors/" + s + "/"; h.appendChild(a); h.appendChild(el("small", "", HOURS[s].floor)); r.appendChild(h);
      days.forEach(function (d) {
        var g = ranges(s, d, wdOf(d)), c = el("td", g === null ? "is-ask" : g.length ? "is-open" : "is-off");
        if (g && g.length) g.forEach(function (x) { c.appendChild(el("span", "", hm(x[0]) + "~")); c.appendChild(el("span", "", hm(x[1]))); }); else c.textContent = g === null ? "문의" : "휴무";
        txt.push(g === null ? null : g.length ? g.map(function (x) { return hm(x[0]) + "~" + hm(x[1]); }).join(",") : "휴무"); r.appendChild(c);
      });
      tb.appendChild(r);
      if (txt.some(function (x) { return x && x !== "휴무"; })) lines.push("· " + HOURS[s].name + "(" + HOURS[s].floor + "): " + (txt.every(function (x) { return x === txt[0]; }) ? "나흘 모두 ".replace("나흘", days.length + "일") + txt[0] : txt.map(function (x, i) { return (+days[i].slice(5, 7)) + "/" + (+days[i].slice(8)) + " " + (x || "문의"); }).join(", ")));
    });
    t.appendChild(tb); box.textContent = ""; box.appendChild(t);
    var acts = document.querySelector("[data-days-acts]");
    if (acts) {
      acts.textContent = "";
      var name = document.querySelector("h1").textContent, p = el("button", "share", "인쇄하기"); p.type = "button"; p.addEventListener("click", function () { print(); });
      acts.appendChild(sendBtn("카톡·문자로 보내기", function () { return { title: name, text: "[엔젤프라자] " + name + "\n" + lines.join("\n") + "\n방문 전에 전화로 확인해 주세요.\nhttps://angelplaza.kr" + location.pathname }; })); acts.appendChild(p);
    }
  }
  // 가게 페이지의 "가게 정보 보내기": 카드에 적힌 전화·시간을 그대로 묶어서 공유(안 되는 브라우저는 복사)
  function shareShop() {
    var m = location.pathname.match(/^\/floors\/([^\/]+)\/?$/), card = m && document.querySelector("#info ~ article.shop"), h1 = document.querySelector("h1");
    if (!card || !h1 || card.querySelector(".share")) return;
    var b = sendBtn("가게 정보 보내기", function () {
      var name = h1.textContent.trim(), floor = "", lines = [];
      card.querySelectorAll(".shop-line").forEach(function (p) {
        var k = p.querySelector(".k"); if (!k) return;
        var v = p.textContent.replace(k.textContent, "").trim();
        if (k.textContent === "위치") floor = v; else lines.push(k.textContent + ": " + v);
      });
      var text = ["[엔젤프라자] " + name + (floor ? " (" + floor + ")" : "")].concat(lines, "주소: 경기도 의왕시 평의길 34", "https://angelplaza.kr/floors/" + m[1] + "/").join("\n");
      return { title: name, text: text };
    });
    var p = document.createElement("p"); p.className = "share-row"; p.setAttribute("aria-live", "polite"); p.appendChild(b); (card.querySelector(".shop-body") || card).appendChild(p);
    // "시간이 달라요": 문구를 복사하고 카카오톡 채널 채팅을 열어요. 시간이 적힌 가게만
    if (!HOURS[m[1]]) return;
    var q = document.createElement("p"), a = document.createElement("a"), note = document.createElement("span");
    q.className = "wrong-time"; q.setAttribute("aria-live", "polite"); a.className = "text-link"; a.href = "https://pf.kakao.com/_gmHNX/chat"; a.target = "_blank"; a.rel = "noopener"; a.textContent = "시간이 달라요, 알려 주기";
    a.addEventListener("click", function () {
      copyText("[시간이 달라요] " + h1.textContent.trim() + "\n실제 시간: ", function (ok) { note.textContent = ok ? "문구를 복사했어요. 채팅창에 붙여 넣고 실제 시간을 적어 주세요." : "채팅창에 가게 이름과 실제 시간을 적어 주세요."; });
    });
    q.appendChild(a); q.appendChild(note); p.parentNode.appendChild(q);
  }
  // 이번 달 쉬는 날: 날짜를 누르면 그날 쉬는 곳이 나와요. 영업 배지와 같은 HOURS·임시 휴무로 계산
  var offYm = "", offDay = "";
  function offCal() {
    var box = document.querySelector("[data-offcal]"); if (!box) return;
    var W = {
      ko: { m: function (y, m) { return y + "년 " + m + "월"; }, wd: ["일", "월", "화", "수", "목", "금", "토"], n: function (n) { return n + "곳"; }, none: "쉬는 곳이 없어요.", off: "쉬는 곳", ask: "가게에 문의 (공휴일 시간이 확인되지 않은 곳)", prev: "이번 달", next: "다음 달" },
      en: { m: function (y, m) { return ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1] + " " + y; }, wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], n: function (n) { return String(n); }, none: "Nothing is closed.", off: "Closed", ask: "Ask the shop (holiday hours not confirmed)", prev: "This month", next: "Next month" },
      zh: { m: function (y, m) { return y + "年" + m + "月"; }, wd: ["日", "一", "二", "三", "四", "五", "六"], n: function (n) { return n + "家"; }, none: "没有休息的店。", off: "休息", ask: "请向店家确认（公休日时间未确认）", prev: "本月", next: "下个月" },
      ja: { m: function (y, m) { return y + "年" + m + "月"; }, wd: ["日", "月", "火", "水", "木", "金", "土"], n: function (n) { return n + "か所"; }, none: "休みのところはありません。", off: "休み", ask: "お店にご確認ください（祝日の時間が未確認）", prev: "今月", next: "来月" }
    }[LANG];
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    function wdOf(y) { return new Date(y + "T12:00:00Z").getUTCDay(); }
    function find(ymd) {
      var g = { off: [], ask: [] };
      Object.keys(HOURS).forEach(function (s) { var r = ranges(s, ymd, wdOf(ymd)); if (r === null) g.ask.push(s); else if (!r.length) g.off.push(s); });
      return g;
    }
    var today = seoulNow().ymd, cur = today.slice(0, 7), nextYm = addDays(cur + "-28", 7).slice(0, 7);
    if (offYm !== nextYm) offYm = cur;
    if (offDay.slice(0, 7) !== offYm || offDay < today) offDay = offYm === cur ? today : offYm + "-01";
    function draw(focus) {
      box.textContent = "";
      var head = el("div", "oc-head"), sw = el("button", "chip", offYm === cur ? W.next : W.prev); sw.type = "button";
      head.appendChild(el("h3", "", W.m(+offYm.slice(0, 4), +offYm.slice(5)))); head.appendChild(sw); box.appendChild(head);
      sw.addEventListener("click", function () { offYm = offYm === cur ? nextYm : cur; offDay = offYm === cur ? today : offYm + "-01"; draw("sw"); });
      var grid = el("div", "oc-grid"), first = offYm + "-01", i, d;
      W.wd.forEach(function (w, k) { grid.appendChild(el("span", "oc-wd" + (k === 0 ? " is-sun" : ""), w)); });
      for (i = 0; i < wdOf(first); i++) grid.appendChild(el("span"));
      for (d = first; d.slice(0, 7) === offYm; d = addDays(d, 1)) (function (ymd) {
        var g = find(ymd), b = el("button", "oc-d"), hol = HOLIDAYS.indexOf(ymd) >= 0; b.type = "button";
        if (hol || wdOf(ymd) === 0) b.className += " is-sun";
        if (ymd < today) { b.disabled = true; } else if (g.off.length) b.className += " has-off";
        b.setAttribute("aria-pressed", ymd === offDay ? "true" : "false");
        b.setAttribute("aria-label", T.date(ymd, wdOf(ymd)) + ", " + W.off + " " + W.n(g.off.length));
        if (ymd === today) b.setAttribute("aria-current", "date");
        b.appendChild(el("span", "", String(+ymd.slice(8)))); b.appendChild(el("small", "", ymd >= today && g.off.length ? W.n(g.off.length) : ""));
        b.addEventListener("click", function () { offDay = ymd; draw(ymd); });
        b.setAttribute("data-d", ymd); grid.appendChild(b);
      })(d);
      box.appendChild(grid);
      var out = el("div", "oc-out"), g = find(offDay), hn = HOLIDAYS.indexOf(offDay) >= 0 ? " " + T.hol[HOLNAME[offDay] || HOLFIX[offDay.slice(5)] || "etc"] : "";
      out.setAttribute("aria-live", "polite"); out.appendChild(el("h4", "", T.date(offDay, wdOf(offDay)) + hn));
      if (!g.off.length && !g.ask.length) out.appendChild(el("p", "", W.none));
      ["off", "ask"].forEach(function (k) {
        if (!g[k].length) return;
        out.appendChild(el("p", "oc-k is-" + k, W[k])); var ul = el("ul");
        g[k].forEach(function (s) { var pl = place(s), li, a; if (!pl) return; li = el("li"); a = el("a", "", pl.name); a.href = pl.href; li.appendChild(el("span", "tn-fl", pl.floor)); li.appendChild(a); ul.appendChild(li); });
        out.appendChild(ul);
      });
      box.appendChild(out);
      if (focus) { var f = focus === "sw" ? sw : grid.querySelector('[data-d="' + focus + '"]'); if (f) f.focus({ preventScroll: true }); }
    }
    draw();
  }
  // <a data-copy="문구"> : 문구를 복사하고 링크(카톡 채팅)를 열어요. 문구의 | 는 줄바꿈
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-copy]"); if (!a) return;
    var note = a.parentNode.querySelector(".copy-note");
    if (!note) { note = document.createElement("span"); note.className = "copy-note"; note.setAttribute("role", "status"); a.parentNode.appendChild(note); }
    copyText(a.getAttribute("data-copy").split("|").join("\n"), function (ok) { note.textContent = ok ? "문구를 복사했어요. 채팅창에 붙여 넣고 채워 주세요." : "복사하지 못했어요. 아래 내용을 채팅창에 직접 적어 주세요."; });
  });
  function run() {
    var n = 0;
    buildMap();
    markMap();
    shareShop();
    finder();
    var fresh = !document.querySelector(".hol");
    closedNotice();
    holidaySoon();
    window.apStampToday();
    tonight();
    holidays();
    offCal();
    dayTable();
    if (fresh) openDay();
    document.querySelectorAll("article.shop[id^='s-']").forEach(function (a) { if (badge(a, a.id.slice(2))) n++; });
    document.querySelectorAll("li[data-shop]").forEach(function (li) { if (badge(li, li.getAttribute("data-shop"))) n++; });
    var m = location.pathname.match(/^\/floors\/([^\/]+)\/?$/);
    if (m) { var a = document.querySelector("#info ~ article.shop, section article.shop"); if (a) badge(a, m[1]); }
    var first = document.querySelector("section.floor") || (document.querySelector("li[data-shop]") || {}).parentNode;
    if (first && n && !document.querySelector(".open-filter")) {
      var bar = document.createElement("div"); bar.className = "open-filter";
      var b = document.createElement("button"); b.type = "button";
      b.textContent = T.filter(document.querySelectorAll(".open-now.is-open, .open-now.is-soon").length);
      var note = document.createElement("p"); note.innerHTML = T.note;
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
  // 화면이 뜬 뒤 내용이 밀리지 않게, 적어 둔 시간으로 바로 그리고 임시 휴무가 있을 때만 다시 그려요
  function start() {
    run();
    fetch("/assets/shopinfo.json?t=" + Math.floor(Date.now() / 300000), { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (j) { CLOSURES = (j && j.closures) || []; if (CLOSURES.length) refresh(); }, function () {});
  }
  function refresh() {
    var was = document.body.classList.contains("only-open");
    document.querySelectorAll(".open-now, .open-sum, .tonight, .hol-soon, .clo").forEach(function (x) { x.remove(); });
    document.querySelectorAll("[data-holidays]").forEach(function (x) { x.textContent = ""; });
    var f = document.querySelector(".open-filter"); if (f) { document.body.classList.remove("only-open"); f.remove(); }
    run();
    var b2 = document.querySelector(".open-filter button");
    if (was && b2) { document.body.classList.add("only-open"); b2.setAttribute("aria-pressed", "true"); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  setInterval(function () {
    if (document.querySelector("[data-holidays] .hol[open]") && CLOSURES.length === 0 && !document.querySelector(".open-now")) return; // 달력만 보는 중이면 그대로
    refresh();
  }, 5 * 60 * 1000);
})();

/* 2026-12-23 휴대폰 홈 화면에 두기: 브라우저가 바로 추가를 지원하면 버튼을 보여 줘요 */
window.addEventListener("beforeinstallprompt", function (e) {
  var d = document.querySelector(".addhome"); if (!d) return;
  e.preventDefault();
  var b = d.querySelector("button"); b.parentNode.hidden = false;
  b.onclick = function () { e.prompt(); b.parentNode.hidden = true; };
});

/* 2026-12-23 큰 글씨 보기: 왼쪽 아래 버튼. 고른 크기는 이 브라우저에 기억해요 */
(function () {
  var L = { ko: ["큰 글씨", "보통 글씨"], en: ["Larger text", "Normal text"], zh: ["大字", "正常字"], ja: ["大きい文字", "標準の文字"] }[document.documentElement.lang.slice(0, 2)] || ["큰 글씨", "보통 글씨"];
  function get() { try { return localStorage.getItem("ap-big") === "1"; } catch (e) { return false; } }
  function start() {
    if (!document.querySelector(".top") || !document.querySelector("main")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "big-btn";
    function set(on) { document.documentElement.classList.toggle("big", on); b.textContent = L[on ? 1 : 0]; }
    b.addEventListener("click", function () {
      var on = !document.documentElement.classList.contains("big"); set(on);
      try { localStorage.setItem("ap-big", on ? "1" : "0"); } catch (e) {}
    });
    set(get()); document.body.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* 2026-12-23 메뉴 "더보기": 바깥을 누르거나 Esc 를 누르면 닫아요 */
document.addEventListener("click", function (e) {
  var d = document.querySelector(".nav-more[open]"); if (d && (!d.contains(e.target) || e.target.closest(".nav-more a"))) d.open = false;
});
document.addEventListener("keydown", function (e) {
  var d = e.key === "Escape" && document.querySelector(".nav-more[open]"); if (d) { d.open = false; d.querySelector("summary").focus(); }
});
/* PC: 위쪽 띠가 자리를 잡을 때까지 본문을 잠깐 감춰서 글이 밀리지 않게 해요 (늦어도 1.5초 뒤에는 보여요) */
(function () {
  if (document.readyState !== "loading") return;
  var r = document.documentElement, off = function () { r.classList.remove("ap-pre"); };
  r.classList.add("ap-pre"); document.addEventListener("DOMContentLoaded", off); setTimeout(off, 1500);
})();
