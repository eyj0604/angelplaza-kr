/* 3D는 여유 있을 때만 불러온다. 저사양·인앱·모션 감소는 건물 사진만. */
(function () {
  var ua = navigator.userAgent || "";
  var inApp = /Instagram|FBAN|FBAV|KAKAOTALK|KakaoTalk|Line\//i.test(ua);
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var conn = navigator.connection || navigator.mozConnection || {};
  var cores = navigator.hardwareConcurrency || 8;
  var mem = navigator.deviceMemory || 8;
  var low = conn.saveData || /2g/.test(conn.effectiveType || "") || (cores <= 4 && mem <= 4);
  var pin = document.getElementById("hero3d-pin");
  var fallback = document.getElementById("fallback");
  var msg = document.getElementById("fallback-msg");

  function showStatic(reason) {
    if (pin) pin.classList.add("is-fallback");
    if (fallback) fallback.classList.add("is-show");
    if (msg) {
      msg.textContent = reason === "reduced"
        ? "움직임이 적은 화면으로, 건물 사진으로 보여 드려요."
        : "이 환경에서는 건물 사진으로 보여 드려요.";
    }
    window.__ap3d = { ok: false, static: true, reason: reason, version: 5, site: true };
  }

  if (reduced) { showStatic("reduced"); return; }
  if (inApp) { showStatic("inapp"); return; }
  if (low) { showStatic("low"); return; }

  function load() {
    var s = document.createElement("script");
    s.type = "module";
    s.src = (document.body.getAttribute("data-hero3d") || "assets/hero3d/app.js");
    s.onerror = function () { showStatic("load"); };
    document.head.appendChild(s);
  }
  function afterFirstScreen(fn) {
    function kick() {
      if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 4000 });
      else setTimeout(fn, 1500);
    }
    function raf2() { requestAnimationFrame(function () { requestAnimationFrame(kick); }); }
    if (document.readyState === "complete") raf2();
    else window.addEventListener("load", raf2, { once: true });
  }
  afterFirstScreen(load);
})();
