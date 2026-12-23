/* ba.js: before/after sliders that follow a finger or the mouse anywhere on the photo (phones too).
   Positions live in a <style> tag so page re-renders don't reset them. */
(function () {
  const css = document.createElement('style'); document.head.appendChild(css);
  const pos = {};
  function paint() {
    css.textContent = Object.keys(pos).map(function (id) {
      const p = pos[id];
      return '#' + id + ' [data-ba-before]{clip-path:inset(0 ' + (100 - p) + '% 0 0)!important}#' + id + ' [data-ba-line]{left:' + p + '%!important}';
    }).join('');
  }
  function pct(box, x) { const r = box.getBoundingClientRect(); return Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100)); }
  function show(box, p) { if (!box.id) return; pos[box.id] = p; paint(); const r = box.querySelector('input[type=range]'); if (r) r.value = Math.round(p); }
  let active = null, startX = 0, startY = 0, moved = false;
  document.addEventListener('pointerdown', function (e) {
    const box = e.target.closest && e.target.closest('[data-ba]');
    if (!box) return;
    active = box; startX = e.clientX; startY = e.clientY; moved = false;
    if (e.pointerType === 'mouse') { e.preventDefault(); moved = true; show(box, pct(box, e.clientX)); }
  });
  document.addEventListener('pointermove', function (e) {
    if (!active) return;
    if (!moved) {
      if (Math.abs(e.clientX - startX) < 6 && Math.abs(e.clientY - startY) < 6) return;
      if (Math.abs(e.clientY - startY) > Math.abs(e.clientX - startX)) { active = null; return; }
      moved = true;
    }
    show(active, pct(active, e.clientX));
  });
  function end(e) {
    if (!active) return;
    const box = active; active = null;
    if (!moved && e && e.type === 'pointerup') show(box, pct(box, e.clientX));
  }
  document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('[data-ba]')) e.preventDefault(); });
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
  // keyboard: arrow keys on a focused slider
  document.addEventListener('input', function (e) {
    const box = e.target.closest && e.target.closest('[data-ba]');
    if (box && e.target.type === 'range') show(box, Number(e.target.value));
  });
})();
