/* 서버(Cloudflare angelplaza-api) 주소와 옥상 날씨. 서버가 없거나 값이 이상하면 아무것도 보이지 않아요 */
(function () {
  var live = /(^|\.)angelplaza\.kr$/.test(location.hostname);
  window.AP_API = live ? "https://angelplaza-api.angelplaza.workers.dev" : location.origin + "/_api";
  function start() {
    var box = document.querySelector("[data-weather]"); if (!box) return;
    var L = (document.documentElement.lang || "ko").slice(0, 2);
    var W = {
      ko: { now: ["지금 옥상, 쉬기 좋아요", "지금 옥상, 잠깐만 쉬어 가세요", "지금은 옥상보다 실내가 좋아요"], shut: "지금은 닫았어요. 옥상은 {a}에 열어요.", shut2: "오늘은 옥상을 닫았어요.", later: "앞으로 몇 시간", sk: { 1: "맑음", 3: "구름 많음", 4: "흐림" }, rn: "비", sn: "눈", wd: "강풍", hr: function (h) { return h + "시"; }, bar: { rain: "지금 비가 와요. 옥상 바닥이 미끄러울 수 있어요.", snow: "지금 눈이 와요. 옥상 바닥이 미끄러울 수 있어요.", wind: "지금 바람이 세요. 옥상에서는 조심해 주세요.", d3: "지금 공기가 나빠요. 마스크를 챙겨 주세요.", d4: "지금 공기가 매우 나빠요. 마스크를 꼭 챙겨 주세요." }, air: { p10: "미세먼지", p25: "초미세먼지", g: ["", "좋음", "보통", "나쁨", "매우 나쁨"], tip: "미세먼지가 나빠요. 마스크를 챙겨 주세요.", src: "에어코리아, 안양 부림동 측정소" }, t: "지금 옥상 날씨", sky: { 1: "맑아요", 3: "구름이 많아요", 4: "흐려요" }, rain: "비가 와요", snow: "눈이 와요", wet: "옥상 바닥이 미끄러울 수 있어요.", wind: "바람이 세요. 옥상에서는 조심해 주세요.", hot: "더워요. 시원한 커피 한 잔 어떠세요.", cold: "추워요. 따뜻하게 입고 올라오세요.", good: "옥상에서 쉬기 좋은 날씨예요.", src: "기상청 예보, 내손동 주변", sample: "예시 값이에요" },
      en: { now: ["Nice on the roof right now", "Fine for a short break on the roof", "Better indoors than on the roof right now"], shut: "The roof is closed now. It opens at {a}.", shut2: "The roof is closed today.", later: "Next few hours", sk: { 1: "Clear", 3: "Cloudy", 4: "Overcast" }, rn: "Rain", sn: "Snow", wd: "Windy", hr: function (h) { return h + ":00"; }, bar: { rain: "It’s raining. The rooftop floor may be slippery.", snow: "It’s snowing. The rooftop floor may be slippery.", wind: "It’s windy. Please take care on the roof.", d3: "The air is dusty now. Please bring a mask.", d4: "The air is very dusty now. Please wear a mask." }, air: { p10: "Fine dust (PM10)", p25: "Ultrafine dust (PM2.5)", g: ["", "Good", "Moderate", "Bad", "Very bad"], tip: "The air is dusty. Please bring a mask.", src: "AirKorea, Burim-dong station in Anyang" }, t: "On the roof now", sky: { 1: "Clear", 3: "Mostly cloudy", 4: "Overcast" }, rain: "Rain", snow: "Snow", wet: "The rooftop floor may be slippery.", wind: "It’s windy. Please take care on the roof.", hot: "It’s hot. How about an iced coffee?", cold: "It’s cold. Please dress warmly.", good: "Nice weather for a break on the roof.", src: "Korea Meteorological Administration forecast for this area", sample: "Sample values" },
      zh: { now: ["现在很适合在屋顶休息", "现在适合在屋顶短暂休息", "现在室内比屋顶更舒适"], shut: "屋顶现在关闭，{a} 开放。", shut2: "屋顶今天不开放。", later: "接下来几小时", sk: { 1: "晴", 3: "多云", 4: "阴" }, rn: "雨", sn: "雪", wd: "大风", hr: function (h) { return h + "点"; }, bar: { rain: "正在下雨，屋顶地面可能湿滑。", snow: "正在下雪，屋顶地面可能湿滑。", wind: "现在风很大，在屋顶请注意安全。", d3: "现在空气质量不好，请戴口罩。", d4: "现在空气质量很差，请务必戴口罩。" }, air: { p10: "可吸入颗粒物 (PM10)", p25: "细颗粒物 (PM2.5)", g: ["", "良好", "一般", "较差", "很差"], tip: "空气质量不好，请戴口罩。", src: "AirKorea，安养富林洞监测站" }, t: "现在的屋顶天气", sky: { 1: "晴", 3: "多云", 4: "阴" }, rain: "下雨", snow: "下雪", wet: "屋顶地面可能湿滑。", wind: "风很大，在屋顶请注意安全。", hot: "天气热，来杯冰咖啡吧。", cold: "天气冷，请注意保暖。", good: "很适合在屋顶休息的天气。", src: "韩国气象厅本地区预报", sample: "示例数值" },
      ja: { now: ["今の屋上は、ひと休みに向いています", "今の屋上は、短い休憩に向いています", "今は屋上より室内がおすすめです"], shut: "屋上は今閉まっています。{a}に開きます。", shut2: "今日は屋上を閉めています。", later: "これから数時間", sk: { 1: "晴れ", 3: "雲多め", 4: "くもり" }, rn: "雨", sn: "雪", wd: "強風", hr: function (h) { return h + "時"; }, bar: { rain: "雨が降っています。屋上の床がすべりやすいことがあります。", snow: "雪が降っています。屋上の床がすべりやすいことがあります。", wind: "風が強いです。屋上ではお気をつけください。", d3: "今、空気が悪いです。マスクをご用意ください。", d4: "今、空気がとても悪いです。必ずマスクをご用意ください。" }, air: { p10: "粉じん (PM10)", p25: "微小粒子 (PM2.5)", g: ["", "良い", "普通", "悪い", "とても悪い"], tip: "空気が悪いです。マスクをご用意ください。", src: "AirKorea、安養プリム洞の測定所" }, t: "今の屋上の天気", sky: { 1: "晴れ", 3: "雲が多い", 4: "くもり" }, rain: "雨", snow: "雪", wet: "屋上の床がすべりやすいことがあります。", wind: "風が強いです。屋上ではお気をつけください。", hot: "暑いです。冷たいコーヒーはいかがですか。", cold: "寒いです。あたたかくしてお越しください。", good: "屋上でひと休みするのによい天気です。", src: "韓国気象庁のこの地域の予報", sample: "サンプルの値です" }
    }[L] || null;
    if (!W) return;
    var qs = live ? "" : ((location.search.match(/[?&](wx=\w+)/) || [])[1] || ""), KEEP = "ap-wx"; if (qs) qs = "?" + qs;
    function el(t, c, x) { var e = document.createElement(t); e.className = c; e.textContent = x; return e; }
    function bar(w, a) { // 홈 위쪽 띠: 비·눈 > 바람 > 공기 순서로 하나만
      if (!window.apToday) return; var d = a.ok ? Math.max(a.pm10 || 0, a.pm25 || 0) : 0, k = w.rain > 0 ? (snowy(w) ? "snow" : "rain") : w.wind >= 9 ? "wind" : d >= 3 && d <= 4 ? "d" + d : "", r = document.querySelector(".td-wx");
      if (k) window.apToday("td-wx", W.bar[k], L === "ko" ? "/chilling/" : ""); else if (r) { var p = r.parentNode; r.remove(); if (!p.children.length) p.remove(); }
    }
    function snowy(w) { return w.rain === 3 || w.rain === 7 || w.rain === 2 || w.rain === 6; }
    function draw(w, a) {
      window.AP_WX = w; document.dispatchEvent(new CustomEvent("ap:wx")); // 오늘의 한 잔(fun.js)이 써요
      var A = W.air, dust = a.ok ? [[A.p10, a.pm10], [A.p25, a.pm25]].filter(function (x) { return x[1] >= 1 && x[1] <= 4; }) : [], worst = dust.reduce(function (m, x) { return Math.max(m, x[1]); }, 0);
      var wet = w.rain > 0, tip = wet ? W.wet : w.wind >= 9 ? W.wind : worst >= 3 ? A.tip : w.temp >= 28 ? W.hot : w.temp < 8 ? W.cold : W.good;
      var lv = wet || w.wind >= 9 || worst >= 4 || w.temp <= -5 || w.temp >= 33 ? 2 : worst >= 3 || w.wind >= 6 || w.temp < 8 || w.temp >= 28 ? 1 : 0;
      var H = window.apHours ? window.apHours("chilling") : null, o = H && H.open, clock = function (m) { return Math.floor(m / 60) + ":" + ("0" + m % 60).slice(-2); };
      box.textContent = ""; box.classList.remove("is-wait");
      box.appendChild(el("span", "wx-t", W.t)); box.appendChild(el("strong", "wx-v", Math.round(w.temp) + "° " + (wet ? (snowy(w) ? W.snow : W.rain) : W.sky[w.sky] || "")));
      if (dust.length) { var d = el("span", "wx-a", ""); dust.forEach(function (x) { d.appendChild(el("span", "", x[0] + " " + A.g[x[1]])); }); box.appendChild(d); }
      if (H && !o) box.appendChild(el("b", "wx-n n2", W.shut2));
      else if (o && H.min < o[0]) box.appendChild(el("b", "wx-n n2", W.shut.replace("{a}", clock(o[0]))));
      else if (o && H.min >= o[1]) box.appendChild(el("b", "wx-n n2", W.shut.replace("{a}", clock(o[0]))));
      else { box.appendChild(el("b", "wx-n n" + lv, W.now[lv])); box.appendChild(el("span", "wx-m", tip)); }
      var hs = o ? (w.hours || []).filter(function (h) { var m = +h.at.slice(8, 10) * 60; return h.at.slice(0, 8) === H.ymd.replace(/-/g, "") && m > H.min && m >= o[0] && m < o[1]; }).slice(0, 5) : [];
      if (hs.length) {
        box.appendChild(el("span", "wx-t", W.later)); var ul = el("span", "wx-h", ""); ul.setAttribute("role", "list");
        hs.forEach(function (h) { var li = el("span", "", ""); li.setAttribute("role", "listitem"); li.appendChild(el("small", "", W.hr(+h.at.slice(8, 10)))); li.appendChild(el("b", "", Math.round(h.temp) + "°")); li.appendChild(el("small", "", h.rain > 0 ? (snowy(h) ? W.sn : W.rn) : h.wind >= 9 ? W.wd : W.sk[h.sky] || "")); ul.appendChild(li); });
        box.appendChild(ul);
      }
      box.appendChild(el("small", "", w.sample ? W.sample : W.src + (dust.length ? " · " + A.src : ""))); box.hidden = false;
    }
    var c = null; try { c = qs ? null : JSON.parse(sessionStorage.getItem(KEEP)); } catch (e) {}
    if (c && Date.now() - c.t < 10 * 60e3) { draw(c.w, c.a); bar(c.w, c.a); return; } // 10분 안에 받은 값은 다시 부르지 않아요
    // 답이 오기 전에 자리를 먼저 잡아서 아래 글이 밀리지 않게 해요
    box.textContent = ""; box.appendChild(el("span", "wx-t", W.t)); box.appendChild(el("span", "wx-m", "…")); box.classList.add("is-wait"); var h0 = window.apHours && window.apHours("chilling"); box.classList.toggle("is-shut", !h0 || !h0.open || h0.min < h0.open[0] || h0.min >= h0.open[1] - 60); box.hidden = false;
    function none() { box.hidden = true; }
    var air = Promise.race([fetch(window.AP_API + "/air" + qs).then(function (r) { return r.json(); }).catch(function () { return {}; }), new Promise(function (ok) { setTimeout(ok, 3000, {}); })]); // 늦거나 없으면 날씨만
    Promise.all([fetch(window.AP_API + "/weather" + qs).then(function (r) { return r.json(); }), air]).then(function (all) {
      var w = all[0], a = all[1]; if (!w.ok || typeof w.temp !== "number") return none();
      try { if (a.ok && !w.sample) sessionStorage.setItem(KEEP, JSON.stringify({ t: Date.now(), w: w, a: a })); } catch (e) {}
      draw(w, a); bar(w, a);
    }).catch(none);
  }
  function stampFlag() { // 띠가 생기기 전에 시작한 분: 받은 도장을 한 번만 물어봐요
    var t; try { t = localStorage.getItem("ap-stamp"); if (!t || localStorage.getItem("ap-stamp-got") || !document.querySelector(".home-hero") || document.documentElement.lang !== "ko") return; } catch (e) { return; }
    fetch(window.AP_API + "/stamp/me", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + t }, body: "{}" }).then(function (r) { return r.json(); }).then(function (j) { if (!j.stamps) return; localStorage.setItem("ap-stamp-got", JSON.stringify({ s: j.stamps, done: !!j.prize || !j.left })); if (window.apStampToday) window.apStampToday(); }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  stampFlag();
})();
