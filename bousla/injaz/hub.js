/* ملف الإنجاز في شاشة واحدة: أبواب صغيرة، يفتح الواحد فتغيب البقية، وترجع بزر «عودة». والطباعة تُخرج الملف كله. */
(function(){
var T=[["att","مرفقاتي",'<path d="M5 13h8l3-5h10l3 5h8v22H5z"/><circle cx="21" cy="23" r="7"/>'],
["lg","سجل عملي",'<path d="M15 11h22M15 21h22M15 31h22M6 11h1M6 21h1M6 31h1"/>'],
["wk","أسابيعي",'<path d="M7 9h28v28H7zM7 17h28M15 5v8M27 5v8M14 25h4M24 25h4M14 31h4"/>'],
["ws","أوراق العمل",'<path d="M11 4h15l7 7v27H11zM26 4v8h7M17 21h10M17 28h10"/>'],
["pr","أثري في طلابي",'<path d="M6 36h30M9 30l9-10 6 6 11-14M27 12h8v8"/>'],
["mh","مهارات طلابي",'<path d="M21 4l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>'],
["fh","الفهم القرائي",'<path d="M21 10C16 6 9 6 5 8v26c4-2 11-2 16 2 5-4 12-4 16-2V8c-4-2-11-2-16 2zM21 10v26"/>'],
["tr","شجرة أثري",'<path d="M21 38V24M21 25C8 27 4 14 12 11c1-9 17-9 18 0 8 3 4 16-9 14z"/>'],
["story","خلاصتي",'<circle cx="21" cy="21" r="17"/><path d="M13 22l6 6 11-13"/>']];
function $(i){return document.getElementById(i)}
function nd(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})}
var main=document.querySelector("main"),nav=document.createElement("nav"),open=null,last="";nav.id="tiles";
main.querySelector(".sub").after(nav);
function count(id){var s=$(id),n=id==="att"?s.querySelectorAll(".ai").length:id==="lg"?s.querySelectorAll(".lgi").length:s.querySelectorAll(".it").length;return id==="story"?0:n}
function draw(){
 var h="";T.forEach(function(t){var s=$(t[0]);if(!s||s.hidden&&!s.classList.contains("hid"))return;
  var n=count(t[0]),on=open===t[0];if(open&&!on)return;
  h+='<button type="button" class="tl'+(on?" on":"")+(t[0]==="att"?" cam":"")+'" data-k="'+t[0]+'" aria-expanded="'+on+'"><svg viewBox="0 0 42 42">'+t[2]+'</svg><b>'+t[1]+'</b>'+(n&&!on?'<i>'+nd(n)+'</i>':"")+(on?'<span class="tbk">عودة</span>':"")+'</button>'});
 if(last!==h){last=h;nav.innerHTML=h}nav.classList.toggle("one",!!open);
 T.forEach(function(t){var s=$(t[0]);if(s)s.classList.toggle("off",open!==t[0])})}
nav.onclick=function(e){var b=e.target.closest("button");if(!b||open===b.dataset.k&&e.detail&&!e.target.closest(".tbk"))return;open=open===b.dataset.k?null:b.dataset.k;[].forEach.call(main.querySelectorAll("details[open]"),function(d){d.open=false});draw()};
new MutationObserver(function(){draw()}).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden"]});
draw();
})();
