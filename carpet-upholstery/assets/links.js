/* links.js: city names in lists open that city's page when it exists; otherwise go to the quote form. */
(function () {
  var PAGES = ['apex', 'cary', 'chapel-hill', 'clayton', 'durham', 'fuquay-varina', 'garner', 'holly-springs', 'knightdale', 'morrisville', 'raleigh', 'wake-forest'];
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#city-"]');
    if (!a) return;
    e.preventDefault();
    var s = decodeURIComponent(a.getAttribute('href').slice(6)).toLowerCase().replace(/\s+/g, '-');
    if (PAGES.indexOf(s) >= 0) { location.href = (window.GONZA_CITY_BASE || '') + s + '/'; return; }
    var q = document.getElementById('quote'); if (q) q.scrollIntoView({ behavior: 'smooth' });
  });
})();
