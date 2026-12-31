// Syria Search: dati veri per le schede destre (Notizie, Maps).
// Fetch qui nel service worker: niente CORS della pagina Google.
// Cache breve in memoria per query, niente richieste ripetute.
'use strict';

var cache = new Map();
var CACHE_MS = 10 * 60 * 1000;

function cached(key, load) {
  var hit = cache.get(key);
  if (hit && Date.now() - hit.ts < CACHE_MS) return Promise.resolve(hit.value);
  return load().then(function (value) {
    cache.set(key, { ts: Date.now(), value: value });
    if (cache.size > 40) cache.delete(cache.keys().next().value);
    return value;
  });
}

function fetchNews(q) {
  var url = 'https://news.google.com/rss/search?q=' + encodeURIComponent(q) +
    '&hl=it&gl=IT&ceid=IT:it';
  return fetch(url, { credentials: 'omit' }).then(function (r) {
    if (!r.ok) throw new Error('news ' + r.status);
    return r.text();
  });
}

function geocode(q) {
  var url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=' +
    encodeURIComponent(q);
  return fetch(url, { credentials: 'omit', headers: { 'Accept': 'application/json' } })
    .then(function (r) {
      if (!r.ok) throw new Error('geocode ' + r.status);
      return r.json();
    })
    .then(function (rows) {
      if (!rows || !rows.length) return null;
      var row = rows[0];
      return {
        lat: parseFloat(row.lat),
        lon: parseFloat(row.lon),
        name: row.display_name || q
      };
    });
}

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || typeof msg.query !== 'string') return false;
  var q = msg.query.trim().slice(0, 200);
  if (!q) { sendResponse({ ok: false }); return false; }
  var job = null;
  if (msg.type === 'syria-news') {
    job = cached('news:' + q.toLowerCase(), function () { return fetchNews(q); })
      .then(function (xml) { return { ok: true, xml: xml }; });
  } else if (msg.type === 'syria-geocode') {
    job = cached('geo:' + q.toLowerCase(), function () { return geocode(q); })
      .then(function (place) { return { ok: true, place: place }; });
  }
  if (!job) return false;
  job.then(sendResponse).catch(function () { sendResponse({ ok: false }); });
  return true; // risposta asincrona
});
