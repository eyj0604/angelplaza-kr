/* 이달의 작품 1등 배경화면. heart.js 가 1등이었던 작품 페이지에서만 불러요. 파일은 /assets/wall/walk-번호.jpg */
window.apWall = function (box, id, title) {
  var src = "/assets/wall/walk-" + id.slice(-3) + ".jpg", name = "엔젤프라자-" + title.replace(/[\\/:*?"<>|,]/g, "").replace(/\s+/g, "-") + ".jpg", file = null, IOS = window.AP_IOS, KA = /KAKAOTALK|Instagram|NAVER\(inapp/i.test(navigator.userAgent);
  function el(g, c, x) { var e = document.createElement(g); if (c) e.className = c; if (x) e.textContent = x; return e; }
  var im = new Image(); im.onload = function () { // 그림 파일이 있을 때만 보여 줘요
    var g = el("div", "wl"), w = el("div"), p = el("p"), a = el("a", "btn gal-btn wl-b", "휴대폰 배경화면 받기"), say = el("p", "wl-say"); im.alt = "배경화면 「" + title + "」"; im.className = "wl-i"; say.setAttribute("role", "status"); g.appendChild(im); g.appendChild(w);
    a.href = src; a.setAttribute("download", name); p.appendChild(a); w.appendChild(p); w.appendChild(el("p", "", "가입이나 개인정보 없이 그림 파일을 바로 받아요. 위쪽은 시계 자리로 비워 뒀어요.")); w.appendChild(say);
    if (KA) say.textContent = "저장이 안 되면 메뉴에서 ‘다른 브라우저로 열기’를 누르고 다시 받아 주세요.";
    a.addEventListener("click", function (e) {
      if (!file) { if (!KA) say.textContent = IOS ? "그림이 열리거나 파일로 저장돼요. 그림을 길게 누르면 사진에 저장할 수 있어요." : "저장을 시작했어요. 아래 순서대로 배경화면으로 설정하세요."; return; }
      e.preventDefault(); navigator.share({ files: [file] }).then(function () { say.textContent = "아래 순서대로 배경화면으로 설정하세요."; }).catch(function (x) { if (x && x.name === "AbortError") return; file = null; a.click(); });
    });
    // 아이폰에서 그냥 내려받으면 사진 앱이 아니라 파일 앱으로 가요. 그래서 공유 창의 '이미지 저장'을 열어 줘요
    if (IOS && navigator.canShare && window.File) fetch(src).then(function (r) { return r.blob(); }).then(function (b) { var f = new File([b], name, { type: "image/jpeg" }); if (navigator.canShare({ files: [f] })) file = f; }).catch(function () {});
    box.appendChild(g); var s = el("div"); s.setAttribute("data-steps", "wall"); box.appendChild(el("h3", "wl-h", "배경화면으로 설정하는 순서")); box.appendChild(s); window.apSteps(s); box.hidden = false;
    if (location.hash === "#wall") box.scrollIntoView();
  }; im.src = src;
};
