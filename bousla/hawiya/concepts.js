const {chromium}=require('playwright');
const F='https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Amiri:wght@700&family=Reem+Kufi:wght@600&family=Rakkas&family=Cinzel:wght@500;700;900&family=Lalezar&family=Marhey:wght@700&family=Gulzar&display=swap';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:800,height:800},deviceScaleFactor:2});
await p.setContent(`<link rel="stylesheet" href="${F}"><body style="margin:0"><div id="o"></div>`,{waitUntil:'networkidle'});
await p.evaluate(async()=>{for(const f of ['700 100px Amiri','600 100px "Reem Kufi"','400 100px Rakkas','500 100px Cinzel','700 100px Cinzel','900 100px Cinzel','700 100px "Aref Ruqaa"','100px Lalezar','100px Gulzar'])await document.fonts.load(f,'بوصلةـBOUSLA');await document.fonts.ready});
const names=await p.evaluate(()=>{
const N='#22345c',G='#b8862b',C='#FBF1DF',T='#a84e2b',L='#f3dfb4';
const t=(s,x,y,size,fam,fill,extra='',w=700)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-weight="${w}" font-size="${size}" fill="${fill}" ${/[A-Z]/.test(s)?'direction="ltr"':'direction="rtl"'} ${extra}>${s}</text>`;
const lat=(y,size,fill,sp=14,x=0)=>t('BOUSLA',x+sp/2,y,size,'Cinzel',fill,`letter-spacing="${sp}"`);
const rose=(x,y,r,a,b2)=>{let s=`<g transform="translate(${x},${y})">`;for(const [an,l,w] of [[45,.6,.13],[135,.6,.13],[225,.6,.13],[315,.6,.13],[0,1,.17],[90,1,.17],[180,1,.17],[270,1,.17]])s+=`<g transform="rotate(${an})"><path d="M0 ${-r*l}L${r*w} 0L0 0Z" fill="${a}"/><path d="M0 ${-r*l}L${-r*w} 0L0 0Z" fill="${b2}"/></g>`;return s+`<circle r="${r*.08}" fill="${b2}"/></g>`};
const ticks=(r,n,c)=>Array.from({length:n},(_,i)=>`<line y1="${-r}" y2="${-r+(i%(n/8)?7:15)}" stroke="${c}" stroke-width="${i%(n/8)?1:2.4}" transform="rotate(${i*360/n})"/>`).join('');
const star8=(r,fill,stroke,sw)=>`<g fill="${fill}" stroke="${stroke}" stroke-width="${sw}"><path d="${Array.from({length:16},(_,i)=>{const rr=i%2?r*.765:r,a=i*Math.PI/8;return(i?'L':'M')+(rr*Math.sin(a)).toFixed(1)+' '+(-rr*Math.cos(a)).toFixed(1)}).join('')}Z"/></g>`;
const cv=document.createElement('canvas').getContext('2d');
const ink=(s,font)=>{cv.font=font;cv.direction='rtl';cv.textAlign='right';const m=cv.measureText(s);return{a:m.actualBoundingBoxAscent,d:m.actualBoundingBoxDescent,w:m.width}};
/* الباء بلسانين: B لاتينية تتصل بكشيدة الكلمة العربية ونقطة تحتها */
const merge=(fam,w,size,fill,dot,bsize,latin=true,lf=fill)=>{const k=ink('ـ',`${w} ${size}px ${fam}`),top=-k.a,bot=k.d;cv.font=`700 ${bsize}px Cinzel`;cv.direction='ltr';const bw=cv.measureText('B').width;
 const bx=-bsize*.06;let s=`<text x="0" y="0" text-anchor="start" direction="rtl" font-family="${fam}" font-weight="${w}" font-size="${size}" fill="${fill}">ـوصلة</text>`;
 s+=`<rect x="-4" y="${top}" width="${bsize*.12}" height="${bot-top}" fill="${fill}"/><text x="${bx}" y="${bot}" direction="ltr" font-family="Cinzel" font-weight="700" font-size="${bsize}" fill="${fill}">B</text>`;
 const cx=bx+bw/2,dy=bot+52,r=30;s+=`<path d="M${cx} ${dy-r}L${cx+r} ${dy}L${cx} ${dy+r}L${cx-r} ${dy}Z" fill="${dot}"/>`;
 if(latin){const wd=cv.measureText('B').width;s+=lat(bot+170,54,lf,34,(-ink('ـوصلة',`${w} ${size}px ${fam}`).w+bx+wd)/2)}return s};
const D=[];const add=(n,title,bg,art,tc)=>D.push({n,title,bg,art,tc:tc||(bg==N?L:T)});
add('bousla-01','١ · الباء بلسانين · نسخي كلاسيكي',C,merge('Amiri',700,250,N,G,272));
add('bousla-02','٢ · الباء بلسانين · ذهب على كحلي',N,merge('Amiri',700,250,L,'#e0b450',272));
add('bousla-03','٣ · الباء بلسانين · كوفي',C,merge('Reem Kufi',600,240,N,G,250));
/* واو البوصلة */
add('bousla-04','٤ · واو البوصلة · إبرة في الواو وأخرى مكان O',C,'<g id="waw"></g>');
/* الوسام */
add('bousla-05','٥ · الوسام الدائري',C,`<circle r="350" fill="${N}"/><circle r="336" fill="none" stroke="${G}" stroke-width="3"/><circle r="262" fill="none" stroke="${G}" stroke-width="1.5"/><circle r="252" fill="none" stroke="${G}" stroke-width="4"/>${ticks(252,64,G)}
<path id="up" d="M-290 0A290 290 0 0 1 290 0" fill="none"/><path id="dn" d="M-312 0A312 312 0 0 0 312 0" fill="none"/>
<text font-family="Cinzel" font-weight="700" font-size="50" letter-spacing="20" fill="${L}"><textPath href="#up" startOffset="50%" text-anchor="middle">BOUSLA</textPath></text><text font-family="Amiri" font-weight="700" font-size="44" fill="${L}"><textPath href="#dn" startOffset="50%" text-anchor="middle">تقويمٌ منضبط</textPath></text>
${rose(-293,0,22,G,L)}${rose(293,0,22,G,L)}${rose(0,0,225,'#34497a','#2b3f6b')}${t('بوصلة',0,62,190,'Aref Ruqaa',C,`stroke="${N}" stroke-width="9" paint-order="stroke"`)}`);
/* خاتم ثماني */
add('bousla-06','٦ · الخاتم الثماني',C,`${star8(360,N,G,5)}${star8(318,'none',G,1.5)}<circle r="232" fill="none" stroke="${G}" stroke-width="2"/>${t('بوصلة',0,30,170,'Amiri',C)}<line x1="-120" x2="-22" y1="112" y2="112" stroke="${G}" stroke-width="2"/><line x1="22" x2="120" y1="112" y2="112" stroke="${G}" stroke-width="2"/>${rose(0,112,17,G,L)}${lat(172,38,L,12)}`);
/* محور واحد */
add('bousla-07','٧ · محور واحد · إبرة تجمع اللسانين',C,`${lat(-150,92,N,30)}<line x1="-330" x2="-48" y1="-96" y2="-96" stroke="${G}" stroke-width="2"/><line x1="48" x2="330" y1="-96" y2="-96" stroke="${G}" stroke-width="2"/>${rose(0,-96,40,T,G)}${t('بوصلة',0,120,250,'Amiri',N)}`);
/* B خلف الكلمة */
add('bousla-08','٨ · التعانق · حرف B يحتضن الاسم',C,`<text x="0" y="200" text-anchor="middle" direction="ltr" font-family="Cinzel" font-weight="900" font-size="620" fill="#ecd9ab">B</text>${t('بوصلة',0,55,230,'Amiri',N,`stroke="${C}" stroke-width="22" paint-order="stroke" stroke-linejoin="round"`)}${lat(300,58,N,28)}`);
/* المحراب */
add('bousla-09','٩ · القوس · طابع مخطوط',C,`<path d="M-290 340V-80C-290-250-120-300 0-390C120-300 290-250 290-80V340Z" fill="${N}"/><path d="M-266 318V-74C-266-228-108-278 0-358C108-278 266-228 266-74V318Z" fill="none" stroke="${G}" stroke-width="3"/>${rose(0,-200,62,G,L)}${t('بوصلة',0,60,185,'Aref Ruqaa',C)}<line x1="-150" x2="150" y1="150" y2="150" stroke="${G}" stroke-width="2"/>${lat(228,50,L,16)}`);
/* سطر ممدود */
const kw=ink('بوصـــــــــــلة','700 210px Amiri').w;
add('bousla-10','١٠ · المدّ · اللاتينية تستريح على العربية',C,`${t('بوصـــــــــــلة',0,60,210,'Amiri',N)}<g id="rest" data-w="${kw}"></g>`);
/* ختم أحادي */
add('bousla-11','١١ · ختم بلون واحد · للأوراق والاختبارات',C,`<circle r="340" fill="none" stroke="${N}" stroke-width="12"/><circle r="312" fill="none" stroke="${N}" stroke-width="3"/>${ticks(312,48,N)}${t('بوصلة',0,35,210,'Reem Kufi',N,'',600)}${rose(0,-200,48,N,N)}${lat(180,56,N,18)}`);
/* كحلي فاخر */
add('bousla-12','١٢ · الإشراقة · أشعة البوصلة',N,`<g stroke="${G}" opacity=".55">${Array.from({length:72},(_,i)=>`<line y1="-250" y2="${i%9==0?-390:i%3==0?-340:-300}" stroke-width="${i%9==0?5:1.5}" transform="rotate(${i*5})"/>`).join('')}</g><circle r="232" fill="${N}" stroke="${G}" stroke-width="4"/>${t('بوصلة',0,25,165,'Rakkas',L,'',400)}${lat(122,40,L,12)}`);
window.D=D;
window.render=d=>{document.getElementById('o').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><rect width="800" height="800" fill="${d.bg}"/><g id="art">${d.art}</g><text x="400" y="764" text-anchor="middle" direction="rtl" font-family="Lalezar" font-size="26" fill="${d.tc}">${d.title}</text></svg>`;
 const w=document.getElementById('waw');
 if(w){w.innerHTML=t('بوصلة',0,0,230,'Reem Kufi',N,'',600);const tx=w.querySelector('text'),r=tx.getExtentOfChar(1);
  cv.font='700 72px Cinzel';cv.direction='ltr';const a=cv.measureText('B').width,u=cv.measureText('USLA').width,O=68,g=10,x=-(a+O+u+2*g)/2;
  w.innerHTML+=`<circle cx="${161.5}" cy="-38" r="25" fill="${C}"/>${rose(161.5,-38,29,T,G)}<g font-family="Cinzel" font-weight="700" font-size="72" fill="${N}" direction="ltr"><text x="${x}" y="165" direction="ltr">B</text><text x="${x+a+g+O+g}" y="165" direction="ltr">USLA</text></g><circle cx="${x+a+g+O/2}" cy="140" r="30" fill="none" stroke="${N}" stroke-width="8"/>${rose(x+a+g+O/2,140,23,T,G)}`}
 const rs=document.getElementById('rest');
 if(rs){rs.innerHTML=lat(150,54,T,44)}
 const art=document.getElementById('art'),bb=art.getBBox(),s=Math.min(700/bb.width,650/bb.height,1.35);
 art.setAttribute('transform',`translate(${400-(bb.x+bb.width/2)*s} ${370-(bb.y+bb.height/2)*s}) scale(${s})`)};
return D.map(d=>d.n)});
for(let i=0;i<names.length;i++){await p.evaluate(i=>render(D[i]),i);await p.waitForTimeout(80);await p.screenshot({path:names[i]+'.png'})}
console.log(names.length);await b.close()})();
