/* من فتح الصفحة من «لوحة المعلم» يرجعه زر «عودة» إليها، وغيره يبقى رجوعه كما كان */
(function () {
  var p = location.pathname, k = "bousla_from", s = /[?&]from=sijil(&|$)/.test(location.search), r = "";
  try { r = new URL(document.referrer).pathname; } catch (e) {}
  /* التنقل داخل الصفحة نفسها (مثل دروس الورشة) يحفظ وجهة الرجوع */
  try { if (s) sessionStorage.setItem(k, p); else s = r === p && sessionStorage.getItem(k) === p; } catch (e) {}
  if (!s) return;
  var a = document.querySelector("#back,#home,a.homeback"), m;
  if (a) {
    if (a.id === "back") a.textContent = "‹ لوحة المعلم";
    else {
      /* الزر نفسه الذي في اللوحة: «عودة» مكتوبة، وألوانه تنعكس مع الوضع */
      a.lastElementChild.textContent = "عودة"; a.setAttribute("aria-label", "عودة للوحة المعلم"); a.classList.add("fpb");
      var day = "background:#2a4170!important;color:#fff9f0!important;-webkit-text-fill-color:#fff9f0;border:2px solid #ffe6c2!important",
        night = "background:#ffe6c2!important;color:#2a4170!important;-webkit-text-fill-color:#2a4170;border:2px solid #2a4170!important";
      var st = document.createElement("style");
      st.textContent = "html body a.homeback.fpb.fpb{position:fixed!important;right:16px!important;left:auto!important;top:auto!important;bottom:calc(16px + env(safe-area-inset-bottom,0px))!important;z-index:60;display:flex!important;flex-direction:row;align-items:center;justify-content:center;width:auto!important;min-width:112px;height:56px!important;padding:0 32px!important;border-radius:999px!important;box-shadow:none!important;font:800 1.25rem var(--font,Tajawal),sans-serif!important;text-decoration:none;" + day + "}"
        + "html body a.homeback.fpb.fpb>.bkc{display:none!important}html body a.homeback.fpb.fpb>span:not(.bkc){display:inline!important;position:static!important;width:auto!important;height:auto!important;clip-path:none!important;overflow:visible!important}"
        + 'html[data-theme="dark"] body a.homeback.fpb.fpb{' + night + '}@media (prefers-color-scheme:dark){html:not([data-theme="light"]) body a.homeback.fpb.fpb{' + night + "}}";
      document.head.appendChild(st);
    }
  } else {
    m = document.querySelector("main"); a = document.createElement("a"); a.className = "b"; a.style.textDecoration = "none"; a.textContent = "‹ لوحة المعلم"; m.insertBefore(a, m.firstChild);
  }
  var sm = location.search.match(/[?&]s=(ar4|bio2|chm2)(&|$)/);
  a.href = "../sijil/" + (sm ? "?s=" + sm[1] : "") + (/\/awraq\//.test(p) ? "#trk" : "");
})();
