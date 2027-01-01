/* 옥상 보물찾기(/hunt/): 층마다 붙은 QR 을 찍으면 그림 조각이 하나씩 열려요. 경품은 없고 배경화면만 있어요.
   조각 주소는 /hunt/#p=코드. 코드는 /poster/hunt/ 인쇄물과 같아야 해요 */
window.AP_HUNT = [["k7m2", "1층"], ["q4xd", "2층"], ["v9ta", "3층"], ["h3wn", "4층"], ["z8rc", "6층"], ["b5ye", "루프탑"]];
(function () {
  var box = document.getElementById("ht-pic"); if (!box) return;
  var H = window.AP_HUNT, KEY = "ap-hunt", say = document.getElementById("ht-say"), got = [], now = "";
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); got = Array.isArray(v) ? v : []; } catch (e) { got = []; } }
  function take() {
    var m = location.hash.match(/^#p=(\w+)$/), i = m ? H.map(function (x) { return x[0]; }).indexOf(m[1]) : -1; now = ""; if (!m) return;
    history.replaceState(null, "", location.pathname);
    if (i < 0) { now = "이 조각은 찾을 수 없어요. QR을 다시 찍어 주세요."; return; }
    now = H[i][1] + (got.indexOf(m[1]) >= 0 ? " 조각은 이미 찾았어요." : " 조각을 찾았어요!"); if (got.indexOf(m[1]) < 0) got.push(m[1]);
    try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) { now += " 이 브라우저에서는 조각이 저장되지 않아요."; }
  }
  function draw() {
    box.textContent = ""; var n = 0;
    H.forEach(function (x, i) { var has = got.indexOf(x[0]) >= 0, d = document.createElement("span"); n += has; d.className = has ? "is-on" : ""; d.style.backgroundPosition = (i % 3) * 50 + "% " + (i > 2 ? 100 : 0) + "%"; if (!has) d.textContent = x[1]; box.appendChild(d); });
    box.setAttribute("aria-label", "그림 조각 6개 가운데 " + n + "개를 찾았어요");
    say.textContent = (now ? now + " " : "") + (n === 6 ? "그림을 다 완성했어요. 축하해요!" : "조각 " + n + " / 6");
    document.getElementById("ht-done").hidden = n < 6; box.classList.toggle("is-full", n === 6);
  }
  load(); take(); draw(); window.addEventListener("hashchange", function () { load(); take(); draw(); });
})();
