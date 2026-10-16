/* Visitor counter — GoatCounter public counter (no backend of our own).
 *
 *
 *
 *
 */
(function () {
  'use strict';

  var CODE = 'busybin';

  var el = document.getElementById('visitors');
  if (!CODE) return;

  var BASE = 'https://' + CODE + '.goatcounter.com';
  var LOCAL = /(localhost$|^127\.|^10\.|^172\.(1[6-9]|2[0-9]|3[0-1])\.|^192\.168\.|^0\.0\.0\.0$)/;

  function track() {
    if (document.visibilityState === 'prerender') return;
    if (location !== parent.location) return;
    if (location.protocol === 'file:') return;
    if (LOCAL.test(location.hostname)) return;
    if (localStorage.getItem('skipgc') === 't') return;
    var d = {
      p: location.pathname + location.search,
      r: document.referrer,
      t: document.title,
      s: window.screen.width,
      q: location.search,
      b: navigator.webdriver ? 153 : 0,
      rnd: Math.random().toString(36).slice(2, 7),
    };
    var qs = Object.keys(d)
      .filter(function (k) { return d[k] !== '' && d[k] !== null && d[k] !== undefined && d[k] !== false; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(d[k]); })
      .join('&');
    var url = BASE + '/count?' + qs;
    if (navigator.sendBeacon && navigator.sendBeacon(url)) return;
    var img = new Image();
    img.src = url;
  }

  function pad(n) { return String(n).padStart(2, '0'); }
  function utcDate(dayOffset) {
    var d = new Date(Date.now() + dayOffset * 86400000);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function plain(s) { return String(s === null || s === undefined ? '' : s).replace(/[^0-9]/g, ''); }
  function withSeparators(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function count(query) {
    var url = BASE + '/counter/TOTAL.json?' + (query ? query + '&' : '') + '_=' + Date.now();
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

  try { track(); } catch (e) { }

  if (!el) return;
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
