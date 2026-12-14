(function () {
  var saved = localStorage.getItem('theme');
  var wantsDark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (wantsDark) document.documentElement.setAttribute('data-theme', 'dark');
})();
(function () {
  var saved = localStorage.getItem('theme');
  var wantsDark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (wantsDark) document.documentElement.setAttribute('data-theme', 'dark');
})();