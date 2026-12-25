/* بوابة المعلم: لا يدخل إلا من اعتمده المشرف، وعلى مادته وحدها.
   لا تعمل حتى يشغّلها المشرف من لوحة التحكم (admin/). */
(function () {
  var me = document.currentScript.src, home = new URL("./", me).href;
  var d = new URLSearchParams(location.search).get("d") || "";
  if (d.indexOf("bio2-") === 0) return; /* الأحياء خارج البوابة حتى تكتمل */
  var S = d.indexOf("ar4/") === 0 || /[?&]s=ar4(&|$)/.test(location.search) ? "ar4" : "g9";
  var NAMES = {g9: "الدراسات الإسلامية · ثالث متوسط", ar4: "لغتي · رابع ابتدائي"};
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  /* المفتاح ينتهي بـ _ar4 حتى لا يفصله ar4.js بين المادتين */
  var ON = "bousla_gate_on_ar4", OK = "bousla_gate_ok_ar4";
  var box, k = 0;
  /* عبارات الشاشة الرئيسية، ويُضاف إليها القصير من «زادك» */
  var SAY = [["معلّم واثق، وطالب يحب الحصة"], ["كل مرحلة لها بوصلتها"], ["خطوة واضحة اليوم، وأثر باقٍ غدًا"], ["اتجاهك الواضح في تقويم منضبط وتعليم يترك أثرًا"]];
  function say() {
    var e = box && box.querySelector(".tgq"); if (!e) return;
    var x = SAY[k % SAY.length];
    e.innerHTML = "<span></span><small></small>";
    e.firstChild.textContent = x[0];
    if (x[0].charAt(0) === "﴿") e.firstChild.style.cssText = "font-family:Amiri,serif;font-size:1.45rem;line-height:2"; e.lastChild.textContent = x[1] || "";
  }
  function words() {
    var z = document.createElement("script"); z.src = new URL("rihla/zad.js?v=5", me).href;
    z.onload = function () {
      (window.ZADBANK || []).filter(function (i) { return i[1].length <= 90; }).forEach(function (i, n) { SAY.splice(n * 2 + 1, 0, [i[1], i[3]]); });
    };
    document.head.appendChild(z);
    setInterval(function () { k++; say(); }, 5000);
  }
  function show(html) {
    if (!box) {
      box = document.createElement("div"); box.id = "tgate";
      box.setAttribute("style", "position:fixed;inset:0;z-index:2147483000;background:#FFF3E0;color:#2a4170;display:flex;padding:20px;text-align:center;font:700 1.05rem/1.9 Cairo,sans-serif;overflow:auto");
      (document.body || document.documentElement).appendChild(box);
      var fl = document.createElement("link"); fl.rel = "stylesheet";
      fl.href = "https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=Lalezar&family=Amiri:wght@700&display=swap";
      var st = document.createElement("style");
      st.textContent = "#tgate .tgc{margin:auto;width:min(420px,100%);background:#2a4170!important;border:2px solid #c9891a!important;border-radius:28px;padding:26px 22px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 14px 34px rgba(42,65,112,.14)}#tgate img{width:104px;height:104px;margin:0}#tgate h2{font:400 2rem/1.3 Lalezar,Cairo,sans-serif;letter-spacing:0}#tgate .tgq{min-height:5.4em;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#f3c56b}#tgate .tgq span{animation:tgin .6s both}#tgate .tgq small{font-size:.75rem;color:#FFF3E0;opacity:.75}@keyframes tgin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}#tgate .tgs{background:#c9891a;height:3px;width:56px;border-radius:9px}#tgate button,#tgate a{font:800 1.05rem/1.8 Cairo,sans-serif;border:2px solid #2a4170;border-radius:99px;padding:8px 28px;background:#2a4170;color:#FFF3E0;cursor:pointer;text-decoration:none;box-shadow:none;width:100%;max-width:280px;margin:0;box-sizing:border-box}#tgate #tgin,#tgate #tgre{background:#a84f2b;border-color:#a84f2b}#tgate a{background:#FFF3E0;border-color:#FFF3E0;color:#2a4170}#tgate .tgc p,#tgate .tgc h2{margin:0;color:#FFF3E0!important;background:none;border:0;padding:0}#tgate p:empty{display:none}@media print{#tgate{display:none!important}}";
      document.head.appendChild(fl); document.head.appendChild(st); words();
    }
    box.innerHTML = '<div class="tgc"><img src="' + new URL("logo-inv.svg", me).href + '" alt="شعار بوصلة"><h2>بوصلة</h2><p>' + NAMES[S] + '</p><span class="tgs"></span>' + html + '<div class="tgq"></div></div>';
    say();
    return box;
  }
  function open() { if (box) { box.remove(); box = null; } }
  function allowed() { return get(OK).split(",").indexOf(S) > -1; }
  if (get(ON) === "1" && !allowed()) show("<p>جارٍ التحقق من الدخول…</p>");

  var F = "https://www.gstatic.com/firebasejs/11.0.2/";
  Promise.all([import(new URL("firebase-config.js", me).href), import(F + "firebase-auth.js"), import(F + "firebase-firestore.js")]).then(function (m) {
    var cfg = m[0], A = m[1], D = m[2], db = cfg.db, auth = cfg.auth;
    function signBtn(text) {
      show(text + '<button type="button" id="tgin">دخول بحساب قوقل</button><p id="tger"></p><a href="' + home + '">رجوع</a>')
        .querySelector("#tgin").onclick = function () { A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(function (e) { var p = document.getElementById("tger"); if (p) p.textContent = "تعذّر الدخول، أعد المحاولة. (" + e.code + ")"; }); };
    }
    function other(msg) {
      show("<p>" + msg + '</p><button type="button" id="tgre">تحقّق مرة أخرى</button><button type="button" id="tgout">دخول بحساب آخر</button><a href="' + home + '">رجوع</a>');
      document.getElementById("tgre").onclick = function () { location.reload(); };
      document.getElementById("tgout").onclick = function () { A.signOut(auth); };
    }
    async function check(u) {
      if (!u || u.isAnonymous) { set(OK, ""); return signBtn("<p>ادخل بحسابك ليفتح لك المشرف مادتك.</p>"); }
      try {
        if ((await D.getDoc(D.doc(db, "admins", u.uid))).exists()) { set(OK, "g9,ar4"); return open(); }
        var ref = D.doc(db, "teachers", u.uid), t = await D.getDoc(ref);
        if (!t.exists()) {
          await D.setDoc(ref, {name: String(u.displayName || "").slice(0, 60), email: String(u.email || "").slice(0, 120), status: "pending", subjects: [], createdAt: D.serverTimestamp()});
          set(OK, ""); return other("وصل طلبك إلى المشرف. أخبره أنك سجّلت، ثم اضغط «تحقّق».");
        }
        var x = t.data();
        set(OK, x.status === "approved" ? (x.subjects || []).join(",") : "");
        if (x.status === "approved" && allowed()) return open();
        if (x.status === "approved") return other("هذه ليست مادتك. ادخل على مادتك من الصفحة الرئيسية.");
        other(x.status === "blocked" ? "الدخول موقوف. راجع المشرف." : "طلبك عند المشرف، لم يُعتمد بعد.");
      } catch (e) { if (!allowed()) other("تعذّر التحقق، تأكد من الاتصال."); }
    }
    var started = false;
    function start() { if (!started) { started = true; A.onAuthStateChanged(auth, check); } }
    D.getDoc(D.doc(db, "settings", "gate")).then(function (g) {
      if (g.exists() && g.data().on) { set(ON, "1"); if (!allowed()) show("<p>جارٍ التحقق من الدخول…</p>"); start(); }
      else { set(ON, ""); open(); }
    }).catch(function () { if (get(ON) === "1") start(); });
  }).catch(function () { if (box) box.querySelector("p").textContent = "تعذّر التحقق، تأكد من الاتصال ثم أعد فتح الصفحة."; });
})();
