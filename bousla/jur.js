/* سجل عمل المعلم: يُدوَّن وحده بتاريخه، ويُفتح من «رحلتي» وملف المادة. دون زر عائم */
(function(){
var Q=/[?&]s=ar4(&|$)/.test(location.search),KEY=(Q?"ar4:":"")+"bousla_log_v1",
 DAILY={"تقويم المهارات":1,"ورشة الفهم القرائي":1};
function get(){try{var a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a:[]}catch(e){return[]}}
function toast(){try{var t=document.getElementById("bjt");if(!t){t=document.createElement("div");t.id="bjt";t.style.cssText="position:fixed;left:14px;bottom:72px;background:#2a4170;color:#fff9f0;border-radius:14px;padding:2px 16px;font:700 14px/1.8 var(--font,Tajawal),sans-serif;z-index:60;opacity:0;transition:opacity .3s;pointer-events:none";t.textContent="سُجّل في ملف إنجازك";document.body.appendChild(t)}
 t.style.opacity=1;clearTimeout(t._h);t._h=setTimeout(function(){t.style.opacity=0},2200)}catch(e){}}
window.bLog=function(k,l){try{if(!k||!l)return;var a=get(),now=Date.now(),day=new Date(now).toDateString();
 if(a.some(function(x){return x.k===k&&x.l===l&&(DAILY[k]?new Date(x.t).toDateString()===day:now-x.t<90000)}))return;
 a.push({t:now,k:k,l:l});localStorage.setItem(KEY,JSON.stringify(a.slice(-1500)));toast()}catch(e){}};
})();
