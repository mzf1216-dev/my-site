/* «زادك اليوم»: بنك اطمئنان للمعلم. كل فكرة: [الباب، الفكرة بصياغتنا أو النص، خطوة لمن شاء، المصدر، الرابط] */
(function(){
var W="من القرآن والسنة",R="من الدراسات",T="من أهل التربية";
var Z=[
[W,"﴿لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا﴾","ما خرج عن وسعك اليوم فضعه عن كتفك.","البقرة: ٢٨٦"],
[R,"الرفق بالنفس ثلاثة: لطف بها بدل القسوة، وتذكّر أن التقصير من طبع البشر، وملاحظة الضيق دون تضخيمه.","قل لنفسك ما كنت ستقوله لزميل عزيز.","كريستين نيف، الشفقة بالذات","https://extension.illinois.edu/everyones-mental-health-matters/self-compassion"],
[W,"«أحبُّ الأعمال إلى الله أدومها وإن قلّ».","قليل تداوم عليه خير من كثير ترهق به نفسك.","متفق عليه"],
[R,"في دراسة على يوميات موظفين، كان التقدم الصغير في عمل له معنى من أقوى ما يرفع الدافعية.","اذكر شيئًا صغيرًا تقدّمتَ فيه اليوم.","أمابيل وكرامر، ٢٠١١","https://www.hbs.edu/faculty/Pages/item.aspx?num=40244"],
[W,"﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا﴾","اليوم الصعب ليس كل أيامك.","الشرح: ٥"],
[R,"وجدت تجارب علمية أن من يكتب الأشياء التي يشكر عليها يزيد رضاه قليلًا، ويظهر ذلك أكثر في مشاعره الطيبة.","اكتب لنفسك ثلاثة أشياء حمدت الله عليها اليوم.","إيمونز ومكولو، ٢٠٠٣","https://pubmed.ncbi.nlm.nih.gov/12585811/"],
[W,"«إنّ الله لم يبعثني معنِّتًا ولا متعنِّتًا، ولكن بعثني معلِّمًا ميسِّرًا».","يسّر على نفسك كما تيسّر على طلابك.","مسلم ١٤٧٨"],
[R,"من أسباب استعادة النشاط الانفصال الذهني عن العمل في وقت الراحة، لا البعد عنه بالجسد فقط.","حدّد ساعة تُنهي عندها أعمال المدرسة.","سونيتاج وفرتز، ٢٠٠٧","https://pubmed.ncbi.nlm.nih.gov/17638488/"],
[T,"التعليم الجيد لا يُختزل في الأساليب، بل ينبع من ذات المعلم وصدقه.","لا تتقمص طريقة غيرك، علّم بما يشبهك.","باركر بالمر، شجاعة التدريس","https://www.valenciacollege.edu:443/faculty/development/courses-resources/documents/HeartofaTeacherParkerPalmer.pdf"],
[W,"«إنّ الرِّفقَ لا يكونُ في شيءٍ إلّا زانَه».","ابدأ بالرفق، ومن الرفق رفقك بنفسك.","مسلم ٢٥٩٤"],
[R,"تحليل ٩٩ دراسة وجد أن علاقة المعلم العاطفية بطلابه ترتبط بانخراطهم في التعلم ارتباطًا متوسطًا إلى كبير.","سؤالك عن حال طالب ليس وقتًا ضائعًا.","رورد وزملاؤه، ٢٠١١","https://research.vu.nl/en/publications/the-influence-of-affective-teacher-student-relationships-on-stude/"],
[W,"قال سلمان رضي الله عنه: «ولنفسك عليك حقًّا»، فقال النبي ﷺ: «صدق سلمان».","راحتك حق، وليست تقصيرًا.","البخاري ١٩٦٨"],
[R,"يرى باحثان أن رفاه المعلم وكفايته الوجدانية يدعمان علاقته بطلابه ومناخ فصله.","العناية بنفسك جزء من عنايتك بهم.","جينينجز وجرينبرج، ٢٠٠٩","https://pure.psu.edu/en/publications/the-prosocial-classroom-teacher-social-and-emotional-competence-i/"],
[T,"من الرعاية أن ترى في الطالب أحسن ما يمكن أن يكونه، وتشجعه عليه.","قل لطالب: أرى فيك كذا.","نِل نودينجز، التأكيد","https://infed.org/mobi/?p=1553"],
[W,"«ما يصيبُ المسلمَ من نَصَبٍ ولا وَصَبٍ ولا همٍّ ولا حَزَنٍ ولا أذًى ولا غمٍّ، حتى الشوكةِ يُشاكُها، إلّا كفَّرَ اللهُ بها من خطاياه».","تعبك لا يضيع.","متفق عليه: البخاري ٥٦٤١، ومسلم ٢٥٧٣"],
[R,"دقائق يومية من تدريبات بسيطة، كالانتباه للجسد وما حولك، تساعد على التعامل مع الضغط.","خذ زفيرًا طويلًا، وأحسّ بقدميك على الأرض.","منظمة الصحة العالمية","https://www.who.int/publications/i/item/9789240003927"],
[W,"«من دلَّ على خيرٍ فله مثلُ أجرِ فاعلِه».","كل خير علّمته يمتد أثره.","مسلم ١٨٩٣"],
[R,"يستمر الإنسان في عمله حين يشعر أنه يختار، وأنه يتقن، وأنه ليس وحده.","اختر أمرًا واحدًا تفعله غدًا بطريقتك.","نظرية تقرير المصير","https://selfdeterminationtheory.org/wp-content/uploads/2022/02/InPress_Chiu_SchoolLearningSupport.pdf"],
[W,"«إذا مات الإنسانُ انقطع عنه عملُه إلا من ثلاثة: إلا من صدقةٍ جارية، أو علمٍ يُنتفع به، أو ولدٍ صالحٍ يدعو له».","ما علّمتَه اليوم قد يبقى بعدك.","مسلم ١٦٣١"],
[R,"المعلمون حول العالم يذكرون العبء وتنوع حاجات الطلاب ضمن أسباب ضغطهم، فما تشعر به مشترك.","حدّث زميلًا، فغالبًا يشعر بمثلك.","تقرير TALIS 2024","https://www.oecd.org/en/publications/results-from-talis-2024_90df6235-en/full-report/thriving-in-teaching_340c1305.html"],
[W,"﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾","بين الحصتين، دقيقة ذكر تكفي.","الرعد: ٢٨"],
[R,"في أربع تجارب، زاد الرفقُ بالنفس بعد الخطأ الرغبةَ في التحسّن والمحاولة من جديد.","أخطأت اليوم؟ ارفق بنفسك ثم حاول غدًا.","برينز وتشن، ٢٠١٢","https://pubmed.ncbi.nlm.nih.gov/22645164/"],
[W,"﴿إِنَّا لَا نُضِيعُ أَجْرَ مَنْ أَحْسَنَ عَمَلًا﴾","ما لم يلحظه أحد من إحسانك محفوظ.","الكهف: ٣٠"],
[R,"في دراسة على أكثر من ألف معلم، ارتبطت ثقة المعلم بقدرته على التدريس وإدارة فصله برضا أعلى عن عمله.","تذكّر مهارة صرت تتقنها ولم تكن تتقنها.","كلاسن وتشيو، ٢٠١٠","https://doi.org/10.1037/a0019237"],
[W,"«يسِّروا ولا تُعسِّروا، وبشِّروا ولا تُنفِّروا».","ابدأ غدك ببشارة: لطلابك ولنفسك.","متفق عليه"],
[R,"تحسّن المعلمين مع سنوات الخبرة كان أسرع في المدارس ذات البيئة الأكثر دعمًا.","اطلب من زميل أن يشاركك فكرة، أو شاركه فكرتك.","كرافت وباباي، ٢٠١٤","https://journals.sagepub.com/doi/abs/10.3102/0162373713519496"],
[W,"﴿سَيَجْعَلُ اللَّهُ بَعْدَ عُسْرٍ يُسْرًا﴾","اصبر على الفصل الصعب، فالحال يتغير.","الطلاق: ٧"],
[R,"كلمة شكر قصيرة جعلت من ساعدوا أكثر استعدادًا للمساعدة مرة أخرى، لأنهم شعروا بقيمتهم.","اشكر زميلًا على شيء محدد.","جرانت وجينو، ٢٠١٠","https://www.gsb.stanford.edu/insights/frank-flynn-gratitude-gift-keeps-giving"],
[W,"«عجبًا لأمرِ المؤمن، إنَّ أمرَه كلَّه خير».","في يوم السرّاء شكر، وفي يوم الضرّاء صبر، وكلاهما لك.","صحيح مسلم"],
[R,"ترى مراجعة علمية أن علاقة المعلم بطلابه تمسّ رفاهه هو أيضًا، مع أن الدراسات المباشرة لذلك قليلة.","لحظة ودّ مع طالب قد تسعدك كما تسعده.","سبلت وزملاؤه، ٢٠١١","https://link.springer.com/article/10.1007/s10648-011-9170-y"],
[W,"«الكلمةُ الطيبةُ صدقة».","كلمة واحدة طيبة اليوم عمل يُحسب لك.","متفق عليه"],
[W,"﴿فَمَنْ يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ﴾","لا تستصغر جهدًا بذلته.","الزلزلة: ٧"],
[W,"﴿فَبِمَا رَحْمَةٍ مِنَ اللَّهِ لِنْتَ لَهُمْ﴾","اللين قوة تجمع القلوب.","آل عمران: ١٥٩"],
[W,"﴿فَقُولَا لَهُ قَوْلًا لَيِّنًا لَعَلَّهُ يَتَذَكَّرُ أَوْ يَخْشَى﴾","إن أُمر باللين مع فرعون، فالطالب أولى به.","طه: ٤٤"]];
window.ZADBANK=Z; /* تستعمله أيضًا بطاقة «زادك اليوم» في سجل المتابعة */
var box=document.getElementById("zad");if(!box)return;
var k=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%Z.length;
function src(z){return z[4]?'<a href="'+z[4]+'" target="_blank" rel="noopener">'+z[3]+'</a>':z[3]}
function item(z){return'<p class="zt">'+z[1]+'</p><p>'+z[2]+'</p><p class="zs">'+z[0]+' · '+src(z)+'</p>'}
box.innerHTML='<div class="box me zad"><h2>زادك اليوم</h2><div id="zi"></div><div class="row"><button type="button" class="btn" id="zn">فكرة أخرى</button><button type="button" class="btn alt" id="zk">📌 أعجبتني، احفظها</button></div></div><details class="box" id="zd"><summary>✏️ دفتري: أفكاري وانطباعاتي</summary><p>ما مدى رضاك؟ (إن شئت)</p><div class="faces" id="zf">'+[["😊","راضٍ جدًا"],["🙂","راضٍ"],["😐","محايد"],["🌱","أطمح للأفضل"]].map(function(f){return'<button type="button" data-f="'+f[0]+" "+f[1]+'"><i>'+f[0]+'</i>'+f[1]+'</button>'}).join("")+'</div><textarea id="zw" maxlength="1000" placeholder="اكتب ما يجول بخاطرك، لنفسك"></textarea><button type="button" class="btn" id="zs" style="width:100%;margin-top:8px">احفظ</button><p class="msg" id="zm"></p><div id="zl"></div><button type="button" class="rz" id="zw0">امسح الدفتر كله</button></details><details class="box"><summary>📚 بنك الاطمئنان كله</summary>'
 +[W,R,T].map(function(c){return'<h2>'+c+'</h2>'+Z.filter(function(z){return z[0]===c}).map(function(z){return'<div class="ind">'+item(z)+'</div>'}).join("")}).join("")
 +'</details>';
function show(){document.getElementById("zi").innerHTML=item(Z[k])}
/* دفتر المعلم: يبقى في هذا المتصفح وحده */
var NK="bousla_daftar_v1",$=function(i){return document.getElementById(i)};
function notes(){try{var a=JSON.parse(localStorage.getItem(NK));return Array.isArray(a)?a:[]}catch(e){return[]}}
function store(a){try{localStorage.setItem(NK,JSON.stringify(a));return true}catch(e){$("zm").textContent="تعذّر الحفظ في هذا المتصفح.";return false}}
var mark="";$("zf").onclick=function(e){var b=e.target.closest("button");if(!b)return;var on=!b.classList.contains("on");[].forEach.call(this.children,function(x){x.classList.remove("on")});b.classList.toggle("on",on);mark=on?b.dataset.f:""};
function add(t){var a=notes();if(a.some(function(n){return n.t===t}))return true;a.unshift({id:Date.now(),t:t});return store(a)}
function list(){var box=$("zl");box.textContent="";notes().forEach(function(n){var d=document.createElement("div");d.className="ind";var p=document.createElement("p");p.style.whiteSpace="pre-wrap";p.textContent=n.t;
 var f=document.createElement("small");f.textContent=new Date(n.id).toLocaleDateString("ar-SA")+" ";var x=document.createElement("button");x.type="button";x.className="chip";x.textContent="احذف";
 x.onclick=function(){if(confirm("حذف هذه من دفترك؟")){store(notes().filter(function(m){return m.id!==n.id}));list()}};d.appendChild(p);d.appendChild(f);d.appendChild(x);box.appendChild(d)})}
$("zs").onclick=function(){var t=$("zw").value.trim();if(!t&&!mark){$("zm").textContent="اكتب شيئًا أو اختر وجهًا.";return}t=(mark?mark+(t?"\n":""):"")+t;if(add(t)){$("zw").value="";mark="";[].forEach.call($("zf").children,function(x){x.classList.remove("on")});$("zm").textContent="حُفظ في دفترك ✓";list()}};
$("zk").onclick=function(){if(add(Z[k][1]+" — "+Z[k][3])){this.textContent="✓ في دفترك";list()}};
document.addEventListener("daftar",list);list();
$("zw0").onclick=function(){if(!notes().length){$("zm").textContent="دفترك فارغ.";return}if(confirm("سيُمسح كل ما في دفترك من هذا الجهاز، ولا يرجع. متابعة؟")&&store([])){$("zm").textContent="صار دفترك جديدًا.";$("zk").textContent="📌 أعجبتني، احفظها";list()}};
document.getElementById("zn").onclick=function(){k=(k+1)%Z.length;show();document.getElementById("zk").textContent="📌 أعجبتني، احفظها"};show();
})();
