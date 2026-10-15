/* Visitor counter — GoatCounter public counter (no backend of our own).
 *
 *
 *
 */
(function () {
  'use strict';

  var CODE = '';

  var el = document.getElementById('visitors');
  if (!el || !CODE) return;

  var BASE = 'https://' + CODE + '.goatcounter.com/counter/TOTAL.json';

  function pad(n) { return String(n).padStart(2, '0'); }
  function utcDate(dayOffset) {
    var d = new Date(Date.now() + dayOffset * 86400000);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function plain(s) { return String(s == null ? '' : s).replace(/[^0-9]/g, ''); }
  function withSeparators(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function count(query) {
    var url = BASE + '?' + (query ? query + '&' : '') + '_=' + Date.now();
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      var n = plain(j.count);
      if (n === '') throw new Error('empty count');
      return n;
    });
  }

  function put(id, text) {
    var node = document.getElementById(id);
    if (node) node.textContent = text;
  }

  Promise.all([
    count(''),
    count('start=' + utcDate(0) + '&end=' + utcDate(1)),
  ]).then(function (v) {
    put('visitors-total', withSeparators(v[0]));
    put('visitors-today', withSeparators(v[1]));
    el.title = 'Unique visitors, counted by GoatCounter (deduplicated by IP). '
      + 'Today is a UTC day and may lag by up to 4 hours.';
    el.hidden = false;
  }).catch(function () {
  });
})();
