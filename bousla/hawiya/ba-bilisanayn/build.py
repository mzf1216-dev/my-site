import json
D='/tmp/claude-0/s/320128383841/scratchpad/logo2/'
o=json.load(open(D+'out.json'))
N,G,G2,C,T,L='#22345c','#b8862b','#d9ae55','#FBF1DF','#a84e2b','#f3dfb4'
# الباء بلسانين: ساق وبطنان من اللاتينية، تنساب ساقها في كشيدة العربية، ونقطتها نقطة الباء
B=('M-8,-26 L-2,-26 C9,-26 12,-33 12,-46 L12,-160 C12,-171 7,-176 -7,-179 L-7,-185 L72,-185 C128,-185 154,-167 154,-141 C154,-119 137,-105 108,-99.5 '
   'C145,-95 170,-77 170,-49 C170,-15 135,4 82,4 L-8,4 Z '
   'M46,-170 L46,-105 L64,-105 C96,-105 111,-118 111,-139 C111,-158 97,-170 68,-170 Z '
   'M46,-93 L46,-11 L72,-11 C105,-11 123,-24 123,-50 C123,-76 104,-93 68,-93 Z')
def dot(c1,c2,cx=80,cy=54):
    return (f'<path d="M{cx},{cy-25} C{cx+9},{cy-14} {cx+18},{cy-7} {cx+28},{cy} C{cx+18},{cy+7} {cx+9},{cy+14} {cx},{cy+25} Z" fill="{c1}"/>'
            f'<path d="M{cx},{cy-25} C{cx-9},{cy-14} {cx-18},{cy-7} {cx-28},{cy} C{cx-18},{cy+7} {cx-9},{cy+14} {cx},{cy+25} Z" fill="{c2}"/>')
W=o['ar']['w']; LEFT=-12-W; RIGHT=170
def word(ink,d1,d2):
    return f'<path transform="translate({-W},0)" d="{o["ar"]["d"]}" fill="{ink}"/><path d="{B}" fill="{ink}" fill-rule="evenodd"/>{dot(d1,d2)}'
def latin(cx,y,ink,s=1):
    w=o['lat']['w']; return f'<path transform="translate({cx-w/2*s},{y}) scale({s})" d="{o["lat"]["d"]}" fill="{ink}"/>'
def lockup(ink,d1,d2,lat=True):
    cx=(LEFT+RIGHT)/2
    return word(ink,d1,d2)+(latin(cx,150,ink) if lat else '')
def svg(vw,vh,body,bg=None):
    r=f'<rect width="{vw}" height="{vh}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw} {vh}" width="{vw}" height="{vh}">{r}{body}</svg>'
BOX=(LEFT-6,-188,RIGHT-LEFT+12,356)  # حدود الشعار الكامل
def fit(body,x,y,w,h,box=BOX):
    bx,by,bw,bh=box; s=min(w/bw,h/bh); return f'<g transform="translate({x+(w-bw*s)/2-bx*s},{y+(h-bh*s)/2-by*s}) scale({s})">{body}</g>'
def icon(x,y,size,bg,ink,d1,d2):
    return f'<g transform="translate({x},{y}) scale({size/320})"><rect width="320" height="320" rx="72" fill="{bg}"/><g transform="translate(76,230)">{word_b(ink,d1,d2)}</g></g>'
