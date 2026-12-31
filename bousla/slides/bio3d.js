/* مجسمات الأحياء: رسوم مبسطة لا تتحرك من نفسها، يحركها المعلم. تعتمد على الرسّام في chem3d.js */
(function(){
var K=window.m3dKit,view=K.view,rnd=K.rnd,hd=K.hd;
var C=K.col;
C.ac=["#8ea2d6","#2a4170",.13];C.my=["#e3a0ac","#9a3b4a",.2];C.zz=["#f2d79a","#8a6a24",.13];
C.na=["#f7df9c","#8a6a24",.17];C.ka=["#9fd4c4","#2e6a5a",.17];C.lg=["#ffd9dd","#d9828f",.5];C.air=["#dbeaff","#4f7fc4",.11];C.bn=["#ffffff","#c9b79c",.11];
function pressed(box,sel,b){[].forEach.call(box.querySelectorAll(sel),function(x){x.setAttribute("aria-pressed",x==b)})}
function buttons(list,attr,on){return'<nav>'+list.map(function(n,i){return'<button type="button" '+attr+'="'+i+'" aria-pressed="'+(i===on)+'">'+n+"</button>"}).join("")+"</nav>"}
function key(list){return'<br>'+list.map(function(k){return'<span style="white-space:nowrap"><i style="display:inline-block;width:14px;height:14px;border-radius:50%;background:'+C[k[0]][1]+';margin-inline-end:4px"></i>'+k[1]+"</span>"}).join(" · ")}

/* ١) الخيوط المنزلقة في القطعة العضلية */
function sarco(box){
box.innerHTML='<canvas tabindex="0" aria-label="مجسم قطعة عضلية، اسحب لتديرها"></canvas><input type="range" min="0" max="100" value="0" dir="ltr" aria-label="مقدار الانقباض"><div class="say" aria-live="polite"></div>';
var c=0,MY=[[0,0],[.75,.5],[-.75,-.5]],AC=[[.4,-.55],[-.4,.55],[1.15,-.05],[-1.15,.05],[.05,1],[-.05,-1]];
var paint=view(box.querySelector("canvas"),[8,4],function(){
var L=3.6-c,atoms=[],lines=[];
[-1,1].forEach(function(side){var x=side*L,q=[[1.5,1.25],[-1.5,1.25],[-1.5,-1.25],[1.5,-1.25]];
q.forEach(function(a,i){var b=q[(i+1)%4];lines.push([[x,a[0],a[1]],[x,b[0],b[1]],.09,0,1,"#8a6a24"])});
AC.forEach(function(a){lines.push([[x,a[0],a[1]],[x-side*2.4,a[0],a[1]],.07,0,1,"#2a4170"]);atoms.push({t:"zz",p:[x,a[0],a[1]],r:.7});for(var n=1;n<=8;n++)atoms.push({t:"ac",p:[x-side*n*.3,a[0]+(n%2?.04:-.04),a[1]],r:.7})})});
MY.forEach(function(m,j){lines.push([[-2,m[0],m[1]],[2,m[0],m[1]],.2,0,1,"#9a3b4a"]);
[-1,1].forEach(function(side){for(var n=0;n<5;n++){var x=side*(.55+n*.33),an=n*2.1+j,up=c>0?.36:.24,tilt=c>0?-side*.14*Math.sin(c*14+n):0,h=[x+tilt,m[0]+Math.cos(an)*up,m[1]+Math.sin(an)*up];lines.push([[x,m[0],m[1]],h,.06,0,1,"#9a3b4a"]);atoms.push({t:"my",p:h,r:.6})}})});
return{atoms:atoms,lines:lines}});
function show(){box.querySelector(".say").innerHTML=(c==0?"<b>العضلة منبسطة.</b> اسحب الشريط لتنقبض.":c<1?"<b>تنقبض:</b> ترتبط رؤوس الميوسين بالأكتين، فينزلق الأكتين نحو المركز. يلزم الكالسيوم و<bdi>ATP</bdi>.":"<b>أقصى انقباض:</b> قصرت القطعة العضلية، ولم يقصر أيٌّ من الخيطين.")+"<br>طول القطعة من <bdi>Z</bdi> إلى <bdi>Z</bdi>: "+hd(Math.round((3.6-c)/3.6*100))+"٪ من طولها في الانبساط"+key([["ac","أكتين"],["my","ميوسين"],["zz","خط Z"]]);paint()}
box.querySelector("input").addEventListener("input",function(e){c=e.target.value/100;show()});show()}

/* ٢) السيال العصبي في المحور */
function nerve(box){
box.innerHTML='<canvas tabindex="0" aria-label="مجسم محور عصبي وأيوناته، اسحب لتديره"></canvas>'+buttons(["محور بلا ميلين","محور ميليني"],"data-m",0)+'<input type="range" min="0" max="100" value="0" dir="ltr" aria-label="انتقال السيال"><div class="say" aria-live="polite"></div>';
var s=0,my=0,NODES=[-4,-2,0,2,4];
function at(){return my?NODES[Math.round(s*4)]:-4+8*s}
function ring(lines,x,r,w,col,al){for(var i=0;i<16;i++){var a=i/16*6.283,b=(i+1)/16*6.283;lines.push([[x,Math.cos(a)*r,Math.sin(a)*r],[x,Math.cos(b)*r,Math.sin(b)*r],w,0,al,col])}}
var paint=view(box.querySelector("canvas"),[9.2,4.2],function(){
var atoms=[],lines=[],p=at(),on=s>0,x,i;
for(x=-4.25;x<=4.26;x+=.5){var node=NODES.some(function(n){return Math.abs(x-n)<.4}),hot=on&&Math.abs(x-p)<.5;
if(my&&!node){ring(lines,x,1.08,.2,"#c9b79c",.75)}else ring(lines,x,.85,hot?.14:.06,hot?"#9a3b4a":"#2a4170",1)}
for(i=0;i<8;i++){var a=i/8*6.283;lines.push([[-4.25,Math.cos(a)*.85,Math.sin(a)*.85],[4.25,Math.cos(a)*.85,Math.sin(a)*.85],.025,0,.6,"#2a4170"])}
for(i=0;i<60;i++){x=-4+8*((i*.618)%1);var an=rnd(i)*6.283,inside=false,isNa=i<40,r;
if(isNa){var d=my?Math.abs(x-p):p-x;inside=on&&(my?d<.6:Math.abs(x-p)<.55)&&i%2==0;r=inside?.35+rnd(i+7)*.3:1.35+rnd(i+9)*.35}
else{var passed=on&&(my?NODES.some(function(n){return n<p&&Math.abs(x-n)<.6}):x<p-.55&&x>p-1.8);var out=passed&&i%2==0;r=out?1.3+rnd(i+3)*.3:.15+rnd(i+5)*.5}
atoms.push({t:isNa?"na":"ka",p:[x,Math.cos(an)*r,Math.sin(an)*r],r:.75})}
return{atoms:atoms,lines:lines}});
function show(){var t=s==0?"<b>وقت الراحة:</b> الصوديوم أكثر خارج المحور، والبوتاسيوم أكثر داخله.":my?"<b>يقفز جهد الفعل من عقدة إلى أخرى</b>، فيكون أسرع.":"<b>جهد الفعل (الموضع الخمري):</b> يدخل الصوديوم، ثم يخرج البوتاسيوم خلفه، وينتقل على طول المحور.";
box.querySelector(".say").innerHTML=t+(s==0?" اسحب الشريط لينطلق السيال.":"")+key([["na","صوديوم \u2066Na⁺\u2069"],["ka","بوتاسيوم \u2066K⁺\u2069"]]);paint()}
box.querySelector("input").addEventListener("input",function(e){s=e.target.value/100;show()});
box.addEventListener("click",function(e){var b=e.target.closest("[data-m]");if(!b)return;my=+b.dataset.m;pressed(box,"[data-m]",b);show()});show()}

/* ٣) حركة التنفس */
function breath(box){
box.innerHTML='<canvas tabindex="0" aria-label="مجسم القفص الصدري والرئتين والحجاب الحاجز، اسحب لتديره"></canvas>'+buttons(["شهيق","زفير"],"data-b",-1)+'<input type="range" min="0" max="100" value="0" dir="ltr" aria-label="مقدار امتلاء الصدر"><div class="say" aria-live="polite"></div>';
var v=0,dir=0,run=0,range;
var paint=view(box.querySelector("canvas"),[6.4,6],function(){
var atoms=[],lines=[],i,j,rx=1.75+.3*v,rz=1.15+.25*v;
for(j=0;j<6;j++){var y=1.6-j*.52,w=[.55,.75,.9,.98,1,.96][j];for(i=0;i<22;i++){var a=i/22*6.283,b=(i+1)/22*6.283;if(Math.abs(a-1.571)<.2)continue;
lines.push([[Math.cos(a)*rx*w,y+.1*v-Math.sin(a)*.18,Math.sin(a)*rz*w],[Math.cos(b)*rx*w,y+.1*v-Math.sin(b)*.18,Math.sin(b)*rz*w],.07,0,.8,"#c9b79c"])}}
var top=-.95-.55*v,edge=-1.75;for(j=1;j<=4;j++){var f=j/4;for(i=0;i<20;i++){var a=i/20*6.283,b=(i+1)/20*6.283,h=edge+(top-edge)*(1-f*f);
lines.push([[Math.cos(a)*rx*f,h,Math.sin(a)*rz*f],[Math.cos(b)*rx*f,h,Math.sin(b)*rz*f],.07,0,1,"#9a3b4a"]);
var f0=(j-1)/4;lines.push([[Math.cos(a)*rx*f0,edge+(top-edge)*(1-f0*f0),Math.sin(a)*rz*f0],[Math.cos(a)*rx*f,h,Math.sin(a)*rz*f],.04,0,.7,"#9a3b4a"])}}
[[0,2.5,0,0,.95,0],[0,.95,0,-.6,.45,0],[0,.95,0,.6,.45,0]].forEach(function(t){lines.push([[t[0],t[1],t[2]],[t[3],t[4],t[5]],.17,0,1,"#7b86a6"])});
[-1,1].forEach(function(side){for(i=0;i<34;i++){var u=rnd(i)*6.283,q=rnd(i+50)*2-1,r=Math.cbrt(rnd(i+90)),s=Math.sqrt(1-q*q),k=1+.22*v;
atoms.push({t:"lg",p:[side*(.78+.08*v)+r*s*Math.cos(u)*.42*k,.35-.18*v+r*q*.82*k,r*s*Math.sin(u)*.5*k],r:.6})}});
for(i=0;i<10;i++){var g=(v+i/10)%1;atoms.push({t:"air",p:[(rnd(i+7)-.5)*.14,2.9-g*1.9,(rnd(i+17)-.5)*.14],r:.8})}
return{atoms:atoms,lines:lines}});
function show(){box.querySelector(".say").innerHTML=(dir==0?"اضغط «شهيق» أو «زفير»، أو اسحب الشريط.":dir>0?"<b>الشهيق:</b> ينقبض الحجاب الحاجز (الخمري) فينخفض، ويتسع الصدر، فيدخل الهواء.":"<b>الزفير:</b> ينبسط الحجاب الحاجز فيرتفع، ويضيق الصدر، فيخرج الهواء.");paint()}
range=box.querySelector("input");
function set(n){if(n!=v)dir=n>v?1:-1;v=n;show()}
range.addEventListener("input",function(e){run++;pressed(box,"[data-b]",null);set(e.target.value/100)});
box.addEventListener("click",function(e){var b=e.target.closest("[data-b]");if(!b)return;var to=b.dataset.b=="0"?1:0,from=v,t0=null,id=++run;pressed(box,"[data-b]",b);dir=to?1:-1;
requestAnimationFrame(function tick(t){if(id!=run)return;if(t0==null)t0=t;var f=Math.min(1,(t-t0)/1800);v=from+(to-from)*f*f*(3-2*f);range.value=v*100;show();if(f<1)requestAnimationFrame(tick)})});
show()}
window.bioScenes={sarco:sarco,nerve:nerve,breath:breath};
})();
