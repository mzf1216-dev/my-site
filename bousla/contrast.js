/* قاعدة تعاكس الألوان: كل خانة أو زر أو شكل لونه من لون ما تحته (كحلي فوق كحلي أو فاتح فوق فاتح)
   ينقلب تلقائيًا إلى اللون المعاكس. للشاشة فقط. */
(function(){
var NAVY="--bg:#2a4170;--card:#344d80;--tx:#f8eee0;--mut:#dde2f0;--bd:#566ea4;--bd2:#8797c2;--ac:#f6b897;--soft:#3f5890;--ac-ink:#2a4170;--c-blue:#a9bdee;--c-navy:#a9bdee;--c-teal:#f6b897;--c-orange:#efb36a;--c-purple:#a9bdee;--c-green:#a9bdee;--c-red:#ef8b72;--ok:#4cc08a;--bad:#ec6f62;--bad-soft:#3a201e;--on-ac:#1a2a4d;--th-bg:#4a63a0;--field:#3f5890;--field-bd:#8797c2;color-scheme:dark;";
var CREAM="--bg:#fbf5ec;--card:#fff6e8;--tx:#2a4170;--mut:#4d566d;--bd:#e3d4bd;--bd2:#c9b79e;--ac:#a84e2b;--soft:#f1e6d6;--ac-ink:#fff;--c-blue:#2a4170;--c-navy:#35508a;--c-teal:#a84e2b;--c-orange:#a84e2b;--c-purple:#35508a;--c-green:#35508a;--c-red:#b5482f;--ok:#1a6a43;--bad:#a8231b;--bad-soft:#fbe9e6;--on-ac:#fff;--th-bg:#efdfc8;--field:#fffefb;--field-bd:#c9b79e;color-scheme:light;";
var F='html body [data-flip][data-flip]',css="@media screen{"+
F+'[data-flip="navy"]{'+NAVY+'background:#2f4777!important;color:#f8eee0!important;border-color:#8797c2!important}'+
F+'[data-flip="cream"]{'+CREAM+'background:#fff4e2!important;color:#2a4170!important;border-color:#c9b79e!important}'+
F+'[data-flip] :is(small,b,strong,span:not(.tag):not(.bnum),summary,li,label){color:inherit}'+
F+'::placeholder{color:var(--mut)!important;opacity:1}}'+
"html.cx-measure *{transition:none!important}";
var st=document.createElement("style");st.textContent=css;(document.head||document.documentElement).appendChild(st);

function parse(s){var m=s.match(/rgba?\(([^)]+)\)/),a;if(m){a=m[1].split(/[ ,\/]+/).map(Number);return[a[0],a[1],a[2],a[3]==null?1:a[3]]}
 m=s.match(/color\(srgb ([^)]+)\)/);if(m){a=m[1].split(/[ \/]+/).filter(Boolean).map(Number);return[a[0]*255,a[1]*255,a[2]*255,a[3]==null?1:a[3]]}return null}
function lum(c){function f(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])}
function own(s){if(s.backgroundImage.indexOf("gradient")>=0){var all=s.backgroundImage.match(/rgba?\([^)]+\)|color\(srgb [^)]+\)/g)||[];for(var i=0;i<all.length;i++){var g=parse(all[i]);if(g&&g[3]>.8)return g}}var c=parse(s.backgroundColor);return c&&c[3]>.02?c:null}
/* العائلة: كحلي (1)، فاتح (2)، أو لون مميز لا يُلمس (0) */
function family(c){var l=lum(c);if(l>.6)return 2;if(l<.22&&c[2]>c[0]+25)return 1;return 0}
var SKIP={OPTION:1,SCRIPT:1,STYLE:1,TR:1,TBODY:1,THEAD:1,TABLE:1,IMG:1,CANVAS:1,I:1,BR:1,MAIN:1,SECTION:1,HTML:1,BODY:1};
function run(){
 var root=document.documentElement;if(!document.body)return;root.classList.add("cx-measure");
 var old=document.querySelectorAll("[data-flip]");for(var i=0;i<old.length;i++)old[i].removeAttribute("data-flip");
 var base=parse(getComputedStyle(document.body).backgroundColor);if(!base||base[3]<1)base=[251,245,236,1];
 var seen=new Map();
 function bgOf(e){if(!e||e===document.body||e===root)return base;var v=seen.get(e);if(v)return v;var u=bgOf(e.parentElement),c=own(getComputedStyle(e));
  v=!c?u:c[3]>=1?c:[0,1,2].map(function(k){return c[k]*c[3]+u[k]*(1-c[3])});seen.set(e,v);return v}
 /* بالترتيب: الأب قبل الابن، فيُقاس الابن على لون أبيه بعد قلبه */
 var els=document.body.getElementsByTagName("*");
 for(var j=0;j<els.length;j++){var e=els[j],tag=e.tagName;
  if(SKIP[tag]||e.namespaceURI!=="http://www.w3.org/1999/xhtml"||!e.offsetWidth||e.offsetWidth<30||e.offsetHeight<16)continue;
  if(tag==="INPUT"&&/^(checkbox|radio|range|color|file)$/.test(e.type))continue;
  var s=getComputedStyle(e),o=own(s),boxed=parseFloat(s.borderTopWidth)>0&&parseFloat(s.borderBottomWidth)>0&&s.borderTopStyle!=="none";
  if(!(boxed||(o&&parseFloat(s.borderTopLeftRadius)>0)||tag==="TH"))continue;
  var under=family(bgOf(e.parentElement)),me=family(bgOf(e));
  if(under&&me===under){e.setAttribute("data-flip",under===1?"cream":"navy");seen.delete(e)}
 }
 void document.body.offsetHeight;root.classList.remove("cx-measure");
}
var q=0,mo=new MutationObserver(later),WATCH={subtree:true,childList:true,attributes:true,attributeFilter:["class","style","open","hidden","aria-pressed","data-theme"]};
function later(){if(q)return;q=1;requestAnimationFrame(function(){q=0;apply()})}
function apply(){mo.disconnect();run();mo.observe(document.documentElement,WATCH)}
function start(){
 apply();setTimeout(later,400);
 addEventListener("resize",later);addEventListener("hashchange",later);addEventListener("load",later);
 var mq=matchMedia("(prefers-color-scheme:dark)");if(mq.addEventListener)mq.addEventListener("change",later);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
