/* بوصلة: عمل دون إنترنت. الشبكة أولًا (لتبقى النسخة حديثة)، ثم المحفوظ عند انقطاع الاتصال. */
var CACHE = "bousla-v1";
var CORE = ["./", "sijil/", "jadwal/", "awraq/", "waraqa/", "tokens.css", "components.css", "theme.js", "school.js","contrast.js","term2.js","sijil/students.js", "logo.svg", "manifest.webmanifest", "icons/icon-192.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match("./"); });
  }));
});
