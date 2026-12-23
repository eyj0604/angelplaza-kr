/* 서버(Cloudflare angelplaza-api) 주소와 옥상 날씨. 서버가 없거나 값이 이상하면 아무것도 보이지 않아요 */
(function () {
  var live = /(^|\.)angelplaza\.kr$/.test(location.hostname);
  window.AP_API = live ? "https://angelplaza-api.angelplaza.workers.dev" : location.origin + "/_api";
  function start() {
    var box = document.querySelector("[data-weather]"); if (!box) return;
    var L = (document.documentElement.lang || "ko").slice(0, 2);
    var W = {
      ko: { air: { p10: "미세먼지", p25: "초미세먼지", g: ["", "좋음", "보통", "나쁨", "매우 나쁨"], tip: "미세먼지가 나빠요. 마스크를 챙겨 주세요.", src: "에어코리아, 안양 부림동 측정소" }, t: "지금 옥상 날씨", sky: { 1: "맑아요", 3: "구름이 많아요", 4: "흐려요" }, rain: "비가 와요", snow: "눈이 와요", wet: "옥상 바닥이 미끄러울 수 있어요.", wind: "바람이 세요. 옥상에서는 조심해 주세요.", hot: "더워요. 시원한 커피 한 잔 어떠세요.", cold: "추워요. 따뜻하게 입고 올라오세요.", good: "옥상에서 쉬기 좋은 날씨예요.", src: "기상청 예보, 내손동 주변", sample: "예시 값이에요" },
      en: { air: { p10: "Fine dust (PM10)", p25: "Ultrafine dust (PM2.5)", g: ["", "Good", "Moderate", "Bad", "Very bad"], tip: "The air is dusty. Please bring a mask.", src: "AirKorea, Burim-dong station in Anyang" }, t: "On the roof now", sky: { 1: "Clear", 3: "Mostly cloudy", 4: "Overcast" }, rain: "Rain", snow: "Snow", wet: "The rooftop floor may be slippery.", wind: "It’s windy. Please take care on the roof.", hot: "It’s hot. How about an iced coffee?", cold: "It’s cold. Please dress warmly.", good: "Nice weather for a break on the roof.", src: "Korea Meteorological Administration forecast for this area", sample: "Sample values" },
      zh: { air: { p10: "可吸入颗粒物 (PM10)", p25: "细颗粒物 (PM2.5)", g: ["", "良好", "一般", "较差", "很差"], tip: "空气质量不好，请戴口罩。", src: "AirKorea，安养富林洞监测站" }, t: "现在的屋顶天气", sky: { 1: "晴", 3: "多云", 4: "阴" }, rain: "下雨", snow: "下雪", wet: "屋顶地面可能湿滑。", wind: "风很大，在屋顶请注意安全。", hot: "天气热，来杯冰咖啡吧。", cold: "天气冷，请注意保暖。", good: "很适合在屋顶休息的天气。", src: "韩国气象厅本地区预报", sample: "示例数值" },
      ja: { air: { p10: "粉じん (PM10)", p25: "微小粒子 (PM2.5)", g: ["", "良い", "普通", "悪い", "とても悪い"], tip: "空気が悪いです。マスクをご用意ください。", src: "AirKorea、安養プリム洞の測定所" }, t: "今の屋上の天気", sky: { 1: "晴れ", 3: "雲が多い", 4: "くもり" }, rain: "雨", snow: "雪", wet: "屋上の床がすべりやすいことがあります。", wind: "風が強いです。屋上ではお気をつけください。", hot: "暑いです。冷たいコーヒーはいかがですか。", cold: "寒いです。あたたかくしてお越しください。", good: "屋上でひと休みするのによい天気です。", src: "韓国気象庁のこの地域の予報", sample: "サンプルの値です" }
    }[L] || null;
    if (!W) return;
    var air = Promise.race([fetch(window.AP_API + "/air").then(function (r) { return r.json(); }).catch(function () { return {}; }), new Promise(function (ok) { setTimeout(ok, 3000, {}); })]); // 늦거나 없으면 날씨만
    Promise.all([fetch(window.AP_API + "/weather").then(function (r) { return r.json(); }), air]).then(function (all) {
      var w = all[0], a = all[1], A = W.air, dust = a.ok ? [[A.p10, a.pm10], [A.p25, a.pm25]].filter(function (x) { return x[1] >= 1 && x[1] <= 4; }) : [], bad = dust.some(function (x) { return x[1] >= 3; });
      if (!w.ok || typeof w.temp !== "number") return;
      var snow = w.rain === 3 || w.rain === 7 || w.rain === 2 || w.rain === 6, wet = w.rain > 0;
      var tip = wet ? W.wet : w.wind >= 9 ? W.wind : bad ? A.tip : w.temp >= 28 ? W.hot : w.temp < 8 ? W.cold : W.good;
      function el(t, c, x) { var e = document.createElement(t); e.className = c; e.textContent = x; return e; }
      box.textContent = "";
      box.appendChild(el("span", "wx-t", W.t)); box.appendChild(el("strong", "wx-v", Math.round(w.temp) + "° " + (wet ? (snow ? W.snow : W.rain) : W.sky[w.sky] || "")));
      if (dust.length) { var d = el("span", "wx-a", ""); dust.forEach(function (x) { d.appendChild(el("span", "", x[0] + " " + A.g[x[1]])); }); box.appendChild(d); }
      box.appendChild(el("span", "wx-m", tip)); box.appendChild(el("small", "", w.sample ? W.sample : W.src + (dust.length ? " · " + A.src : ""))); box.hidden = false;
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
