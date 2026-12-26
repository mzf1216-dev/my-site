/* «رحلتي» في شاشة واحدة: أيقونات صغيرة، تفتح الواحدة فتغيب البقية، وتضغطها ثانية فترجع. */
(function(){
function $(i){return document.getElementById(i)}
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
var zad=$("zad"),ruh=$("ruh");if(!zad||!ruh||!zad.children.length)return;
var rd=ruh.querySelectorAll(".rd"),book=$("zd"),bank=zad.querySelector("details:last-of-type");
var IC={
a:'<path d="M5 11h32v22H5z"/><path d="M5 12l16 13 16-13"/>',b:'<path d="M21 4l4 12 12 5-12 4-4 13-4-13-12-4 12-5z"/>',
c:'<path d="M21 38V24"/><path d="M21 25C8 27 4 14 12 11c1-9 17-9 18 0 8 3 4 16-9 14z"/>',d:'<path d="M6 8h30v22H22l-9 8v-8H6z"/><path d="M13 17h16M13 23h10"/>',
e:'<path d="M9 15h24l-12 23z"/><path d="M9 15l5-9h14l5 9"/>',f:'<circle cx="21" cy="21" r="17"/><path d="M28 14l-4 10-10 4 4-10z"/>',
book:'<path d="M9 5h25v32H9z"/><path d="M15 5v32M21 14h8M21 21h8"/>',bank:'<path d="M21 36S5 27 5 15c0-10 13-12 16-3 3-9 16-7 16 3 0 12-16 21-16 21z"/>',
today:'<circle cx="21" cy="21" r="8"/><path d="M21 3v6M21 33v6M3 21h6M33 21h6M8 8l5 5M29 29l5 5M34 8l-5 5M13 29l-5 5"/>',
day:'<path d="M15 11h22M15 21h22M15 31h22M6 11h1M6 21h1M6 31h1"/>',trip:'<path d="M10 38V6M10 8h24l-6 8 6 8H10"/>',grow:'<path d="M6 36h30M9 30l9-10 6 6 11-14M27 12h8v8"/>'};

var st=el("div");st.id="stage";
var mo=$("mood");zad.before(mo);
var grid=el("nav");grid.id="tiles";mo.after(grid);grid.after(st);st.after(zad);
/* الأقسام في مسرح واحد، ولا يظهر منها إلا المختار */
function wrap(n){var w=el("div","hp");w.hidden=true;w.appendChild(n);st.appendChild(w);return w}
st.appendChild(ruh);[].forEach.call(rd,function(r){r.hidden=true});
book.open=true;bank.open=true;

/* بنك الاطمئنان: باب ثم فكرة واحدة */
var groups=[],cur=null;[].forEach.call(bank.children,function(c){if(c.tagName==="H2"){cur={n:c.textContent,a:[]};groups.push(cur)}else if(c.tagName==="DIV"&&cur)cur.a.push(c.innerHTML)});
var bv=el("div","box"),gi=0,ti=0;
bv.innerHTML='<div class="chips" id="bkc">'+groups.map(function(g){return'<button type="button">'+g.n+'</button>'}).join("")+'</div><div id="bkt"></div><button type="button" class="rbtn" id="bkn">التالية</button>';
function thought(){[].forEach.call(bv.querySelectorAll("#bkc button"),function(b,i){b.classList.toggle("on",i===gi)});bv.querySelector("#bkt").innerHTML=groups[gi].a[ti]}
bv.querySelector("#bkc").onclick=function(e){var b=e.target.closest("button");if(!b)return;gi=[].indexOf.call(this.children,b);ti=0;thought()};
bv.querySelector("#bkn").onclick=function(){ti=(ti+1)%groups[gi].a.length;thought()};
thought();bank.hidden=true;

var grow=$("grow"),links=el("div","row");links.id="outs";
[].forEach.call(document.querySelectorAll("#top a.door"),function(a){a.className="btn alt";a.textContent=a.querySelector("span").firstChild.textContent;links.appendChild(a)});
var gw=el("div");gw.appendChild(grow);gw.appendChild(links);
var gz=el("button","rz");gz.type="button";gz.textContent="صفّر «طوِّر نفسك»";gz.onclick=function(){var w=grow.querySelector("[data-wipe]");if(w)w.click()};gw.appendChild(gz);

var T=[["a","رسالة لك",rd[0]],["b","شرارة",rd[1]],["c","شجرة أثرك",rd[2]],
["d","كلمة تُفرح",rd[3]],["e","عصارة المهنة",rd[4]],["book","دفتري",wrap(book)],
["today","درس اليوم",wrap($("today"))],["day","نصائح الحصة",wrap($("day"))],["trip","عامي الدراسي",wrap($("trip"))],
["grow","طوِّر نفسك",wrap(gw)],["bank","اطمئنان",wrap(bv)],["f","دورة بوصلتك",rd[5]]];
$("day").classList.add("on");$("trip").classList.add("on");grow.classList.add("on");
$("more").hidden=true;$("top").hidden=true;$("now").hidden=true;
grid.innerHTML=T.map(function(t,i){return'<button type="button" class="tl c'+(i%3)+'" data-k="'+t[0]+'" aria-expanded="false"><span class="ti"><svg viewBox="0 0 42 42">'+IC[t[0]]+'</svg></span><b>'+t[1]+'</b></button>'}).join("");
var open=null;
function show(k){
 open=k;
 T.forEach(function(t){var on=t[0]===k;t[2].hidden=!on;var p=t[2].querySelector(".rp");if(p)p.hidden=!on});
 [].forEach.call(grid.children,function(b){var on=b.dataset.k===k;b.hidden=!!k&&!on;b.classList.toggle("on",on);b.setAttribute("aria-expanded",on)});
 grid.classList.toggle("one",!!k);zad.hidden=!!k;mo.classList.toggle("off",!!k);
 if(k==="grow")window.grow_?window.grow_():0;
 if(k&&grid.getBoundingClientRect().top<0)grid.scrollIntoView(); /* بلا تمرير متحرك: قد يبتلع أول ضغطة */
}
grid.onclick=function(e){var b=e.target.closest("button");if(b)show(open===b.dataset.k?null:b.dataset.k)};

/* وجه اليوم ↔ صفّ من ثلاث بطاقات: أربعة وجوه × ثلاثة أعمدة = اثنتا عشرة بطاقة. الصف المناسب يتقدّم ويُميَّز، والبقية في مكانها */
var FIT=[["a","bank","book"],["b","e","f"],["today","day","trip"],["c","d","grow"]];
var WHY=["الأقرب لك الآن: ما يطمئنك قبل أي عمل.","الأقرب لك الآن: دفعة صغيرة تكفي.","الأقرب لك الآن: وقت مناسب للتخطيط.","الأقرب لك الآن: وثّق سبب يومك وشاركه."];
window.HUBMOOD=function(){
 var on=mo.querySelector(".faces .on"),v=on?+on.dataset.m:-1,old=mo.querySelector(".fit");if(old)old.remove();
 [].forEach.call(grid.children,function(b){var s=v>=0&&FIT[v].indexOf(b.dataset.k)>-1;b.classList.toggle("sug",s)});
 if(v>=0){var p=el("p","fit");p.textContent=WHY[v];mo.appendChild(p)}
};
window.HUBMOOD();
window.RUH=function(k){show(k);if(k==="a"&&!$("env").hidden)$("env").click();if(k==="c")$("tg").click()};
})();
