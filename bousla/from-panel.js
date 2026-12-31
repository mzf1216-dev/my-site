/* من فتح الصفحة من «لوحة المعلم» يرجعه زر «عودة» إليها، وغيره يبقى رجوعه كما كان */
(function () {
  var p = location.pathname, k = "bousla_from", s = /[?&]from=sijil(&|$)/.test(location.search), r = "";
  try { r = new URL(document.referrer).pathname; } catch (e) {}
  /* التنقل داخل الصفحة نفسها (مثل دروس الورشة) يحفظ وجهة الرجوع */
  try { if (s) sessionStorage.setItem(k, p); else s = r === p && sessionStorage.getItem(k) === p; } catch (e) {}
  if (!s) return;
  var a = document.querySelector("#back,#home,a.homeback"), m;
  if (a) {
    if (a.id === "back") a.textContent = "‹ لوحة المعلم"; else a.lastElementChild.textContent = "عودة للوحة المعلم";
  } else {
    m = document.querySelector("main"); a = document.createElement("a"); a.className = "b"; a.style.textDecoration = "none"; a.textContent = "‹ لوحة المعلم"; m.insertBefore(a, m.firstChild);
  }
  a.href = "../sijil/" + (/[?&]s=ar4(&|$)/.test(location.search) ? "?s=ar4" : "");
})();
