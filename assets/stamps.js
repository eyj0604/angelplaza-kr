/* 시즌 도장 모으기 화면. 도장과 상품권은 모두 서버가 정해요. 여기서 숫자를 바꿔도 상품권은 나오지 않아요 */
(function () {
  var KEY = "ap-stamp", SITEKEY = "0x4AAAAAAG9jkF4WfgsvxSV1"; // SITEKEY: 로봇 확인(Turnstile) 공개 열쇠.
  var live = /(^|\.)angelplaza\.kr$/.test(location.hostname), $ = function (id) { return document.getElementById(id); };
  var q = live ? "" : (location.search.match(/[?&]day=(\d{4}-\d\d-\d\d)/) || [])[1], token = null, st = null, fresh = "";
  var SAY = { closed: "지금은 행사 기간이 아니에요.", no_season: "오늘은 도장 받는 시즌이 아니에요. 다음 시즌에 만나요.", not_enough: "아직 도장이 모자라요.", sold_out: "준비한 상품권이 모두 나갔어요. 함께해 주셔서 고마워요.", robot: "사람인지 확인하지 못했어요. 다시 눌러 주세요.", slow: "너무 많이 눌렀어요. 잠시 뒤에 다시 해 주세요.", no_token: "도장 정보를 찾지 못했어요. 새로 시작해 주세요." };
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function put(v) { token = v; try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }
  function call(path, body) {
    return fetch(window.AP_API + path + (q ? "?day=" + q : ""), { method: "POST", headers: Object.assign({ "content-type": "application/json" }, token ? { authorization: "Bearer " + token } : {}), body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j.error) throw new Error(j.error); return j; });
  }
  function fail(e) { if (e.message === "no_token") { put(null); st = null; draw(); } $("st-msg").textContent = SAY[e.message] || "서버에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요."; $("st-go").disabled = false; }
  function draw() {
    var got = st ? st.stamps : [], need = st ? st.need : 10, go = $("st-go"), grid = $("st-grid"), day = q || new Date(Date.now() + 324e5).toISOString().slice(0, 10), today = st ? st.today : window.APSeason && window.APSeason.pick(Date.parse(day + "T12:00:00+09:00"));
    document.querySelectorAll("[data-need]").forEach(function (e) { e.textContent = need; });
    $("st-n").textContent = got.length; $("st-bar").style.width = Math.min(100, got.length / need * 100) + "%";
    grid.textContent = "";
    AP_SEASONS.filter(function (x) { return x.id !== "memorial"; }).forEach(function (x) {
      var li = document.createElement("li"), im = document.createElement("img"), sm = document.createElement("small"), has = got.indexOf(x.id) >= 0, a = x.start.slice(-5), b = x.end.slice(-5);
      im.src = "/assets/season/icon-" + x.id + ".svg"; im.alt = ""; im.width = im.height = 64; im.loading = "lazy"; li.appendChild(im); li.appendChild(document.createTextNode(x.name.replace(/^20\d\d /, "")));
      sm.textContent = has ? "받았어요" : x.id === today ? "오늘 받을 수 있어요" : +a.slice(0, 2) + "/" + +a.slice(3) + (a === b ? "" : "~" + +b.slice(0, 2) + "/" + +b.slice(3)); li.appendChild(sm);
      li.className = has ? "is-got" + (x.id === fresh ? " is-new" : "") : x.id === today ? "is-today" : ""; grid.appendChild(li);
    });
    document.querySelectorAll("[data-gift]").forEach(function (g) { var ok = got.length >= +g.getAttribute("data-gift"); g.classList.toggle("is-lock", !ok); g.querySelector("a").hidden = !ok; }); // 중간 선물: 배경화면
    next(day, got);
    $("st-left").textContent = st ? "지금 " + st.left + "개 남았어요." : "";
    $("st-keep").hidden = !token; $("st-prize").hidden = !(st && st.prize); go.disabled = false; go.hidden = false;
    if (st && st.prize) { $("st-code").textContent = st.prize.code; $("st-prize").classList.toggle("is-used", st.prize.used); if (st.prize.used) $("st-how").textContent = "이미 상품권을 받은 번호예요. 고맙습니다."; go.hidden = true; return "도장을 다 모았어요. 축하해요!"; }
    if (!token) { go.textContent = "시작하고 첫 도장 받기"; go.onclick = begin; return "시작하면 오늘 도장부터 받을 수 있어요."; }
    if (got.length >= need) { go.textContent = "상품권 번호 받기"; go.onclick = function () { act("/stamp/claim"); }; return st.left ? "도장을 다 모았어요!" : SAY.sold_out; }
    if (today && today !== "memorial" && got.indexOf(today) < 0) { go.textContent = "오늘 도장 받기"; go.onclick = function () { act("/stamp/collect"); }; return "오늘 받을 도장이 있어요."; }
    go.hidden = true; return got.length ? "앞으로 " + (need - got.length) + "개 남았어요. 다음 시즌에 또 들러 주세요." : SAY.no_season;
  }
  function next(day, got) { // 아직 안 받은 시즌 가운데 가장 먼저 오는 날. 오늘 시즌은 빼요
    var box = $("st-cal"), pick = window.APSeason && window.APSeason.pick, end = (st && st.end) || "2027-06-30", iso = function (ms) { return new Date(ms + 324e5).toISOString().slice(0, 10); }, id, a, b;
    box.hidden = true; if (!pick || (st && (st.prize || !st.left || got.length >= st.need))) return;
    var base = Date.parse(day + "T12:00:00+09:00"), now = pick(base);
    for (var t = base + 864e5; iso(t) <= end; t += 864e5) { var x = pick(t); if (!id && x && x !== now && x !== "memorial" && got.indexOf(x) < 0) { id = x; a = iso(t); } if (id && x === id) b = iso(t); }
    if (!id) return;
    var name = AP_SEASONS.filter(function (s) { return s.id === id; })[0].name.replace(/^20\d\d /, ""), ko = function (d) { return +d.slice(5, 7) + "월 " + +d.slice(8) + "일"; }, only = a === b;
    $("st-next").textContent = name + " 도장 · " + ko(a) + (only ? " 하루만" : "부터 " + ko(b) + "까지");
    $("st-gcal").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: "엔젤프라자 도장 받는 날: " + name, dates: a.replace(/-/g, "") + "/" + iso(Date.parse(a + "T12:00:00+09:00") + 864e5).replace(/-/g, ""), details: (only ? "오늘 하루만 받을 수 있어요." : ko(b) + "까지 받을 수 있어요.") + " https://angelplaza.kr/stamps/" });
    box.hidden = false;
  }
  function keep() { try { if (st && token) localStorage.setItem("ap-stamp-got", JSON.stringify({ s: st.stamps, done: !!st.prize || !st.left })); else if (!token) localStorage.removeItem("ap-stamp-got"); } catch (e) {} } // 홈의 도장 띠가 읽어요
  function show() { keep(); $("st-msg").textContent = draw(); }
  function act(path) { $("st-go").disabled = true; return call(path).then(function (j) { fresh = j.added ? j.today : ""; st = j; show(); }).catch(fail); }
  function begin() {
    $("st-go").disabled = true;
    human().then(function (t) { return call("/stamp/start", { turnstile: t }); }).then(function (j) { put(j.token); st = j; if (j.today && j.today !== "memorial") return act("/stamp/collect"); show(); }).catch(fail);
  }
  function human() { // 실제 사이트에서만: Cloudflare Turnstile
    if (!live) return Promise.resolve("");
    if (!SITEKEY) return Promise.reject(new Error("closed"));
    return new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.onerror = function () { no(new Error("robot")); };
      s.onload = function () { $("st-human").textContent = ""; window.turnstile.render("#st-human", { sitekey: SITEKEY, callback: ok, "error-callback": function () { no(new Error("robot")); } }); };
      document.head.appendChild(s);
    });
  }
  $("st-keep").addEventListener("click", function () {
    var b = this, url = location.origin + "/stamps/#k=" + token;
    function said(t) { b.textContent = t; setTimeout(function () { b.textContent = "내 도장 링크 보관하기"; }, 4000); }
    function copy() { window.apCopy(url, function (ok) { said(ok ? "복사했어요. 나와의 채팅에 붙여 넣으세요" : "복사하지 못했어요"); }); }
    if (navigator.share) navigator.share({ title: "내 시즌 도장 링크(나만 보기)", url: url }).catch(function (e) { if (e.name !== "AbortError") copy(); }); else copy();
  });
  $("st-test").hidden = live;
  token = get();
  var m = location.hash.match(/^#k=([A-Za-z0-9_-]{43})$/);
  if (m) { history.replaceState(null, "", location.pathname + location.search); if (!token || token === m[1] || confirm("이 휴대폰에 있던 도장 대신, 링크의 도장을 불러올까요?")) put(m[1]); }
  if (token) call("/stamp/me").then(function (j) { st = j; show(); }).catch(fail); else show();
})();
