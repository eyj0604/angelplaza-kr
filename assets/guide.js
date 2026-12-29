/* 가게 찾기 검색창 · 건물 단면 그림 · 가족에게 보내기 · 아이 아픈 날 · 아직 빈 정보 자리(moreinfo.json)
   영업시간과 "지금 여는지"는 모두 dates.js(window.AP)의 HOURS 로 계산해요. 가게 이름·전화는 층별 가게 카드에서 읽어요 */
(function () {
  var A = window.AP, LANG = (document.documentElement.lang || "ko").slice(0, 2);
  if (LANG !== "en" && LANG !== "zh" && LANG !== "ja") LANG = "ko";
  var SITE = "https://angelplaza.kr";
  var W = {
    ko: { label: "가게 이름이나 종류로 찾기", ph: "예: 약국, 치과, 다이소", clear: "지우기", found: function (n) { return n + "곳을 찾았어요."; }, none: "찾는 곳이 없어요. 다른 말로 찾아보거나 카카오톡으로 물어봐 주세요.", wait: "가게 정보를 불러오고 있어요.", fail: "가게 정보를 불러오지 못했어요.", all: "층별 가게 보기",
      call: "전화하기", more: "가게 페이지", moreB: "자세히 보기", ask: "시간은 가게에 물어봐 주세요", daiso: "고객센터 대표번호", ward: "대표번호",
      openN: function (n) { return "지금 " + n + "곳 열림"; }, shops: "가게", send: "가족에게 보내기", link: "링크 복사", linked: "링크를 복사했어요", fail2: "복사하지 못했어요", copied: "복사했어요. 카톡이나 문자에 붙여 넣으세요",
      wk: "평일", we: "토·일", weh: "토·일·공휴일", check: "방문 전에 전화로 확인해 주세요.", night: "밤·주말 진료", nightMore: "다른 병원·약국 시간은 아래에서 볼 수 있어요.", hol: function (d, n) { return d + " " + n + "에 여는 병원·약국"; }, holNone: "여는 시간이 확인된 병원·약국이 없어요.",
      sick: "아이 아픈 날 안내", park: "주차: 지하 1·2층에 대고 엘리베이터로 6층", b: "엔젤프라자",
      visit: "병원 가기 전 확인", close: "접수 마감", reserve: "예약", bring: "준비물", fac: "편의시설", toilet: "화장실", nursing: "수유실", stroller: "유모차", wheelchair: "휠체어", menu: "메뉴 사진", toki: "톡이, 캡슐 커피 기계 X700", kkugi: "꾹이, 커피 기계 X800", ssogi: "쏙이, AI 냉장고",
      area: "면적", deposit: "보증금", rent: "월세", fee: "관리비", movein: "입주 가능일", note: "그 밖의 조건", plan: "4층 후면 평면도", chk: function (d) { return "확인일 " + d.slice(0, 4) + "년 " + (+d.slice(5, 7)) + "월 " + (+d.slice(8)) + "일"; } },
    en: { label: "Search by name or type", ph: "e.g. pharmacy, dentist, Daiso", clear: "Clear", found: function (n) { return n === 1 ? "1 place found." : n + " places found."; }, none: "Nothing found. Try another word or ask us on KakaoTalk.",
      call: "Call", more: "Details", moreB: "Details", ask: "Please ask about the hours", daiso: "customer centre", ward: "main number",
      openN: function (n) { return n + " open now"; }, shops: "places", send: "Send to family", link: "Copy link", linked: "Link copied", fail2: "Couldn’t copy", copied: "Copied. Paste it into a message",
      wk: "Weekdays", we: "Sat, Sun", weh: "Sat, Sun and holidays", check: "Please call before you visit.", hol: function (d, n) { return "Clinics and pharmacies open on " + d + ", " + n; }, holNone: "No clinic or pharmacy has confirmed hours for this day.",
      sick: "When your child is sick", park: "Park on B1–B2 and take the elevator to 6F", b: "Angel Plaza",
      visit: "Before you visit", close: "Last check-in", reserve: "Booking", bring: "What to bring", fac: "Facilities", toilet: "Restrooms", nursing: "Nursing room", stroller: "Strollers", wheelchair: "Wheelchairs", menu: "Menu photos", toki: "Tok-i, capsule coffee machine X700", kkugi: "Kkuk-i, coffee machine X800", ssogi: "Ssok-i, AI fridge",
      area: "Size", deposit: "Deposit", rent: "Monthly rent", fee: "Maintenance fee", movein: "Available from", note: "Other terms", plan: "Floor plan, back of the 4th floor", chk: function (d) { return "Checked " + d; } },
    zh: { label: "按店名或类型查找", ph: "例：药店、牙科、大创", clear: "清除", found: function (n) { return "找到" + n + "处。"; }, none: "没有找到。请换个词，或通过 KakaoTalk 咨询。",
      call: "打电话", more: "详情", moreB: "详情", ask: "营业时间请向店家确认", daiso: "客服总机", ward: "总机",
      openN: function (n) { return n + "家营业中"; }, shops: "店铺", send: "发给家人", link: "复制链接", linked: "已复制链接", fail2: "复制失败", copied: "已复制，请粘贴到聊天中",
      wk: "工作日", we: "周六、周日", weh: "周末及公休日", check: "来之前请先打电话确认。", hol: function (d, n) { return d + " " + n + " 营业的诊所和药店"; }, holNone: "这一天还没有确认时间的诊所或药店。",
      sick: "孩子不舒服的那天", park: "停车：地下1–2楼，乘电梯到6楼", b: "Angel Plaza",
      visit: "就诊前确认", close: "挂号截止", reserve: "预约", bring: "需携带", fac: "便利设施", toilet: "洗手间", nursing: "哺乳室", stroller: "婴儿车", wheelchair: "轮椅", menu: "商品照片", toki: "Tok-i 胶囊咖啡机 X700", kkugi: "Kkuk-i 咖啡机 X800", ssogi: "Ssok-i AI 冰柜",
      area: "面积", deposit: "押金", rent: "月租", fee: "管理费", movein: "可入驻日期", note: "其他条件", plan: "4楼后侧平面图", chk: function (d) { return "确认日期 " + d; } },
    ja: { label: "お店の名前や種類で探す", ph: "例：薬局、歯科、ダイソー", clear: "消す", found: function (n) { return n + "か所見つかりました。"; }, none: "見つかりませんでした。別の言葉で探すか、カカオトークでお問い合わせください。",
      call: "電話する", more: "詳細", moreB: "詳細", ask: "時間はお店にご確認ください", daiso: "お客様センター", ward: "代表番号",
      openN: function (n) { return n + "か所 営業中"; }, shops: "お店", send: "家族に送る", link: "リンクをコピー", linked: "リンクをコピーしました", fail2: "コピーできませんでした", copied: "コピーしました。メッセージに貼り付けてください",
      wk: "平日", we: "土日", weh: "土日祝", check: "行く前に電話でご確認ください。", hol: function (d, n) { return d + " " + n + "に開いている病院・薬局"; }, holNone: "この日の時間が確認できた病院・薬局はありません。",
      sick: "子どもの具合が悪い日", park: "駐車：地下1・2階に止めてエレベーターで6階へ", b: "Angel Plaza",
      visit: "病院に行く前に", close: "受付終了", reserve: "予約", bring: "持ち物", fac: "設備", toilet: "トイレ", nursing: "授乳室", stroller: "ベビーカー", wheelchair: "車いす", menu: "メニューの写真", toki: "Tok-i カプセルコーヒー機 X700", kkugi: "Kkuk-i コーヒー機 X800", ssogi: "Ssok-i AI冷蔵庫",
      area: "広さ", deposit: "保証金", rent: "月額賃料", fee: "管理費", movein: "入居可能日", note: "その他の条件", plan: "4階奥側の平面図", chk: function (d) { return "確認日 " + d; } }
  }[LANG];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function txt(n) { return n ? n.textContent.trim() : ""; }
  function url() { return SITE + location.pathname; }

  /* ---------- 가게 목록: 층별 가게 카드(외국어는 층별 안내 목록)에서 읽어요 ---------- */
  function readShops(doc) {
    var out = [];
    doc.querySelectorAll("section.floor article.shop[id^='s-']").forEach(function (c) {
      var id = c.id.slice(2), cat = c.querySelector(".shop-cat"), tag = cat && cat.cloneNode(true), tel = c.querySelector(".shop-line a[href^='tel:']"), pg = c.querySelector('a[href="/floors/' + id + '/"]') || c.querySelector(".shop-acts a[href^='/']");
      if (tag) tag.querySelectorAll("span").forEach(function (x) { x.remove(); });
      out.push({ id: id, name: txt(c.querySelector("h3")), sub: "", cat: txt(tag), floor: txt(c.closest("section.floor").querySelector("h2")), tel: tel && tel.getAttribute("href"), telText: txt(tel), href: id === "parking" ? "/parking/" : pg ? pg.getAttribute("href") : "/floors/#s-" + id, own: !!(pg && pg.getAttribute("href").indexOf("/floors/") === 0) });
    });
    if (!out.length) doc.querySelectorAll(".i18n-list li[id^='s-']").forEach(function (c) {
      var tel = c.querySelector("a[href^='tel:']");
      out.push({ id: c.id.slice(2), name: txt(c.querySelector("strong")), sub: txt(c.querySelector(".ko")), cat: "", floor: txt(c.querySelector(".fl")), tel: tel && tel.getAttribute("href"), telText: txt(tel), href: "#" + c.id, own: false });
    });
    return out;
  }
  var shops = null, asking = null;
  function getShops() {
    if (shops) return Promise.resolve(shops);
    var here = document.querySelector(".floors-main") || LANG !== "ko" ? readShops(document) : [];
    if (here.length) return Promise.resolve(shops = here);
    return asking = asking || fetch("/floors/").then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
      shops = readShops(new DOMParser().parseFromString(h, "text/html")); if (!shops.length) throw 0; return shops;
    }).catch(function (e) { asking = null; throw e; });
  }
  function isOn(id) { var s = A.status(id); return !!s && (s.cls === "is-open" || s.cls === "is-soon"); }
  // 검색 결과와 건물 그림이 같이 쓰는 가게 한 칸
  function shopItem(s) {
    var li = el("li"), nm = el("p", "fd-name"), st = A.status(s.id), acts = el("p", "fd-acts"), a;
    nm.appendChild(el("span", "tn-fl", s.floor)); nm.appendChild(el("strong", "", s.name));
    if (A.rsv.indexOf(s.id) >= 0) nm.appendChild(el("span", "bm-r", A.rsvt));
    li.appendChild(nm);
    if (s.sub) { a = el("p", "fd-sub", s.sub); a.lang = "ko"; li.appendChild(a); }
    if (st) li.appendChild(el("p", "fd-st " + st.cls, st.text)); else if (A.hours[s.id]) li.appendChild(el("p", "fd-st", W.ask));
    if (s.tel) {
      a = el("a", "chip fd-tel", s.telText); a.href = s.tel; a.setAttribute("aria-label", s.name + " " + W.call + " " + s.telText); acts.appendChild(a);
      if (s.id === "daiso" || s.id === "kids365-ward") acts.appendChild(el("span", "fd-telnote", s.id === "daiso" ? W.daiso : W.ward));
    }
    a = el("a", "chip", s.own ? W.more : W.moreB); a.href = s.href; a.setAttribute("aria-label", s.name + " " + a.textContent); acts.appendChild(a);
    li.appendChild(acts); return li;
  }

  /* ---------- 가게 찾기 검색창 ---------- 말을 더 넣고 싶으면 아래 한 줄만 고쳐요(가게 종류를 부르는 말만, 증상·효과는 넣지 않아요) */
  var WORDS = {
    lotte: "슈퍼 슈퍼마켓 마트 장보기 식료품 supermarket grocery mart 超市 乐天 スーパー ロッテ", daiso: "생활용품 잡화 daiso household 大创 生活用品 ダイソー",
    ortho: "정형외과 병원 의원 orthopedic clinic hospital 骨科 诊所 医院 整形外科 病院", dental: "치과 병원 의원 치아 dental dentist clinic 牙科 牙医 诊所 医院 歯科 歯医者 病院",
    "duri-ent": "이비인후과 병원 의원 귀 코 목 ent ear nose throat clinic hospital 耳鼻喉科 诊所 医院 耳鼻咽喉科 病院", "pharmacy-4f": "약국 약 pharmacy drugstore medicine 药店 药房 薬局 薬",
    hair: "미용실 헤어 머리 hair salon 美发 理发 美容室 美容院 髪", oriental: "한의원 한방 병원 의원 korean oriental medicine clinic hospital 韩医院 韩医 诊所 医院 韓医院 韓方 病院",
    "kids365-clinic": "소아과 소아청소년과 어린이병원 어린이 아이 달빛어린이병원 병원 의원 키즈 pediatrics pediatrician children kids clinic hospital 儿科 儿童医院 诊所 医院 小児科 子ども 病院",
    "pharmacy-6f": "약국 약 pharmacy drugstore medicine 药店 药房 薬局 薬", beauty: "피부 뷰티 피부관리 skin beauty 美容 皮肤 肌 ビューティー", "kids365-ward": "입원 입원병동 병동 소아 어린이 병원 inpatient ward hospital 住院 病房 医院 入院 病棟 病院",
    chilling: "카페 커피 무인카페 루프탑 옥상 cafe café coffee rooftop 咖啡 咖啡馆 屋顶 カフェ コーヒー 屋上", garden: "정원 옥상정원 루프탑 옥상 garden rooftop 花园 屋顶 庭園 屋上",
    parking: "주차 주차장 차 정산 parking car 停车 停车场 駐車 駐車場", "lease-4f": "임대 입점 상가 공실 lease rent space 招租 租赁 テナント 賃貸"
  };
  function norm(t) { return String(t || "").normalize("NFKC").toLowerCase().replace(/[\s·・,.()（）\-–]/g, ""); }
  function find(list, q) {
    var toks = q.normalize("NFKC").toLowerCase().split(/[\s,·]+/).map(norm).filter(Boolean); if (!toks.length) return [];
    return list.filter(function (s) {
      var words = (WORDS[s.id] || "").split(" ").map(norm), hay = norm(s.name) + "|" + norm(s.sub) + "|" + norm(s.cat) + "|" + words.join("|"), fl = norm(s.floor);
      return toks.every(function (t) {
        var m = t.match(/^(b)?(\d)(층|f|楼|階)$/); // "6층", "6F"
        if (m) return m[1] || /지하|地下|^b/.test(fl) ? !!m[1] && /지하|地下|^b/.test(fl) : fl.replace(/\D/g, "") === m[2];
        if (t.length === 1 && /[가-힣a-z0-9]/.test(t)) return words.indexOf(t) >= 0; // 한 글자는 똑같은 말만
        return hay.indexOf(t) >= 0 || fl === t || (/^(지하|地下)/.test(t) && fl.indexOf(t) === 0);
      });
    });
  }
  function searchBox() {
    document.querySelectorAll("[data-search]").forEach(function (box, k) {
      if (box.firstChild) return;
      var f = el("form", "sr"), id = "sr-" + k, lb = el("label", "", W.label), row = el("div", "sr-row"), ip = el("input"), x = el("button", "sr-x", W.clear), say = el("p", "sr-say"), ul = el("ul", "fd-out"), n = 0;
      f.setAttribute("role", "search"); lb.htmlFor = id; ip.id = id; ip.type = "search"; ip.placeholder = W.ph; ip.autocomplete = "off"; ip.setAttribute("enterkeyhint", "search"); x.type = "button"; x.hidden = true; say.setAttribute("role", "status");
      row.appendChild(ip); row.appendChild(x); [lb, row, say, ul].forEach(function (e) { f.appendChild(e); }); box.appendChild(f);
      function show() {
        var q = ip.value.trim(), my = ++n; x.hidden = !ip.value;
        if (!q) { say.textContent = ""; ul.textContent = ""; return; }
        if (!shops && LANG === "ko") say.textContent = W.wait;
        getShops().then(function (list) {
          if (my !== n) return;
          var r = find(list, q); ul.textContent = ""; r.forEach(function (s) { ul.appendChild(shopItem(s)); });
          say.textContent = r.length ? W.found(r.length) : W.none;
        }, function () {
          if (my !== n) return;
          say.textContent = (W.fail || W.none) + " "; ul.textContent = ""; if (W.all) { var a = el("a", "text-link", W.all); a.href = "/floors/"; say.appendChild(a); }
        });
      }
      ip.addEventListener("input", show); ip.addEventListener("focus", function () { getShops().catch(function () {}); }, { once: true });
      f.addEventListener("submit", function (e) { e.preventDefault(); show(); });
      x.addEventListener("click", function () { ip.value = ""; show(); ip.focus(); });
      box.apShow = show; box.hidden = false;
    });
  }

  /* ---------- 건물 단면 그림 ---------- 층을 누르면 그 층이 펼쳐지면서 가게가 나와요. 층 안의 실제 위치는 나타내지 않아요 */
  var ICON = {
    clinic: '<path d="M12 6v12M6 12h12" stroke-width="3.4"/>', pharm: '<rect x="4" y="8.500" width="16" height="7" rx="3.500" transform="rotate(-40 12 12)"/><path d="m9.700 9.300 4.600 5.400"/>',
    shop: '<path d="M6 9h12l-1 10H7z"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>', rest: '<path d="M6 9h10v4.500a4.500 4.500 0 0 1-4.500 4.500h-1A4.500 4.500 0 0 1 6 13.500z"/><path d="M16 10.500h1.500a2 2 0 0 1 0 4H16M9 4v2M13 4v2"/>',
    park: '<path d="M4 16v-4l2-5h12l2 5v4z"/><path d="M5 12h14M7.500 16v2M16.500 16v2"/>', lease: '<path d="M7 20V5h10v15M5 20h14M13.500 12.500v.1"/>', garden: '<path d="M12 20v-7M12 13c-4 0-6-2-6-5 3 0 6 1 6 5Zm0 0c4 0 6-2 6-5-3 0-6 1-6 5Z"/>'
  };
  var ROOF = '<svg class="bx-roof" viewBox="0 0 400 70" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"><g fill="none" stroke="#b08a4f" stroke-width="3" stroke-linecap="round"><path d="M34 70V34M150 70V34M22 32h140M30 25h124"/><path d="M50 25v7M70 25v7M90 25v7M110 25v7M130 25v7"/></g><g fill="#5f8f5a"><circle cx="186" cy="56" r="11"/><circle cx="201" cy="51" r="14"/><circle cx="217" cy="57" r="10"/></g><path d="M60 70v-9h62v9M70 61v-6h42v6" fill="#d8bd86"/><rect x="246" y="26" width="136" height="28" rx="4" fill="#1b2232"/><text x="314" y="45" text-anchor="middle" font-size="14" font-weight="800" letter-spacing="1" fill="#f2d48a">ANGEL PLAZA</text><path d="M262 54v16M366 54v16" stroke="#1b2232" stroke-width="3"/></svg>';
  function drawBuilding() {
    var box = document.querySelector("[data-bmap]"); if (!box || box.querySelector(".bx")) return;
    var list = readShops(document), rows = []; if (!list.length) return; shops = shops || list;
    list.forEach(function (s) { var r = rows[rows.length - 1]; if (!r || r.floor !== s.floor) rows.push(r = { floor: s.floor, shops: [] }); r.shops.push(s); });
    var wrap = el("div", "bx"), ol = el("ol", "bx-floors"); wrap.innerHTML = ROOF;
    rows.forEach(function (r, i) {
      var li = el("li", "bx-f"), b = el("button", "bx-b"), p = el("div", "bx-p"), win = el("span", "bx-win"), ids = r.shops.map(function (s) { return s.id; });
      if (ids.indexOf("chilling") >= 0) li.className += " is-roof"; if (ids.indexOf("parking") >= 0) li.className += " is-under";
      b.type = "button"; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "bx-" + i); p.id = "bx-" + i; p.hidden = true;
      win.setAttribute("aria-hidden", "true");
      r.shops.forEach(function (s) { var k = A.mapKind(s.id, s.cat), w = el("span", "bx-w k-" + k); w.setAttribute("data-st", s.id); w.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + (s.id === "garden" ? ICON.garden : ICON[k]) + "</svg>"; win.appendChild(w); });
      b.appendChild(el("span", "bx-no", r.floor)); b.appendChild(win);
      b.appendChild(el("span", "bx-names", r.shops.map(function (s) { return s.name; }).join(" · ")));
      b.appendChild(el("span", "bx-on"));
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") !== "true", at = b.getBoundingClientRect().top;
        ol.querySelectorAll(".bx-b[aria-expanded=true]").forEach(function (o) { o.setAttribute("aria-expanded", "false"); document.getElementById(o.getAttribute("aria-controls")).hidden = true; });
        if (!open) return;
        fill(p, r); p.hidden = false; b.setAttribute("aria-expanded", "true");
        window.scrollBy({ top: b.getBoundingClientRect().top - at, behavior: "instant" }); // 위층이 접혀도 누른 층이 제자리에 있게
      });
      p.addEventListener("click", function (e) { // "지금 연 곳만 보기"로 숨은 카드도 누르면 보이게
        var f = e.target.closest("a[href^='#'],a[href^='/floors/#']") && document.querySelector(".open-filter button[aria-pressed='true']"); if (f) f.click();
      });
      p.apFill = function () { if (!p.hidden && !p.contains(document.activeElement)) fill(p, r); };
      li.appendChild(b); li.appendChild(p); ol.appendChild(li);
    });
    function fill(p, r) { p.textContent = ""; var ul = el("ul", "fd-out"); r.shops.forEach(function (s) { ul.appendChild(shopItem(s)); }); p.appendChild(ul); }
    wrap.appendChild(ol); box.appendChild(wrap); box.hidden = false;
  }
  function lightBuilding() {
    document.querySelectorAll(".bx-f").forEach(function (li) {
      var n = 0; li.querySelectorAll(".bx-w").forEach(function (w) { var on = isOn(w.getAttribute("data-st")); w.classList.toggle("on", on); if (on) n++; });
      li.querySelector(".bx-on").textContent = n ? W.openN(n) : ""; li.querySelector(".bx-p").apFill();
    });
  }

  /* ---------- 시간 글: HOURS 가 평일·주말로 똑같이 나뉘는 가게(365키즈병원·365천사약국)만 ---------- */
  function week(slug) {
    var h = A.hours[slug], T = A.T; if (!h) return [];
    function t(s) { return s.split(",").map(function (r) { return r.split("-").map(function (x) { var a = x.split(":"); return T.t(+a[0] * 60 + (+a[1])); }).join(LANG === "ko" ? "~" : "–"); }).join(", "); }
    var wk = h.d.slice(1, 6), same = wk.every(function (x) { return x && x === wk[0]; }) && h.d[0] && h.d[0] === h.d[6]; if (!same) return [];
    return [[W.wk, t(wk[0])], [h.hol === "weekend" ? W.weh : W.we, t(h.d[0])]];
  }
  function weekText(slug) { return week(slug).map(function (x) { return x[0] + " " + x[1]; }).join(", "); }
  function live() {
    document.querySelectorAll("[data-live]").forEach(function (e) {
      var s = A.status(e.getAttribute("data-live")); e.hidden = !s; if (s) { e.className = "open-now " + s.cls; e.textContent = s.text; e.title = A.T.title; }
    });
    document.querySelectorAll("[data-week]").forEach(function (e) {
      if (e.firstChild) return; week(e.getAttribute("data-week")).forEach(function (x) { var p = el("span", "wk"); p.appendChild(el("b", "", x[0])); p.appendChild(document.createTextNode(" " + x[1])); e.appendChild(p); });
    });
  }

  /* ---------- 가족에게 보내기 ---------- 휴대폰 공유 창(카톡·문자)을 열고, 안 되는 브라우저는 글을 복사해요 */
  window.apLinkBtn = function (u) {
    var b = el("button", "share share-2", W.link); b.type = "button";
    b.addEventListener("click", function () { A.copy(typeof u === "function" ? u() : u || url(), function (ok) { b.textContent = ok ? W.linked : W.fail2; setTimeout(function () { b.textContent = W.link; }, 3000); }); });
    return b;
  };
  function telText(slug) { var a = document.querySelector("#s-" + slug + " a[href^='tel:']"); return a ? ", " + txt(a) : ""; }
  function shopLine(slug) { var pl = A.place(slug); return pl ? "· " + pl.name + "(" + pl.floor + "): " + weekText(slug) + telText(slug) : ""; }
  var SHARE = {
    night: function () { return { title: W.night, lines: [shopLine("kids365-clinic"), shopLine("pharmacy-6f"), W.nightMore, W.check], url: SITE + "/night/" }; },
    holidays: function () {
      var today = A.now().ymd, d = document.querySelector("[data-holidays] details.hol[open]"), ymd = d ? d.id.slice(2) : A.holidays.filter(function (y) { return y >= today; })[0], wd, L;
      if (!ymd) return { title: document.title, lines: [], url: url() };
      wd = new Date(ymd + "T12:00:00Z").getUTCDay();
      L = Object.keys(A.hours).reverse().filter(function (s) { return A.hours[s].word === "진료" || A.hours[s].cat === "약국"; }).sort(function (a, b) { return (A.hours[a].cat === "약국") - (A.hours[b].cat === "약국"); }).map(function (s) {
        var r = A.ranges(s, ymd, wd), pl = r && r.length && A.place(s); return pl && "· " + pl.name + "(" + pl.floor + "): " + r.map(function (x) { return A.T.t(x[0]) + (LANG === "ko" ? "~" : "–") + A.T.t(x[1]); }).join(", ");
      }).filter(Boolean);
      return { title: W.hol(A.T.date(ymd, wd), A.holName(ymd)), lines: (L.length ? L : [W.holNone]).concat(W.check), url: url() + "#d-" + ymd };
    },
    sick: function () { return { title: W.sick, lines: ["1. " + W.park].concat(["kids365-clinic", "pharmacy-6f"].map(function (s, i) { return shopLine(s).replace("· ", (i + 2) + ". "); }), W.check), url: url() + (LANG === "ko" ? "" : "#sick-day") }; }
  };
  function shareRows() {
    document.querySelectorAll("[data-share]").forEach(function (p) {
      var make = SHARE[p.getAttribute("data-share")]; if (!make || p.firstChild) return;
      p.classList.add("share-row"); p.setAttribute("aria-live", "polite");
      p.appendChild(A.sendBtn(W.send, function () { var m = make(); return { title: m.title, text: ["[" + W.b + "] " + m.title].concat(m.lines, m.url).join("\n") }; }, [W.copied, W.fail2]));
      p.appendChild(window.apLinkBtn(function () { return make().url; })); p.hidden = false;
    });
  }

  /* ---------- 아직 빈 정보 자리 ---------- assets/moreinfo.json 에 확인된 사실을 채우면 그 칸만 나타나요. 빈 칸은 아무것도 보이지 않아요 */
  function val(o) { return o && typeof o === "object" ? String(o[LANG] || "").trim() : ""; }
  function rowsOf(o, keys) {
    var dl = el("dl", "lease-facts mi");
    keys.forEach(function (k) { var v = val(o && o[k]); if (!v) return; var d = el("div"); d.appendChild(el("dt", "", W[k])); d.appendChild(el("dd", "", v)); dl.appendChild(d); });
    return dl.firstChild ? dl : null;
  }
  function photo(o, alt, cls) {
    var src = o && (typeof o.src === "object" && o.src ? o.src[LANG] : o.src); // 그림 속 글자가 언어마다 다르면 src 를 ko·en·zh·ja 로 나눠 적어요
    if (!/^\/assets\/img\/[\w.\-]+$/.test(src || "")) return null;
    var f = el("figure", cls || "mi-ph"), i = el("img"); i.src = src; if (o.w && o.h) { i.width = o.w; i.height = o.h; } i.alt = alt; i.loading = "lazy"; f.appendChild(i); return f;
  }
  function checked(o) { return o && /^\d{4}-\d\d-\d\d$/.test(o.checked || "") ? el("p", "shop-confirmed", W.chk(o.checked)) : null; }
  function putIn(box, title, parts) {
    parts = parts.filter(Boolean); if (!parts.length) return;
    if (title) box.appendChild(el(box.getAttribute("data-h") || "h3", "mi-h", title)); parts.forEach(function (p) { box.appendChild(p); }); box.hidden = false;
  }
  var MACH = ["toki", "kkugi", "ssogi"];
  function menuList(m) {
    var ul = el("ul", "mi-menu"); (Array.isArray(m) ? m : []).forEach(function (x) { var n = val(x.name), f = n && photo(x, n); if (!f) return; var li = el("li"); f.appendChild(el("figcaption", "", n)); li.appendChild(f); ul.appendChild(li); });
    return ul.firstChild ? ul : null;
  }
  function fillMore(j) {
    if (LANG !== "ko") document.querySelectorAll("li[data-shop]").forEach(function (li) { var v = j.visit && j.visit[li.getAttribute("data-shop")]; if (v && rowsOf(v, ["close", "reserve", "bring"])) { var d = el("div"); d.setAttribute("data-more", "visit:" + li.getAttribute("data-shop")); d.setAttribute("data-h", "h4"); li.appendChild(d); } });
    document.querySelectorAll("[data-more]").forEach(function (box) {
      var a = box.getAttribute("data-more").split(":"), o, r, c = j.chilling || {};
      if (a[0] === "visit") { o = (j.visit || {})[a[1]]; r = rowsOf(o, ["close", "reserve", "bring"]); putIn(box, W.visit, r ? [r, checked(o)] : []); }
      if (a[0] === "facility") { o = j.facility; r = rowsOf(o, ["toilet", "nursing", "stroller", "wheelchair"]); putIn(box, W.fac, r ? [r, checked(o)] : []); }
      if (a[0] === "machine") putIn(box, "", [photo(c[a[1]], W[a[1]])]);
      if (a[0] === "machines") { r = el("div", "mi-row"); MACH.forEach(function (k) { var f = photo(c[k], W[k]); if (f) { f.appendChild(el("figcaption", "", W[k])); r.appendChild(f); } }); putIn(box, "", [r.firstChild ? r : null]); }
      if (a[0] === "menu") putIn(box, W.menu, [menuList(c.menu)]);
      if (a[0] === "lease") { o = j.lease; r = rowsOf(o, ["area", "deposit", "rent", "fee", "movein", "note"]); var pl = photo(o && o.plan, W.plan, "mi-plan"); putIn(box, "", [r, pl, r || pl ? checked(o) : null]); }
    });
  }

  function draw() {
    if (!(A = window.AP)) return;
    [searchBox, drawBuilding, lightBuilding, live, shareRows].forEach(function (f) { try { f(); } catch (e) { console.error("guide", e); } }); // 하나가 잘못돼도 나머지는 보이게
    document.querySelectorAll("[data-search]").forEach(function (b) { if (b.apShow && b.querySelector("input").value && !b.querySelector(".fd-out").contains(document.activeElement)) b.apShow(); });
  }
  document.addEventListener("ap:run", draw);
  if (document.readyState !== "loading") draw();
  document.addEventListener("DOMContentLoaded", function () {
    if (document.querySelector("[data-more]")) fetch("/assets/moreinfo.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).then(fillMore).catch(function () {});
  });
})();
