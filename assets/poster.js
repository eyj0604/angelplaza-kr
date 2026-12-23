/* 인쇄용 안내물의 QR: <div class="q" data-qr="주소"> 맨 앞에 그려요 */
document.querySelectorAll("[data-qr]").forEach(function (b) {
  var q = qrcode(0, "M"), d = "", N = "http://www.w3.org/2000/svg", s = document.createElementNS(N, "svg"), p = document.createElementNS(N, "path"), url = b.getAttribute("data-qr"); q.addData(url); q.make();
  var n = q.getModuleCount();
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + (x + 2) + " " + (y + 2) + "h1v1h-1z";
  s.setAttribute("viewBox", "0 0 " + (n + 4) + " " + (n + 4)); s.setAttribute("shape-rendering", "crispEdges"); s.setAttribute("role", "img"); s.setAttribute("aria-label", url + " QR 코드");
  p.setAttribute("d", d); s.appendChild(p); b.insertBefore(s, b.firstChild);
});
