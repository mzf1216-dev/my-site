/* بيانات الطلاب: رقم ثابت لكل طالب (مسلسل على فصول المعلم كلها من 001)، وبطاقة لكل طالب،
   ونقله من فصل إلى فصل ومعه درجاته وغيابه وخطته العلاجية ومسودته. كل شيء في متصفح المعلم. */
(function () {
  var B = window.BOUSLA_SIJIL, nav = document.getElementById("nav");
  if (!B || !nav) return;
  var AR4 = !!window.AR4, SEQ = "bousla_seq", FLASH = "bousla_students_msg";
  var ALL = [1, 2, 3, 4, 5].map(function (i) { return G + " " + i; });
  function keyOf(c) { var i = ALL.indexOf(c); return "is_g9_tracker_v1" + (i > 0 ? "_c" + (i + 1) : ""); }
  function mine() {
    try { var m = JSON.parse(localStorage.getItem(AR4 ? "bousla_my_cls_ar4" : "bousla_my_cls")), r = ALL.filter(function (c) { return m.indexOf(c) > -1; }); if (r.length) return r; } catch (_) {}
    return ALL;
  }
  function read(k) { try { var r = JSON.parse(localStorage.getItem(k)); return r && Array.isArray(r.st) ? r : null; } catch (_) { return null; } }
  function current() { return B.cls() === "الكل" ? "" : B.cls(); }
  /* الشعبة المفتوحة تُعدَّل في الذاكرة ثم تُحفظ، وغيرها في التخزين مباشرة */
  function rec(c) { return c === current() ? B.state() : read(keyOf(c)); }
  function pad(n) { return ("00" + n).slice(-3); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function byName(a, b) { return String(a.name).localeCompare(String(b.name), "ar"); }
  function nk(x) { return String(x).replace(/[ً-ٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").split(/\s+/).filter(function (w) { return w && w !== "بن" && w !== "ابن"; }).join(" "); }

  /* يعطي كل طالب بلا رقم رقمًا لا يتكرر ولا يتغير بعدها */
  function number() {
    var max = +localStorage.getItem(SEQ) || 0, used = {};
    ALL.forEach(function (c) {
      var r = rec(c); if (!r) return;
      r.st.concat((r.del || []).map(function (d) { return d.st; })).forEach(function (s) { if (s && s.no) max = Math.max(max, +s.no); });
    });
    ALL.forEach(function (c) {
      var r = rec(c); if (!r) return;
      var changed = false;
      r.st.slice().sort(byName).forEach(function (s) {
        if (s.ex) return;
        if (!s.no || used[s.no]) { s.no = ++max; changed = true; }
        used[s.no] = 1;
      });
      if (!changed) return;
      if (c === current()) B.commit(); else localStorage.setItem(keyOf(c), JSON.stringify(r));
    });
    localStorage.setItem(SEQ, String(max));
  }

  function move(id, from, to) {
    B.commit();
    var src = read(keyOf(from)), dst = read(keyOf(to));
    if (!src) return "تعذّرت قراءة الشعبة.";
    var st = src.st.filter(function (s) { return String(s.id) === String(id); })[0];
    if (!st) return "لم يعد الطالب في " + from + ".";
    if (!dst) { dst = JSON.parse(JSON.stringify(src)); dst.st = []; dst.att = []; dst.cs = []; dst.del = []; dst.arch = {}; dst.sel = 0; }
    dst.st = dst.st.filter(function (s) { return !s.ex; });
    var nid = st.id;
    while (dst.st.some(function (s) { return String(s.id) === String(nid); })) nid = +nid + 1;
    var take = function (list) { return (list || []).filter(function (x) { return String(x.sid) === String(st.id); }); };
    var drop = function (list) { return (list || []).filter(function (x) { return String(x.sid) !== String(st.id); }); };
    var withId = function (list) { return take(list).map(function (x) { var y = JSON.parse(JSON.stringify(x)); y.sid = nid; return y; }); };
    dst.att = (dst.att || []).concat(withId(src.att));
    dst.cs = (dst.cs || []).concat(withId(src.cs));
    var copy = JSON.parse(JSON.stringify(st)); copy.id = nid; dst.st.push(copy);
    src.att = drop(src.att); src.cs = drop(src.cs);
    src.st = src.st.filter(function (s) { return s !== st; });
    if (String(src.sel) === String(st.id)) src.sel = src.st.length ? src.st[0].id : 0;
    if (!dst.sel) dst.sel = nid;
    var dk = "bousla_draft_", ds = {}, dd = {};
    try { ds = JSON.parse(localStorage.getItem(dk + keyOf(from))) || {}; } catch (_) {}
    try { dd = JSON.parse(localStorage.getItem(dk + keyOf(to))) || {}; } catch (_) {}
    try {
      /* الهدف أولًا: لو تعذّر الحفظ لا يضيع الطالب من فصله */
      localStorage.setItem(keyOf(to), JSON.stringify(dst));
      localStorage.setItem(keyOf(from), JSON.stringify(src));
      if (ds[st.id]) { dd[nid] = ds[st.id]; delete ds[st.id]; localStorage.setItem(dk + keyOf(to), JSON.stringify(dd)); localStorage.setItem(dk + keyOf(from), JSON.stringify(ds)); }
    } catch (_) { return "تعذّر الحفظ."; }
    sessionStorage.setItem(FLASH, JSON.stringify({ c: to, m: "✓ نُقل " + st.name + " (" + pad(st.no) + ") من " + from + " إلى " + to + " ومعه درجاته وغيابه." }));
    location.reload(); /* لتقرأ الصفحة الشعب من جديد */
    return "";
  }

  /* ---------- الواجهة ---------- */
  var css = document.createElement("style");
  css.textContent = "#nav .stbtn{grid-column:1/-1;flex:1 0 100%;width:100%;font-size:17px;font-weight:800}"
    + "#nav .btn.stbtn::before{width:30px;height:30px}"
    + "body.allmode #nav .stbtn{display:none}"
    + "#stp{position:fixed;inset:0;z-index:60;overflow:auto;background:var(--bg);color:var(--tx);padding:14px 12px 90px;text-align:right}"
    + "#stp .in{max-width:640px;margin:0 auto}#stp h2{margin:4px 0 12px;text-align:center}"
    + "#stp .chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:14px}"
    + "#stp button{font:inherit;font-weight:800;border-radius:12px;border:2px solid #2a4170;padding:9px 16px;background:var(--card);color:var(--tx);cursor:pointer}"
    + "#stp button[aria-pressed=true],#stp .go{background:#2a4170;color:#fff9f0}#stp button:disabled{opacity:.4;cursor:not-allowed}"
    + "#stp .row1{display:flex;gap:12px;align-items:center;width:100%;margin:0 0 8px;text-align:right}"
    + (window.AR4 ? "#stp .no{flex:none;min-width:60px;font-size:20px;line-height:1.7;text-align:center;border-radius:14px;background:#2a4170;color:#fff9f0;padding:4px 10px;font-variant-numeric:tabular-nums}" : "#stp .no{flex:none;min-width:60px;font-size:20px;text-align:center}")
    + "#stp .msg{border:2px solid #2a4170;border-radius:12px;padding:10px;margin:0 0 12px;font-weight:800;text-align:center}"
    + "#stp .card1{border:2px solid #2a4170;border-radius:16px;padding:18px;text-align:center}#stp .card1 h3{margin:10px 0 4px;font-size:24px}"
    + "#stp select{font:inherit;padding:8px;border-radius:10px;margin:0 8px}"
    + "#stp .when{border:2px solid #2a4170;border-radius:12px;padding:10px 14px;margin:0 0 14px;background:var(--card)}#stp .when summary{cursor:pointer;font-weight:800;font-size:17px}#stp .when ul{margin:8px 0 0;padding-inline-start:20px;font-weight:700;line-height:2}"
    + "@media print{#stp{display:none}}";
  document.head.appendChild(css);

  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "btn stbtn"; btn.id = "stBtn"; btn.textContent = "بيانات الطلاب";
  nav.appendChild(btn);

  var pane = null, cls = "", sid = null, editing = false, note = "";
  function close() { if (pane) pane.remove(); pane = null; }
  function open() {
    B.commit(); number();
    if (!pane) { pane = document.createElement("div"); pane.id = "stp"; pane.setAttribute("role", "dialog"); pane.setAttribute("aria-label", "بيانات الطلاب"); document.body.appendChild(pane); pane.addEventListener("click", click); }
    draw();
  }
  function draw() {
    var my = mine();
    var h = '<div class="in"><h2>بيانات الطلاب</h2>' + (note ? '<div class="msg" role="status">' + esc(note) + "</div>" : "");
    h += '<details class="when"><summary>ⓘ متى يُنقل الطالب؟</summary><ul><li>بعد قرار من إدارة المدرسة فقط.</li><li>لا يملك المعلم نقله من نفسه.</li><li>عند النقل تنتقل معه درجاته وغيابه.</li></ul></details>';
    var r = cls && rec(cls), list = r ? r.st.filter(function (s) { return !s.ex; }).sort(byName) : [];
    var st = sid != null && list.filter(function (s) { return String(s.id) === String(sid); })[0];
    if (st) {
      h += '<div class="card1"><span class="no">' + pad(st.no) + "</span><h3>" + esc(st.name) + "</h3><p>" + esc(cls) + "</p>";
      var others = my.filter(function (c) { return c !== cls; });
      if (!editing) h += '<button type="button" class="go" data-a="edit">تعديل</button>';
      else if (!others.length) h += "<p>لا يوجد فصل آخر من فصولك لنقله إليه.</p>";
      else h += '<p><label>انقله إلى <select id="stTo">' + others.map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("") + '</select></label> <button type="button" class="go" data-a="move">انقل</button></p>';
      h += '</div><p style="text-align:center"><button type="button" data-a="back">→ الأسماء</button></p>';
    } else {
      h += '<div class="chips">' + ALL.map(function (c) {
        return '<button type="button" data-c="' + esc(c) + '" aria-pressed="' + (c === cls) + '"' + (my.indexOf(c) < 0 ? " disabled" : "") + ">" + esc(c) + "</button>";
      }).join("") + "</div>";
      if (!cls) h += '<p style="text-align:center">اختر الفصل لتظهر أسماء طلابه.</p>';
      else if (!list.length) h += '<p style="text-align:center">لا توجد أسماء في ' + esc(cls) + " بعد.</p>";
      else h += "<p style=\"text-align:center\">" + list.length + " طالبًا. اضغط الاسم لفتح بطاقته.</p>" + list.map(function (s) {
        return '<button type="button" class="row1" data-s="' + esc(s.id) + '"><span class="no">' + pad(s.no) + "</span><span>" + esc(s.name) + "</span></button>";
      }).join("");
    }
    h += '<p style="text-align:center"><button type="button" data-a="close">عودة إلى لوحة المعلّم</button></p></div>';
    pane.innerHTML = h;
  }
  function click(e) {
    var b = e.target.closest("button"); if (!b || b.disabled) return;
    var a = b.getAttribute("data-a");
    note = "";
    if (b.hasAttribute("data-c")) { cls = b.getAttribute("data-c"); sid = null; }
    else if (b.hasAttribute("data-s")) { sid = b.getAttribute("data-s"); editing = false; }
    else if (a === "edit") editing = true;
    else if (a === "back") { sid = null; editing = false; }
    else if (a === "close") return close();
    else if (a === "move") {
      var to = document.getElementById("stTo").value, s = rec(cls).st.filter(function (x) { return String(x.id) === String(sid); })[0];
      if (!s) return;
      var t = rec(to), same = t ? t.st.filter(function (x) { return !x.ex && nk(x.name) === nk(s.name); })[0] : null;
      var warn = same ? "\n\nتنبيه: في " + to + " طالب بالاسم نفسه برقم " + pad(same.no) + ". تأكد أنهما طالبان مختلفان." : "";
      if (!confirm("نقل " + s.name + " (" + pad(s.no) + ") من " + cls + " إلى " + to + "؟ ينتقل معه درجاته وغيابه." + warn)) return;
      note = move(sid, cls, to);
      if (!note) return;
    }
    draw(); pane.scrollTop = 0;
  }
  btn.addEventListener("click", function () { cls = current() && mine().indexOf(current()) > -1 ? current() : ""; sid = null; note = ""; open(); });

  var f = sessionStorage.getItem(FLASH);
  if (f) { sessionStorage.removeItem(FLASH); try { f = JSON.parse(f); cls = f.c; sid = null; note = f.m; open(); } catch (_) {} }
})();
