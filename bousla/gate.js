/* بوابة المعلم: لا يدخل إلا من اعتمده المشرف، وعلى مادته وحدها.
   لا تعمل حتى يشغّلها المشرف من لوحة التحكم (admin/). */
(function () {
  var me = document.currentScript.src, home = new URL("./", me).href;
  var d = new URLSearchParams(location.search).get("d") || "";
  /* في الرئيسية لا تظهر إلا عند الانتقال من الفترة الدراسية إلى المراحل */
  var HOME = document.currentScript.hasAttribute("data-home");
  function want() { return !HOME || /^#(stages|elem|middle|g3|g4|cls4?|p[12])$/.test(location.hash); }
  function vis() { if (box) box.style.display = want() ? "flex" : "none"; }
  var REQ = {g9: " · إسلامية", ar4: " · لغتي", bio2: " · أحياء", chm2: " · كيمياء"}, pick = "", pick2 = "", more = false;
  try { pick = localStorage.getItem("bousla_gate_pick_ar4") || ""; pick2 = localStorage.getItem("bousla_gate_pick2_ar4") || ""; more = !!pick2; } catch (e) {}
  /* الصف مجمّعًا حسب المرحلة، ثم مواد ذلك الصف. المتاح له مفتاح، وغيره «قريبًا» */
  var GR = [["المرحلة الابتدائية", [["g4", "الصف الرابع"], ["", "الصف الخامس"], ["", "الصف السادس"]]], ["المرحلة المتوسطة", [["", "الأول المتوسط"], ["", "الثاني المتوسط"], ["m3", "الثالث المتوسط"]]], ["المرحلة الثانوية", [["s2", "الثاني الثانوي"]]]];
  var SB = {g4: [["ar4", "لغتي الجميلة"], ["", "الدراسات الإسلامية"], ["", "الرياضيات"], ["", "العلوم"], ["", "اللغة الإنجليزية"]], m3: [["g9", "الدراسات الإسلامية"], ["", "لغتي الخالدة"], ["", "الرياضيات"], ["", "العلوم"], ["", "اللغة الإنجليزية"]], s2: [["bio2", "الأحياء ٢"], ["chm2", "الكيمياء ٢"]]};
  function opt(v, t) { return v ? '<option value="' + v + '">' + t + "</option>" : "<option disabled>" + t + " · قريبًا</option>"; }
  /* المرحلة ثم الصف ثم المادة. وللمعلم أن يضيف صفًا (أو مادة) ثانيًا */
  function trio(ids, cur, save) {
    var st = box.querySelector(ids[0]), g = box.querySelector(ids[1]), m = box.querySelector(ids[2]);
    if (!g) return;
    function fill(el, first, list) { el.innerHTML = '<option value="">' + first + "</option>" + list.map(function (x) { return opt(x[0], x[1]); }).join(""); }
    function grades() { fill(g, "اختر صفك", st.value ? GR[st.value - 1][1] : []); g.disabled = !st.value; }
    function subs() { fill(m, "اختر مادتك", SB[g.value] || []); m.disabled = !g.value; }
    st.innerHTML = '<option value="">اختر مرحلتك</option>' + GR.map(function (x, i) { return opt(i + 1, x[0]); }).join("");
    var sec = cur === "bio2" || cur === "chm2";
    st.value = cur === "ar4" ? "1" : cur === "g9" ? "2" : sec ? "3" : ""; grades();
    g.value = cur === "ar4" ? "g4" : cur === "g9" ? "m3" : sec ? "s2" : ""; subs(); m.value = cur;
    function keep() { save(m.value); box.querySelector("#tger").textContent = ""; }
    st.onchange = function () { grades(); subs(); keep(); };
    g.onchange = function () { subs(); keep(); };
    m.onchange = keep;
  }
  function lists() {
    trio(["#tgst", "#tgg", "#tgm2"], pick, function (v) { pick = v; set("bousla_gate_pick_ar4", v); });
    trio(["#tgst2", "#tgg2", "#tgm3"], pick2, function (v) { pick2 = v; set("bousla_gate_pick2_ar4", v); });
    var b = box.querySelector("#tgmore"), w = box.querySelector("#tgsec");
    if (!b) return;
    function paint() { w.hidden = !more; b.textContent = more ? "احذف الصف الثاني" : "+ أضف صفًا آخر"; }
    b.onclick = function () {
      more = !more;
      if (!more) { pick2 = ""; set("bousla_gate_pick2_ar4", ""); trio(["#tgst2", "#tgg2", "#tgm3"], "", function (v) { pick2 = v; set("bousla_gate_pick2_ar4", v); }); }
      paint();
    };
    paint();
  }
  function second() { return more && pick2 && pick2 !== pick ? pick2 : ""; }
  /* اسم الطلب: «الاسم · المدرسة · المادة»، ومع صفين «الاسم · المدرسة · g9+chm2». وحده ٦٠ حرفًا في قواعد Firebase */
  function request() {
    if (!second()) return myName() + " · " + mySchool() + REQ[pick];
    var codes = pick + "+" + second();
    return myName() + " · " + mySchool().slice(0, 60 - myName().length - codes.length - 6).trim() + " · " + codes;
  }
  /* بيانات المعلم تُكتب هنا مرة واحدة، وتُحفظ حيث تقرؤها بقية الصفحات */
  function clean(v, n) { return String(v || "").replace(/[<>"'&`\\·]/g, "").slice(0, n).trim(); }
  function school(k) { try { return String(JSON.parse(get(k) || "{}").n || "").trim(); } catch (e) { return ""; } }
  function myName() { return clean(get("bousla_tname"), 29); }
  function three() { return myName().split(/\s+/).length >= 3; }
  function mySchool() { return clean(school("bousla_school") || school("bousla_school_ar4"), 18); }
  function keepSchool(v) {
    ["bousla_school", "bousla_school_ar4"].forEach(function (k) { var o = {}; try { o = JSON.parse(get(k) || "{}") || {}; } catch (e) {} o.n = v; set(k, JSON.stringify(o)); });
  }
  var docSchool = "";
  function fields() {
    var n = box.querySelector("#tgnm"), c = box.querySelector("#tgsc");
    if (!n) return;
    n.value = get("bousla_tname"); c.value = school("bousla_school") || school("bousla_school_ar4");
    n.oninput = function () { set("bousla_tname", clean(n.value, 60)); set("bousla_name", clean(n.value, 60)); box.querySelector("#tger").textContent = ""; };
    c.oninput = function () { keepSchool(clean(c.value, 60)); box.querySelector("#tger").textContent = ""; };
  }
  function ready() { return !HOME || (!!pick && three() && !!mySchool() && (!more || (!!pick2 && pick2 !== pick))); }
  function missing() { return !three() ? "اكتب اسمك الثلاثي (ثلاثة أسماء)." : !mySchool() ? "اكتب اسم مدرستك." : !pick ? "اختر مرحلتك وصفك ومادتك." : more && !pick2 ? "أكمل الصف الثاني أو احذفه." : more && pick2 === pick ? "الصف الثاني مطابق للأول، غيّره أو احذفه." : ""; }
  /* لا دخول بقوقل قبل أن يراجع المعلم بياناته */
  function lift() { box.scrollTop = 0; box.style.overflow = "hidden"; }
  function drop(t) { t.remove(); if (box) box.style.overflow = "auto"; }
  function review(go) {
    var t = document.createElement("div"); t.className = "tgt";
    var rows = [["الاسم", get("bousla_tname").trim()], ["المدرسة", school("bousla_school") || school("bousla_school_ar4")]];
    ["tgst", "tgg", "tgm2"].forEach(function (id, i) { var e = box.querySelector("#" + id); rows.push([["المرحلة", "الصف", "المادة"][i], e.options[e.selectedIndex].text]); });
    if (second()) ["tgg2", "tgm3"].forEach(function (id, i) { var e = box.querySelector("#" + id); rows.push([["الصف الثاني", "مادته"][i], e.options[e.selectedIndex].text]); });
    t.innerHTML = '<div class="tgc"><h2>تأكد من بياناتك</h2><dl></dl><p class="tgw">⚠️ ستظهر كما هي في كل سجلاتك، ولن تستطيع تغييرها. ويعمل حسابك على جهازين فقط.</p><button type="button" class="tgok">صحيحة، ادخل بقوقل</button><button type="button" class="tged">تعديل</button></div>';
    var dl = t.querySelector("dl");
    rows.forEach(function (r) { var a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = r[0]; b.textContent = r[1]; dl.appendChild(a); dl.appendChild(b); });
    box.appendChild(t); lift();
    t.querySelector(".tged").onclick = function () { drop(t); };
    t.querySelector(".tgok").onclick = function () { drop(t); go(); };
  }
  /* المعتمد: صفه ومادته بارزان، وما سواهما مظلل لا يُفتح (صاحب الصفين يرى صفيه) */
  var SHOW = {"#elem": ["ar4"], "#g4": ["ar4"], "#cls4": ["ar4"], "#p2": ["ar4"], "#middle": ["g9"], "#g3": ["g9"], "#p1": ["g9"], "#cls": ["g9"],
    "#high": ["bio2", "chm2"], "#h2": ["bio2", "chm2"], "thanawi/": ["bio2"], "thanawi/?s=chm2": ["chm2"]};
  function fence() {
    if (!HOME) return;
    var o = get(ON) === "1" ? get(OK).split(",").filter(Boolean) : [];
    function no(k) { return !!o.length && !!SHOW[k] && !SHOW[k].some(function (x) { return o.indexOf(x) > -1; }); }
    if (!document.getElementById("tgoff")) {
      var st = document.createElement("style"); st.id = "tgoff";
      st.textContent = "html body a.tg-off{opacity:.42!important;filter:grayscale(1);pointer-events:none;cursor:default;border-style:dashed!important}";
      document.head.appendChild(st);
    }
    [].forEach.call(document.querySelectorAll("#stg a[href], #elem a[href], #mid a[href], #high a[href], .shelf a[href]"), function (a) {
      var off = no(a.getAttribute("href"));
      a.classList.toggle("tg-off", off);
      if (off) { a.setAttribute("aria-disabled", "true"); a.tabIndex = -1; } else { a.removeAttribute("aria-disabled"); a.removeAttribute("tabindex"); }
    });
    if (no(location.hash)) location.replace("#stages");
    if (o.length && !mySchool() && docSchool) keepSchool(docSchool);
  }
  if (HOME) addEventListener("hashchange", function () { vis(); fence(); });
  /* الأحياء والكيمياء: العرض من اسمه، وصفحة الثانوية ولوحة المعلّم من معامل الرابط */
  var sec = d.indexOf("bio2-") === 0 ? "bio2" : d.indexOf("chm2-") === 0 ? "chm2" : location.pathname.indexOf("/thanawi/") > -1 ? (/[?&]s=chm2(&|$)/.test(location.search) ? "chm2" : "bio2") : (location.search.match(/[?&]s=(bio2|chm2)(&|$)/) || [])[1] || "";
  var S = sec || (d.indexOf("ar4/") === 0 || /[?&]s=ar4(&|$)/.test(location.search) ? "ar4" : "g9");
  var NAMES = {g9: "الدراسات الإسلامية · ثالث متوسط", ar4: "لغتي · رابع ابتدائي", bio2: "الأحياء ٢ · ثاني ثانوي", chm2: "الكيمياء ٢ · ثاني ثانوي"};
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  /* المفتاح ينتهي بـ _ar4 حتى لا يفصله ar4.js بين المادتين */
  var ON = "bousla_gate_on_ar4", OK = "bousla_gate_ok_ar4";
  var box, k = 0;
  /* المعتمد والمنتظر: الاسم والمدرسة كما سُجّلا، ولا يُعدَّلان */
  var LOCK = "bousla_gate_lock_ar4";
  function lock() {
    var v = get(LOCK).split("|"); if (!v[0]) return false;
    var changed = get("bousla_tname") !== v[0];
    set("bousla_tname", v[0]); set("bousla_name", v[0]);
    if (v[1]) ["bousla_school", "bousla_school_ar4"].forEach(function (k) { var o = {}; try { o = JSON.parse(get(k) || "{}") || {}; } catch (e) {} if (o.n !== v[1]) { o.n = v[1]; set(k, JSON.stringify(o)); changed = true; } });
    [["wNm", v[0]], ["scn", v[1]]].forEach(function (p) { var e = document.getElementById(p[0]); if (e && p[1]) { e.value = p[1]; e.readOnly = true; e.title = "مقفل، لتعديله راجع المشرف"; } });
    return changed;
  }
  lock();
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
      box.setAttribute("style", "position:fixed;inset:0;z-index:2147483000;background:#fff3e0;color:#2a4170;display:flex;padding:20px;text-align:center;font:700 1.05rem/1.9 Tajawal,sans-serif;overflow:auto");
      if (HOME) box.className = "tgm";
      (document.body || document.documentElement).appendChild(box);
      var fl = document.createElement("link"); fl.rel = "stylesheet";
      fl.href = "https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800&family=Amiri:wght@700&display=swap";
      var st = document.createElement("style");
      st.textContent = "#tgate .tgc select{min-height:52px}#tgate .tgc input{min-height:44px}#tgate .tgc{margin:auto;width:min(420px,100%);background:#2a4170!important;border:2px solid #2a4170!important;border-radius:28px;padding:26px 22px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 14px 34px rgba(42,65,112,.14)}#tgate img{width:104px;height:104px;margin:0}#tgate.tgm{background:rgba(28,42,73,.62)!important;backdrop-filter:blur(3px)}#tgate.tgm>.tgc{width:min(370px,100%);padding:18px 18px;gap:9px;animation:tgin .4s both}#tgate.tgm>.tgc>img{width:72px;height:72px}#tgate.tgm>.tgc>h2{font-size:1.6rem}#tgate .tgc input{font:700 1rem/1.6 Tajawal,sans-serif;width:100%;max-width:280px;margin:0;padding:6px 16px;border-radius:99px;border:2px solid #6381c5;background:#fff3e0;color:#2a4170;text-align:center;box-sizing:border-box;height:auto;box-shadow:none}@media(max-height:820px){#tgate.tgm>.tgc>img{display:none}#tgate.tgm>.tgc{gap:7px}}#tgate.tgm>.tgc{width:min(440px,100%)}#tgate.tgm .tgc input,#tgate.tgm .tgc select,#tgate.tgm .tgc button,#tgate.tgm .tgc a{max-width:100%}#tgate .tgc label{font-size:.9rem;margin:0 0 -6px;align-self:flex-start;color:#6381c5}#tgate .tgc p.tgw{background:#6381c5;color:#2a4170!important;border-radius:14px;padding:8px 12px;font-size:.92rem;width:100%;box-sizing:border-box}#tgate .tgc a.tgp1{background:#2a4170;border-color:#2a4170;color:#fff3e0}#tgate .tgc small{cursor:pointer;opacity:.75;font-size:.8rem}#tgate dl{margin:0;width:100%;display:grid;grid-template-columns:auto 1fr;gap:8px 12px;text-align:start}#tgate dt{color:#6381c5}#tgate dd{margin:0;font-weight:800;color:#fff3e0}@media(max-width:520px){#tgate.tgm{padding:8px}}#tgate .tgc select{font:800 1rem/1.6 Tajawal,sans-serif;width:100%;max-width:280px;margin:0;padding:8px 16px;border-radius:99px;border:2px solid #6381c5;background:#fff3e0;color:#2a4170;text-align:center;cursor:pointer;box-sizing:border-box;height:auto}#tgate .tgc select:disabled{opacity:.55;cursor:default}#tgate h2{font:800 2rem/1.3 Tajawal,sans-serif;letter-spacing:0}#tgate .tgq{min-height:5.4em;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#6381c5}#tgate .tgq span{animation:tgin .6s both}#tgate .tgq small{font-size:.75rem;color:#fff3e0;opacity:.75}@keyframes tgin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}#tgate .tgs{background:#2a4170;height:3px;width:56px;border-radius:9px}#tgate button,#tgate a{font:800 1.05rem/1.8 Tajawal,sans-serif;border:2px solid #2a4170;border-radius:99px;padding:8px 28px;background:#2a4170;color:#fff3e0;cursor:pointer;text-decoration:none;box-shadow:none;width:100%;max-width:280px;margin:0;box-sizing:border-box}#tgate #tgsec{display:flex!important;flex-direction:column;align-items:center;gap:8px;width:100%}#tgate #tgsec[hidden]{display:none!important}#tgate #tgmore{background:#fff3e0;color:#2a4170;border-style:dashed}#tgate #tgin,#tgate #tgre{background:#2a4170;border-color:#2a4170}#tgate a{background:#fff3e0;border-color:#fff3e0;color:#2a4170}#tgate .tgc p,#tgate .tgc h2{margin:0;color:#fff3e0!important;background:none;border:0;padding:0}#tgate p:empty{display:none}#tgate .tgt{position:absolute;inset:0;z-index:2;background:#fff3e0;display:flex;padding:16px;overflow:auto}#tgate .tgt .tgc{gap:8px;padding:16px}#tgate img.tgs1{width:auto;height:min(54vh,520px);max-width:100%;border-radius:18px;border:3px solid #fff3e0}#tgate .tgn{display:flex;gap:10px;width:100%;justify-content:center}#tgate .tgn button{width:auto;flex:1;max-width:160px}#tgate .tgn .tgx{background:#2a4170;border-color:#2a4170}#tgate .tgn .tgp,#tgate #tgtour{background:#fff3e0;border-color:#fff3e0;color:#2a4170}@media print{#tgate{display:none!important}}";
      document.head.appendChild(fl); document.head.appendChild(st); words();
    }
    box.innerHTML = '<div class="tgc"><img src="' + new URL("logo-inv.svg", me).href + '" alt="شعار بوصلة"><h2>بوصلة</h2><p>' + (HOME ? "فعّل حسابك" : NAMES[S]) + '</p><span class="tgs"></span>' + html + '<div class="tgq"></div></div>';
    say(); vis();
    return box;
  }
  /* جولة للزائر: صور للأدوات قبل أن يُعتمد */
  var TOUR = [["sijil", "لوحة المعلّم", "الحضور والدرجات والتحليل والخطة العلاجية"], ["jadwal", "جدولي", "حصصك اليوم والدرس المطابق لكل حصة"], ["awraq", "التقويم التفاعلي", "أوراق عمل واختبارات ورصد للدرجات"], ["play", "شرائح الدروس", "عرض جاهز للفصل، تنسدل عناصره واحدًا واحدًا"]];
  function tour(i) {
    var t = box.querySelector(".tgt");
    if (!t) { t = document.createElement("div"); t.className = "tgt"; box.appendChild(t); }
    lift();
    var x = TOUR[i], last = i === TOUR.length - 1;
    t.innerHTML = '<div class="tgc"><h2>' + x[1] + "</h2><p>" + x[2] + '</p><img class="tgs1" alt="' + x[1] + '" src="' + new URL("tour/" + S + "-" + x[0] + ".webp", me).href + '"><p>' + "١٢٣٤"[i] + ' من ٤</p><div class="tgn"><button type="button" class="tgp">' + (i ? "السابق" : "إغلاق") + '</button><button type="button" class="tgx">' + (last ? "إنهاء الجولة" : "التالي") + "</button></div></div>";
    t.querySelector(".tgp").onclick = function () { if (i) tour(i - 1); else drop(t); };
    t.querySelector(".tgx").onclick = function () { if (last) drop(t); else tour(i + 1); };
  }
  function tourBtn() {
    var b = box.querySelector("#tgtour"); if (!b) return;
    if (sec) b.remove(); /* لا صور للجولة في الأحياء والكيمياء بعد */
    else b.onclick = function () { tour(0); };
  }
  function open() { if (box) { box.remove(); box = null; } }
  function allowed() { return HOME ? get(OK) !== "" : get(OK).split(",").indexOf(S) > -1; }
  if (HOME) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fence); else fence(); }
  if (get(ON) === "1" && !allowed()) show("<p>جارٍ التحقق من الدخول…</p>");

  var F = "https://www.gstatic.com/firebasejs/11.0.2/";
  Promise.all([import(new URL("firebase-config.js", me).href), import(F + "firebase-auth.js"), import(F + "firebase-firestore.js")]).then(function (m) {
    var cfg = m[0], A = m[1], D = m[2], db = cfg.db, auth = cfg.auth;
    function signBtn(text) {
      var ks = HOME ? '<p class="tgw">⚠️ اكتب بياناتك بدقة، فهي تنتقل معك إلى كل أعمالك في المنصة.</p><label for="tgnm">سجّل اسمك الثلاثي أو كاملًا</label><input id="tgnm" maxlength="40" autocomplete="name" placeholder="مثال: محمد أحمد الزهراني"><p class="tgw">سيظهر اسمك في كل سجلاتك وداخل المنصة، <b>ولن يتغير</b> بعد التسجيل.</p><label for="tgsc">اسم مدرستك</label><input id="tgsc" maxlength="30" placeholder="مثال: الأمل"><select id="tgst" aria-label="مرحلتك"></select><select id="tgg" aria-label="صفك"></select><select id="tgm2" aria-label="مادتك"></select><button type="button" id="tgmore">+ أضف صفًا آخر</button><div id="tgsec" hidden style="display:contents"><label for="tgst2">الصف الثاني</label><select id="tgst2" aria-label="المرحلة الثانية"></select><select id="tgg2" aria-label="الصف الثاني"></select><select id="tgm3" aria-label="مادة الصف الثاني"></select></div>' : "";
      var away = !HOME && location.pathname.indexOf("/slides/") < 0 && !(three() && mySchool());
      show(text + ks + (away ? '<a class="tgp1" href="' + home + '#stages">فعّل حسابك</a>' : '<button type="button" id="tgin">دخول بحساب قوقل</button>') + '<button type="button" id="tgold">سبق أن سجّلت وأُعتمد؟ دخول مباشر</button><button type="button" id="tgtour">جولة في بوصلة</button><p id="tger"></p><a href="' + home + '">رجوع</a>' + (HOME ? '<small><u data-adm>دخول المشرف</u></small>' : ""))
        ;
      var signIn = function () {
          A.signInWithPopup(auth, new A.GoogleAuthProvider()).then(function (r) { if (r && r.user) return check(r.user); }).catch(function (e) { var p = document.getElementById("tger"); if (p) p.textContent = "تعذّر الدخول، أعد المحاولة. (" + e.code + ")"; }); };
      var go = box.querySelector("#tgin");
      if (go) go.onclick = function () {
        if (!HOME) { asked = true; return signIn(); }
        if (!ready()) { document.getElementById("tger").textContent = missing(); return; }
        review(function () { asked = true; signIn(); });
      };
      var old = box.querySelector("#tgold"); if (old) old.onclick = signIn; /* المعتمد سابقًا لا يحتاج إعادة كتابة بياناته */
      tourBtn();
      var adm = box.querySelector("[data-adm]"); if (adm) adm.onclick = function () { location.href = home + "admin/"; };
      if (HOME) { fields(); lists(); }
    }
    function other(msg) {
      show("<p>" + msg + '</p><button type="button" id="tgre">تحقّق مرة أخرى</button><button type="button" id="tgout">دخول بحساب آخر</button><button type="button" id="tgtour">جولة في بوصلة</button><a href="' + home + '">رجوع</a>');
      document.getElementById("tgre").onclick = function () { location.reload(); };
      document.getElementById("tgout").onclick = function () { A.signOut(auth); };
      tourBtn();
    }
    var busy = false, asked = false; /* لا يُرسل طلب انضمام إلا بضغطة من المعلم */
    async function check(u) {
      if (busy) return; busy = true;
      try { await verify(u); } finally { busy = false; }
    }
    /* جهازان لكل معلم. وإن لم تُنشر قاعدة الأجهزة بعد فلا نمنع أحدًا */
    async function device(ref, list) {
      var id = get("bousla_gate_dev_ar4");
      if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); set("bousla_gate_dev_ar4", id); }
      if (list.indexOf(id) > -1) return true;
      if (list.length >= 2) return false;
      try { await D.updateDoc(ref, {devices: list.concat(id)}); } catch (e) {}
      return true;
    }
    async function verify(u) {
      if (!u || u.isAnonymous) { set(OK, ""); return signBtn(HOME ? "<p>حتى تتابع إلى الأدوات، فعّل حسابك.</p>" : "<p>ادخل بحسابك ليفتح لك المشرف مادتك.</p>"); }
      try {
        if ((await D.getDoc(D.doc(db, "admins", u.uid))).exists()) { set(OK, "g9,ar4,bio2,chm2"); set(LOCK, ""); return open(); }
        var ref = D.doc(db, "teachers", u.uid), t = await D.getDoc(ref);
        if (!t.exists()) {
          set(LOCK, "");
          if (!asked || !ready()) { set(OK, ""); return signBtn("<p>أكمل بياناتك، ثم اضغط الدخول.</p>"); }
          var rec = {name: HOME ? request() : String(u.displayName || "").slice(0, 40) + (REQ[S] || ""), email: String(u.email || "").slice(0, 120), status: "pending", subjects: [], createdAt: D.serverTimestamp()};
          await D.setDoc(ref, rec);
          if (HOME) set(LOCK, myName() + "|" + mySchool());
          set(OK, ""); return other("وصل طلبك إلى المشرف. أخبره أنك سجّلت، ثم اضغط «تحقّق».");
        }
        var x = t.data(), bits = String(x.name || "").split(" · ");
        if (bits.length === 3) { set(LOCK, bits[0] + "|" + bits[1]); if (lock() && location.pathname.indexOf("/slides/") < 0) return location.reload(); }
        if (x.status === "approved" && !(await device(ref, x.devices || []))) { set(OK, ""); return other("حسابك مفعّل على جهازين. للدخول من هذا الجهاز راجع المشرف."); }
        if (bits.length === 3) docSchool = bits[1];
        if (x.status === "approved" && docSchool && !mySchool()) { keepSchool(docSchool); if (!myName()) set("bousla_tname", bits[0]); }
        set(OK, x.status === "approved" ? (x.subjects || []).join(",") : "");
        if (x.status === "approved" && allowed()) { open(); return fence(); }
        if (x.status === "approved") return other("هذه ليست مادتك. ادخل على مادتك من الصفحة الرئيسية.");
        other(x.status === "blocked" ? "الدخول موقوف. راجع المشرف." : "طلبك عند المشرف، لم يُعتمد بعد.");
      } catch (e) { if (!allowed()) other("تعذّر التحقق، تأكد من الاتصال."); }
    }
    var started = false;
    function start() { if (!started) { started = true; A.onAuthStateChanged(auth, check); } }
    D.getDoc(D.doc(db, "settings", "gate")).then(function (g) {
      if (g.exists() && g.data().on) { set(ON, "1"); if (!allowed()) show("<p>جارٍ التحقق من الدخول…</p>"); start(); }
      else { set(ON, ""); open(); fence(); }
    }).catch(function () { if (get(ON) === "1") start(); });
  }).catch(function () { if (box) box.querySelector("p").textContent = "تعذّر التحقق، تأكد من الاتصال ثم أعد فتح الصفحة."; });
})();
