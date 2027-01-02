/* النسخة الاحتياطية للمعلم: تصدير بيانات الفصول في ملف JSON، واستيراده بالاستبدال مع تراجع.
   تقرأ بصمة الحساب من Firebase ولا تكتب فيه شيئًا. وفي لغتي (?s=ar4) يفصل ar4.js المفاتيح تلقائيًا. */
(function () {
  var APP = "bousla-backup", VER = 1, OWNER = "bousla_backup_owner", LAST = "bousla_backup_at", FLASH = "bousla_backup_flash";
  var AR4 = !!window.AR4, SEC = window.SEC || "", SUB = SEC || (AR4 ? "ar4" : "g9");
  var CLASSES = ["", "_c2", "_c3", "_c4", "_c5"].map(function (x) { return "is_g9_tracker_v1" + x; });
  var GRADE = SEC ? "ثاني" : AR4 ? "رابع" : "ثالث", NAMES = [1, 2, 3, 4, 5].map(function (n) { return GRADE + " " + n; });
  var SUBJECT = { g9: "الدراسات الإسلامية، ثالث متوسط", ar4: "لغتي الجميلة، رابع ابتدائي", bio2: "الأحياء ٢، ثاني ثانوي", chm2: "الكيمياء ٢، ثاني ثانوي" };
  /* ما يخص الفصل الواحد، ويُستبدل معه */
  function extra(k) { return ["bousla_draft_" + k].concat(AR4 ? ["bousla_mahara_" + k] : []); }
  /* ما يخص المعلم في المادة كلها */
  var SHARED = ["bousla_my_cls", "bousla_seq", "bousla_jadwal_v1", "bousla_rc_ed_v1", window.AR4_COLS || "bousla_cols_isl"]
    .concat(AR4 ? ["bousla_plan_ar4"] : ["bousla_plan_f1", "bousla_plan_f2"]);
  var ALLOWED = SHARED.concat(CLASSES, [].concat.apply([], CLASSES.map(extra)));

  function hd(n) { return String(n).replace(/[0-9]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩"[c]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function get(k) { return localStorage.getItem(k); }
  function parse(s) { try { return JSON.parse(s); } catch (e) { return undefined; } }
  function record(s) { var r = parse(s); return r && typeof r === "object" && Array.isArray(r.st) && r.max && typeof r.max === "object" ? r : null; }
  function students(r) { return r.st.filter(function (x) { return x && !x.ex; }).length; }
  function count(data) {
    var per = {}, total = 0, n = 0;
    CLASSES.forEach(function (k) { var r = data[k] != null && record(data[k]); if (r) { per[k] = students(r); total += per[k]; n++; } });
    return { classes: n, students: total, per: per };
  }
  function cls(k) { return hd(NAMES[CLASSES.indexOf(k)]); }
  function local() { var o = {}; ALLOWED.forEach(function (k) { var v = get(k); if (v != null) o[k] = v; }); return o; }
  function noNotes(raw) {
    var r = record(raw); if (!r || !Array.isArray(r.cs)) return raw;
    var had = false; r.cs.forEach(function (c) { if (c && c.note) { c.note = ""; had = true; } });
    return had ? JSON.stringify(r) : raw;
  }
  function hasNotes(raw) { var r = record(raw); return !!(r && Array.isArray(r.cs) && r.cs.some(function (c) { return c && c.note; })); }
  function teacher() { return (get("bousla_tname") || "").trim(); }
  function day(d) { function p(n) { return (n < 10 ? "0" : "") + n; } return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function when(t) { var d = new Date(+t || t); return isNaN(d) ? "" : d.toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }); }

  /* الحساب: قراءة فقط */
  function account() {
    if (navigator.onLine === false) return Promise.reject("offline");
    return Promise.all([import(new URL("../firebase-config.js", SRC).href), import("https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js")]).then(function (m) {
      return new Promise(function (ok, no) {
        var off = m[1].onAuthStateChanged(m[0].auth, function (u) {
          setTimeout(function () { off(); });
          if (!u || u.isAnonymous) return no("signin");
          crypto.subtle.digest("SHA-256", new TextEncoder().encode("bousla-backup:" + u.uid)).then(function (h) {
            ok([].map.call(new Uint8Array(h).slice(0, 12), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""));
          }, no);
        }, no);
      });
    }, function () { throw "offline"; });
  }

  /* النسخة التلقائية قبل الاستيراد */
  function db(mode, run) {
    return new Promise(function (ok, no) {
      var o = indexedDB.open("bousla_backup", 1);
      o.onupgradeneeded = function () { o.result.createObjectStore("auto"); };
      o.onerror = function () { no(o.error); };
      o.onsuccess = function () {
        var d = o.result, t = d.transaction("auto", mode), q = run(t.objectStore("auto"));
        t.oncomplete = function () { d.close(); ok(q.result); };
        t.onerror = t.onabort = function () { d.close(); no(t.error); };
      };
    });
  }
  function autoGet() { return db("readonly", function (s) { return s.get(SUB); }); }
  function autoPut(v) { return db("readwrite", function (s) { return s.put(v, SUB); }); }
  function autoDel() { return db("readwrite", function (s) { return s.delete(SUB); }); }

  /* يكتب المفاتيح كلها، وإن تعذّر واحد رجع كل شيء كما كان */
  function write(next) {
    var before = {}; Object.keys(next).forEach(function (k) { before[k] = get(k); });
    function put(map) { Object.keys(map).forEach(function (k) { if (map[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, map[k]); }); }
    try { put(next); } catch (e) {
      Object.keys(next).forEach(function (k) { localStorage.removeItem(k); });
      put(before); throw e;
    }
  }

  /* التحقق من الملف: يعيد سبب الرفض، أو نصًا فارغًا */
  function check(f, fp) {
    if (!f || typeof f !== "object" || f.app !== APP || !f.data || typeof f.data !== "object" || !f.counts) return "الملف تالف أو ليس نسخة احتياطية من بوصلة.";
    if (!(f.version >= 1)) return "الملف تالف: رقم الإصدار غير صحيح.";
    if (f.version > VER) return "الملف من إصدار أحدث من هذه الصفحة. حدّث الصفحة ثم أعد المحاولة.";
    if (f.account !== fp) return "هذا الملف يخص حسابًا آخر.";
    if (f.subject !== SUB) return "هذا الملف يخص مادة أخرى: " + (SUBJECT[f.subject] || "غير معروفة") + ".";
    var keys = Object.keys(f.data);
    if (keys.some(function (k) { return ALLOWED.indexOf(k) < 0 || typeof f.data[k] !== "string"; })) return "في الملف بيانات غير معروفة.";
    if (keys.some(function (k) { return k !== "bousla_seq" && parse(f.data[k]) === undefined; })) return "الملف تالف: بعض بياناته لا تُقرأ.";
    if (keys.some(function (k) { return CLASSES.indexOf(k) > -1 && !record(f.data[k]); })) return "الملف تالف: بيانات أحد الفصول ناقصة.";
    var c = count(f.data);
    if (!c.classes) return "لا توجد فصول في الملف.";
    if (c.students !== f.counts.students || c.classes !== f.counts.classes) return "عدد الطلاب في الملف لا يطابق العدد المكتوب فيه.";
    return "";
  }

  /* ملفات الأزرار القديمة و«نسخة البداية»: لا تحمل بصمة حساب، فتُفحص مادتها وفصولها */
  function legacy(f) {
    var classes = null, data = {}, bad = "", one = !f.classes && (f.data || f);
    if (f.app === "bousla-sijil-all" && f.classes) classes = f.classes;
    else if ((f.app === "bousla-sijil" || !f.app) && one && Array.isArray(one.st) && one.max) {
      var cur = window.BOUSLA_SIJIL && window.BOUSLA_SIJIL.cls();
      if (NAMES.indexOf(cur) < 0) return "هذا ملف شعبة واحدة من النظام القديم. اختر الشعبة من القائمة أولًا، لا «الكل».";
      classes = {}; classes[cur] = one;
    } else return "";
    Object.keys(classes).forEach(function (n) {
      var i = NAMES.indexOf(n), raw = JSON.stringify(classes[n]), r = record(raw);
      if (i < 0 || (r && (r.max.fin != null) !== AR4)) bad = "هذا الملف يخص مادة أخرى.";
      else if (!r || r.st.some(function (x) { return !x || x.id == null || typeof x.name !== "string"; })) bad = "الملف تالف: بيانات أحد الفصول ناقصة.";
      else data[CLASSES[i]] = raw;
    });
    if (!bad && !Object.keys(data).length) bad = "لا توجد فصول في الملف.";
    if (bad) return bad;
    if (f.cols && f.cols.max) data[window.AR4_COLS] = JSON.stringify(f.cols);
    return { legacy: true, starter: !!f.starter, date: f.at, data: data, counts: count(data) };
  }
  /* هل في الفصل رصد أو حضور أو حالات؟ */
  function hasWork(raw) {
    var r = raw != null && record(raw);
    if (!r) return false;
    function filled(o) { return !!o && Object.keys(o).some(function (k) { return o[k] !== "" && o[k] != null; }); }
    return !!((r.att && r.att.length) || (r.cs && r.cs.length) || r.st.some(function (x) { return !x.ex && (filled(x.s) || (x.ps && (filled(x.ps["1"]) || filled(x.ps["2"])))); }));
  }

  /* كلمة سر اختيارية: AES-GCM بمفتاح مشتق من الكلمة. لا تُحفظ، ولا تُستعاد إن نُسيت */
  function b64(a) { var u = new Uint8Array(a), t = "", i; for (i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(t); }
  function unb64(t) { var b = atob(t), u = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function key(pass, salt, iter) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]).then(function (m) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: iter, hash: "SHA-256" }, m, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  function seal(text, pass) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 250000;
    return key(pass, salt, iter).then(function (k) { return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(text)); }).then(function (c) {
      return JSON.stringify({ app: APP, version: VER, encrypted: true, iter: iter, salt: b64(salt), iv: b64(iv), box: b64(c) });
    });
  }
  function unseal(f, pass) {
    var iter = Math.min(+f.iter || 0, 1000000);
    return key(pass, unb64(f.salt), iter).then(function (k) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(f.iv) }, k, unb64(f.box)); }).then(function (a) { return parse(new TextDecoder().decode(a)); });
  }

  /* ===== الشاشة ===== */
  var SRC = document.currentScript.src, box, body, fp = "", HOME = document.getElementById("bkHost");
  var css = document.createElement("style");
  /* ألوان الشاشة محمية من تنسيق اللوحة: فاتح سكري وداكن كحلي */
  var LIGHT = "--bkb:#fff3e0;--bkt:#2a4170;--bkc:#ffe6c2;--bke:#9a3b4a;--bkg:#2e6a5a", DARK = "--bkb:#1c2a49;--bkt:#fff3e0;--bkc:#1c2a49;--bke:#ffd0d6;--bkg:#bfe8da";
  css.textContent = "#bkHost{width:min(430px,100%);margin:16px auto 0}.mid.picking #bkHost,.mid:has(a.folder[href='#g3'].tg-off) #bkHost{display:none}" +
    "#bkpS{" + LIGHT + ";position:fixed;inset:0;z-index:2147482000;overflow:auto;padding:16px 16px 40px;background:var(--bkb);color:var(--bkt);font:700 1rem/1.9 var(--font,Tajawal),sans-serif;text-align:center}" +
    "[data-theme=dark] #bkpS,[data-theme=dark] #nav .bkpb{" + DARK + "}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) #bkpS,:root:not([data-theme=light]) #nav .bkpb{" + DARK + "}}" +
    "#nav .bkpb{" + LIGHT + "}" +
    "#bkpS .w{max-width:640px;margin:auto;display:flex;flex-direction:column;gap:12px}#bkpS p{margin:0;color:var(--bkt)!important}" +
    "#bkpS h2{font:400 2rem/1.5 Lalezar,var(--font,Tajawal),sans-serif!important;margin:0;color:var(--bkt)!important;background:none!important;border:0!important;padding:0!important}" +
    "#bkpS button,#bkpS a.b,#nav#nav .bkpb{font:800 1.125rem var(--font,Tajawal),sans-serif!important;min-height:52px;border-radius:999px!important;border:2px solid var(--bkt)!important;background:var(--bkt)!important;color:var(--bkb)!important;cursor:pointer;width:100%;padding:8px 16px;text-decoration:none;box-sizing:border-box;margin:0}" +
    /* بطاقة حالة النسخة: كحلية حين تكون محفوظة، وسكرية بحد أحمر حين يحين الحفظ */
    "html body :is(nav#nav,#bkHost#bkHost) .bkst{flex:0 0 100%;width:100%;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:16px;min-height:88px;margin:8px 0 0;padding:16px;border:2px solid #9a3b4a!important;border-radius:16px!important;background:#ffe6c2!important;color:#9a3b4a!important;-webkit-text-fill-color:currentColor;box-shadow:none!important;transform:none!important;transition:none!important;animation:none!important;text-align:right;cursor:pointer;font-family:var(--font,Tajawal),sans-serif!important}" +
    "html body :is(nav#nav,#bkHost#bkHost) .bkst.ok{border-color:#2a4170!important;background:#2a4170!important;color:#fff3e0!important}" +
    "[data-theme=dark] body :is(nav#nav,#bkHost#bkHost) .bkst.ok{border-color:#ffe6c2!important}@media (prefers-color-scheme:dark){html:not([data-theme=light]) body :is(nav#nav,#bkHost#bkHost) .bkst.ok{border-color:#ffe6c2!important}}" +
    ":is(nav#nav,#bkHost#bkHost) .bkst:focus-visible{outline:3px solid #6381c5;outline-offset:2px}" +
    ":is(nav#nav,#bkHost#bkHost) .bkst svg{flex:none;width:56px;height:56px}" +
    ":is(nav#nav,#bkHost#bkHost) .bkst .bktx{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:4px;color:inherit!important}" +
    ":is(nav#nav,#bkHost#bkHost) .bkst b{font-size:1.25rem!important;font-weight:800;line-height:1.5;color:inherit!important}" +
    ":is(nav#nav,#bkHost#bkHost) .bkst small{font-size:1rem!important;font-weight:700;line-height:1.5;color:inherit!important;opacity:1}" +
    "html body :is(nav#nav,#bkHost#bkHost) .bkst .bkgo{box-sizing:border-box;flex:1 0 100%;display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 24px;border-radius:999px;background:#9a3b4a!important;color:#fff3e0!important;-webkit-text-fill-color:#fff3e0;font-size:1.125rem;font-weight:800}" +
    /* على الشاشات الواسعة بعرض زري اللوحة الرئيسيين (١٨٠+٨+١٨٠) ومحاذية لهما، وفي الجوال كامل العرض */
    "@media (min-width:600px){html body nav#nav .bkst{flex:0 0 368px;width:368px;margin-left:calc(50% - 184px);margin-right:calc(50% - 184px)}}" +
    "#nav#nav .bkpb{flex:1 1 100%;margin-top:8px}#bkpS button.bkalt{background:var(--bkb)!important;color:var(--bkt)!important}#bkpS button:disabled{opacity:.6;cursor:default}" +
    "#bkpS .bkcard{background:var(--bkc)!important;color:var(--bkt);border:2px solid var(--bkt);border-radius:16px;padding:8px 16px}" +
    "#bkpS table{width:100%!important;min-width:0!important;table-layout:fixed;border-collapse:collapse;margin:0;background:var(--bkb)!important}" +
    "#bkpS th,#bkpS td{border:1px solid var(--bkt)!important;padding:4px 8px!important;white-space:normal!important;min-width:0!important;position:static!important;text-align:center!important;font:700 1rem/1.7 var(--font,Tajawal),sans-serif!important;background:var(--bkb)!important;color:var(--bkt)!important}" +
    "#bkpS th{background:var(--bkt)!important;color:var(--bkb)!important}" +
    "#bkpS label{display:block;color:var(--bkt)!important;font:700 1rem/1.8 var(--font,Tajawal),sans-serif!important;text-align:right}#bkpS label.chk{display:flex;gap:8px;align-items:center;justify-content:center}" +
    "#bkpS input[type=password],#bkpS input[type=text]{width:100%;box-sizing:border-box;min-height:48px;border-radius:14px!important;border:2px solid var(--bkt)!important;background:var(--bkb)!important;color:var(--bkt)!important;font:700 1.125rem var(--font,Tajawal),sans-serif!important;text-align:center;padding:8px 12px;margin:0}" +
    "#bkpS input[type=checkbox]{width:22px;height:22px;margin:0}" +
    "#bkpS p.bkbad{color:var(--bke)!important;border-color:var(--bke)}#bkpS p.bkgood{color:var(--bkg)!important;border-color:var(--bkg)}";
  document.head.appendChild(css);

  function close() { if (box) { box.remove(); box = null; document.documentElement.style.overflow = ""; } }
  function screen(html, actions) {
    if (!box) {
      box = document.createElement("div"); box.id = "bkpS"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "النسخة الاحتياطية");
      document.body.appendChild(box); document.documentElement.style.overflow = "hidden";
      box.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") close(); });
      box.addEventListener("click", function (e) { e.stopPropagation(); });
    }
    box.innerHTML = '<div class="w"><h2>النسخة الاحتياطية</h2>' + html + '<p id="bkpM" role="status"></p></div>';
    body = box.firstChild; box.scrollTop = 0;
    (actions || []).concat([[HOME ? "عودة" : "عودة إلى لوحة المعلّم", close, "bkalt"]]).forEach(function (a) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = a[0]; if (a[2]) b.className = a[2]; b.onclick = a[1];
      body.insertBefore(b, body.lastChild);
    });
  }
  function say(t, kind) { var m = box && box.querySelector("#bkpM"); if (m) { m.textContent = t; m.className = "bkcard " + (kind === "good" ? "bkgood" : "bkbad"); } }
  function table(head, rows) {
    return "<table><tr>" + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
  }

  function open() {
    screen("<p>جارٍ التحقق من الحساب…</p>");
    account().then(function (id) { fp = id; owner(); }, function (why) {
      if (why === "offline") return screen('<p class="bkcard">النسخة الاحتياطية تحتاج إلى اتصال بالإنترنت للتحقق من حسابك.</p>');
      screen('<p class="bkcard">سجّل الدخول بحسابك أولًا من الصفحة الرئيسية، ثم عد إلى هنا.</p><a class="b" href="' + new URL("../#stages", SRC).href + '">الصفحة الرئيسية</a>');
      if (HOME) box.querySelector("a.b").onclick = close;
    });
  }
  /* لمن هذه البيانات؟ */
  function owner() {
    var o = get(OWNER);
    if (o && o !== fp) return screen('<p class="bkcard bkbad">البيانات المحفوظة في هذا المتصفح تخص حسابًا آخر، فلا يمكن تصديرها ولا استبدالها من حسابك.</p>');
    var c = count(local());
    if (!o && c.students) return screen("<p>هل هؤلاء طلابك؟</p>" + table(["الفصل", "عدد الطلاب"], Object.keys(c.per).filter(function (k) { return c.per[k]; }).map(function (k) { return [cls(k), hd(c.per[k])]; })),
      [["نعم، هؤلاء طلابي", function () { home(); }], ["لا", function () { screen('<p class="bkcard bkbad">لن تُصدَّر ولن تُستبدل بيانات ليست لطلابك.</p>'); }, "bkalt"]]);
    home();
  }
  function home(note) {
    var c = count(local()), last = get(LAST);
    var head = '<p class="bkcard">' + esc(teacher() || "المعلم") + "<br>" + SUBJECT[SUB] + "<br>" + (last ? "آخر نسخة: " + when(last) : "لم تُصدَّر نسخة من هذا الجهاز بعد.") + "</p>";
    var file = document.createElement("input"); file.type = "file"; file.accept = ".json,application/json"; file.hidden = true; file.id = "bkpF";
    file.onchange = function () {
      var f = file.files && file.files[0]; file.value = ""; if (!f) return;
      if (f.size > 8e6) return say("الملف أكبر من أن يكون نسخة احتياطية.");
      var r = new FileReader(); r.onload = function () { review(parse(r.result)); }; r.onerror = function () { say("تعذّرت قراءة الملف."); }; r.readAsText(f);
    };
    function show(auto) {
      var act = [["تصدير نسخة (الفصول: " + hd(c.classes) + "، الطلاب: " + hd(c.students) + ")", warn], ["استيراد نسخة", function () { file.click(); }]];
      if (auto) act.push(["تراجع عن آخر استيراد", function () { undo(auto); }, "bkalt"]);
      screen(head, act); box.appendChild(file);
      if (note) say(note, "good");
    }
    autoGet().then(show, function () { show(null); });
  }
  function field(id, label) { return '<label for="' + id + '">' + label + '</label><input id="' + id + '" type="password" autocomplete="new-password" dir="ltr">'; }
  function showBox() {
    var c = body.querySelector("#bkpShow");
    c.onchange = function () { [].forEach.call(body.querySelectorAll("#bkpP1,#bkpP2"), function (i) { i.type = c.checked ? "text" : "password"; }); };
  }
  var SHOW = '<label class="chk"><input id="bkpShow" type="checkbox">إظهار كلمة السر</label>';
  function warn() {
    screen('<p class="bkcard bkbad">الملف فيه أسماء الطلاب ودرجاتهم وأرقام أولياء أمورهم. احفظه في مكان خاص، ولا ترسله لأحد.</p><p>ملاحظات الحالات المكتوبة لا تدخل الملف.</p>' +
      field("bkpP1", "كلمة سر للملف (اختيارية)") + field("bkpP2", "أعد كتابتها") + SHOW +
      "<p>بلا كلمة سر يفتح الملفَّ كلُّ من يحصل عليه. وإن وضعتها ثم نسيتها ضاعت النسخة، ولا يمكن استعادتها.</p>", [["تنزيل الملف", save]]);
    showBox();
  }
  function save() {
    var p1 = body.querySelector("#bkpP1").value, p2 = body.querySelector("#bkpP2").value;
    if ((p1 || p2) && p1 !== p2) return say("كلمتا السر غير متطابقتين.");
    if (p1 && p1.length < 6) return say("اجعل كلمة السر ستة أحرف أو أرقام على الأقل، أو اترك الخانتين فارغتين.");
    var data = local();
    CLASSES.forEach(function (k) { if (data[k] != null) { if (record(data[k])) data[k] = noNotes(data[k]); else delete data[k]; } });
    var c = count(data);
    if (!c.classes) return say("لا توجد بيانات فصول لتصديرها.");
    var now = new Date(), f = { app: APP, version: VER, account: fp, teacher: teacher(), subject: SUB, date: now.toISOString(), counts: c, data: data };
    var plain = JSON.stringify(f);
    if (!p1) return download(plain, now, "");
    say("جارٍ تشفير الملف…", "good");
    seal(plain, p1).then(function (t) { download(t, now, "-locked"); }, function () { say("تعذّر التشفير في هذا المتصفح. لم يُنزَّل شيء."); });
  }
  function download(text, now, suffix) {
    try {
      var u = URL.createObjectURL(new Blob([text], { type: "application/json" })), a = document.createElement("a");
      a.href = u; a.download = "bousla-backup-" + SUB + "-" + day(now) + suffix + ".json"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 30000);
      localStorage.setItem(OWNER, fp); localStorage.setItem(LAST, String(now.getTime())); localStorage.setItem("bousla_bk_at", String(now.getTime()));
      mark();
    } catch (e) { return say("تعذّر تنزيل الملف في هذا المتصفح."); }
    home("طُلب تنزيل الملف " + a.download + ". تأكد أنه ظهر في التنزيلات، واحتفظ به في مكان خاص.");
  }
  function unlock(f) {
    screen('<p class="bkcard">هذا الملف محمي بكلمة سر.</p>' + field("bkpP1", "كلمة السر") + SHOW, [["فتح الملف", function () {
      var p = body.querySelector("#bkpP1").value;
      if (!p) return say("اكتب كلمة السر.");
      say("جارٍ الفتح…", "good");
      unseal(f, p).then(review, function () { say("كلمة السر غير صحيحة، أو الملف تالف. لم يتغير شيء."); });
    }]]);
    showBox();
  }
  function review(f) {
    if (f && f.app === APP && f.encrypted) return unlock(f);
    var old = f && typeof f === "object" && f.app !== APP ? legacy(f) : "";
    if (typeof old === "object") f = old;
    var why = typeof old === "object" ? "" : old || check(f, fp);
    /* نسخة البداية لجهاز جديد، ولا تمحو رصدًا قائمًا */
    if (!why && f.starter && Object.keys(f.data).some(function (k) { return CLASSES.indexOf(k) > -1 && hasWork(get(k)); }))
      why = "هذه «نسخة بداية» بلا درجات، وفصولك هنا فيها رصد أو حضور، فلا تُستورد فوقها.";
    if (why) return say(why + " لم يتغير شيء.");
    var cur = count(local()), keys = CLASSES.filter(function (k) { return f.data[k] != null || cur.per[k] != null; });
    var rows = keys.map(function (k) { return [cls(k), cur.per[k] == null ? "—" : hd(cur.per[k]), f.data[k] == null ? "يبقى كما هو" : hd(f.counts.per[k])]; });
    var lose = CLASSES.some(function (k) { return f.data[k] != null && hasNotes(get(k)); });
    screen('<p class="bkcard">نسخة بتاريخ ' + when(f.date) + "</p>" +
      (f.legacy ? '<p class="bkcard bkbad">هذا ملف من النظام القديم، ولا يحمل ما يدل على صاحبه. تأكد أنه ملفك قبل الاستبدال.</p>' : "") + table(["الفصل", "طلابه الآن", "بعد الاستيراد"], rows) +
      "<p>تُستبدل بيانات الفصول التي في الملف" + (f.legacy ? " فقط، ويبقى جدولك وتوزيعك ومسودتك كما هي" : "، ومعها جدولك وتوزيعك") + ". ولا دمج.</p>" +
      (lose ? '<p class="bkcard bkbad">ملاحظات الحالات المكتوبة في هذا الجهاز ليست في الملف، وستزول من الفصول المستبدلة. ويعيدها التراجع.</p>' : ""),
      [["استبدال بيانات الفصول", function () { apply(f); }]]);
  }
  function apply(f) {
    var next = {};
    CLASSES.forEach(function (k) {
      if (f.data[k] == null) return;
      next[k] = f.data[k];
      /* الملف القديم لا يحمل المسودة ولا المهارات، فتبقى كما هي */
      if (!f.legacy) extra(k).forEach(function (x) { next[x] = f.data[x] == null ? null : f.data[x]; });
    });
    SHARED.forEach(function (k) { if (f.data[k] != null) next[k] = f.data[k]; });
    /* رقم آخر طالب لا يرجع إلى الوراء حتى لا يتكرر رقم في فصل لم يُستبدل */
    if (next.bousla_seq != null && +get("bousla_seq") > +next.bousla_seq) next.bousla_seq = get("bousla_seq");
    next[OWNER] = fp;
    var before = {}; Object.keys(next).forEach(function (k) { before[k] = get(k); });
    var copy = { at: Date.now(), keys: before };
    var buttons = box.querySelectorAll("button"); [].forEach.call(buttons, function (b) { b.disabled = true; });
    function stop(msg) { [].forEach.call(buttons, function (b) { b.disabled = false; }); say(msg); }
    autoGet().then(function (old) {
      return autoPut(copy).then(autoGet).then(function (got) {
        if (!got || JSON.stringify(got) !== JSON.stringify(copy)) throw 0;
        try { write(next); } catch (e) {
          return (old ? autoPut(old) : autoDel()).then(function () { stop("تعذّر الحفظ في هذا المتصفح (ربما امتلأت مساحته). رجع كل شيء كما كان."); });
        }
        done("تم الاستيراد. راجع فصولك، وإن لم تكن هي المقصودة فاضغط «تراجع عن آخر استيراد».");
      });
    }).catch(function () { stop("تعذّر حفظ النسخة التلقائية، فأُوقف الاستيراد. لم يتغير شيء."); });
  }
  function undo(auto) {
    screen('<p class="bkcard">يعيد ما كان في هذا الجهاز قبل استيراد ' + when(auto.at) + "، ويلغي ما عدّلته بعده.</p>", [["نعم، تراجع", function () {
      try { write(auto.keys); } catch (e) { return say("تعذّر التراجع، ولم يتغير شيء."); }
      autoDel().then(function () { done("رجعت بياناتك كما كانت قبل الاستيراد."); }, function () { done("رجعت بياناتك كما كانت قبل الاستيراد."); });
    }]]);
  }
  /* تُعاد الصفحة لتقرأ البيانات الجديدة، ثم تظهر النتيجة */
  function done(msg) { try { sessionStorage.setItem(FLASH, msg); } catch (e) {} location.reload(); }

  /* بوصلة بحلقة الشعار: الإبرة للأعلى حين تكون النسخة محفوظة، ومائلة حين يحين الحفظ */
  function compass(ok) {
    return '<svg viewBox="0 0 112 112" aria-hidden="true" fill="currentColor"><circle cx="56" cy="56" r="53" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="2 9.1"/><path d="M56 0l8 16H48z"/><circle cx="56" cy="108" r="4"/>' +
      '<g' + (ok ? "" : ' transform="rotate(55 56 56)"') + '><path d="M56 18l12 38H44z"/><path d="M46 57h20l-10 33z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></g></svg>';
  }
  function mark() {
    var el = st; if (!el) return;
    var t = +get("bousla_bk_at") || 0, ok = t > 0 && Date.now() - t < 864e5;
    el.classList.toggle("ok", ok);
    el.innerHTML = compass(ok) + '<span class="bktx"><b>' + (ok ? "نسختك محفوظة" : "حان حفظ نسخة") + "</b><small>" + (t ? "آخر حفظ: " + when(t) : "لم تُحفظ نسخة بعد") + "</small></span>" + (ok ? "" : '<span class="bkgo">احفظ الآن</span>');
  }
  /* الإسلامية: البطاقة في صفحة اختيار صف المتوسط (#bkHost). وبقية المواد ما زالت في لوحتها */
  var at = HOME || (SUB === "g9" ? null : document.getElementById("nav"));
  if (!at) return;
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "btn pgl bkpb"; btn.textContent = "النسخة الاحتياطية"; btn.onclick = function (e) { e.stopPropagation(); open(); };
  /* بطاقة واحدة: حالة النسخة ومدخلها. محفوظة ٢٤ ساعة من آخر تنزيل، ثم تنبّه */
  var st = document.createElement("button");
  st.type = "button"; st.className = "bkst"; st.onclick = btn.onclick; at.appendChild(st);
  mark(); setInterval(mark, 60000); document.addEventListener("visibilitychange", mark);
  var msg = ""; try { msg = sessionStorage.getItem(FLASH) || ""; sessionStorage.removeItem(FLASH); } catch (e) {}
  if (msg) { screen("<p>جارٍ التحقق من الحساب…</p>"); account().then(function (id) { fp = id; home(msg); }, function () { screen('<p class="bkcard bkgood">' + esc(msg) + "</p>"); }); }
})();
