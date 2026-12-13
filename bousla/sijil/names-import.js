// إدخال أسماء طلاب الشعبة الحالية (لصق قائمة، اسم في كل سطر). تُحفظ في متصفحك فقط.
(function(){
var host=document.getElementById("log");if(!host||!window.BOUSLA_SIJIL)return;
var sec=document.createElement("section");sec.id="nmimp";
sec.innerHTML='<details><summary><b>إدخال أسماء الطلاب (للشعبة المفتوحة)</b></summary><div style="margin-top:10px">'
+'<p class="sub" style="text-align:right">الصق الأسماء، اسم في كل سطر. تُحذف الأسماء المثالية، ولا يتكرر اسم موجود. الأسماء تُحفظ في متصفحك فقط على هذا الجهاز.</p>'
+'<textarea id="nmt" rows="8" style="width:100%;box-sizing:border-box" placeholder="اسم الطالب الأول&#10;اسم الطالب الثاني"></textarea>'
+'<div class="row"><button class="pri" id="nmb">إضافة الأسماء</button></div><div id="nmm"></div></div></details>';
host.appendChild(sec);
document.getElementById("nmb").onclick=function(){
 var list=document.getElementById("nmt").value.split(/\r?\n/).map(function(x){return x.replace(/^[\s\d\.\-\)\(]+/,"").trim()}).filter(Boolean);
 var m=document.getElementById("nmm");
 if(!list.length){m.innerHTML='<div class="box">لا توجد أسماء.</div>';return}
 var n=window.BOUSLA_SIJIL.addNames(list);
 document.getElementById("nmt").value="";
 m.innerHTML='<div class="box">أُضيف '+n+' طالب إلى '+window.BOUSLA_SIJIL.cls()+(n<list.length?' (تجاهلتُ '+(list.length-n)+' مكرر)':'')+'. راجع القائمة في الجدول.</div>';
};
})();
