/* 소식 목록 접기: 처음에는 최근 글 몇 개만 보이고, 단추를 누르면 그 달의 나머지가 나와요.
   글은 HTML 에 그대로 있어서 검색에도 잡히고, 이 파일이 안 열리면 전부 보여요. 소식 넣는 방법은 그대로예요 */
(function () {
  var FIRST = 12, left = FIRST;
  document.querySelectorAll(".news-month").forEach(function (sec) {
    var ul = sec.querySelector(".posts"), h = sec.querySelector("h2"); if (!ul || !h) return;
    var all = [].slice.call(ul.children).filter(function (li) { return !li.hidden; }), show = Math.min(left, all.length), rest = all.slice(show);
    left -= show;
    if (rest.length < 3 && show) return; // 한두 개만 남으면 접지 않아요
    if (!rest.length) return;
    rest.forEach(function (li) { li.classList.add("nf-off"); });
    if (!show) ul.classList.add("nf-none");
    var p = document.createElement("p"), b = document.createElement("button");
    p.className = "nf-row"; b.type = "button"; b.className = "chip nf-more";
    b.textContent = h.textContent.trim() + (show ? " 소식 " + rest.length + "개 더 보기" : " 소식 " + rest.length + "개 보기");
    function open(focus) {
      rest.forEach(function (li) { li.classList.remove("nf-off"); }); ul.classList.remove("nf-none"); p.remove();
      var a = focus && rest[0].querySelector("a"); if (a) a.focus({ preventScroll: true });
    }
    b.addEventListener("click", function () { open(true); });
    sec.nfOpen = open; p.appendChild(b); sec.appendChild(p);
  });
  function hash() { // /news/#m202611 처럼 달로 바로 오면 그 달은 펼쳐요
    var t = /^#m\d{6}$/.test(location.hash) && document.getElementById(location.hash.slice(1)), s = t && t.closest(".news-month");
    if (s && s.nfOpen && s.querySelector(".nf-row")) { s.nfOpen(false); t.scrollIntoView(); }
  }
  window.addEventListener("hashchange", hash); hash();
  window.addEventListener("beforeprint", function () { document.querySelectorAll(".news-month").forEach(function (s) { if (s.nfOpen && s.querySelector(".nf-row")) s.nfOpen(false); }); });
})();
