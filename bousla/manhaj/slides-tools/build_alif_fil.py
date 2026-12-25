import re,os,shutil,zipfile,sys
sys.path.insert(0,'.')
from lib import *
SRC='/home/user/my-site/bousla/slides/ar4/08-alif-fil.pptx'
OUT='/tmp/claude-0/s/986679926175/scratchpad/build/08-alif-fil.new.pptx'
W='/tmp/claude-0/s/986679926175/scratchpad/build/w'
shutil.rmtree(W,ignore_errors=True);os.makedirs(W)
zipfile.ZipFile(SRC).extractall(W)
def rd(p):return open(os.path.join(W,p),encoding='utf8').read()
def pic_target(slide,picid):
    x=rd(f'ppt/slides/slide{slide}.xml');r=rd(f'ppt/slides/_rels/slide{slide}.xml.rels')
    m=re.search(rf'<p:cNvPr id="{picid}"[^>]*>.*?r:embed="(rId\d+)"',x,re.S);rid=m.group(1)
    return re.search(rf'Id="{rid}"[^>]*Target="([^"]+)"|Target="([^"]+)"[^>]*Id="{rid}"',r)
def tgt(slide,picid):
    m=pic_target(slide,picid);return m.group(1) or m.group(2)
BG=tgt(2,2);MASC=tgt(3,5)
BADGE={'B85A34':tgt(2,6),'2A4170':tgt(2,10),'1F7A4A':tgt(2,14),'C98A1B':tgt(2,18)}
COL=['B85A34','2A4170','1F7A4A','C98A1B']
NAVY,GREEN,ORG,GOLD='2A4170','1F7A4A','B85A34','C98A1B'
class N:  # شريحة جديدة مع علاقاتها
    def __init__(s):
        s.rel=[BG];s.s=S({})
        s.s.pic('rId1',0,0,12191695,6858000,'زينة','Image 0')
    def img(s,target):
        if target not in s.rel:s.rel.append(target)
        return f'rId{s.rel.index(target)+1}'
    def rels_xml(s):
        r=''.join(f'<Relationship Id="rId{i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="{t}"/>' for i,t in enumerate(s.rel))
        r+=f'<Relationship Id="rId{len(s.rel)+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout2.xml"/>'
        return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{r}</Relationships>'
def statement(label,rows):
    n=N();s=n.s
    h=s.header(label,GREEN);s.click(h,True)
    rowh=1100000;y=1450000
    for k,t in enumerate(rows):
        c=COL[k%4]
        a=s.box(822960,y,10515600,rowh,'FFFFFF',c,28571)
        b=s.pic(n.img(BADGE[c]),10287000,y+int(rowh*0.38),822960,534924,'حرف الباء','Badge')
        d=s.text(10287000,y-54864,822960,548640,hin(k+1),2800,c)
        e=s.text(1005840,y,9144000,rowh,t,2600,INK,'r')
        s.click([a,b,d,e]);y+=rowh+130000
    return n
def dialogue(qlines,alines,label='هيا نفكر'):
    n=N();s=n.s
    h=s.header(label,NAVY)
    m=s.pic(n.img(MASC),548640,3291840,2286000,2468880,'شخصية بوصلة','Mascot')
    q=s.card(3108960,1550000,8229600,2550000,qlines,3000,NAVY,adj=8485)
    s.click(h+[m]+q,True)
    a=s.card(3108960,4350000,8229600,1950000,alines,3200,GOLD,fill='FFE6C2',adj=10000,color=NAVY)
    s.click(a)
    return n
def check(label,q,a):
    n=N();s=n.s
    h=s.header(label,NAVY)
    qc=s.card(822960,1600000,10543032,1900000,q,3400,NAVY)
    s.click(h+qc,True)
    ac=s.card(822960,3750000,10543032,2300000,a,3600,GOLD,fill='FFE6C2',adj=10000,color=NAVY)
    s.click(ac)
    return n
