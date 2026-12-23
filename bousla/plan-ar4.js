/* توزيع المعلم لدروس «لغتي» على الأسابيع: يُحفظ في جهازه، ويتبعه الجدول والاختبارات.
   من لم يغيّر شيئًا يبقى على ملفات التوزيع والاختبارات الأصلية. */
window.ARPLAN = (function () {
  var KEY = "bousla_plan_ar4", LAST = 16;
  function get() {
    try { var p = JSON.parse(localStorage.getItem(KEY)); return p && typeof p === "object" && Object.keys(p).length ? p : null; } catch (e) { return null; }
  }
  function set(p) { if (p && Object.keys(p).length) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY); }
  /* دروس التوزيع الأصلي بترتيبها، ولكل درس أسبوعه الأصلي */
  function all(D) { var a = []; D.weeks.forEach(function (w) { (w.lessons || []).forEach(function (l) { a.push({ l: l, w: w.week }); }); }); return a; }
  function apply(D, p) {
    if (!p) return D;
    var a = all(D);
    return Object.assign({}, D, { weeks: D.weeks.map(function (w) {
      return w.week > LAST ? w : Object.assign({}, w, { lessons: a.filter(function (x) { return (p[x.l.file] || x.w) == w.week; }).map(function (x) { return x.l; }) });
    }) });
  }
  function json(u) { return fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }
  function weeks() { return json("../manhaj/tawzee-ar4-f2.json").then(function (D) { return apply(D, get()).weeks.filter(function (w) { return w.week <= LAST; }); }); }
  function files(W, id) {
    var from = id === "p2" ? 9 : 1, to = id === "p1" ? 8 : LAST;
    if (id.charAt(0) === "w") from = to = +id.slice(1);
    var out = []; W.forEach(function (w) { if (w.week >= from && w.week <= to) w.lessons.forEach(function (l) { out.push(l.file); }); });
    return out;
  }
  function title(id) { return id === "p1" ? "اختبار الفترة الأولى" : id === "p2" ? "اختبار الفترة الثانية" : "الأسبوع " + +id.slice(1); }
  /* فهرس الاختبارات حسب توزيع المعلم؛ الأسبوع الذي لا دروس فيه لا اختبار له */
  function index() {
    return weeks().then(function (W) {
      return W.map(function (w) { return "w" + ("0" + w.week).slice(-2); }).concat(["p1", "p2"]).filter(function (id) { return files(W, id).length; })
        .map(function (id) { return { file: "plan:" + id, title: title(id), kind: id.charAt(0) === "w" ? "weekly" : "exam" }; });
    });
  }
  /* يركّب الاختبار من أسئلة دروسه بالتناوب */
  function test(file) {
    var id = file.slice(5), exam = id.charAt(0) === "p";
    return weeks().then(function (W) { return Promise.all(files(W, id).map(function (f) { return json("../manhaj/bank-ar4-f2/" + f); })); }).then(function (B) {
      var objs = [], seen = {}, qs = [];
      [["mcq", exam ? 26 : 6], ["text", exam ? 4 : 2]].forEach(function (t) {
        var pools = B.map(function (b) { return b.questions.filter(function (q) { return q.t === t[0]; }).map(function (q) { return [b, q]; }); }), got = 0, more = true;
        for (var i = 0; got < t[1] && more; i++) {
          more = false;
          pools.forEach(function (p) {
            if (p.length <= i || got >= t[1]) return;
            more = true; got++;
            var b = p[i][0], q = p[i][1], k = b.id + q.obj;
            if (!seen[k]) {
              var o = b.objectives.filter(function (o) { return o.id === q.obj; })[0];
              seen[k] = "o" + (objs.length + 1);
              objs.push({ id: seen[k], unit: b.unit, domain: o.domain, level: o.level, text: o.text });
            }
            qs.push(Object.assign({}, q, { id: "q" + (qs.length + 1), obj: seen[k], unit: b.unit, lesson: b.title }));
          });
        }
      });
      return { id: id, kind: exam ? "exam" : "weekly", title: title(id), status: "مسودة تنتظر مراجعة المعلم",
        sections: B.map(function (b) { return { unit: b.unit, lesson: b.title, pages: b.book.pages }; }), objectives: objs, questions: qs };
    });
  }
  return { get: get, set: set, all: all, apply: apply, index: index, test: test, LAST: LAST };
})();
