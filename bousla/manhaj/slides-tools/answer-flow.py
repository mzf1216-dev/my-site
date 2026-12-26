# شرائح الإجابة (التي فيها «أحسنت»): تظهر كل عناصر السؤال دفعة واحدة، وتأتي الإجابة بنقرة واحدة فقط.
# تُشغَّل من مجلد slides/ . المنطق: ما كان في شريحة السؤال السابقة يبقى ثابتًا، وما زاد في شريحة الإجابة يظهر بنقرة.
import zipfile,re,os,glob,collections,sys
from lxml import etree
P='http://schemas.openxmlformats.org/presentationml/2006/main';A='http://schemas.openxmlformats.org/drawingml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
ns={'p':P,'a':A}
def q(t):return '{%s}%s'%(P,t)
def shapes(root):
    tree=root.find('.//p:spTree',ns);out=[]
    for e in tree:
        if e.tag not in (q('sp'),q('pic')):continue
        c=e.find('.//p:cNvPr',ns);x=e.find('.//a:xfrm',ns)
        if x is None:continue
        s=x.find('a:ext',ns)
        txt=''.join(e.itertext()).strip()
        emb=''
        b=e.find('.//{%s}blip'%A)
        if b is not None:emb=b.get('{%s}embed'%R)
        big=int(s.get('cx'))>=11000000 and int(s.get('cy'))>=6000000
        out.append((c.get('id'),txt or 'pic:'+emb,big))
    return out
def fade(c,spid,first):
    # ظهور بتكبير: تنبثق الإجابة من الصفر إلى حجمها
    inner=f'<p:set><p:cBhvr><p:cTn id="{c()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
    for an in ('ppt_w','ppt_h'):
        inner+=f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="{c()}" dur="450" fill="hold"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>{an}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#{an}"/></p:val></p:tav></p:tavLst></p:anim>'
    return f'<p:par xmlns:p="{P}"><p:cTn id="{c()}" presetID="23" presetClass="entr" presetSubtype="16" fill="hold" nodeType="{"clickEffect" if first else "withEffect"}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{inner}</p:childTnLst></p:cTn></p:par>'
def run(f):
    z=zipfile.ZipFile(f)
    pres=etree.fromstring(z.read('ppt/presentation.xml'));prel=etree.fromstring(z.read('ppt/_rels/presentation.xml.rels'))
    rid={r.get('Id'):r.get('Target') for r in prel}
    order=['ppt/'+rid[s.get('{%s}id'%R)] for s in pres.find('p:sldIdLst',ns)]
    roots=[etree.fromstring(z.read(n)) for n in order]
    done=0;out={}
    for i in range(1,len(roots)):
        root=roots[i];sh=shapes(root)
        if not any('أحسنت' in t for _,t,_ in sh):continue
        prev=collections.Counter(t for _,t,_ in shapes(roots[i-1]))
        seen=collections.Counter();extras=[]
        # آخر الظهورات هي الزائدة
        cnt=collections.Counter(t for _,t,_ in sh)
        for sid,t,big in reversed(sh):
            if big:continue
            if cnt[t]>prev[t]:extras.append(sid);cnt[t]-=1
        extras.reverse()
        if not extras:continue
        tm=root.find('p:timing',ns)
        if tm is not None:root.remove(tm)
        n=[2]
        def c():
            n[0]+=1;return n[0]
        a=c();b=c();effs=''.join(fade(c,s,k==0) for k,s in enumerate(extras))
        tx=(f'<p:timing xmlns:p="{P}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            f'<p:par><p:cTn id="{a}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="{b}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{effs}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
            f'</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>')
        t=etree.fromstring(tx);ext=root.find('p:extLst',ns)
        (ext.addprevious(t) if ext is not None else root.append(t))
        out[order[i]]=etree.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True);done+=1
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
