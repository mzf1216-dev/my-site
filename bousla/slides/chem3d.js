/* مجسمات الكيمياء: لا تتحرك من نفسها، يحركها المعلم بالزر أو السحب أو الشريط */
(function(){
var CSS='.m3d{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;cursor:default;color:#2a4170}'+
'.m3d canvas{width:100%;max-width:640px;height:40vh;touch-action:none;cursor:grab;background:#fff;border:2px solid #2a4170;border-radius:18px}'+
'.m3d nav{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}'+
'.m3d button{font:800 1rem var(--font,Tajawal),sans-serif;color:#2a4170;background:#fff;border:2px solid #2a4170;border-radius:30px;min-height:40px;padding:2px 16px;cursor:pointer}'+
'.m3d button[aria-pressed=true]{background:#2a4170;color:#FFF3E0}'+
'.m3d input[type=range]{width:100%;max-width:640px;accent-color:#2a4170;cursor:pointer}'+
'.m3d .say{background:#ffe6c2;border-radius:14px;padding:6px 14px;max-width:640px;text-align:center;font-weight:800;line-height:1.8}'+
'.m3d bdi{direction:ltr;unicode-bidi:isolate}.m3d svg{width:100%;max-width:420px;height:auto}.m3d .en{width:100%;display:flex;justify-content:center}.m3d .en svg{max-height:20vh}'+
'@media(min-width:900px){.m3d{display:grid;grid-template-columns:1.25fr 1fr;column-gap:16px;align-items:center}.m3d canvas{grid-column:1;grid-row:1/4;height:54vh}.m3d>nav,.m3d>input,.m3d>.say,.m3d>.en{grid-column:2}}'+
'@media(max-width:899px){.m3d canvas{height:30vh}}';
var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
var COL={C:["#8b93a3","#2c313c",.42],H:["#ffffff","#b9c2d6",.27],O:["#f0a0ac","#9a3b4a",.4],N:["#cfe4ff","#4f7fc4",.41]};
function hd(n){return String(n).replace(/[0-9]/g,function(c){return"٠١٢٣٤٥٦٧٨٩"[c]})}
function mix(a,b,f){return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
/* رسّام ثلاثي الأبعاد صغير: كرات وروابط مرتبة حسب العمق */
function view(cv,scale,scene){
var rx=-.3,ry=.35,d=null,g=cv.getContext("2d");
function paint(){var r=cv.getBoundingClientRect(),q=window.devicePixelRatio||1,W=r.width,H=r.height;if(!W)return;
cv.width=W*q;cv.height=H*q;g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);
var u=Math.min(W/scale[0],H/scale[1]),cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry);
function pr(p){var x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy,y=p[1]*cx-z*sx,z2=p[1]*sx+z*cx,f=14/(14-z2);return[W/2+x*u*f,H/2-y*u*f,z2,f*u]}
var s=scene(),items=[];
(s.lines||[]).forEach(function(l){var a=pr(l[0]),b=pr(l[1]);items.push({z:(a[2]+b[2])/2-(l[3]?99:0),a:a,b:b,w:l[2]||.1,al:l[4]==null?1:l[4],c:l[5]})});
s.atoms.forEach(function(a){var p=pr(a.p);items.push({z:p[2],p:p,t:a.t,r:a.r||1})});
items.sort(function(a,b){return a.z-b.z});
items.forEach(function(o){
if(o.a){g.globalAlpha=o.al;g.strokeStyle=o.c||"#7b86a6";g.lineWidth=o.w*u;g.lineCap="round";g.beginPath();g.moveTo(o.a[0],o.a[1]);g.lineTo(o.b[0],o.b[1]);g.stroke();g.globalAlpha=1;return}
var c=COL[o.t],R=c[2]*o.r*o.p[3],x=o.p[0],y=o.p[1],gr=g.createRadialGradient(x-R*.35,y-R*.4,R*.1,x,y,R);
gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,7);g.fill();
if(o.r>.8){g.fillStyle=o.t=="H"?"#2a4170":"#fff";g.font="800 "+Math.round(R*.85)+"px Tajawal,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(o.t,x,y+1)}})}
cv.addEventListener("pointerdown",function(e){d=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
cv.addEventListener("pointermove",function(e){if(!d)return;ry+=(e.clientX-d[0])*.008;rx=Math.max(-1.3,Math.min(1.3,rx+(e.clientY-d[1])*.008));d=[e.clientX,e.clientY];paint()});
["pointerup","pointercancel"].forEach(function(n){cv.addEventListener(n,function(){d=null})});
cv.addEventListener("keydown",function(e){var k={ArrowLeft:[0,-.2],ArrowRight:[0,.2],ArrowUp:[-.2,0],ArrowDown:[.2,0]}[e.key];if(k){e.preventDefault();e.stopPropagation();rx+=k[0];ry+=k[1];paint()}});
if(window.ResizeObserver)new ResizeObserver(paint).observe(cv);
return paint}

/* ١) احتراق الميثان */
var T="CHHHHOOOO".split("");
function ch4(c){var k=.62;return[c,[c[0]+k,c[1]+k,c[2]+k],[c[0]-k,c[1]-k,c[2]+k],[c[0]-k,c[1]+k,c[2]-k],[c[0]+k,c[1]-k,c[2]-k]]}
var S0=ch4([-2.3,0,0]).concat([[1.6,1.1,0],[2.7,1.1,0],[1.6,-1.1,0],[2.7,-1.1,0]]);
var S1=[[-2.4,.2,0],[-3.3,1.5,.6],[-1.1,-1.6,.8],[-1.2,1.5,-.8],[-3.2,-1.3,-.6],[.4,1.4,.4],[2.6,1.5,-.5],[.6,-1.2,-.4],[3,-.8,.6]];
/* C ثم H×4 ثم O×4: ذرتا الأكسجين ٥ و٦ مع الكربون، و٧ و٨ في الماء */
var S2=[[-2.2,0,0],[1.45,.75,.25],[2.75,.75,-.25],[1.45,-1.45,-.25],[2.75,-1.45,.25],[-3.4,0,0],[-1,0,0],[2.1,1.2,0],[2.1,-1,0]];
var B=[[[0,1],[0,2],[0,3],[0,4],[5,6],[7,8]],[],[[0,5,2],[0,6,2],[7,1],[7,2],[8,3],[8,4]]];
B[0].splice(4,2,[5,6,2],[7,8,2]);
var SAY=['قبل التفاعل: <bdi>CH₄ + 2O₂</bdi> · تسع ذرات: ١ كربون، و٤ هيدروجين، و٤ أكسجين.',
'تنكسر الروابط، وكسرها يحتاج إلى طاقة.',
'النواتج: <bdi>CO₂ + 2H₂O</bdi> · الذرات التسع نفسها، وانطلقت طاقة: <bdi>ΔH = −891 kJ</bdi>'];
function energy(n){var P=[[92,62],[210,16],[328,118]][n];return'<svg viewBox="0 0 420 140" role="img" aria-label="مخطط الطاقة: المتفاعلات أعلى من النواتج"><path d="M40 62H140C175 62 180 16 210 16S250 118 285 118H390" fill="none" stroke="#2a4170" stroke-width="4"/><text x="90" y="86" text-anchor="middle" font-size="15" font-weight="800" fill="#2a4170">المتفاعلات</text><text x="340" y="106" text-anchor="middle" font-size="15" font-weight="800" fill="#2a4170">النواتج</text><circle cx="'+P[0]+'" cy="'+P[1]+'" r="9" fill="#ffe6c2" stroke="#2a4170" stroke-width="4"/></svg>'}
function react(box){
box.innerHTML='<canvas tabindex="0" aria-label="جزيئات احتراق الميثان، اسحب لتديرها"></canvas><nav>'+["المتفاعلات","تنكسر الروابط","النواتج"].map(function(n,i){return'<button type="button" data-n="'+i+'" aria-pressed="'+(i==0)+'">'+n+"</button>"}).join("")+'</nav><div class="say" aria-live="polite">'+SAY[0]+"</div><div class=\"en\">"+energy(0)+"</div>";
var S=[S0,S1,S2],cur=S0.slice(),n=0,run=0;
var paint=view(box.querySelector("canvas"),[8.6,4.6],function(){return{atoms:T.map(function(t,i){return{t:t,p:cur[i]}}),lines:[].concat.apply([],B[n].map(function(b){var p=cur[b[0]],q=cur[b[1]];return b[2]?[-.11,.11].map(function(o){return[[p[0],p[1]+o,p[2]],[q[0],q[1]+o,q[2]],.08]}):[[p,q,.12]]}))}});
box.addEventListener("click",function(e){var b=e.target.closest("[data-n]");if(!b)return;var m=+b.dataset.n,from=cur.slice(),t0=null,id=++run;n=1;
[].forEach.call(box.querySelectorAll("[data-n]"),function(x){x.setAttribute("aria-pressed",x==b)});
box.querySelector(".say").innerHTML=SAY[m];box.querySelector(".en").innerHTML=energy(m);
requestAnimationFrame(function tick(t){if(id!=run)return;if(t0==null)t0=t;var f=Math.min(1,(t-t0)/900),s=f*f*(3-2*f);cur=from.map(function(p,i){return mix(p,S[m][i],s)});if(f==1)n=m;paint();if(f<1)requestAnimationFrame(tick)})});
paint()}

/* ٢) منحنى تسخين ١٨٠ g من الماء (مختبر حل المشكلات ص ٢٨) */
var SEG=[["الثلج يسخن",-20,0,7.31,"تزداد حركة الجزيئات في أماكنها، فترتفع درجة الحرارة."],
["انصهار",0,0,60.1,"الحرارة تفكك ترتيب الثلج، فتثبت درجة الحرارة."],
["الماء يسخن",0,100,75.3,"تزداد سرعة الجزيئات، فترتفع درجة الحرارة."],
["تبخر",100,100,407,"الحرارة تفصل الجزيئات بعضها عن بعض، فتثبت درجة الحرارة."],
["البخار يسخن",100,120,7.24,"تزداد سرعة جزيئات البخار، فترتفع درجة الحرارة."]];
function graph(v){var X=function(s){return 46+s*72},Y=function(t){return 130-(t+20)*.8},pts=[[0,-20]].concat(SEG.map(function(g,i){return[i+1,g[2]]}));
var i=Math.min(4,Math.floor(v)),f=v-i,T=SEG[i][1]+(SEG[i][2]-SEG[i][1])*f;
return'<svg viewBox="0 0 420 150" role="img" aria-label="منحنى تسخين الماء، رسم مبسط"><path d="M46 8V130H412" fill="none" stroke="#7b86a6" stroke-width="2"/>'+[0,100].map(function(t){return'<text x="38" y="'+(Y(t)+4)+'" text-anchor="end" font-size="12" font-weight="800" fill="#2a4170">'+t+"</text>"}).join("")+'<polyline fill="none" stroke="#2a4170" stroke-width="4" stroke-linejoin="round" points="'+pts.map(function(p){return X(p[0])+","+Y(p[1])}).join(" ")+'"/><circle cx="'+X(v)+'" cy="'+Y(T)+'" r="9" fill="#ffe6c2" stroke="#2a4170" stroke-width="4"/><text x="230" y="147" text-anchor="middle" font-size="12" font-weight="800" fill="#2a4170">الحرارة المضافة (رسم مبسط غير متناسب)</text></svg>'}
function heat(box){
box.innerHTML='<canvas tabindex="0" aria-label="جزيئات الماء، اسحب لتدير الصندوق"></canvas><input type="range" min="0" max="500" value="50" aria-label="الحرارة المضافة" dir="ltr"><div class="say" aria-live="polite"></div><div class="en"></div>';
var v=.5,M=[],i;
for(i=0;i<27;i++){var x=i%3-1,y=Math.floor(i/3)%3-1,z=Math.floor(i/9)-1;M.push({ice:[x*.95,y*.95-.55,z*.95],liq:[x*1.15+(rnd(i)-.5)*.6,y*.6-1+(rnd(i+40)-.5)*.3,z*1.15+(rnd(i+80)-.5)*.6],gas:[(rnd(i+120)-.5)*4.6,(rnd(i+160)-.5)*3.6,(rnd(i+200)-.5)*3.4],o:rnd(i+240)})}
var box3=[],c=[-1,1],a,b;c.forEach(function(p){c.forEach(function(q){box3.push([[-2.6,p*2.1,q*2],[2.6,p*2.1,q*2]],[[p*2.6,-2.1,q*2],[p*2.6,2.1,q*2]],[[p*2.6,q*2.1,-2],[p*2.6,q*2.1,2]])})});
var paint=view(box.querySelector("canvas"),[7.4,5.4],function(){
var k=Math.min(4,Math.floor(v)),f=v-k,atoms=[],lines=box3.map(function(l){return[l[0],l[1],.025,1]});
M.forEach(function(m,j){var p,shake=k==0?.04+f*.12:0,flow=k==2?f:0;
if(k==0)p=m.ice;else if(k==1)p=j/27<f?m.liq:m.ice;else if(k==2)p=m.liq;else if(k==3)p=26-j<f*27-.001?m.gas:m.liq;else p=m.gas;
p=[p[0]+Math.sin(v*40+j*2.3)*(shake+flow*.16+(k==4?.25:0)),p[1]+Math.cos(v*33+j*1.7)*(shake+flow*.07+(k==4?.25:0)),p[2]+Math.sin(v*27+j*3.1)*(shake+flow*.16)];
var an=m.o*6.28+(k==0||(k==1&&p===m.ice)?0:v*9),h1=[p[0]+Math.cos(an)*.27,p[1]+.17,p[2]+Math.sin(an)*.27],h2=[p[0]+Math.cos(an+1.9)*.27,p[1]+.17,p[2]+Math.sin(an+1.9)*.27];
atoms.push({t:"O",p:p,r:.6},{t:"H",p:h1,r:.55},{t:"H",p:h2,r:.55})});
return{atoms:atoms,lines:lines}});
function show(){var k=Math.min(4,Math.floor(v)),f=v-k,g=SEG[k],T=Math.round(g[1]+(g[2]-g[1])*f),q=0;for(var n=0;n<k;n++)q+=SEG[n][3];q+=g[3]*f;
box.querySelector(".say").innerHTML=g[0]+' · درجة الحرارة <bdi>\u2066'+(T<0?"−"+(-T):T)+' °C\u2069</bdi><br>الحرارة الممتصة <bdi>'+q.toFixed(1)+' kJ</bdi><br>'+g[4]+'<br>هذا المقطع كله يحتاج <bdi>'+g[3]+' kJ</bdi> لكتلة <bdi>180 g</bdi>';
box.querySelector(".en").innerHTML=graph(v);paint()}
box.querySelector("input").addEventListener("input",function(e){v=e.target.value/100;show()});
show()}

/* ٣) نظرية التصادم: احتمالات الشكل ٢-٤ للتفاعل CO + NO₂ */
function coll(box){
var NAMES=["تصادم أ","تصادم ب","تصادم ج","تصادم د"],
SAY0='التفاعل: <bdi>CO + NO₂ → CO₂ + NO</bdi><br>اختر تصادمًا، وتوقّع قبل أن تضغط: هل ينجح؟',
SAY=['<b>اتجاه غير صحيح (O مع O).</b> ارتدّت الجزيئات: ذرة الكربون لم تلامس ذرة أكسجين، فلا روابط جديدة.','<b>اتجاه غير صحيح (C مع N).</b> ارتدّت الجزيئات مع أن السرعة كافية.','<b>تصادم مثمر.</b> تكوّن المعقد المنشط لحظةً، ثم انتقلت ذرة أكسجين إلى <bdi>CO</bdi> فنتج <bdi>CO₂ + NO</bdi>.','<b>طاقة غير كافية.</b> الاتجاه صحيح، لكن الطاقة أقل من طاقة التنشيط، فارتدّت الجزيئات.'];
/* الترتيب: C ثم O (جزيء CO)، ثم N وO وO (جزيء NO₂) */
var T=["C","O","N","O","O"];
function pose(c,g){var co=c==0?[[-g-1.55,0,0],[-g-.75,0,0]]:[[-g-.75,0,0],[-g-1.55,0,0]],
no=c==1?[[g+.75,0,0],[g+1.35,.65,0],[g+1.35,-.65,0]]:[[g+1.35,0,0],[g+.75,0,0],[g+1.9,.75,0]];return co.concat(no)}
var HIT=0,FAR=2,CX=[[-1.05,0,0],[-1.85,0,0],[1.1,0,0],[-.2,0,0],[1.65,.75,0]],END=[[-2.3,0,0],[-3.3,0,0],[2.2,0,0],[-1.3,0,0],[2.95,.35,0]];
var cur=pose(2,FAR),bonds=[[0,1],[2,3],[2,4]],run=0;
function diagram(x,y){return'<svg viewBox="0 0 420 140" role="img" aria-label="مخطط طاقة التفاعل وقمته طاقة التنشيط"><path d="M40 70H130C170 70 180 18 210 18S255 112 290 112H390" fill="none" stroke="#2a4170" stroke-width="4"/><path d="M130 70H210M210 18V70" stroke="#8a6a24" stroke-width="2" stroke-dasharray="5 4" fill="none"/><text x="236" y="46" font-size="14" font-weight="800" fill="#8a6a24" text-anchor="start" direction="ltr">Ea</text><text x="85" y="94" text-anchor="middle" font-size="15" font-weight="800" fill="#2a4170">المتفاعلات</text><text x="340" y="136" text-anchor="middle" font-size="15" font-weight="800" fill="#2a4170">النواتج</text><circle cx="'+x+'" cy="'+y+'" r="9" fill="#ffe6c2" stroke="#2a4170" stroke-width="4"/></svg>'}
box.innerHTML='<canvas tabindex="0" aria-label="تصادم جزيئي أول أكسيد الكربون وثاني أكسيد النيتروجين"></canvas><nav>'+NAMES.map(function(n,i){return'<button type="button" data-c="'+i+'" aria-pressed="false">'+n+"</button>"}).join("")+'</nav><div class="say" aria-live="polite">'+SAY0+'</div><div class="en">'+diagram(70,70)+"</div>";
var paint=view(box.querySelector("canvas"),[8,4],function(){return{atoms:T.map(function(t,i){return{t:t,p:cur[i]}}),lines:bonds.map(function(b){return[cur[b[0]],cur[b[1]],.12]})}});
box.addEventListener("click",function(e){var b=e.target.closest("[data-c]");if(!b)return;var c=+b.dataset.c,t0=null,id=++run,say=box.querySelector(".say"),en=box.querySelector(".en");
[].forEach.call(box.querySelectorAll("[data-c]"),function(x){x.setAttribute("aria-pressed",x==b)});say.textContent="…";
requestAnimationFrame(function tick(t){if(id!=run)return;if(t0==null)t0=t;var f=Math.min(1,(t-t0)/2800),x=70,y=70,u;bonds=[[0,1],[2,3],[2,4]];
if(f<.4){u=f/.4;cur=pose(c,FAR+(HIT-FAR)*u);x=70+60*u}
else if(c!=2){u=(f-.4)/.6;cur=pose(c,HIT+(FAR*.8)*Math.sin(u*Math.PI/2));var top=c==3?.55:.3,a=Math.sin(u*Math.PI)*top;x=130+80*a;y=70-52*Math.sin(a*Math.PI/2)}
else if(f<.65){u=(f-.4)/.25;var k=Math.min(1,u*2);cur=pose(2,0).map(function(p,i){return mix(p,CX[i],k)});bonds=[[0,1],[2,3],[2,4],[0,3]];x=130+80*u;y=70-52*Math.sin(u*Math.PI/2)}
else{u=(f-.65)/.35;var s=u*u*(3-2*u);cur=CX.map(function(p,i){return mix(p,END[i],s)});bonds=[[0,1],[2,4],[0,3]];x=210+110*u;y=18+94*Math.sin(u*Math.PI/2)}
en.innerHTML=diagram(x,y);paint();if(f<1)requestAnimationFrame(tick);else say.innerHTML=SAY[c]})});
paint()}

window.m3dKit={view:view,col:COL,mix:mix,rnd:rnd,hd:hd};
window.chemHTML=function(k){return'<div class="m3d" data-k="'+k+'"></div>'};
function scan(){[].forEach.call(document.querySelectorAll(".m3d:not([data-on])"),function(b){b.setAttribute("data-on","");
["click","keydown"].forEach(function(n){b.addEventListener(n,function(e){e.stopPropagation()})});
({heat:heat,coll:coll,react:react}[b.dataset.k]||window.bioScenes[b.dataset.k])(b)})}
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
})();
