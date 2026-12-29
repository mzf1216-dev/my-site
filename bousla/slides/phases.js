/* مثال مجسم: أطوار الانقسام المتساوي. رسم مبسط (كروموسومات أربعة)، يديره المعلم ولا يدور من نفسه */
(function(){
var P=[["التمهيدي",["تتكثف الكروموسومات على شكل X.","تختفي النوية، ثم الغلاف النووي."]],
["الاستوائي",["تصطف الكروموسومات على خط استواء الخلية."]],
["الانفصالي",["تنفصل الكروماتيدات الشقيقة في وقت واحد.","تنتقل الكروموسومات نحو قطبي الخلية."]],
["النهائي",["تصل الكروموسومات إلى القطبين وترتخي.","يتكون غلافان نوويان، ولمّا تنقسم الخلية بعد."]]];
var COL=["#2a4170","#2a4170","#1f7a8c","#1f7a8c"];
/* لكل كروماتيد: الطرف الأول، السنترومير، الطرف الثاني */
var SC=[[-.25,.38,.2],[.28,.2,-.3],[-.2,-.3,-.25],[.22,-.32,.28]],EQ=[[0,.55,.12],[0,.18,-.18],[0,-.18,.18],[0,-.55,-.12]];
function state(n){var a=[];for(var c=0;c<4;c++)for(var s=-1;s<2;s+=2){var m,p1,p2;
 if(n==0){var o=SC[c];m=[o[0]+s*.025,o[1],o[2]];p1=[m[0]+s*.13,m[1]+.17,m[2]];p2=[m[0]+s*.13,m[1]-.17,m[2]]}
 else if(n==1){var e=EQ[c];m=[s*.035,e[1],e[2]];p1=[s*.16,e[1]+.14,e[2]];p2=[s*.16,e[1]-.14,e[2]]}
 else if(n==2){var f=EQ[c];m=[s*.62,f[1]*.72,f[2]*.72];p1=[s*.40,m[1]+.11,m[2]];p2=[s*.40,m[1]-.11,m[2]]}
 else{var g=EQ[c];m=[s*(.9+(c%2)*.04),g[1]*.36,g[2]*.6];p1=[m[0]-s*.11,m[1]+.13,m[2]+(c-1.5)*.05];p2=[m[0]+s*.1,m[1]-.12,m[2]-(c-1.5)*.05]}
 a.push({p:[p1,m,p2],c:COL[c]})}return a}
/* شكل الغشاء: الطول، ثم مقدار التخصّر، ثم ظهور الخيوط، ثم الغلاف النووي الأول، ثم الغلافين */
var SH=[[1.05,0,.45,.5,0],[1.1,0,1,0,0],[1.3,0,1,0,0],[1.45,.12,0,0,1]];
function mix(a,b,t){return a+(b-a)*t}
function init(box){
 var cv=box.querySelector("canvas"),x=cv.getContext("2d"),rx=-.3,ry=.45,ph=0,from=state(0),to=state(0),sf=SH[0],st=SH[0],t=1,t0=0;
 function cur(){return from.map(function(o,i){return{c:o.c,p:o.p.map(function(q,j){return q.map(function(v,k){return mix(v,to[i].p[j][k],t)})})}})}
 function sh(){return sf.map(function(v,i){return mix(v,st[i],t)})}
 function paint(){
  var W=cv.clientWidth,H=cv.clientHeight,r=window.devicePixelRatio||1;if(!W)return;
  if(cv.width!=Math.round(W*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
  x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);
  var U=Math.min(W/3.3,H/2.35),cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),S=sh(),items=[];
  function pr(q){var X=q[0]*cy+q[2]*sy,Z=-q[0]*sy+q[2]*cy,Y=q[1]*cx-Z*sx,Z2=q[1]*sx+Z*cx,k=4/(4-Z2);return[W/2+X*U*k,H/2-Y*U*k,Z2,k]}
  function line(a,b,w,col,al){var A=pr(a),B=pr(b);items.push({z:(A[2]+B[2])/2,f:function(){x.globalAlpha=al;x.lineCap="round";x.strokeStyle=col;x.lineWidth=w*U*(A[3]+B[3])/2;x.beginPath();x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);x.stroke()}})}
  function ball(c,rad,col,al){var A=pr(c);items.push({z:A[2]+.01,f:function(){x.globalAlpha=al;x.fillStyle=col;x.beginPath();x.arc(A[0],A[1],rad*U*A[3],0,7);x.fill()}})}
  /* سطح من خطوط دائرية: يبين التجسيم عند التدوير */
  function shell(ox,a,b,pinch,col,al,w){var i,j,q,prev;function pt(u,v){var X=a*Math.cos(u),R=b*Math.sin(u)*(1-pinch*Math.exp(-X*X*14));return[ox+X,R*Math.cos(v),R*Math.sin(v)]}
   for(j=0;j<8;j++){prev=null;for(i=0;i<=28;i++){q=pt(i/28*Math.PI,j*Math.PI/4);if(prev)line(prev,q,w,col,al);prev=q}}
   for(j=1;j<4;j++){prev=null;for(i=0;i<=32;i++){q=pt(j*Math.PI/4,i/32*2*Math.PI);if(prev)line(prev,q,w,col,al);prev=q}}}
  x.globalAlpha=1;var g=x.createRadialGradient(W/2-U*.4,H/2-U*.4,U*.1,W/2,H/2,U*S[0]*1.1);g.addColorStop(0,"#efe3f7");g.addColorStop(1,"#cdb4e3");
  shell(0,S[0],.98,S[1],"#8a68ad",.45,.012);
  var ch=cur();
  if(S[2]>0){[-1,1].forEach(function(s){var pole=[s*S[0]*.9,0,0];ball(pole,.055,"#8a6a24",S[2]);ch.forEach(function(o,i){if((i%2?1:-1)==s)line(pole,o.p[1],.009,"#8a6a24",S[2]*.8)})})}
  if(S[3]>0)shell(0,.62,.62,0,"#6f4589",S[3],.008);
  if(S[4]>0)[-1,1].forEach(function(s){shell(s*.88,.36,.42,0,"#6f4589",S[4]*.75,.008)});
  ch.forEach(function(o){line(o.p[0],o.p[1],.085,o.c,1);line(o.p[1],o.p[2],.085,o.c,1);line(o.p[0],o.p[1],.022,"#ffffff",.35);line(o.p[1],o.p[2],.022,"#ffffff",.35);ball(o.p[1],.05,"#c8567a",1)});
  /* جسم الخلية خلف كل شيء */
  x.globalAlpha=.55;x.fillStyle=g;var wd=Math.sqrt(Math.pow(S[0]*cy,2)+Math.pow(.98*sy,2));x.beginPath();x.ellipse(W/2,H/2,wd*U,.98*U,0,0,7);x.fill();
  items.sort(function(a,b){return a.z-b.z}).forEach(function(i){i.f()});x.globalAlpha=1}
 function tick(now){if(!t0)t0=now;t=Math.min(1,(now-t0)/1100);paint();if(t<1)requestAnimationFrame(tick)}
 function go(n){from=cur();sf=sh();to=state(n);st=SH[n];t=0;t0=0;ph=n;
  [].forEach.call(box.querySelectorAll("[data-ph]"),function(b){b.setAttribute("aria-pressed",+b.dataset.ph==n)});
  box.querySelector("ul").innerHTML=P[n][1].map(function(l){return"<li>"+l+"</li>"}).join("");requestAnimationFrame(tick)}
 var d=null,stage=cv;
 stage.addEventListener("pointerdown",function(e){d=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)});
 stage.addEventListener("pointermove",function(e){if(!d)return;ry+=(e.clientX-d[0])*.008;rx=Math.max(-1.4,Math.min(1.4,rx+(e.clientY-d[1])*.008));d=[e.clientX,e.clientY];paint()});
 stage.onpointerup=stage.onpointercancel=function(){d=null};
 stage.addEventListener("keydown",function(e){var k={ArrowLeft:[0,-.2],ArrowRight:[0,.2],ArrowUp:[-.2,0],ArrowDown:[.2,0]}[e.key];if(k){e.preventDefault();e.stopPropagation();rx+=k[0];ry+=k[1];paint()}});
 box.addEventListener("click",function(e){e.stopPropagation();var b=e.target.closest("[data-ph]");if(b)go(+b.dataset.ph)});
 if(window.ResizeObserver)new ResizeObserver(paint).observe(cv);paint()}
window.phasesHTML=function(){return'<div class="ph3d"><canvas tabindex="0" aria-label="مجسم خلية تنقسم، اسحب لتديرها"></canvas><nav>'+P.map(function(p,i){return'<button type="button" data-ph="'+i+'" aria-pressed="'+(i==0)+'">'+p[0]+"</button>"}).join("")+'</nav><ul aria-live="polite">'+P[0][1].map(function(l){return"<li>"+l+"</li>"}).join("")+"</ul></div>"};
function scan(){[].forEach.call(document.querySelectorAll(".ph3d:not([data-on])"),function(b){b.setAttribute("data-on","");init(b)})}
new MutationObserver(scan).observe(document.getElementById("in"),{childList:true,subtree:true});
})();
