// إدخال أسماء طلاب الشعبة الحالية (لصق قائمة، اسم في كل سطر). تُحفظ في متصفحك فقط.
(function(){
var host=document.getElementById("log");if(!host||!window.BOUSLA_SIJIL)return;
var sec=document.createElement("section");sec.id="nmimp";
sec.innerHTML='<details><summary><b>إدخال أسماء الطلاب (للشعبة المفتوحة)</b></summary><div style="margin-top:10px">'
+'<p class="sub" style="text-align:right">الصق الأسماء، اسم في كل سطر. تُحذف الأسماء المثالية. إن كان الاسم موجودًا (مع اختلاف في الهمزات أو «بن»)، يُحدَّث ولا يتكرر، وتبقى درجاته. الأسماء تُحفظ في متصفحك فقط على هذا الجهاز.</p>'
+'<textarea id="nmt" rows="8" style="width:100%;box-sizing:border-box" placeholder="اسم الطالب الأول&#10;اسم الطالب الثاني"></textarea>'
+'<div class="row"><button class="pri" id="nmb">إضافة الأسماء</button></div><div id="nmm"></div></div></details>';
host.appendChild(sec);
document.getElementById("nmb").onclick=function(){
 var list=document.getElementById("nmt").value.split(/\r?\n/).map(function(x){return x.replace(/^[\s\d\.\-\)\(]+/,"").trim()}).filter(Boolean);
 var m=document.getElementById("nmm");
 if(!list.length){m.innerHTML='<div class="box">لا توجد أسماء.</div>';return}
 var r=window.BOUSLA_SIJIL.addNames(list),n=r.add;
 document.getElementById("nmt").value="";
 m.innerHTML='<div class="box">أُضيف '+r.add+' طالب جديد، وحُدّث اسم '+r.upd+' طالب موجود، في '+window.BOUSLA_SIJIL.cls()+'. راجع القائمة في الجدول.</div>';
};

// نقل طلاب الشعبة المفتوحة إلى شعبة أخرى (مع التراجع)
var CLS=(function(){var A=["ثالث 1","ثالث 2","ثالث 3","ثالث 4","ثالث 5"];try{var m=JSON.parse(localStorage.getItem("bousla_my_cls")),r=A.filter(function(c){return m.indexOf(c)>-1});if(r.length)return r}catch(e){}return A})(),KB="is_g9_tracker_v1",UK="bousla_move_undo";
function keyOf(c){return KB+(c=="ثالث 2"?"_c2":c=="ثالث 3"?"_c3":c=="ثالث 4"?"_c4":c=="ثالث 5"?"_c5":"")}
function nk(x){return String(x).replace(/[ً-ٟـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[^ء-ي ]/g," ").split(/\s+/).filter(function(w){return w&&w!="بن"&&w!="ابن"}).join(" ")}
var mv=document.createElement("section");mv.id="mvst";
mv.innerHTML='<details><summary><b>نقل طلاب الشعبة المفتوحة إلى شعبة أخرى</b></summary><div style="margin-top:10px">'
+'<p class="sub" style="text-align:right">للتصحيح عند إدخال طلاب في شعبة خاطئة. تُنقل أسماؤهم ودرجاتهم، ويُتجاهل من كان اسمه موجودًا في الشعبة الهدف. ثم تُفرَّغ الشعبة الحالية من الطلاب. نزّل نسخة احتياطية قبل النقل.</p>'
+'<label>انقل إلى <select id="mvt"></select></label>'
+'<div class="row"><button class="pri" id="mvb">نقل جميع طلاب هذه الشعبة</button> <button id="mvd" style="border-color:#c0392b;color:#c0392b">حذف جميع طلاب هذه الشعبة</button> <button id="mvu">تراجع عن آخر نقل أو حذف</button></div><div id="mvm"></div></div></details>';
host.appendChild(mv);
var sel=document.getElementById("mvt");
CLS.filter(function(c){return c!=window.BOUSLA_SIJIL.cls()}).forEach(function(c){var o=document.createElement("option");o.textContent=c;sel.appendChild(o)});
function msg(h){document.getElementById("mvm").innerHTML='<div class="box">'+h+'</div>'}
document.getElementById("mvb").onclick=function(){
 var B=window.BOUSLA_SIJIL,S=B.state(),from=B.cls(),to=sel.value,n=S.st.length;
 if(!n){msg("لا يوجد طلاب في "+from+" لنقلهم.");return}
 if(!confirm("سيُنقل "+n+" طالب من "+from+" إلى "+to+" ثم تُفرَّغ "+from+". متابعة؟"))return;
 var tk=keyOf(to),raw=localStorage.getItem(tk),T=null;try{T=raw&&JSON.parse(raw)}catch(e){}
 var undo={from:from,to:to,fromRaw:localStorage.getItem(keyOf(from)),toRaw:raw};
 var moving=JSON.parse(JSON.stringify(S.st)),ids={};
 var cs=(S.cs||[]).filter(function(c){return moving.some(function(m){return m.id==c.sid})});
 if(!T||!Array.isArray(T.st)){T=JSON.parse(JSON.stringify(S));T.st=[];T.cs=[]}
 T.st=T.st.filter(function(x){return !x.ex});
 var have={};T.st.forEach(function(x){have[nk(x.name)]=1});
 var moved=0,skipped=0,movedIds={};
 moving.forEach(function(m){if(m.ex)return;if(have[nk(m.name)]){skipped++;return}have[nk(m.name)]=1;T.st.push(m);movedIds[m.id]=1;moved++});
 T.cs=(T.cs||[]).concat(cs.filter(function(c){return movedIds[c.sid]}));
 if(T.st.length&&!T.st.some(function(x){return x.id==T.sel}))T.sel=T.st[0].id;
 try{localStorage.setItem(UK,JSON.stringify(undo));localStorage.setItem(tk,JSON.stringify(T))}catch(e){msg("تعذّر الحفظ.");return}
 B.clearStudents();
 msg("نُقل "+moved+" طالب إلى "+to+(skipped?" وتُجوهل "+skipped+" موجود فيها مسبقًا":"")+". غيّر الشعبة من القائمة أعلى السجل لتراهم.");
};
document.getElementById("mvd").onclick=function(){
 var B=window.BOUSLA_SIJIL,from=B.cls(),n=B.state().st.length;
 if(!n){msg("لا يوجد طلاب في "+from+".");return}
 if(!confirm("سيُحذف جميع طلاب "+from+" ("+n+" طالب) مع درجاتهم. هل أنت متأكد؟"))return;
 var raw=localStorage.getItem(keyOf(from));
 try{localStorage.setItem(UK,JSON.stringify({from:from,to:from,fromRaw:raw,toRaw:raw}))}catch(e){}
 B.clearStudents();
 msg("حُذف "+n+" طالب من "+from+". إن حذفتهم بالخطأ فاضغط «تراجع عن آخر نقل أو حذف».");
};
document.getElementById("mvu").onclick=function(){
 var u;try{u=JSON.parse(localStorage.getItem(UK))}catch(e){}
 if(!u){msg("لا يوجد نقل سابق للتراجع عنه.");return}
 if(!confirm("التراجع عن آخر عملية على "+u.from+"؟"))return;
 [[u.from,u.fromRaw],[u.to,u.toRaw]].forEach(function(p){if(p[1]==null)localStorage.removeItem(keyOf(p[0]));else localStorage.setItem(keyOf(p[0]),p[1])});
 localStorage.removeItem(UK);location.reload();
};
})();
