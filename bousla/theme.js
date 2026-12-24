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
var G3=!/[?&]s=ar4(&|$)/.test(location.search),SEL3="#mine,.mdPl,#stp .chips button,#stp p,.qo,#lsk b,#lsk small,#lsl span,#lsl small,#wk b,#lsl .lk,#wk .lk,#mdSm,#mdV .mdC>span:first-child,#mdB td.n,#mdB td.n a,#mdB summary,#mdB .bar b,.obpg,#ptsum,#wkt,#wkt span,#cfg label,#edit .mut,.obh>span",R3=/(^|[^0-9\u0660-\u0669\/.(\-\u2013])([0-9\u0660-\u0669]{1,3})(?![0-9\u0660-\u0669\/%)\-\u2013]|\.[0-9])/g;
function run(){[].forEach.call(document.querySelectorAll(SEL),wrap);if(G3&&!document.documentElement.classList.contains("ar4"))[].forEach.call(document.querySelectorAll(SEL3),function(e){wrap(e,R3)});if(G3&&!document.documentElement.classList.contains("ar4"))[].forEach.call(document.querySelectorAll(".atwd"),function(e){wrap(e,/(الأسبوع )([0-9\u0660-\u0669]{1,2})/g)});[].forEach.call(document.querySelectorAll(".bnum,.dd-n,.obn,.no,.qo"),hindi)}
function start(){run();new MutationObserver(run).observe(document.body,{childList:true,subtree:true})}
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",start);else start()})();

/* تنقّل بلوحة المفاتيح: Page Down / Page Up ينقلان التحديد بنداً بنداً (طالب، بطاقة، أيقونة) */
(function(){
  var ROW='tbody tr,.box,.card', ACT='button,a[href],input,select,textarea,summary,[tabindex]:not([data-kb]),[role=button]';
  function seen(e){return !e.disabled&&e.type!=='hidden'&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';}
  function items(){
    var d=[].filter.call(document.querySelectorAll('dialog[open],[role=dialog]'),seen), root=d.length?d[d.length-1]:document.body;
    var rows=[].filter.call(root.querySelectorAll(ROW),function(e){return seen(e)&&![].some.call(e.querySelectorAll(ROW),seen);});
    return [].filter.call(root.querySelectorAll(ROW+','+ACT),function(e){
      if(!seen(e))return false;
      if(rows.indexOf(e)>=0)return true;
      return e.matches(ACT)&&!rows.some(function(r){return r.contains(e);});
    });
  }
  var cur=null;
  document.addEventListener('keydown',function(ev){
    if((ev.key!=='PageDown'&&ev.key!=='PageUp')||ev.ctrlKey||ev.altKey||ev.metaKey)return;
    if(ev.target.matches&&ev.target.matches('textarea'))return;
    var l=items(); if(!l.length)return;
    var at=-1,a=document.activeElement;
    for(var i=0;i<l.length;i++){if(l[i]===a||(a&&a!==document.body&&l[i].contains(a))){at=i;break;}}
    if(at<0)at=l.indexOf(cur);
    var n=ev.key==='PageDown'?Math.min(at+1,l.length-1):Math.max(at-1,0);
    ev.preventDefault();
    if(cur)cur.classList.remove('kb-cur');
    cur=l[n];
    if(cur.matches(ROW)){cur.setAttribute('tabindex','-1');cur.setAttribute('data-kb','');}
    cur.classList.add('kb-cur');
    cur.focus({preventScroll:true});
    cur.scrollIntoView({block:'center',inline:'nearest'});
  });
  document.addEventListener('pointerdown',function(){if(cur){cur.classList.remove('kb-cur');cur=null;}});
  var st=document.createElement('style');
  st.textContent='html body .kb-cur{outline:4px solid #b85a34!important;outline-offset:2px}html body tr.kb-cur>td{background:#ffe6c2!important;color:#2a4170!important}';
  document.head.appendChild(st);
})();

/* رابع ابتدائي: كل الأرقام هندية، عدا أرقام الدرجات */
(function(){
  if(!/[?&]s=ar4(&|$)/.test(location.search))return;
  var SKIP='script,style,textarea,code,[contenteditable],#tbl,#cfg,#cfgmsg,#grInfo,#an,#rg,#rasd,#rpv td';
  function hi(s){return s.replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]});}
  function one(n){
    var e=n.parentElement; if(!e||!/\d/.test(n.nodeValue)||/https?:\/\//.test(n.nodeValue)||e.closest(SKIP))return;
    if(e.tagName==='OPTION'&&!e.hasAttribute('value'))e.setAttribute('value',e.value); /* تبقى القيمة كما هي */
    n.nodeValue=hi(n.nodeValue);
  }
  function all(r){
    if(r.nodeType===3){one(r);return;}
    var w=document.createTreeWalker(r,4),l=[],n; while((n=w.nextNode()))l.push(n); l.forEach(one);
  }
  function start(){
    all(document.body);
    new MutationObserver(function(m){m.forEach(function(x){if(x.type==='characterData')one(x.target);else [].forEach.call(x.addedNodes,all);});})
      .observe(document.body,{subtree:true,childList:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* يخفي زر العودة أثناء السحب ويعيده بعد التوقف */
(function(){
  var t,r=document.documentElement;
  addEventListener('scroll',function(){r.classList.add('bk-scrolling');clearTimeout(t);t=setTimeout(function(){r.classList.remove('bk-scrolling')},800)},{passive:true,capture:true});
  document.addEventListener('DOMContentLoaded',function(){[].forEach.call(document.querySelectorAll('.bkx'),function(b){if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',b.textContent.trim()||'عودة')})});
})();
