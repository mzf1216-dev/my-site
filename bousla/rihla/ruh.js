/* «رحلتي»: خمسة أبواب للمعلم. كل ما هنا صياغتنا، وما يكتبه المعلم يبقى في متصفحه وحده. */
(function(){
var box=document.getElementById("ruh");if(!box)return;
var JK="bousla_jar_v1";
function $(i){return document.getElementById(i)}
function nd(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function jar(){try{var a=JSON.parse(localStorage.getItem(JK));return Array.isArray(a)?a:[]}catch(e){return[]}}
function keep(a){try{localStorage.setItem(JK,JSON.stringify(a));return true}catch(e){return false}}
var AR4=/[?&]s=ar4(&|$)/.test(location.search);
function link(u){var a=u.split("#");return"../"+a[0]+(AR4?"?s=ar4":"")+(a[1]?"#"+a[1]:"")}
function leaf(t,l){var a=jar(),d=new Date().toDateString();if(a.some(function(m){return m.t===t&&new Date(m.id).toDateString()===d}))return;a.push(l?{id:Date.now(),t:t,l:l}:{id:Date.now(),t:t});if(keep(a))document.dispatchEvent(new Event("jar"))}
function ups(){return window.upLessons?window.upLessons():[]}
var day=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function baa(n){return'<span class="rb"><svg viewBox="0 0 42 42"><path d="M6 12c0 24 30 24 30 0" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><circle cx="21" cy="37" r="3.2" fill="#c9891a"/></svg><i>'+nd(n)+'</i></span>'}

var LET=[
"أعرف أنك تعود أحيانًا إلى بيتك وفي رأسك درس لم يمشِ كما أردت. هذا ليس فشلًا، هذا قلب مشغول بطلابه. ضعه الليلة جانبًا، وغدًا تجرّبه بطريقة أخرى.",
"في فصلك طالب لا يقول شكرًا، ولا يعرف كيف يقولها. لكنه لاحظ أنك ناديته باسمه، وأنك لم تحرجه حين أخطأ. هذه تبقى معه.",
"لست مطالبًا أن تكون معلّمًا مثاليًا كل يوم. يكفي أن تكون حاضرًا، صادقًا، وأن ترجع غدًا. الرجوع وحده شجاعة.",
"الحصة التي ضحكتم فيها ضحكة صادقة لم تضع من المنهج شيئًا. فتحت بابًا يدخل منه المنهج بعدها.",
"إذا ثقل عليك اليوم فتذكّر أول مرة وقفت فيها أمام فصل. انظر كم صرت أهدأ، وكم صرت تعرف. أنت قطعت طريقًا طويلًا دون أن تلتفت.",
"بعض ما تزرعه لن تحصده أنت. سيحصده طالب بعد سنين في موقف صغير، فيفعل الصواب لأنه رآك تفعله.",
"لا تقس نفسك بمعلم رأيت منه أجمل لحظاته. أنت ترى يومك كله، وترى منه لحظة واحدة.",
"حين يقول لك طالب «ما فهمت» فقد وثق بك. خافَ أن يقولها لغيرك، وقالها لك.",
"نم جيدًا. ليس ترفًا، فغدًا ينتظرك ثلاثون وجهًا يقرؤون وجهك قبل السبورة.",
"شكرًا لأنك ما زلت تهتم. هذا أصعب ما في المهنة، وأجمل ما فيها."];

var SP=[
["البداية","استقبلهم عند الباب، وحيِّ كل طالب باسمه، ثم ابدأ.","دراسة صغيرة في المتوسطة وجدت انتباهًا أكثر وتشويشًا أقل","https://ies.ed.gov/ncee/wwc/Study/88828"],
["البداية","اكتب على السبورة إجابة، واطلب منهم أن يخمّنوا السؤال."],
["البداية","ضع صندوقًا مغلقًا على الطاولة، وقل: فيه شيء يخص درس اليوم. ثلاثة تخمينات قبل أن تفتحه."],
["البداية","ابدأ بجملة فيها خطأ مقصود، ودعهم يصطادونه."],
["وسط الحصة","«الخبير الصغير»: طالب يشرح الفكرة لزميله في دقيقة، ثم يتبادلان."],
["وسط الحصة","اطلب منهم أن يرسموا الفكرة دون كلمة واحدة، ثم يطلب كل منهم من زميله أن يخمّن معناها."],
["وسط الحصة","اجعل أحدهم «المعلم» لثلاث دقائق، واجلس أنت في مقعده واسأل."],
["وسط الحصة","قسّم السبورة قسمين: «أعرف» و«أتساءل»، ودعهم يملؤونها."],
["وسط الحصة","لغز السطر الناقص: امحُ كلمة من القاعدة، ومن يعيدها يختار اللغز التالي."],
["الختام","«بطاقة الخروج»: كلمة واحدة تلخّص الدرس، يقولها كل طالب عند الباب."],
["الختام","اسأل: لو شرحت هذا لأخيك الأصغر، ماذا تقول له؟"],
["الختام","دعهم يضعون هم سؤال الختام، واختر أجمل سؤال وانسبه لصاحبه."],
["يوم مختلف","أسبوع «المحاولة تُحسب»: صفّق لأشجع محاولة، ولو كانت خاطئة."],
["يوم مختلف","«رسالة إلى نفسي»: سطر يكتبه الطالب عمّا يريد أن يتقنه، ويفتحه آخر الفصل."],
["يوم مختلف","جدار الإنجاز: ورقة صغيرة يعلّقها كل من تغلّب على شيء كان يصعب عليه."]];

var GEM=[
["الأمان قبل المعلومة","الطالب الخائف لا يتعلم، هو فقط يختبئ."],
["سمِّ ما أحسن فيه","«أحسنت» تُنسى. «أعجبني أنك أعدت المحاولة» تبقى."],
["سؤال أقل وانتظار أطول","بعد السؤال اصمت قليلًا. في الصمت يخرج صوت من لا يتكلم."],
["الخطأ مادة الدرس","خذ الخطأ الجميل واشكر صاحبه، فقد علّم الفصل كله."],
["هدف واحد يكفي","حصة خرجوا منها بفكرة واضحة أغنى من حصة مرّت على خمس."],
["ابدأ من حيث هو","لا تسأل أين يجب أن يكون. اسأل أين هو، وخذه خطوة."],
["وأنت أيضًا","المعلم المستريح يصبر أكثر. راحتك من حق طلابك."]];

var TPL={
"للطالب":["يا {الاسم}، رأيتك اليوم تحاول وإن كان الأمر صعبًا عليك. هذا الذي يصنع الفرق، وأنا فخور بك.","يا {الاسم}، سؤالك اليوم كان جميلًا، ففتح لنا بابًا في الدرس. لا تتوقف عن السؤال.","يا {الاسم}، تغيّرت هذا الأسبوع ولاحظت ذلك. استمر، فأنا معك."],
"لولي الأمر":["السلام عليكم. أحببت أن أبشّركم أن {الاسم} أحسن اليوم في المشاركة. خبر صغير، لكني رأيت أنه يستحق أن يصلكم.","السلام عليكم. ألاحظ على {الاسم} تقدمًا واضحًا في الأيام الأخيرة. شكرًا لمتابعتكم، فأثرها ظاهر.","السلام عليكم. {الاسم} طالب لطيف في تعامله مع زملائه، وهذا من حسن تربيتكم."],
"لزميل":["أخي {الاسم}، استفدت من طريقتك أكثر مما تظن. شكرًا لك.","أخي {الاسم}، أعرف أن أسبوعك ثقيل. إن احتجت من يحمل معك شيئًا فأنا هنا."],
"لنفسي":["اليوم لم يكن سهلًا، ومع ذلك حضرت وحاولت. هذا يكفيني الليلة.","أحسنت يا {الاسم}. ما زلت تحب هذا العمل، ولو تعبت منه أحيانًا."]};

var IC={
a:'<path d="M5 11h32v22H5z"/><path d="M5 12l16 13 16-13"/>',
b:'<path d="M21 4l4 12 12 5-12 4-4 13-4-13-12-4 12-5z"/>',
c:'<path d="M21 38V24"/><path d="M21 25C8 27 4 14 12 11c1-9 17-9 18 0 8 3 4 16-9 14z"/>',
d:'<path d="M6 8h30v22H22l-9 8v-8H6z"/><path d="M13 17h16M13 23h10"/>',
e:'<path d="M9 15h24l-12 23z"/><path d="M9 15l5-9h14l5 9"/>'};
var DOORS=[["a","رسالة لك","افتحها متى احتجت كلمة"],["b","شرارة لحصة الغد","فكرة خفيفة بلا تحضير"],["c","شجرة أثرك","كل موقف جميل ورقة فيها"],["d","كلمة تُفرح","قوالب جاهزة، عدّلها وأرسلها"],["e","عصارة المهنة","سبع كلمات أبقها معك"]];
DOORS.push(["f","دورة بوصلتك","كل جزء يغذّي الذي بعده"]);IC.f='<circle cx="21" cy="21" r="17"/><path d="M28 14l-4 10-10 4 4-10z"/>';
box.innerHTML=DOORS.map(function(d,i){return'<div class="rd'+(i%2?" rd2":"")+'"><button type="button" class="rh" aria-expanded="false"><svg viewBox="0 0 42 42">'+IC[d[0]]+'</svg><span>'+d[1]+'<small>'+d[2]+'</small></span></button><div class="rp" id="rp'+d[0]+'" hidden></div></div>'}).join("");
[].forEach.call(box.querySelectorAll(".rh"),function(h){h.onclick=function(){var p=h.nextSibling,o=p.hidden;[].forEach.call(box.querySelectorAll(".rh"),function(x){x.setAttribute("aria-expanded","false");x.nextSibling.hidden=true});p.hidden=!o;h.setAttribute("aria-expanded",o);if(o)h.scrollIntoView({behavior:"smooth",block:"start"})}});

/* رسالة */
var li=day%LET.length;
$("rpa").innerHTML='<button type="button" class="env" id="env" aria-label="افتح الرسالة"><svg viewBox="0 0 200 130"><rect x="4" y="4" width="192" height="122" rx="12" fill="#ffe6c2" stroke="#c9891a" stroke-width="4"/><path d="M6 10l94 68 94-68" fill="none" stroke="#c9891a" stroke-width="4"/><circle cx="100" cy="78" r="17" fill="#b85a34"/></svg><b>إليك أيها المعلم، اضغط لتفتحها</b></button><div class="paper" id="pap" hidden><p id="lt"></p><p class="sg">من زميل يعرف ما تحمله</p><button type="button" class="rbtn" id="ln2">رسالة أخرى</button></div>';
function letter(){$("lt").textContent=LET[li];var p=$("pap");p.classList.remove("pop");void p.offsetWidth;p.classList.add("pop")}
$("env").onclick=function(){this.hidden=true;$("pap").hidden=false;letter()};
/* الرسالة والشرارة تتبعان حال اليوم فعلًا: ثقيل → كلمات مطمئنة وشرارات خفيفة، جميل → ما يحتفي ويجرّب جديدًا */
var MV=-1,LF=[[0,2,4,8,9],[1,3,6,7],[3,5,7],[5,1,9]],SF=[["البداية","الختام"],["البداية","وسط الحصة","الختام"],["البداية","وسط الحصة","الختام","يوم مختلف"],["يوم مختلف","وسط الحصة","البداية","الختام"]];
function nextIn(list,cur){var i=list.indexOf(cur);return list[(i+1)%list.length]}
function letSet(){var a=[];LET.forEach(function(_,i){a.push(i)});return MV<0?a:LF[MV]}
function spSet(){var a=[];SP.forEach(function(x,i){if(MV<0||SF[MV].indexOf(x[0])>-1)a.push(i)});if(MV===3)a.sort(function(p,q){return SF[3].indexOf(SP[p][0])-SF[3].indexOf(SP[q][0])});return a.length?a:SP.map(function(_,i){return i})}
$("ln2").onclick=function(){li=nextIn(letSet(),li);letter()};

/* شرارة */
var si=day%SP.length;
$("rpb").innerHTML='<div class="spark" id="sk"><em id="skw"></em><p id="skt"></p><p id="skl"></p><p id="sks"></p></div><button type="button" class="rbtn alt" id="skd">جرّبتها، علّقها في شجرتي</button><button type="button" class="rbtn" id="skn">شرارة أخرى</button>';
function spark(){var x=SP[si],ls=window.TODAY||[];$("skw").textContent=x[0];$("skt").textContent=x[1];$("skl").textContent=ls.length?"جرّبها اليوم في درس: "+ls[0]:"";$("sks").innerHTML=x[2]?'<a href="'+x[3]+'" target="_blank" rel="noopener">'+x[2]+'</a>':"";$("skd").textContent="جرّبتها، علّقها في شجرتي";var p=$("sk");p.classList.remove("pop");void p.offsetWidth;p.classList.add("pop")}
$("skd").onclick=function(){leaf("جرّبت: "+SP[si][1],(window.TODAY||[])[0]);this.textContent="صارت ورقة في شجرتك ✓"};document.addEventListener("today",spark);
$("skn").onclick=function(){si=nextIn(spSet(),si);spark()};spark();
window.RUHMOOD=function(v){MV=v;var l=letSet(),s=spSet();li=l[day%l.length];si=s[day%s.length];if(!$("pap").hidden)letter();spark()};

/* شجرة الأثر */
$("rpc").innerHTML='<div id="tree"></div><p class="rc" id="tc"></p><div id="tfr"></div><textarea id="tw" maxlength="300" placeholder="طالب ابتسم، سؤال أدهشك، حصة مشت كما تحب…"></textarea><button type="button" class="rbtn" id="ts">علّقها في الشجرة</button><button type="button" class="rbtn alt" id="tg">ذكّرني بلحظة جميلة</button><p class="got" id="tm" role="status"></p><p class="rn">تبقى في هذا المتصفح وحده، ولا يراها غيرك.</p><button type="button" class="rz" id="tz">ابدأ شجرة جديدة</button>';
function tree(){var up=ups(),n=jar().length,s='<svg viewBox="0 0 300 230" role="img" aria-label="شجرة أثرك"><path d="M150 224V140M150 172L112 140M150 158l40-34" stroke="#8a5a2b" stroke-width="11" fill="none" stroke-linecap="round"/><ellipse cx="150" cy="92" rx="138" ry="86" fill="#2a4170" opacity=".08"/><path d="M90 226h120" stroke="#c9891a" stroke-width="5" stroke-linecap="round"/>';
 for(var i=0;i<Math.min(n,60);i++){var r=Math.sqrt((i+.6)/60),a=i*2.39996,x=150+Math.cos(a)*r*122,y=96+Math.sin(a)*r*72;s+='<circle class="lf'+(i===n-1?" new":"")+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="11" fill="'+["#b85a34","#c9891a","#2a4170"][i%3]+'"/>'}
 up.slice(0,8).forEach(function(u,i){s+='<circle class="fr" cx="'+(84+i*19)+'" cy="'+(118+(i%2)*16)+'" r="12"/>'});
 $("tree").innerHTML=s+'</svg>';
 $("tfr").innerHTML=up.length?'<b>ثمار من نتائج طلابك</b>'+up.map(function(u){return'<p>'+esc(u.n)+": من "+nd(u.from)+"٪ إلى "+nd(u.to)+"٪</p>"}).join(""):'<p class="rn">حين ترتفع نتيجة درس في <a href="'+link("awraq/#sheets")+'">أوراق العمل</a> تظهر هنا ثمرة من نفسها.</p>';
 $("tc").textContent=n===0?"شجرتك تنتظر أول موقف.":n===1?"أول ورقة. بداية جميلة.":n===2?"ورقتان. الشجرة تكبر.":n<11?"في شجرتك "+nd(n)+" أوراق.":"في شجرتك "+nd(n)+" ورقة من أثرك."}
$("ts").onclick=function(){var t=$("tw").value.trim();if(!t){$("tm").textContent="اكتب الموقف ولو في كلمتين.";return}var a=jar();a.push({id:Date.now(),t:t});if(!keep(a)){$("tm").textContent="تعذّر الحفظ في هذا المتصفح.";return}$("tw").value="";$("tm").textContent="عُلّقت. هذه لا تضيع منك.";tree()};
var gi=-1;
$("tz").onclick=function(){if(!jar().length){$("tm").textContent="شجرتك فارغة.";return}if(!confirm("ستُمسح كل أوراق الشجرة من هذا الجهاز، ولا ترجع. متابعة؟"))return;if(!keep([])){$("tm").textContent="تعذّر المسح في هذا المتصفح.";return}$("tm").textContent="بدأت شجرة جديدة.";tree()};
$("tg").onclick=function(){var a=jar();if(!a.length){$("tm").textContent="لم تعلّق شيئًا بعد.";return}var j=Math.floor(Math.random()*a.length);if(j===gi&&a.length>1)j=(j+1)%a.length;gi=j;$("tm").textContent=new Date(a[j].id).toLocaleDateString("ar-SA")+" · "+a[j].t};
tree();document.addEventListener("jar",tree);

/* قوالب */
var cat="للطالب",ti=0;
$("rpd").innerHTML='<div class="chips" id="tpc">'+Object.keys(TPL).map(function(k){return'<button type="button">'+k+'</button>'}).join("")+'</div><input id="tpn" maxlength="30" placeholder="الاسم (إن شئت)"><div class="card"><textarea id="tpt" rows="5" aria-label="نص الرسالة"></textarea></div><button type="button" class="rbtn alt" id="tpo">صيغة أخرى</button><button type="button" class="rbtn" id="tpy">انسخها</button><a class="rbtn alt" id="tpw" target="_blank" rel="noopener">أرسلها بالواتساب</a><p class="got" id="tpm" role="status"></p><p class="rn" id="tpx"></p>';
function fill(){var n=$("tpn").value.trim(),t=TPL[cat][ti];$("tpt").value=n?t.replace("{الاسم}",n):t.replace(/يا \{الاسم\}، |أخي \{الاسم\}، /,"").replace(" يا {الاسم}","").replace("{الاسم}","ابنكم");wa();$("tpx").innerHTML=cat==="للطالب"?'تريدها مطبوعة؟ <a href="'+link("shahada/")+'">اصنع له شهادة شكر</a>':cat==="لولي الأمر"?'<a href="https://annenberg.brown.edu/publications/effect-teacher-family-communication-student-engagement-evidence-randomized-field" target="_blank" rel="noopener">في تجربة صغيرة، التواصل المتكرر مع الأسرة زاد إنجاز الواجب والمشاركة</a>':"";[].forEach.call($("tpc").children,function(b){b.classList.toggle("on",b.textContent===cat)});$("tpm").textContent=""}
function wa(){$("tpw").href="https://wa.me/?text="+encodeURIComponent($("tpt").value)}
$("tpc").onclick=function(e){var b=e.target.closest("button");if(b){cat=b.textContent;ti=0;fill()}};
$("tpo").onclick=function(){ti=(ti+1)%TPL[cat].length;fill()};$("tpn").oninput=fill;$("tpt").oninput=wa;
function sent(){leaf("كلمة طيبة "+cat)}$("tpw").onclick=sent;
$("tpy").onclick=function(){var no=function(){$("tpm").textContent="تعذّر النسخ من هذا المتصفح."};navigator.clipboard?navigator.clipboard.writeText($("tpt").value).then(function(){$("tpm").textContent="نُسخت ✓ وصارت ورقة في شجرتك";sent()},no):no()};
fill();

/* عصارة المهنة: واحدة مع كل ضغطة */
var GO=[["b","فكرة لاستقبالهم"],["d","اكتب له كلمة"],null,null,["sijil/#bl","صُغ هدف درسك"],["sijil/#plan","جهّز له خطة علاج"],["a","افتح رسالتك"]];
function go(i){var g=GO[i];if(!g)return"";return g[0].length===1?'<button type="button" class="gl" data-o="'+g[0]+'">'+g[1]+'</button>':'<a class="gl" href="'+link(g[0])+'">'+g[1]+'</a>'}
var shown=1;
function gems(){$("rpe").innerHTML=GEM.slice(0,shown).map(function(g,i){return'<div class="gem'+(i===shown-1?" pop":"")+'">'+baa(i+1)+'<div><b>'+g[0]+'</b><p>'+g[1]+'</p>'+go(i)+'</div></div>'}).join("")+'<button type="button" class="rbtn" id="gn">'+(shown<GEM.length?"التالية":"من البداية")+'</button>';$("gn").onclick=function(){shown=shown<GEM.length?shown+1:1;gems()}}
gems();

/* دورة البوصلة */
var RING=[["jadwal/","جدولك","يحدد درس اليوم"],["sijil/","الدرس","ومنه الشرارة والورقة"],["awraq/#sheets","ورقة العمل","نتيجتها تُثمر في شجرتك"],["sijil/#plan","العلاج","لمن لم يصل بعد"],["c","شجرتك","تذكّرك في اليوم الثقيل"],["d","كلمتك","تعود ورقة جديدة"]];
$("rpf").innerHTML='<svg class="needle" viewBox="0 0 42 42"><circle cx="21" cy="21" r="18" fill="#2a4170"/><path d="M21 6l5 15h-10z" fill="#c9891a"/><path d="M21 36l-5-15h10z" fill="#fff3e0"/></svg>'+RING.map(function(r,i){var in1=r[0].length===1,t=baa(i+1)+'<span><b>'+r[1]+'</b>'+r[2]+'</span>';return in1?'<button type="button" class="rg" data-o="'+r[0]+'">'+t+'</button>':'<a class="rg" href="'+link(r[0])+'">'+t+'</a>'}).join("")+'<p class="rc">ثم تدور من جديد.</p>';
window.RUH=function(k){var p=$("rp"+k);if(p.hidden)p.previousSibling.click();else p.previousSibling.scrollIntoView({behavior:"smooth"});if(k==="a")$("env").click();if(k==="c")$("tg").click()};
box.addEventListener("click",function(e){var b=e.target.closest("[data-o]");if(!b)return;if(b.dataset.o==="b"&&b.classList.contains("gl")){si=0;spark()}window.RUH(b.dataset.o)});
})();
