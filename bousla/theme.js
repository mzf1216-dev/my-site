/* بوصلة: تبديل الوضع الفاتح والداكن. يُحفظ الاختيار في هذا الجهاز فقط. */
(function () {
  var K = "bousla_theme", root = document.documentElement;
  // من كان قد اختار «الكل» حين كانت الفصول أربعة يُضاف له الفصل الخامس مرة واحدة
  try { if (!localStorage.getItem("bousla_cls5")) { var m = JSON.parse(localStorage.getItem("bousla_my_cls") || "null"); if (m && m.length === 4) localStorage.setItem("bousla_my_cls", JSON.stringify(m.concat("ثالث 5"))); localStorage.setItem("bousla_cls5", "1"); } } catch (e) {}
  try { var saved = localStorage.getItem(K); if (saved === "dark" || saved === "light") root.setAttribute("data-theme", saved); } catch (e) {}
  function current() {
    return root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
  }
  function paint(b) {
    var dark = current() === "dark";
    b.textContent = dark ? "☀" : "☾";
    b.setAttribute("aria-label", dark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن");
    b.title = b.getAttribute("aria-label");
  }
  function init() {
    var b = document.createElement("button");
    b.type = "button"; b.className = "theme-toggle"; paint(b);
    b.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(K, next); } catch (e) {}
      paint(b);
    });
    document.body.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* بوصلة: التثبيت كتطبيق متوقف مؤقتًا (PWA_ON=false) حتى تكتمل المرحلة المتوسطة.
   الملفات (manifest.webmanifest, sw.js, icons/) محفوظة؛ لإعادة التفعيل: PWA_ON=true وإعادة وسوم الرأس. */
(function () {
  var PWA_ON = false;
  if (PWA_ON || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () {});
  if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (k.indexOf("bousla-") === 0) caches.delete(k); }); }).catch(function () {});
})();

/* يلف أرقام الفصول والحصص والأسئلة والنصائح بشارة الباء */
(function(){var SEL=".chip-b,button[data-c],.qn,#grid th,.p,#tk",R=/(الحصة |سؤال |الفصل |نصيحة | من |^\s*)([0-9\u0660-\u0669]{1,2})(?![0-9\u0660-\u0669\/])/g;
function wrap(el,re){if(!re||!re.exec)re=R;var w=document.createTreeWalker(el,4),n,a=[];while(n=w.nextNode())if(!n.parentNode.closest(".bnum,option,select,textarea"))a.push(n);
a.forEach(function(t){var s=t.nodeValue,m,last=0,f=null;re.lastIndex=0;while(m=re.exec(s)){f=f||document.createDocumentFragment();var i=m.index+m[1].length;f.appendChild(document.createTextNode(s.slice(last,i)));var b=document.createElement("span");b.className="bnum";b.textContent=m[2];f.appendChild(b);last=i+m[2].length}
if(f){f.appendChild(document.createTextNode(s.slice(last)));t.parentNode.replaceChild(f,t)}})}
/* أرقام التسلسل (ما داخل حرف الباء) بالهندية ١٢٣ في كل المنصة */
function hindi(el){var w=document.createTreeWalker(el,4),n;while(n=w.nextNode())if(/[0-9]/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/[0-9]/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})}
/* ثالث متوسط: بقية أرقام الواجهة داخل حرف الباء (لا تشمل آيات الدرس والمدى والتواريخ والنسب) */
var G3=!/[?&]s=ar4(&|$)/.test(location.search),SEL3="#mine,.mdPl,#stp .chips button,#stp p,.qo,#lsk b,#lsk small,#lsl span,#lsl small,#wk b,#lsl .lk,#wk .lk,#mdSm,#mdV .mdC>span:first-child,#mdB td.n,#mdB td.n a,#mdB summary,#mdB .bar b,.atwd,.obpg,#ptsum,#wkt,#wkt span,#cfg label,#edit .mut,.obh>span",R3=/(^|[^0-9\u0660-\u0669\/.(\-\u2013])([0-9\u0660-\u0669]{1,3})(?![0-9\u0660-\u0669\/%)\-\u2013]|\.[0-9])/g;
function run(){[].forEach.call(document.querySelectorAll(SEL),wrap);if(G3&&!document.documentElement.classList.contains("ar4"))[].forEach.call(document.querySelectorAll(SEL3),function(e){wrap(e,R3)});[].forEach.call(document.querySelectorAll(".bnum,.dd-n,.obn,.no,.qo"),hindi)}
function start(){run();new MutationObserver(run).observe(document.body,{childList:true,subtree:true})}
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",start);else start()})();
