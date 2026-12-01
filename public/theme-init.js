// Apply the saved theme, or the system one, before first paint so the page never flashes.
// Loaded as a blocking script from index.html's <head>. It is a separate file, not inline,
// so the Content-Security-Policy can stay at script-src 'self'.
// Same storage key and fallback as src/theme.ts; keep the two in sync.
;(function () {
  var t
  try {
    t = localStorage.getItem('theme')
  } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  document.documentElement.dataset.theme = t
  if (t === 'light') document.querySelector('meta[name="theme-color"]').setAttribute('content', '#FAFAFA')
})()
