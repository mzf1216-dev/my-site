/* مرفقاتي: تصوير من الملف مباشرة، تحسين، وفهرس بالعناوين. كل شيء في جهاز المعلم (IndexedDB) ولا يُرسل لأحد. */
/* لا يظهر إلا حين تستدعيه التجربة (cloud.js) */
var readyDone;window.filesReady=new Promise(function(r){readyDone=r});
window.startFiles=function(){
var box=document.getElementById("att");if(!box||!window.indexedDB||box.dataset.on)return;box.dataset.on="1";
var KINDS=["شكر وتقدير","دورة أو لقاء","حصص انتظار","نشاط مدرسي","مبادرة","أخرى"],MAX=10*1024*1024,db,url=null,kind="",pend=null;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function btn(c,x,f){var b=el("button",c,x);b.type="button";b.onclick=f;return b}
function nd(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function hijri(k){try{var d=new Date(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8),12);return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab",{day:"numeric",month:"long",year:"numeric"}).format(d)}catch(e){return k}}
function store(m){return db.transaction("files",m).objectStore("files")}
function all(done){var r=store("readonly").getAll();r.onsuccess=function(){done(r.result.sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:b.id-a.id}))}}
box.innerHTML='<h2>فهرس مرفقاتي</h2><div id="att-l"></div><div class="noprint"><p class="aq">لتضيف: اضغط نوع العمل، فتفتح الكاميرا.</p><div class="ak" id="att-k"></div><label class="af2">أو اختر صورة أو ملف PDF من جهازك<input type="file" id="att-g" accept="image/*,application/pdf" hidden></label><input type="file" id="att-c" accept="image/*" capture="environment" hidden><p id="att-m" role="status"></p><p class="an">لا تصوّر وجوه الطلاب ولا أسماءهم ولا درجاتهم. المرفقات في جهازك وحده، فاحتفظ بأصلها.</p></div>';
var $=function(i){return document.getElementById(i)};
function say(t){$("att-m").textContent=t}
KINDS.forEach(function(k){$("att-k").appendChild(btn("akb",k,function(){kind=k;say("");$("att-c").click()}))});
function close(v){v.remove();if(url){URL.revokeObjectURL(url);url=null}}
function view(x){var v=el("div","av");url=URL.createObjectURL(x.blob);v.appendChild(el("b",null,x.title+" · "+hijri(x.date)));
 if(x.blob.type.indexOf("image/")===0){var i=el("img");i.src=url;i.alt=x.title;v.appendChild(i)}else{var a=el("a","abtn","افتح ملف PDF");a.href=url;a.target="_blank";a.rel="noopener";a.download=x.title+".pdf";v.appendChild(a)}
 var r=el("div","ar");r.appendChild(btn("abtn","إغلاق",function(){close(v)}));
 r.appendChild(btn("abtn alt","احذف",function(){if(!confirm("أحذف «"+x.title+"» من ملفك؟"))return;var q=store("readwrite").delete(x.id);q.onsuccess=function(){close(v);draw();if(x.cid){var g=JSON.parse(localStorage.getItem("bousla_trial_del")||"[]");g.push(x.cid);localStorage.setItem("bousla_trial_del",JSON.stringify(g));if(window.cloudSync)window.cloudSync()}}}));v.appendChild(r);document.body.appendChild(v)}
/* الفهرس: العناوين وحدها مجموعة بنوعها، والصورة تظهر بالضغط. وتظهر الصور في الطباعة. */
var prints=[];
function draw(){all(function(list){var L=$("att-l");L.innerHTML="";prints.forEach(URL.revokeObjectURL);prints=[];
 if(!list.length){L.appendChild(el("p",null,"فهرسك فارغ. أول ما تصوّر يظهر العنوان هنا."));return}
 var kinds=KINDS.concat(list.map(function(x){return x.kind}).filter(function(k){return KINDS.indexOf(k)<0}));
 kinds.forEach(function(k,n){if(kinds.indexOf(k)!==n)return;var g=list.filter(function(x){return x.kind===k});if(!g.length)return;
  L.appendChild(el("h3",null,k+" ("+nd(g.length)+")"));
  g.forEach(function(x,i){var b=btn("ai","",function(){view(x)});b.appendChild(el("i",null,nd(i+1)));var t=el("span");t.appendChild(el("b",null,x.title));t.appendChild(el("small",null,hijri(x.date)));b.appendChild(t);L.appendChild(b);
   if(x.blob.type.indexOf("image/")===0){var p=el("img","ap");p.src=URL.createObjectURL(x.blob);prints.push(p.src);p.alt=x.title;L.appendChild(p)}})})})}
/* شاشة ما بعد التصوير: تحسين وتدوير وعنوان جاهز */
function load(f,done){var u=URL.createObjectURL(f),i=new Image();i.onload=function(){var s=Math.min(1,1600/Math.max(i.width,i.height)),c=el("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);done(c)};i.onerror=function(){URL.revokeObjectURL(u);done(null)};i.src=u}
function render(src,turn,mode){var c=el("canvas"),side=turn%2;c.width=side?src.height:src.width;c.height=side?src.width:src.height;var x=c.getContext("2d");x.translate(c.width/2,c.height/2);x.rotate(turn*Math.PI/2);x.drawImage(src,-src.width/2,-src.height/2);
 if(mode){var d=x.getImageData(0,0,c.width,c.height),p=d.data,h=new Array(256).fill(0),j,n=p.length/4;
  for(j=0;j<p.length;j+=4)h[(p[j]*3+p[j+1]*6+p[j+2])/10|0]++;
  var lo=0,hi=255,s=0;while(lo<255&&(s+=h[lo])<n*.01)lo++;s=0;while(hi>0&&(s+=h[hi])<n*.04)hi--;if(hi-lo<40){lo=0;hi=255}
  var k=255/(hi-lo);for(j=0;j<p.length;j+=4){if(mode===2){var g=((p[j]*3+p[j+1]*6+p[j+2])/10-lo)*k;p[j]=p[j+1]=p[j+2]=g}else{p[j]=(p[j]-lo)*k;p[j+1]=(p[j+1]-lo)*k;p[j+2]=(p[j+2]-lo)*k}}
  x.putImageData(d,0,0)}
 return c}
function editor(src){var turn=0,mode=1,out,v=el("div","av ed"),img=el("img"),name=el("input"),modes=el("div","ar");name.maxLength=90;name.value=kind;name.setAttribute("aria-label","العنوان");
 function paint(){out=render(src,turn,mode);img.src=out.toDataURL("image/jpeg",.85);[].forEach.call(modes.children,function(b,i){b.setAttribute("aria-pressed",i===mode)})}
 ["كما هي","أوضح","أبيض وأسود"].forEach(function(t,i){modes.appendChild(btn("amd",t,function(){mode=i;paint()}))});
 v.appendChild(img);v.appendChild(modes);v.appendChild(btn("amd","أدِر الصورة",function(){turn=(turn+1)%4;paint()}));v.appendChild(name);
 var r=el("div","ar");r.appendChild(btn("abtn","احفظ في ملفي",function(){out.toBlob(function(b){add(b,name.value.trim()||kind,function(){v.remove()})},"image/jpeg",.85)}));r.appendChild(btn("abtn alt","إلغاء",function(){v.remove()}));v.appendChild(r);document.body.appendChild(v);paint()}
function add(blob,title,done){var r=store("readwrite").add({cid:newId(),title:title,kind:kind,date:today(),blob:blob});
 r.onsuccess=function(){say("حُفظ في فهرسك.");if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();done&&done();draw();if(window.cloudSync)window.cloudSync()};r.onerror=function(){say("تعذّر الحفظ على هذا الجهاز.")}}
function picked(){var f=this.files[0];this.value="";if(!f)return;
 if(f.type==="application/pdf"){if(f.size>MAX){say("الملف أكبر من ١٠ ميغابايت.");return}kind=kind||"أخرى";add(f,f.name.replace(/\.pdf$/i,"").slice(0,90));return}
 if(f.type.indexOf("image/")!==0){say("اختر صورة أو ملف PDF.");return}
 kind=kind||"أخرى";load(f,function(c){if(c)editor(c);else say("تعذّر قراءة هذه الصورة.")})}
$("att-c").onchange=picked;$("att-g").onchange=function(){kind="";picked.call(this)};
var o=indexedDB.open("bousla_files",1);
o.onupgradeneeded=function(){o.result.createObjectStore("files",{keyPath:"id",autoIncrement:true})};
o.onsuccess=function(){db=o.result;box.hidden=false;draw();readyDone()};
function done(q){return new Promise(function(ok,no){q.onsuccess=function(){ok(q.result)};q.onerror=function(){no(q.error)}})}
function newId(){return window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)}
window.filesAPI={newId:newId,all:function(){return done(store("readonly").getAll())},put:function(x){return done(store("readwrite").put(x))},remove:function(id){return done(store("readwrite").delete(id))},redraw:draw};
};
