// Resizes embedded charts to fit their content. Load once on the page that holds the iframes.
window.addEventListener('message', function (ev) {
  var h = ev.data && ev.data.type === 'egp-visuals-height' && Number(ev.data.height);
  if (!h || h < 100 || h > 10000) return;
  document.querySelectorAll('iframe[data-egp-visual]').forEach(function (f) {
    if (f.contentWindow === ev.source) f.style.height = Math.ceil(h) + 'px';
  });
});