cnt={'m':0,'c':0}
def info():cnt['m']+=1;return f'معلومة {hin(cnt["m"])}'
def chk():cnt['c']+=1;return f'فكّر وأجب {hin(cnt["c"])}'
order=[('E',1),('E',2),('E',3),
 ('N',statement(info(),['الألف اللينة: ألف ساكنة تأتي في آخر الكلمة أو في وسطها.','تأتي في الأسماء، مثل: (ندى).','وتأتي في الأفعال، مثل: (سعى).','وتأتي في الحروف، مثل: (إلى).'])),
 ('N',dialogue(['نقرأ الجمل:','أتى العيد حاملًا الفرحة. سما المسلم بحسن خلقه. بنى البناء بيوتًا عالية.','ماذا نلاحظ في ألف الأفعال: أتى، سما، بنى؟'],['تُكتب مرةً قائمة (ا) كما في (سما)،','ومرةً على صورة الياء (ى) كما في (أتى) و(بنى).'])),
 ('N',dialogue(['نتأمل الفعل (سما).','ماذا نجد في مضارعه ومصدره؟'],['مضارعه: يسمو، ومصدره: سموًّا.','فأصل الألف واو، فتُكتب قائمة (ا).'])),
 ('N',statement(info(),['تُكتب الألف اللينة في آخر الفعل الماضي الثلاثي قائمة (ا)','إذا كان أصلها واوًا.','ونعرف أصلها بالمضارع أو المصدر.','مثل: سما، يسمو.'])),
 ('N',check(chk(),['تُكتب الألف في آخر الفعل الثلاثي قائمة إذا كان أصلها:'],['واوًا'])),
 ('N',dialogue(['ونتأمل الفعل (بنى).','ماذا نجد في مضارعه ومصدره؟'],['مضارعه: يبني، ومصدره: بناية.','فأصل الألف ياء، فتُكتب على صورة الياء (ى).'])),
 ('N',statement(info(),['وتُكتب الألف اللينة في آخر الفعل الماضي الثلاثي على صورة الياء (ى)','إذا كان أصلها ياءً.','ونعرف ذلك أيضًا بالمضارع أو المصدر.','مثل: بنى، يبني.'])),
 ('N',check(chk(),['تُكتب على صورة الياء في الثلاثي إذا كان أصلها:'],['ياءً'])),
 ('N',check(chk(),['الفعل الصحيح من (يسمو):'],['سما'])),
 ('E',10),('E',11),
 ('N',statement(info(),['في الأفعال غير الثلاثية تُكتب الألف على صورة الياء (ى)','مثل: استدعى، أفضى، اصطفى، ارتوى، اهتدى.','إلا إذا كان قبلها ياء، فتُكتب قائمة (ا)','مثل: أحيا، أعيا.'])),
 ('E',12),('E',13),('E',14),('E',15),
 ('N',check(chk(),['هات المضارع من: دعا، بكى.','وبيّن أصل الألف.'],['يدعو (أصلها واو)،','يبكي (أصلها ياء).'])),
 ('N',check(chk(),['علّل: كتبت الألف في (بنى) على صورة الياء.'],['لأن أصلها ياء، فالمضارع يبني.'])),
 ('E',20),('E',21)]
# اكتب الحزمة
for d in ('slides','slides/_rels'):
    for f in os.listdir(os.path.join(W,'ppt',d)):
        p=os.path.join(W,'ppt',d,f)
        if os.path.isfile(p):os.remove(p)
old={}
Z=zipfile.ZipFile(SRC)
for n in range(1,22):
    old[n]=(Z.read(f'ppt/slides/slide{n}.xml').decode('utf8'),Z.read(f'ppt/slides/_rels/slide{n}.xml.rels').decode('utf8'))
shutil.rmtree(os.path.join(W,'ppt/notesSlides'),ignore_errors=True)
for i,(k,v) in enumerate(order,1):
    if k=='E':
        x,r=old[v]
        r=re.sub(r'<Relationship [^>]*notesSlide[^>]*/>','',r)
        x=x.replace('name="Slide %d"'%v,'name="Slide %d"'%i)
    else:
        x=v.s.xml('Slide %d'%i);r=v.rels_xml()
    open(os.path.join(W,f'ppt/slides/slide{i}.xml'),'w',encoding='utf8').write(x)
    open(os.path.join(W,f'ppt/slides/_rels/slide{i}.xml.rels'),'w',encoding='utf8').write(r)
M=len(order)
# presentation.xml + rels
p=rd('ppt/presentation.xml')
p=re.sub(r'<p:sldIdLst>.*?</p:sldIdLst>','<p:sldIdLst>'+''.join(f'<p:sldId id="{255+i}" r:id="rId{100+i}"/>' for i in range(1,M+1))+'</p:sldIdLst>',p,flags=re.S)
open(os.path.join(W,'ppt/presentation.xml'),'w',encoding='utf8').write(p)
pr=rd('ppt/_rels/presentation.xml.rels')
pr=re.sub(r'<Relationship [^>]*relationships/slide"[^>]*/>','',pr)
pr=pr.replace('</Relationships>',''.join(f'<Relationship Id="rId{100+i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{i}.xml"/>' for i in range(1,M+1))+'</Relationships>')
open(os.path.join(W,'ppt/_rels/presentation.xml.rels'),'w',encoding='utf8').write(pr)
ct=rd('[Content_Types].xml')
ct=re.sub(r'<Override PartName="/ppt/(slides/slide|notesSlides/notesSlide)\d+\.xml"[^>]*/>','',ct)
ct=ct.replace('</Types>',''.join(f'<Override PartName="/ppt/slides/slide{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>' for i in range(1,M+1))+'</Types>')
open(os.path.join(W,'[Content_Types].xml'),'w',encoding='utf8').write(ct)
if os.path.exists(OUT):os.remove(OUT)
with zipfile.ZipFile(OUT,'w',zipfile.ZIP_DEFLATED) as zf:
    zf.write(os.path.join(W,'[Content_Types].xml'),'[Content_Types].xml')
    for root,_,fs in os.walk(W):
        for f in fs:
            full=os.path.join(root,f);rel=os.path.relpath(full,W)
            if rel!='[Content_Types].xml':zf.write(full,rel)
print('slides',M)
