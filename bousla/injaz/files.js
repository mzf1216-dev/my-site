/* مرفقات المعلم: صور وملفات من عمله خارج المنصة. تُحفظ في جهازه وحده (IndexedDB) ولا تُرسل لأحد. */
(function(){
var box=document.getElementById("att");if(!box||!window.indexedDB)return;
var KINDS=["حصص انتظار","نشاط مدرسي","دورة أو لقاء","مبادرة","شكر وتقدير","أخرى"],MAX=10*1024*1024,db,urls=[];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function nd(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function hijri(k){try{var d=new Date(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8),12);return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab",{day:"numeric",month:"long",year:"numeric"}).format(d)}catch(e){return k}}
function store(mode){return db.transaction("files",mode).objectStore("files")}
function all(done){var r=store("readonly").getAll();r.onsuccess=function(){done(r.result.sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:b.id-a.id}))}}
box.innerHTML='<h2>مرفقات من عملي</h2><p>صوّر ورقة من المدرسة أو أرفق ملفًا (صورة أو PDF)، فيبقى في ملف إنجازك.</p>'
+'<div class="af noprint"><label>ما هو؟<input id="att-t" maxlength="90" placeholder="مثال: حصة انتظار للصف الثالث"></label><label>نوعه<select id="att-k"></select></label><label>تاريخه<input type="date" id="att-d"></label><label class="abtn">صوّر أو اختر الملف<input type="file" id="att-f" accept="image/*,application/pdf" hidden></label><p id="att-m" role="status"></p><p class="an">لا تصوّر وجوه الطلاب ولا أسماءهم ولا درجاتهم. المرفقات في جهازك وحده، فاحتفظ بأصلها.</p></div><div id="att-l"></div>';
var $=function(i){return document.getElementById(i)};
KINDS.forEach(function(k){$("att-k").appendChild(el("option",null,k))});$("att-d").value=today();
function say(t){$("att-m").textContent=t}
function show(src){var v=el("div","av");var i=el("img");i.src=src;i.alt="";v.appendChild(i);var b=el("button","abtn","إغلاق");b.type="button";v.appendChild(b);v.onclick=function(){v.remove()};document.body.appendChild(v)}
function draw(){all(function(list){
 var L=$("att-l");L.innerHTML="";urls.forEach(URL.revokeObjectURL);urls=[];
 if(!list.length){L.appendChild(el("p",null,"لا مرفقات بعد."));return}
 L.appendChild(el("p","ac",list.length===1?"مرفق واحد":list.length===2?"مرفقان":nd(list.length)+(list.length<=10?" مرفقات":" مرفقًا")));
 list.forEach(function(x){var u=URL.createObjectURL(x.blob);urls.push(u);var c=el("div","ai"),img=x.blob.type.indexOf("image/")===0,m;
  if(img){m=el("button","am");m.type="button";var p=el("img");p.src=u;p.alt=x.title;m.appendChild(p);m.onclick=function(){show(u)}}
  else{m=el("a","am pdf","PDF · افتح");m.href=u;m.target="_blank";m.rel="noopener";m.download=x.title+".pdf"}
  var t=el("div","ax");t.appendChild(el("b",null,x.title));t.appendChild(el("span",null,x.kind+" · "+hijri(x.date)));
  var d=el("button","ad noprint","احذف");d.type="button";d.onclick=function(){if(!confirm("أحذف «"+x.title+"» من ملفك؟"))return;var r=store("readwrite").delete(x.id);r.onsuccess=draw};t.appendChild(d);
  c.appendChild(m);c.appendChild(t);L.appendChild(c)})})}
/* تصغير الصورة قبل حفظها حتى لا يمتلئ الجهاز */
function shrink(f,done){if(f.type.indexOf("image/")!==0)return done(f);var u=URL.createObjectURL(f),i=new Image();
 i.onload=function(){var s=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){done(b||f)},"image/jpeg",.85)};
 i.onerror=function(){URL.revokeObjectURL(u);done(null)};i.src=u}
$("att-f").onchange=function(){var f=this.files[0],inp=this;if(!f)return;
 var img=f.type.indexOf("image/")===0,pdf=f.type==="application/pdf";
 if(!img&&!pdf){say("اختر صورة أو ملف PDF.");inp.value="";return}
 if(pdf&&f.size>MAX){say("الملف أكبر من ١٠ ميغابايت.");inp.value="";return}
 say("جارٍ الحفظ…");shrink(f,function(b){inp.value="";if(!b){say("تعذّر قراءة هذه الصورة.");return}
  var k=$("att-k").value,r=store("readwrite").add({title:$("att-t").value.trim()||k,kind:k,date:$("att-d").value||today(),blob:b});
  r.onsuccess=function(){$("att-t").value="";say("حُفظ في ملف إنجازك.");if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();draw()};
  r.onerror=function(){say("تعذّر الحفظ على هذا الجهاز.")}})};
var o=indexedDB.open("bousla_files",1);
o.onupgradeneeded=function(){o.result.createObjectStore("files",{keyPath:"id",autoIncrement:true})};
o.onsuccess=function(){db=o.result;box.hidden=false;draw()};
})();
