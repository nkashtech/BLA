// Runs before the page paints, so a dark-mode visitor never sees a white flash.
(function () {
  try {
    var t = localStorage.getItem('theme') || 'light';
    var dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
