/* سجل عمل المعلم: يُدوَّن وحده بتاريخه، ويُفتح من أيقونة ملف الإنجاز */
(function(){
var Q=/[?&]s=ar4(&|$)/.test(location.search),KEY=(Q?"ar4:":"")+"bousla_log_v1",
 SRC=(document.currentScript&&document.currentScript.src)||"",BASE=SRC.replace(/jur\.js[^\/]*$/,""),
 DAILY={"تقويم المهارات":1,"ورشة الفهم القرائي":1};
function get(){try{var a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a:[]}catch(e){return[]}}
function toast(){try{var t=document.getElementById("bjt");if(!t){t=document.createElement("div");t.id="bjt";t.style.cssText="position:fixed;left:14px;bottom:72px;background:#2a4170;color:#fff9f0;border-radius:14px;padding:2px 16px;font:700 14px/1.8 var(--font,Tajawal),sans-serif;z-index:60;opacity:0;transition:opacity .3s;pointer-events:none";t.textContent="سُجّل في ملف إنجازك";document.body.appendChild(t)}
 t.style.opacity=1;clearTimeout(t._h);t._h=setTimeout(function(){t.style.opacity=0},2200)}catch(e){}}
window.bLog=function(k,l){try{if(!k||!l)return;var a=get(),now=Date.now(),day=new Date(now).toDateString();
 if(a.some(function(x){return x.k===k&&x.l===l&&(DAILY[k]?new Date(x.t).toDateString()===day:now-x.t<90000)}))return;
 a.push({t:now,k:k,l:l});localStorage.setItem(KEY,JSON.stringify(a.slice(-1500)));toast()}catch(e){}};
function icon(){if(/\/injaz\//.test(location.pathname)||document.getElementById("bjur"))return;
 var a=document.createElement("a");a.id="bjur";a.href=BASE+"injaz/"+(Q?"?s=ar4":"");a.title="ملف إنجازي";a.setAttribute("aria-label","ملف إنجازي");
 a.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8.5 13.2l2.4 2.4 4.6-4.6" stroke-width="2.2"/></svg>';
 var st=document.createElement("style");/* ألوانه صريحة في الوضعين حتى تبقى الأيقونة والعلامة ظاهرتين */
 var D="{background:#fff3e0!important;color:#2a4170!important;border-color:#fff3e0!important}";
 st.textContent="html body a#bjur{position:fixed;left:14px;bottom:14px;width:48px;height:48px;border-radius:50%;box-sizing:border-box;background:#2a4170!important;color:#fff3e0!important;border:3px solid #ffe6c2!important;display:flex;align-items:center;justify-content:center;z-index:50;box-shadow:0 2px 8px rgba(28,42,73,.2)}html[data-theme=dark] body a#bjur"+D+"@media (prefers-color-scheme:dark){html:not([data-theme=light]) body a#bjur"+D+"}@media print{#bjur,#bjt{display:none!important}}";document.head.appendChild(st);document.body.appendChild(a)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",icon);else icon();
})();
