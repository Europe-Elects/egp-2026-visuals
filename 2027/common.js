// Tells the embedding page how tall this chart is (see ../embed.js).
function reportHeight() {
  if (window.parent !== window)
    parent.postMessage({ type: 'egp-visuals-height', height: document.body.getBoundingClientRect().height }, '*');
}
new ResizeObserver(reportHeight).observe(document.body);
window.addEventListener('load', reportHeight);

// Tooltip: rows = [[text, bold?], ...]; text is never treated as HTML.
function showTip(wrap, tip, cx, cy, rows) {
  tip.textContent = '';
  rows.forEach(([t, bold]) => { const e = document.createElement(bold ? 'b' : 'div'); e.style.display = 'block'; e.textContent = t; tip.append(e); });
  const b = wrap.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.max(0, Math.min(cx - b.left + 12, b.width - w)) + 'px';
  let y = cy - b.top + 14; if (y + h > b.height) y = Math.max(0, cy - b.top - h - 10);
  tip.style.top = y + 'px'; tip.style.opacity = 1;
}
