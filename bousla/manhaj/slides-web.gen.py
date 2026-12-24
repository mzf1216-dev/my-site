# يستخرج من كل عرض نصوصَه وترتيب نقراته ليشغّلها عارض الجوال (slides/play.html)
import zipfile,re,json,glob,os,io,hashlib
from PIL import Image
R="{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed"
import xml.etree.ElementTree as ET
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','slides'))
P='{http://schemas.openxmlformats.org/presentationml/2006/main}';A='{http://schemas.openxmlformats.org/drawingml/2006/main}'
def paras(el):
    out=[]
    for p in el.iter(A+'p'):
        t=''.join((x.text or '') if x.tag==A+'t' else '\n' for x in p.iter() if x.tag in (A+'t',A+'br')).strip()
        if t: out.append(t)
    return out
for f in sorted(glob.glob('*.pptx')+glob.glob('ar4/*.pptx')):
    z=zipfile.ZipFile(f);deck=[]
    names=sorted((n for n in z.namelist() if re.match(r'ppt/slides/slide\d+\.xml$',n)),key=lambda n:int(re.findall(r'\d+',n)[-1]))
    for n in names:
        root=ET.fromstring(z.read(n));click={};g=0
        for c in root.iter(P+'cTn'):
            if c.get('nodeType') in('clickEffect','withEffect','afterEffect'):
                if c.get('nodeType')=='clickEffect': g+=1
                for t in c.iter(P+'spTgt'): click.setdefault(t.get('spid'),g)
        items=[]
        for el in root.iter():
            if el.tag not in(P+'sp',P+'graphicFrame'): continue
            pr=next(el.iter(P+'cNvPr'));off=next(el.iter(A+'off'),None)
            if off is None: off=next(el.iter(P+'off'),None)
            x,y=(int(off.get('x')),int(off.get('y'))) if off is not None else (0,0)
            if el.tag==P+'graphicFrame':
                t=[' — '.join(' '.join(paras(tc)) for tc in tr.findall(A+'tc')) for tr in el.iter(A+'tr')]
            else: t=paras(el)
            if not t: continue
            sz=max([int(r.get('sz')) for r in el.iter(A+'rPr') if r.get('sz')] or [1800])//100
            items.append((click.get(pr.get('id'),0),y,-x,sz,'\n'.join(t)))
        rel={r.get('Id'):r.get('Target').split('/')[-1] for r in ET.fromstring(z.read(n.replace('slides/','slides/_rels/')+'.rels'))}
        for el in root.iter(P+'pic'):
            ext=next(el.iter(A+'ext'),None);off=next(el.iter(A+'off'),None);b=next(el.iter(A+'blip'),None)
            if ext is None or b is None: continue
            w,h=int(ext.get('cx'))/914400,int(ext.get('cy'))/914400
            if w*h<=2 or w>=13: continue  # الزخارف الصغيرة والخلفية
            im=Image.open(io.BytesIO(z.read('ppt/media/'+rel[b.get(R)]))).convert('RGBA')
            box=im.getbbox()
            if not box: continue
            im=im.crop(box);im.thumbnail((1000,600))
            px=[q for q in im.resize((60,30)).getdata() if q[3]>200]
            light=bool(px) and sum((q[0]+q[1]+q[2])/3 for q in px)/len(px)>215  # كتابة بيضاء تحتاج خلفية
            name=hashlib.md5(im.tobytes()).hexdigest()[:12]+'.webp';os.makedirs('web/img',exist_ok=True)
            if not os.path.exists('web/img/'+name): im.save('web/img/'+name,quality=85)
            pid=next(el.iter(P+'cNvPr')).get('id')
            items.append((click.get(pid,0),int(off.get('y')),-int(off.get('x')),0,{'i':name,'w':round(w/13.33,2),'l':int(light)}))
        items.sort(key=lambda i:i[:3])
        steps=[]
        for k in sorted({i[0] for i in items}):
            row=[i for i in items if i[0]==k]
            nums=[i for i in row if isinstance(i[4],str) and re.fullmatch(r'[0-9٠-٩]{1,2}',i[4])]
            rest=[[i[4],i[3]] for i in row if i not in nums]
            steps.append({'k':k,'n':nums[0][4] if len(nums)==1 else '','t':rest if len(nums)<2 else [[i[4],i[3]] for i in row]})
        deck.append(steps)
    os.makedirs(os.path.dirname('web/'+f),exist_ok=True)
    json.dump(deck,open('web/'+f[:-5]+'.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(glob.glob('web/*.json')),len(glob.glob('web/ar4/*.json')))