def word_b(ink,d1,d2): return f'<path d="{B}" fill="{ink}" fill-rule="evenodd"/>{dot(d1,d2)}'
def txt(x,y,s,size,fill,fam='Lalezar',anchor='middle'): return f'<text x="{x}" y="{y}" direction="rtl" text-anchor="{anchor}" font-family="{fam}" font-weight="700" font-size="{size}" fill="{fill}">{s}</text>'
def label(s,fill=T): return txt(400,766,s,26,fill)
P={}
P['1-master']=svg(800,800,fit(lockup(N,G2,G),70,130,660,520)+label('١ · الشعار الأساسي'),C)
P['2-night']=svg(800,800,fit(lockup(L,'#f0c96a',G),70,130,660,520)+label('٢ · على الخلفية الداكنة',L),N)
P['3-one-color']=svg(800,800,fit(lockup('#111','#111','#111'),70,130,660,520)+label('٣ · بلون واحد، للطباعة والختم','#111'),'#fff')
P['4-icons']=svg(800,800,icon(230,90,340,N,C,'#f0c96a',G)+icon(150,500,150,C if False else '#fff',N,G2,G)+icon(360,525,100,N,C,'#f0c96a',G)+icon(520,545,60,N,C,'#f0c96a',G)+icon(630,560,32,N,C,'#f0c96a',G)+label('٤ · أيقونة الجوال والمتصفح'),C)
cert=(f'<rect x="40" y="90" width="720" height="620" fill="#fffaf0" stroke="{G}" stroke-width="3"/><rect x="54" y="104" width="692" height="592" fill="none" stroke="{G}" stroke-width="1"/>'
      +fit(lockup(N,G2,G,False),300,130,200,110,(LEFT-6,-188,RIGHT-LEFT+12,270))+txt(400,330,'شهادة شكر',76,T)+txt(400,400,'تُمنح هذه الشهادة إلى',28,N,'Amiri')+txt(400,475,'اسم الطالب',52,N,'Aref Ruqaa')
      +f'<line x1="250" x2="550" y1="500" y2="500" stroke="{G}"/>'+txt(400,560,'تقديرًا لتميّزه وحسن اجتهاده',28,N,'Amiri')+txt(640,650,'المعلم',26,N,'Amiri')+txt(160,650,'مدير المدرسة',26,N,'Amiri'))
P['5-certificate']=svg(800,800,cert+txt(400,60,'مثال',26,T)+label('٥ · في رأس الشهادة'),C)
sheet=(f'<rect x="120" y="40" width="560" height="680" fill="#fff" stroke="#d8cdb5"/>'+fit(lockup('#111','#111','#111',False),510,62,145,80,(LEFT-6,-188,RIGHT-LEFT+12,270))
      +txt(145,110,'ورقة عمل',34,'#111','Lalezar','end')+f'<line x1="140" x2="660" y1="158" y2="158" stroke="#111" stroke-width="2"/>'+txt(650,205,'الاسم: ..............................',22,'#111','Cairo','start')+txt(300,205,'الفصل: ..........',22,'#111','Cairo','start')
      +''.join(txt(650,285+i*105,'السؤال '+'١٢٣٤'[i]+':',24,'#111','Cairo','start')+f'<line x1="150" x2="650" y1="{325+i*105}" y2="{325+i*105}" stroke="#bbb" stroke-dasharray="2 5"/><line x1="150" x2="650" y1="{360+i*105}" y2="{360+i*105}" stroke="#bbb" stroke-dasharray="2 5"/>' for i in range(4)))
P['6-worksheet']=svg(800,800,sheet+label('٦ · في ورقة العمل بالأبيض والأسود'),C)
home=(f'<rect x="215" y="30" width="370" height="690" rx="46" fill="{N}"/><rect x="229" y="44" width="342" height="662" rx="34" fill="{C}"/>'+fit(lockup(N,G2,G),250,100,300,210)
      +''.join(f'<rect x="255" y="{350+i*86}" width="290" height="68" rx="14" fill="{N}"/>'+txt(400,393+i*86,s,28,C) for i,s in enumerate(['سجل المتابعة','جدولي','التقويم التفاعلي','رحلتي'])))
P['7-phone']=svg(800,800,home+label('٧ · في الصفحة الرئيسية'),'#efe3cb')
# الملف المتجهي الأصلي
vb=(BOX[0]-20,BOX[1]-20,BOX[2]+40,BOX[3]+40)
def master(ink,d1,d2): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(str(round(v,1)) for v in vb)}">{lockup(ink,d1,d2)}</svg>'
open(D+'bousla-logo.svg','w').write(master(N,G2,G)); open(D+'bousla-logo-light.svg','w').write(master(L,'#f0c96a',G))
open(D+'bousla-icon.svg','w').write(svg(320,320,f'<rect width="320" height="320" rx="72" fill="{N}"/><g transform="translate(76,230)">{word_b(C,"#f0c96a",G)}</g>'))
json.dump(P,open(D+'pages.json','w'))
