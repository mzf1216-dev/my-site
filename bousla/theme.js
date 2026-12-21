/* بوصلة: تبديل الوضع الفاتح والداكن. يُحفظ الاختيار في هذا الجهاز فقط. */
(function () {
  var K = "bousla_theme", root = document.documentElement;
  try { var saved = localStorage.getItem(K); if (saved === "dark" || saved === "light") root.setAttribute("data-theme", saved); } catch (e) {}
  function current() {
    return root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
  }
  function paint(b) {
    var dark = current() === "dark";
    b.textContent = dark ? "☀" : "☾";
    b.setAttribute("aria-label", dark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن");
    b.title = b.getAttribute("aria-label");
  }
  function init() {
    var b = document.createElement("button");
    b.type = "button"; b.className = "theme-toggle"; paint(b);
    b.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(K, next); } catch (e) {}
      paint(b);
    });
    document.body.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* بوصلة: التثبيت كتطبيق متوقف مؤقتًا (PWA_ON=false) حتى تكتمل المرحلة المتوسطة.
   الملفات (manifest.webmanifest, sw.js, icons/) محفوظة؛ لإعادة التفعيل: PWA_ON=true وإعادة وسوم الرأس. */
(function () {
  var PWA_ON = false;
  if (PWA_ON || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () {});
  if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (k.indexOf("bousla-") === 0) caches.delete(k); }); }).catch(function () {});
})();
