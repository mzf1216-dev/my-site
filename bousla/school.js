/* اسم المدرسة: يكتبه المعلم مرة واحدة (يُحفظ في متصفحه)، وتسبقه المرحلة تلقائيًا حسب القسم الذي دخل منه */
(function () {
  var AR4 = !!window.AR4, KEY = AR4 ? "bousla_school_ar4" : "bousla_school", STAGE = AR4 ? "ابتدائية" : "متوسطة";
  var clean = function (v) { return String(v || "").replace(/[<>"'&`\\]/g, "").slice(0, 60); };
  function get() {
    var o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (_) {}
    return { s: o.s == null ? STAGE : clean(o.s), n: clean(o.n) };
  }
  function full() { var o = get(); return o.n.trim() ? (o.s.trim() + " " + o.n.trim()).trim() : ""; }
  var st = document.createElement("style");
  function paint() {
    var f = full();
    st.textContent = ".schbox{margin:10px 0;text-align:right}.schbox b{display:block;margin-bottom:4px}.schbox div{display:flex;gap:6px}.schbox input{min-width:0;box-sizing:border-box}.schbox .schs{width:104px;text-align:center}.schbox .schn{flex:1}"
      + "@media print{.schbox{display:none!important}" + (f ? 'body::before{content:"' + f + '";display:block;text-align:center;font-weight:700;font-size:16px;margin:0 0 8px}' : "") + "}";
  }
  function fill(el) {
    var o = get();
    el.innerHTML = '<b>🏫 المدرسة</b><div><input type="text" class="field schs" maxlength="30" aria-label="المرحلة"><input type="text" class="field schn" maxlength="60" placeholder="اكتب اسم المدرسة" aria-label="اسم المدرسة"></div>';
    var s = el.querySelector(".schs"), n = el.querySelector(".schn");
    s.value = o.s; n.value = o.n;
    el.oninput = function (e) {
      e.stopPropagation();
      try { localStorage.setItem(KEY, JSON.stringify({ s: clean(s.value), n: clean(n.value) })); } catch (_) {}
      paint();
      [].forEach.call(document.querySelectorAll(".schbox"), function (x) {
        if (x !== el && x.firstChild) { x.querySelector(".schs").value = s.value; x.querySelector(".schn").value = n.value; }
      });
    };
  }
  function scan() { [].forEach.call(document.querySelectorAll(".schbox:empty"), fill); }
  window.SCHOOL = { full: full };
  document.head.appendChild(st); paint();
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () {
    /* سجل المتابعة: سجل الدرجات، والتحليل والرسم البياني، والتقارير، والخطة العلاجية */
    ["log", "an", "rp", "plan"].forEach(function (id) { var sec = document.getElementById(id); if (sec && !sec.querySelector(".schbox")) sec.insertAdjacentHTML("afterbegin", '<div class="schbox"></div>'); });
    scan();
  });
})();
