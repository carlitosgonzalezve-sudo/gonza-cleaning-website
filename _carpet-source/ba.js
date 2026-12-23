/* ba.js: before/after slider that follows a finger or the mouse anywhere on the photo (phones too). */
(function () {
  function pct(box, x) { const r = box.getBoundingClientRect(); return Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100)); }
  function show(box, p) {
    const b = box.querySelector('[data-ba-before]'), l = box.querySelector('[data-ba-line]'), r = box.querySelector('input[type=range]');
    if (b) b.style.clipPath = 'inset(0 ' + (100 - p) + '% 0 0)';
    if (l) l.style.left = p + '%';
    if (r) r.value = Math.round(p);
  }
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
      if (Math.abs(e.clientY - startY) > Math.abs(e.clientX - startX)) { active = null; return; } // vertical: let the page scroll
      moved = true;
    }
    show(active, pct(active, e.clientX));
  });
  function end(e) {
    if (!active) return;
    const box = active; active = null;
    if (!moved && e && e.type === 'pointerup') show(box, pct(box, e.clientX)); // a tap jumps there
    const r = box.querySelector('input[type=range]');
    if (window.__dcComponent && r) window.__dcComponent.setState({ baPos: Number(r.value) });
  }
  document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('[data-ba]')) e.preventDefault(); });
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();
