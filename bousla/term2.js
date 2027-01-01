/* بداية الفترة الدراسية الثانية للمتوسطة: تبقى الأسماء، وتُنقل درجات الفترة الأولى (التجريبية)
   وحضورها ومسودتها إلى أرشيف فلا تظهر في الثانية. لا يُمسح شيء: النسخة الأصلية في bousla_t1_<المفتاح>.
   تعمل مرة واحدة لكل فصل. رابع ابتدائي لا يُلمس. */
(function () {
  if (/[?&]s=(ar4|bio2|chm2)(&|$)/.test(location.search)) return;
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
  /* تنظيف ثانٍ: من بقيت عنده دروس من الفترة الأولى (تبويب قديم أو نسخة مستعادة) تُنقل إلى arch.ls1 ثم تُضاف دروس الثانية */
  var T1 = ["الإيمان بالقدر", "الحذر من الضلال في القدر", "الصبر", "استعمال (لَوْ) في الكلام", "نسبة النعم", "سب الدهر", "سب الريح", "السحر", "الواجب تجاه السحر والسحرة", "الكهانة والعرافة", "التنجيم", "أبراج الحظ", "الاستسقاء بالأنواء", "تفسير الآيات (1–5) من سورة الحجرات", "تفسير الآيات (6–10) من سورة الحجرات", "تفسير الآيات (11–14) من سورة الحجرات", "تفسير الآيات (1–8) من سورة الكهف", "تفسير الآيات (9–16) من سورة الكهف", "تفسير الآيات (17–20) من سورة الكهف", "تفسير الآيات (21–26) من سورة الكهف", "تفسير الآيات (27–29) من سورة الكهف", "تفسير الآيات (32–44) من سورة الكهف", "تفسير الآيات (60–64) من سورة الكهف", "تفسير الآيات (65–73) من سورة الكهف", "تفسير الآيات (74–82) من سورة الكهف", "تفسير الآيات (99–106) من سورة الكهف", "تفسير الآيات (107–110) من سورة الكهف", "إخلاص العمل لله", "التفكر في خلق الله", "استغلال أوقات الفراغ", "طريق الرضا", "حقوق الراعي والرعية", "حفظ اللسان", "اليسر والسماحة", "الصدقة", "التكافل الاجتماعي", "التواضع", "الاستقامة", "العفة", "الدلالة على الخير", "الإصلاح بين الناس", "أحكام الأطعمة والأشربة", "أنواع الأطعمة وأحكامها (1)", "أنواع الأطعمة وأحكامها (2)", "الذكاة", "شروط الذكاة وسننها ومكروهاتها", "الصيد", "التعامل مع الحيوان", "الضيافة", "آداب الطعام والشراب", "أحكام المضطر وحكم التداوي", "الأيمان", "الحنث في اليمين"];
  ["", "_c2", "_c3", "_c4", "_c5"].forEach(function (x) {
    var key = "is_g9_tracker_v1" + x, mark = "bousla_t2ls2_" + key;
    try {
      if (localStorage.getItem(mark)) return;
      var r = JSON.parse(localStorage.getItem(key) || "null");
      if (r && r.ls) {
        var isT1 = function (l) { return T1.indexOf(String(l.t || "").replace(/^[^:]*:\s*/, "")) > -1; };
        var out = r.ls.filter(isT1);
        if (out.length) { r.arch = r.arch || {}; r.arch.ls1 = (r.arch.ls1 || []).concat(out); r.ls = r.ls.filter(function (l) { return !isT1(l); }); r.reseed = 1; delete r.lsT; localStorage.setItem(key, JSON.stringify(r)); }
      }
      localStorage.setItem(mark, "1");
    } catch (_) {}
  });
  /* روابط عروض وفيديو دروس الفترة الأولى تخرج من المكتبة إلى arch.md1 (تُحفظ ولا تُمسح) */
  ["", "_c2", "_c3", "_c4", "_c5"].forEach(function (x) {
    var key = "is_g9_tracker_v1" + x, mark = "bousla_t2md_" + key;
    try {
      if (localStorage.getItem(mark)) return;
      var r = JSON.parse(localStorage.getItem(key) || "null");
      if (r && r.md) {
        var ids = ((r.arch && r.arch.ls1) || []).map(function (l) { return String(l.id); });
        var old = function (m) { return T1.indexOf(String(m.ln || "").replace(/^[^:]*:\s*/, "")) > -1 || (m.lid && ids.indexOf(String(m.lid)) > -1 && !(r.ls || []).some(function (l) { return String(l.id) == String(m.lid); })); };
        var out = r.md.filter(old);
        if (out.length) { r.arch = r.arch || {}; r.arch.md1 = (r.arch.md1 || []).concat(out); r.md = r.md.filter(function (m) { return !old(m); }); localStorage.setItem(key, JSON.stringify(r)); }
      }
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
