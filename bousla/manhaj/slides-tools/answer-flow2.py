# شرائح «الإجابة» التي تُعيد عرض الخيارات: كل الخيارات ثابتة، والخيار الصحيح المظلَّل ينبثق بنقرة واحدة.
# تُشغَّل من مجلد slides/ .
import zipfile,os,glob,copy,collections,re
from lxml import etree
P='http://schemas.openxmlformats.org/presentationml/2006/main';A='http://schemas.openxmlformats.org/drawingml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
ns={'p':P,'a':A}
def q(t):return '{%s}%s'%(P,t)
def pop(c,spid,first):
    inner=f'<p:set><p:cBhvr><p:cTn id="{c()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
    for an in ('ppt_w','ppt_h'):
        inner+=f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="{c()}" dur="450" fill="hold"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>{an}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#{an}"/></p:val></p:tav></p:tavLst></p:anim>'
    return f'<p:par xmlns:p="{P}"><p:cTn id="{c()}" presetID="23" presetClass="entr" presetSubtype="16" fill="hold" nodeType="{"clickEffect" if first else "withEffect"}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{inner}</p:childTnLst></p:cTn></p:par>'
def items(root):
    d={};tree=root.find('.//p:spTree',ns)
    for e in tree:
        if e.tag not in (q('sp'),q('pic')):continue
        c=e.find('.//p:cNvPr',ns);x=e.find('.//a:xfrm',ns)
        if x is None:continue
        d[c.get('id')]=e
    return d,tree
def sig(e):
    sp=e.find('p:spPr',ns)
    base=etree.tostring(sp) if sp is not None else b''
    cols=[]
    for rp in e.iterfind('.//p:txBody//a:rPr',ns):
        r2=copy.deepcopy(rp)
        for at in ('lang','dirty','err','altLang'):r2.attrib.pop(at,None)
        cols.append(etree.tostring(r2))
    cols=tuple(cols)
    bl=e.find('.//{%s}blip'%A);emb=bl.get('{%s}embed'%R) if bl is not None else ''
    return (base,cols,emb)
def texts(root):
    d,_=items(root)
    return collections.Counter(t for t in (''.join(e.itertext()).strip() for e in d.values()) if t and not re.fullmatch(r'[٠-٩0-9]',t))
def run(f,H=6858000):
    z=zipfile.ZipFile(f)
    pres=etree.fromstring(z.read('ppt/presentation.xml'));prel=etree.fromstring(z.read('ppt/_rels/presentation.xml.rels'))
    rid={r.get('Id'):r.get('Target') for r in prel}
    order=['ppt/'+rid[s.get('{%s}id'%R)] for s in pres.find('p:sldIdLst',ns)]
    roots=[etree.fromstring(z.read(n)) for n in order];out={};done=0
    for i in range(1,len(roots)):
        ta,tq=texts(roots[i]),texts(roots[i-1])
        if sum(ta.values())<5 or ta!=tq:continue
        da,tree=items(roots[i]);dq,_=items(roots[i-1])
        changed=[k for k in da if k in dq and sig(da[k])!=sig(dq[k])]
        if not changed:continue
        mx=max(int(c.get('id')) for c in roots[i].iterfind('.//p:cNvPr',ns))
        newids=[]
        for k in changed:
            y=da[k].find('.//a:xfrm/a:off',ns)
            if y is not None and int(y.get('y'))<0.16*H:continue  # العنوان يبقى كما هو
            old=da[k];ov=copy.deepcopy(old)
            mx+=1;ov.find('.//p:cNvPr',ns).set('id',str(mx));newids.append(mx)
            # نسخة السؤال تبقى ثابتة تحت المظلَّل
            qq=copy.deepcopy(dq[k]);tree.replace(old,qq);tree.append(ov)
        if not newids:continue
        tm=roots[i].find('p:timing',ns)
        if tm is not None:roots[i].remove(tm)
        n=[2]
        def c():
            n[0]+=1;return n[0]
        a=c();b=c();effs=''.join(pop(c,s,k==0) for k,s in enumerate(newids))
        tx=(f'<p:timing xmlns:p="{P}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            f'<p:par><p:cTn id="{a}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="{b}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{effs}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
            f'</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>')
        t=etree.fromstring(tx);ext=roots[i].find('p:extLst',ns)
        (ext.addprevious(t) if ext is not None else roots[i].append(t))
        out[order[i]]=etree.tostring(roots[i],xml_declaration=True,encoding='UTF-8',standalone=True);done+=1
    if out:
        tmp=f+'.tmp';zo=zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED)
        for it in z.infolist():zo.writestr(it,out.get(it.filename,z.read(it.filename)))
        zo.close();z.close();os.replace(tmp,f)
    return done
if __name__=='__main__':
    tot=0;nf=0
    for f in sorted(glob.glob('*.pptx')+glob.glob('ar4/*.pptx')):
        d=run(f);tot+=d;nf+=bool(d)
    print('answer slides fixed',tot,'decks',nf)
