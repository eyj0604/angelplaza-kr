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
        hint.hidden = !overflow;
      }
      check();
      window.addEventListener("resize", check, { passive: true });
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
