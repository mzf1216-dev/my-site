/* اسم المدرسة: يكتبه المعلم مرة واحدة عند الدخول (يُحفظ في متصفحه) ويظهر تلقائيًا في بقية الصفحات */
(function () {
  var AR4 = !!window.AR4, KEY = AR4 ? "bousla_school_ar4" : "bousla_school", STAGE = AR4 ? "ابتدائية" : "متوسطة";
  var clean = function (v) { return String(v || "").replace(/[<>"'&`\\]/g, "").slice(0, 60); };
  function full() {
    var o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (_) {}
    var n = clean(o.n).trim();
    return !n || /مدرسة|ابتدائية|متوسطة|ثانوية|مجمع/.test(n) ? n : STAGE + " " + n;
  }
  /* الاسم يُعرض كما كتبه المعلم عند الدخول: للقراءة فقط، وتعديله من صفحة الدخول */
  var FONT = "'Aref Ruqaa','El Messiri',serif";
  var ln = document.createElement("link"); ln.rel = "stylesheet";
  ln.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&display=swap";
  var st = document.createElement("style");
  function paint() {
    var f = full();
    st.textContent = ".schbox{margin:8px 0;text-align:center}.schbox span{display:inline-block;max-width:100%;box-sizing:border-box;padding:2px 20px;border:2px solid #cb6e47;border-radius:999px;background:#FFF3E0!important;color:#2a4170!important;font:700 1.15rem/1.9 " + FONT + "}.schbox span:empty{display:none}"
      + "@media print{.schbox{display:none!important}" + (f ? 'body::before{content:"' + f + '";display:block;text-align:center;font:700 18px ' + FONT + ';margin:0 0 8px}' : "") + "}";
  }
  function fill(el) {
    el.innerHTML = "<span></span>";
    el.firstChild.textContent = full();
  }
  /* بعد تعديل الاسم: من تبويب آخر، أو بالرجوع إلى صفحة محفوظة */
  function refresh() { paint(); [].forEach.call(document.querySelectorAll(".schbox"), fill); }
  window.addEventListener("storage", refresh); window.addEventListener("pageshow", refresh);
  function scan() { [].forEach.call(document.querySelectorAll(".schbox:empty"), fill); }
  window.SCHOOL = { full: full };
  document.head.appendChild(ln); document.head.appendChild(st); paint();
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () {
    /* سجل المتابعة: سجل الدرجات، والتحليل والرسم البياني، والتقارير، والخطة العلاجية */
    ["log", "an", "rp", "plan"].forEach(function (id) { var sec = document.getElementById(id); if (sec && !sec.querySelector(".schbox")) sec.insertAdjacentHTML("afterbegin", '<div class="schbox"></div>'); });
    scan();
  });
})();
