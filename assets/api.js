/* 서버(Cloudflare angelplaza-api) 주소와 옥상 날씨. 서버가 없거나 값이 이상하면 아무것도 보이지 않아요 */
(function () {
  var live = /(^|\.)angelplaza\.kr$/.test(location.hostname);
  window.AP_API = live ? "https://angelplaza-api.angelplaza.workers.dev" : location.origin + "/_api";
  function start() {
    var box = document.querySelector("[data-weather]"); if (!box) return;
    var L = (document.documentElement.lang || "ko").slice(0, 2);
    var W = {
      ko: { t: "지금 옥상 날씨", sky: { 1: "맑아요", 3: "구름이 많아요", 4: "흐려요" }, rain: "비가 와요", snow: "눈이 와요", wet: "옥상 바닥이 미끄러울 수 있어요.", wind: "바람이 세요. 옥상에서는 조심해 주세요.", hot: "더워요. 시원한 커피 한 잔 어떠세요.", cold: "추워요. 따뜻하게 입고 올라오세요.", good: "옥상에서 쉬기 좋은 날씨예요.", src: "기상청 예보, 내손동 주변", sample: "예시 값이에요" },
      en: { t: "On the roof now", sky: { 1: "Clear", 3: "Mostly cloudy", 4: "Overcast" }, rain: "Rain", snow: "Snow", wet: "The rooftop floor may be slippery.", wind: "It’s windy. Please take care on the roof.", hot: "It’s hot. How about an iced coffee?", cold: "It’s cold. Please dress warmly.", good: "Nice weather for a break on the roof.", src: "Korea Meteorological Administration forecast for this area", sample: "Sample values" },
      zh: { t: "现在的屋顶天气", sky: { 1: "晴", 3: "多云", 4: "阴" }, rain: "下雨", snow: "下雪", wet: "屋顶地面可能湿滑。", wind: "风很大，在屋顶请注意安全。", hot: "天气热，来杯冰咖啡吧。", cold: "天气冷，请注意保暖。", good: "很适合在屋顶休息的天气。", src: "韩国气象厅本地区预报", sample: "示例数值" },
      ja: { t: "今の屋上の天気", sky: { 1: "晴れ", 3: "雲が多い", 4: "くもり" }, rain: "雨", snow: "雪", wet: "屋上の床がすべりやすいことがあります。", wind: "風が強いです。屋上ではお気をつけください。", hot: "暑いです。冷たいコーヒーはいかがですか。", cold: "寒いです。あたたかくしてお越しください。", good: "屋上でひと休みするのによい天気です。", src: "韓国気象庁のこの地域の予報", sample: "サンプルの値です" }
    }[L] || null;
    if (!W) return;
    fetch(window.AP_API + "/weather").then(function (r) { return r.json(); }).then(function (w) {
      if (!w.ok || typeof w.temp !== "number") return;
      var snow = w.rain === 3 || w.rain === 7 || w.rain === 2 || w.rain === 6, wet = w.rain > 0;
      var tip = wet ? W.wet : w.wind >= 9 ? W.wind : w.temp >= 28 ? W.hot : w.temp < 8 ? W.cold : W.good;
      function el(t, c, x) { var e = document.createElement(t); e.className = c; e.textContent = x; return e; }
      box.textContent = "";
      box.appendChild(el("span", "wx-t", W.t)); box.appendChild(el("strong", "wx-v", Math.round(w.temp) + "° " + (wet ? (snow ? W.snow : W.rain) : W.sky[w.sky] || "")));
      box.appendChild(el("span", "wx-m", tip)); box.appendChild(el("small", "", w.sample ? W.sample : W.src)); box.hidden = false;
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
