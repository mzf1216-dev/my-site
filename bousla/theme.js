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

/* بوصلة: تسجيل عامل الخدمة ليعمل الموقع دون إنترنت بعد أول زيارة */
(function () {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  var cs = document.currentScript, base = cs && cs.src ? cs.src.replace(/theme\.js.*$/, "") : null;
  if (!base) return;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register(base + "sw.js", { scope: base }).catch(function () {});
  });
})();
