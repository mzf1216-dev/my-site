/* بداية الفترة الدراسية الثانية للمتوسطة: تبقى الأسماء، وتُنقل درجات الفترة الأولى (التجريبية)
   وحضورها ومسودتها إلى أرشيف فلا تظهر في الثانية. لا يُمسح شيء: النسخة الأصلية في bousla_t1_<المفتاح>.
   تعمل مرة واحدة لكل فصل. رابع ابتدائي لا يُلمس. */
(function () {
  if (/[?&]s=ar4(&|$)/.test(location.search)) return;
  /* «المنهج والدروس»: دروس الفترة الأولى تُحفظ جانبًا (arch.ls1) لتحل محلها دروس الثانية */
  ["", "_c2", "_c3", "_c4", "_c5"].forEach(function (x) {
    var key = "is_g9_tracker_v1" + x, mark = "bousla_t2ls_" + key;
    try {
      if (localStorage.getItem(mark)) return;
      var r = JSON.parse(localStorage.getItem(key) || "null");
      if (r && r.ls && r.ls.length) { r.arch = r.arch || {}; r.arch.ls1 = r.ls; r.ls = []; delete r.lsT; localStorage.setItem(key, JSON.stringify(r)); }
      localStorage.setItem(mark, "1");
    } catch (_) {}
  });
  /* الفترة الدراسية الأولى مقفلة: شاشة «اختر بياناتك» تبدأ على الثانية، الفترة الأولى منها */
  try {
    var g = JSON.parse(localStorage.getItem("bousla_gate_last") || "{}") || {};
    if (g.s !== "الثانية") { g.s = "الثانية"; g.p = "1"; g.e = "c"; localStorage.setItem("bousla_gate_last", JSON.stringify(g)); }
  } catch (_) {}
  var KEYS = ["is_g9_tracker_v1", "is_g9_tracker_v1_c2", "is_g9_tracker_v1_c3", "is_g9_tracker_v1_c4", "is_g9_tracker_v1_c5"];
  KEYS.forEach(function (k) {
    try {
      var mark = "bousla_t2_" + k;
      if (localStorage.getItem(mark)) return;
      var raw = localStorage.getItem(k), S = raw && JSON.parse(raw);
      if (!S || !Array.isArray(S.st)) return;
      var sem = String(S.sem || "");
      if (/ثاني|2|٢/.test(sem)) { localStorage.setItem(mark, "1"); return; }
      var dk = "bousla_draft_" + k, draft = localStorage.getItem(dk);
      localStorage.setItem("bousla_t1_" + k, raw);
      if (draft) localStorage.setItem("bousla_t1_" + dk, draft);
      var copy = function (v) { return JSON.parse(JSON.stringify(v)); };
      S.arch = S.arch || {};
      S.arch["1"] = { at: Date.now(), max: copy(S.max || {}), lv: copy(S.lv || []),
        st: S.st.map(function (x) { return { id: x.id, name: x.name, ps: copy(x.ps || { "1": x.s || {}, "2": {} }) }; }) };
      var empty = function (x) { x.ps = { "1": {}, "2": {} }; delete x.s; };
      S.st.forEach(empty);
      (S.del || []).forEach(function (d) { if (d.st) empty(d.st); });
      S.att = []; S.cs = [];
      S.sem = "الثانية"; S.cp = "1"; delete S.per;
      localStorage.setItem(k, JSON.stringify(S));
      localStorage.removeItem(dk);
      localStorage.setItem(mark, "1");
    } catch (_) {}
  });
})();
