/* ART WALK 하트. 누른 표시는 이 휴대폰에, 모두의 숫자는 서버(/hearts)에서. 서버가 답하지 않으면 숫자 없이 표시만 돼요 */
(function () {
  var KEY = "ap-heart", st = { who: "", my: [] }, n = null;
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  if (!Array.isArray(st.my)) st.my = [];
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function rnd() { var a = new Uint8Array(24); crypto.getRandomValues(a); return btoa(String.fromCharCode.apply(null, a)).replace(/\+/g, "-").replace(/\//g, "_"); }
  function paint() {
    document.querySelectorAll(".heart").forEach(function (b) {
      var id = b.getAttribute("data-h"), on = st.my.indexOf(id) >= 0, c = n ? n[id] || 0 : 0;
      b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = (on ? "♥ " : "♡ ") + (c ? c : "마음에 들어요"); b.setAttribute("aria-label", "마음에 들어요" + (c ? ", 지금 " + c + "명" : ""));
    });
  }
  function make(id) {
    var b = document.createElement("button"); b.type = "button"; b.className = "heart"; b.setAttribute("data-h", id);
    b.addEventListener("click", function (e) {
      e.stopPropagation(); var id = b.getAttribute("data-h"), i = st.my.indexOf(id), on = i < 0; if (!st.who) st.who = rnd();
      if (on) st.my.push(id); else st.my.splice(i, 1); keep(); if (n) n[id] = Math.max(0, (n[id] || 0) + (on ? 1 : -1)); paint();
      fetch(window.AP_API + "/heart", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ art: id, on: on, who: st.who }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (typeof j.n === "number" && n) { n[id] = j.n; paint(); } }).catch(function () {});
    });
    return b;
  }
  document.querySelectorAll(".piece[id] .lb").forEach(function (lb) { var p = document.createElement("p"); p.appendChild(make(lb.closest(".piece").id)); lb.appendChild(p); });
  document.querySelectorAll("[data-heart]").forEach(function (p) { p.appendChild(make(p.getAttribute("data-heart"))); });
  var cap = document.querySelector("#viewer figcaption"), a = cap && cap.querySelector("a"); // 크게 보기에서 넘길 때마다 그 작품의 하트로
  if (a) { var vb = make(""), wrap = document.createElement("p"), sync = function () { var m = (a.getAttribute("href") || "").match(/\/art\/([^\/]+)\//); if (m) { vb.setAttribute("data-h", m[1]); paint(); } }; wrap.appendChild(vb); cap.appendChild(wrap); new MutationObserver(sync).observe(a, { attributes: true, attributeFilter: ["href"] }); }
  var tip = document.querySelector(".gal-tip"), first = document.querySelector("[data-view]");
  if (tip && first) { var go = document.createElement("button"); go.type = "button"; go.className = "btn gal-btn"; go.textContent = "한 장씩 넘겨 보기"; go.addEventListener("click", function () { first.click(); }); tip.parentNode.insertBefore(go, tip.nextSibling); }
  paint();
  fetch(window.AP_API + "/hearts").then(function (r) { return r.json(); }).then(function (j) { if (j.hearts) { n = j.hearts; paint(); } }).catch(function () {});
})();
