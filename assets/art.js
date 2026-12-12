(function () {
  var dlg = document.getElementById('viewer'), dataEl = document.getElementById('gal-data');
  if (!dlg || !dataEl || !dlg.showModal) return;
  var data = JSON.parse(dataEl.textContent), ids = Object.keys(data), cur = 0, last = null;
  var img = dlg.querySelector('img'), b = dlg.querySelector('figcaption b'), s = dlg.querySelector('figcaption span'), a = dlg.querySelector('figcaption a');
  function show(i) {
    cur = (i + ids.length) % ids.length;
    var id = ids[cur], d = data[id];
    img.src = d.i; img.alt = d.a; b.textContent = d.t; s.textContent = '원작에서 · ' + d.o; a.href = '/art/' + id + '/';
    var n = data[ids[(cur + 1) % ids.length]]; if (n) { var p = new Image(); p.src = n.i; }
  }
  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-view]');
    if (f) { last = f; show(ids.indexOf(f.getAttribute('data-view'))); dlg.showModal(); }
  });
  dlg.querySelector('.v-prev').onclick = function () { show(cur - 1); };
  dlg.querySelector('.v-next').onclick = function () { show(cur + 1); };
  dlg.querySelector('.v-close').onclick = function () { dlg.close(); };
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.tagName === 'FIGURE') dlg.close(); });
  dlg.addEventListener('close', function () { if (last) last.focus(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  var x0 = null;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });
})();
