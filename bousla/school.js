/* اسم المدرسة: يكتبه المعلم مرة واحدة عند الدخول (يُحفظ في متصفحه) ويظهر تلقائيًا في بقية الصفحات */
(function () {
  var AR4 = !!window.AR4, KEY = AR4 ? "bousla_school_ar4" : "bousla_school", STAGE = AR4 ? "ابتدائية" : window.SEC ? "ثانوية" : "متوسطة";
  var clean = function (v) { return String(v || "").replace(/[<>"'&`\\]/g, "").slice(0, 60); };
  function full() {
    var o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (_) {}
    var n = clean(o.n).trim();
    return !n || /مدرسة|ابتدائية|متوسطة|ثانوية|مجمع/.test(n) ? n : (/\/thanawi\//.test(location.pathname) ? "ثانوية" : STAGE) + " " + n;
  }
  /* اسم المعلم كما سجّله في لوحة المعلّم: يُذيَّل به كل ما يُطبع أو يُصدَّر */
  function teacher() {
    var n = "", g = "";
    try { n = clean(localStorage.getItem("bousla_tname")).trim(); g = localStorage.getItem("bousla_tgender"); } catch (_) {}
    return n ? (g === "f" ? "المعلمة: " : g === "m" ? "المعلم: " : "المعلم/ة: ") + n : "";
  }
  /* اسم مدير المدرسة: يكتبه المعلم مرة واحدة. المفتاح ينتهي بـ _ar4 ليبقى واحدًا في كل المواد */
  function principal() { try { return clean(localStorage.getItem("bousla_mgr_ar4")).trim(); } catch (_) { return ""; } }
  /* الاسم يُعرض كما كتبه المعلم عند الدخول: للقراءة فقط، وتعديله من صفحة الدخول */
  var FONT = "'Aref Ruqaa','El Messiri',serif";
  var ln = document.createElement("link"); ln.rel = "stylesheet";
  ln.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&display=swap";
  var st = document.createElement("style");
  function paint() {
    var f = full(), t = teacher();
    st.textContent = ".schbox{margin:8px 0;text-align:center}.schbox span{display:inline-block;max-width:100%;box-sizing:border-box;padding:2px 24px;border:2px solid #2a4170;border-radius:999px;background:#fff3e0!important;color:#2a4170!important;font:700 1.125rem/1.9 " + FONT + "}.schbox span:empty{display:none}"
      + "#schph,#schpf{display:none}@media print{.schbox{display:none!important}"
      + "html body main>#schph#schph{display:" + (f ? "block" : "none") + "!important;text-align:center;font:700 18px " + FONT + ";color:#111;margin:0 0 8px}"
      + "html body main>#schpf#schpf{display:" + (t || principal() ? "flex" : "none") + "!important;justify-content:space-between;align-items:baseline;gap:24px;width:100%;box-sizing:border-box;padding:0 24px;font:700 16px " + FONT + ";color:#111;margin:16px 0 0;break-inside:avoid}}";
    var m = principal(); line("schph", f, true); line("schpf", "", false); sign(t, m ? "مدير المدرسة: " + m : "");
  }
  /* سطر الطباعة: المدرسة أعلى الصفحة، واسم المعلم أسفلها */
  function line(id, text, first) {
    var m = document.querySelector("main"); if (!m) return;
    var el = document.getElementById(id) || document.createElement("div");
    el.id = id; el.textContent = text;
    if (first ? m.firstChild !== el : m.lastChild !== el) m.insertBefore(el, first ? m.firstChild : null);
  }
  /* ذيل المطبوع: المعلم أقصى اليمين، والمدير أقصى اليسار، على سطر واحد */
  function sign(t, m) {
    var el = document.getElementById("schpf"); if (!el) return;
    el.textContent = "";
    [t, m].forEach(function (x) { var s = document.createElement("span"); s.textContent = x; el.appendChild(s); });
  }
  function fill(el) {
    el.innerHTML = "<span></span>";
    el.firstChild.textContent = full();
  }
  /* بعد تعديل الاسم: من تبويب آخر، أو بالرجوع إلى صفحة محفوظة */
  function refresh() { paint(); [].forEach.call(document.querySelectorAll(".schbox"), fill); }
  window.addEventListener("storage", refresh); window.addEventListener("pageshow", refresh); window.addEventListener("beforeprint", paint);
  function scan() { [].forEach.call(document.querySelectorAll(".schbox:empty"), fill); }
  window.SCHOOL = { full: full, teacher: teacher, principal: principal, refresh: refresh };
  document.head.appendChild(ln); document.head.appendChild(st); paint();
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () {
    paint();
    /* لوحة المعلّم: سجل الدرجات، والتحليل والرسم البياني، والتقارير، والخطة العلاجية */
    ["log", "an", "rp", "plan"].forEach(function (id) { var sec = document.getElementById(id); if (sec && !sec.querySelector(".schbox")) sec.insertAdjacentHTML("afterbegin", '<div class="schbox"></div>'); });
    scan();
  });
})();
