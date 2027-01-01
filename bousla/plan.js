/* توزيع المعلم للدروس على الأسابيع (سياسة واحدة لكل المواد): يُحفظ في جهازه، ويتبعه الجدول والاختبارات.
   من لم يغيّر شيئًا يبقى على ملفات التوزيع والاختبارات الأصلية.
   cfg: "ar4" لغتي الرابع، "f1" و"f2" الإسلامية للفترتين. */
window.PLAN = (function () {
  var SEC = ["القرآن", "التوحيد", "التفسير", "الحديث", "الفقه"];
  var C = {
    ar4: { tawzee: "tawzee-ar4-f2", bank: "bank-ar4-f2", weekly: "weekly-ar4-f2", last: 16 },
    bio2: { tawzee: "tawzee-bio2-f2-1448", bank: "bank-bio2-f2", weekly: "weekly-bio2-f2", last: 17, one: true },
    chm2: { tawzee: "tawzee-chm2-f2-1448", bank: "bank-chm2-f2", weekly: "weekly-chm2-f2", last: 17, one: true },
    f1: { tawzee: "tawzee-f1-1448", bank: "bank", weekly: "weekly", last: 17 },
    f2: { tawzee: "tawzee-f2-1448", bank: "bank-f2", weekly: "weekly-f2", last: 17 }
  };
  /* ما ليس درسًا (إجازة، مراجعة) يبقى في موضعه */
  var FIXED = /إجازة|مراجعة وتقويم|استكمال التقويم/;
  function key(cfg) { return "bousla_plan_" + cfg; }
  function get(cfg) {
    try { var p = JSON.parse(localStorage.getItem(key(cfg))); return p && typeof p === "object" && Object.keys(p).length ? p : null; } catch (e) { return null; }
  }
  function set(cfg, p) { if (p && Object.keys(p).length) localStorage.setItem(key(cfg), JSON.stringify(p)); else localStorage.removeItem(key(cfg)); }
  /* كل دروس التوزيع الأصلي: مفتاحه، ومجموعته (القسم أو المكوّن)، وأسبوعه الأصلي */
  function rows(D, cfg) {
    var a = [], seen = {};
    D.weeks.forEach(function (w) {
      if (w.week > C[cfg].last) return;
      if (cfg === "ar4" || C[cfg].one) (w.lessons || []).forEach(function (l) { a.push({ key: l.file || l.slides + "|" + w.week, label: l.title, group: l.unit, week: w.week, item: C[cfg].one ? Object.assign({ file: l.slides + ".json" }, l) : l }); });
      else (w.days || []).forEach(function (d, n) {
        if (FIXED.test(d.title)) return;
        var t = n + "|" + d.title;
        seen[t] = (seen[t] || 0) + 1;
        a.push({ key: t + "|" + w.week, label: d.title + (seen[t] > 1 ? " (تابع)" : ""), group: SEC[n], n: n, week: w.week, item: d });
      });
    });
    return a;
  }
  function apply(D, cfg) {
    var p = get(cfg);
    if (!p) return D;
    var R = rows(D, cfg);
    return Object.assign({}, D, { weeks: D.weeks.map(function (w) {
      if (w.week > C[cfg].last) return w;
      var here = R.filter(function (x) { return (p[x.key] || x.week) == w.week; });
      if (cfg === "ar4" || C[cfg].one) return Object.assign({}, w, { lessons: here.map(function (x) { return x.item; }) });
      if (!w.days) return w;
      var all = w.days.map(function (d, n) {
        var got = here.filter(function (x) { return x.n === n; }).map(function (x) { return x.item; });
        return got.length ? got : [FIXED.test(d.title) ? d : { day: d.day, subject: d.subject, title: "لا درس في توزيعك هذا الأسبوع" }];
      });
      return Object.assign({}, w, { all: all, days: all.map(function (l) { return l[0]; }) });
    }) });
  }
  function json(u) { return fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }
  /* ملف ورقة الدرس: بالعنوان، وإلا بالقسم والصفحة */
  function fileOf(I, x) {
    if (x.item.file) return x.item.file;
    var d = x.item, p = d.book && d.book.start;
    var m = I.filter(function (l) { return l.title === d.title; })[0] ||
      (p && (I.filter(function (l) { return l.unit === x.group && l.page === p; })[0] || I.filter(function (l) { return l.unit === x.group && l.page <= p && p <= l.end; })[0]));
    return m ? m.file : null;
  }
  /* دروس كل اختبار قبل التغيير وبعده */
  function load(cfg) {
    var c = C[cfg];
    return Promise.all([json("../manhaj/" + c.tawzee + ".json"), json("../manhaj/" + c.bank + "/index.json")]).then(function (r) {
      var R = rows(r[0], cfg), I = r[1], p = get(cfg) || {};
      return function (id, mine) {
        var from = id === "p2" ? 9 : 1, to = id === "p1" ? 8 : c.last, out = [];
        if (id.charAt(0) === "w") from = to = +id.slice(1);
        R.map(function (x, i) { return { x: x, w: (mine && p[x.key]) || x.week, i: i }; })
          .filter(function (y) { return y.w >= from && y.w <= to; })
          .sort(function (a, b) { return a.w - b.w || a.i - b.i; })
          .forEach(function (y) { var f = fileOf(I, y.x); if (f && out.indexOf(f) < 0) out.push(f); });
        return out;
      };
    });
  }
  function title(id) { return id === "p1" ? "اختبار الفترة الأولى" : id === "p2" ? "اختبار الفترة الثانية" : "الأسبوع " + +id.slice(1); }
  function same(a, b) { return a.slice().sort().join() === b.slice().sort().join(); }
  /* فهرس الاختبارات: ما لم تتغير دروسه يبقى ملفه الأصلي، وما تغيّر يُركَّب، وما فرغ يُحذف */
  function index(cfg) {
    var c = C[cfg];
    return Promise.all([load(cfg), json("../manhaj/" + c.weekly + "/index.json")]).then(function (r) {
      var les = r[0], orig = r[1], ids = [];
      for (var i = 1; i <= c.last; i++) ids.push("w" + ("0" + i).slice(-2));
      return ids.concat(["p1", "p2"]).map(function (id) {
        var o = orig.filter(function (x) { return x.file === id + ".json"; })[0], now = les(id, true);
        if (same(les(id, false), now)) return o || null;
        return now.length ? { file: "plan:" + cfg + ":" + id, title: title(id), kind: id.charAt(0) === "w" ? "weekly" : "exam" } : null;
      }).filter(Boolean);
    });
  }
  /* يركّب الاختبار من أسئلة دروسه بالتناوب */
  function test(file) {
    var s = file.split(":"), cfg = s[1], id = s[2], exam = id.charAt(0) === "p";
    return load(cfg).then(function (les) { return Promise.all(les(id, true).map(function (f) { return json("../manhaj/" + C[cfg].bank + "/" + f); })); }).then(function (B) {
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
              var o = b.objectives.filter(function (o) { return o.id === q.obj; })[0] || {};
              seen[k] = "o" + (objs.length + 1);
              objs.push({ id: seen[k], unit: b.unit, domain: o.domain, level: o.level, text: o.text });
            }
            qs.push(Object.assign({}, q, { id: "q" + (qs.length + 1), obj: seen[k], unit: b.unit, lesson: b.title }));
          });
        }
      });
      return { id: id, kind: exam ? "exam" : "weekly", title: title(id), status: "مسودة تنتظر مراجعة المعلم",
        sections: B.map(function (b) { return { unit: b.unit, lesson: b.title, pages: (b.book || {}).pages }; }), objectives: objs, questions: qs };
    });
  }
  return { get: get, set: set, rows: rows, apply: apply, index: index, test: test, last: function (cfg) { return C[cfg].last; } };
})();
