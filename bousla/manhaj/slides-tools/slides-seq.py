import zipfile,re,os,glob,sys
from lxml import etree
P='http://schemas.openxmlformats.org/presentationml/2006/main';A='http://schemas.openxmlformats.org/drawingml/2006/main'
ns={'p':P,'a':A}
def q(t):return '{%s}%s'%(P,t)
def run(f):
    zin=zipfile.ZipFile(f)
    pres=etree.fromstring(zin.read('ppt/presentation.xml'))
    sz=pres.find('p:sldSz',ns);W=int(sz.get('cx'));H=int(sz.get('cy'))
    out={};stat=[0,0]
    for n in zin.namelist():
        if not re.match(r'ppt/slides/slide\d+\.xml$',n):continue
        root=etree.fromstring(zin.read(n))
        tree=root.find('.//p:spTree',ns)
        animated={e.get('spid') for e in root.iterfind('.//p:timing//p:spTgt',ns)}
        items=[]
        for e in tree:
            if e.tag not in (q('sp'),q('pic')):continue
            c=e.find('.//p:cNvPr',ns);sid=c.get('id')
            x=e.find('.//a:xfrm',ns)
            if x is None:continue
            o=x.find('a:off',ns);s=x.find('a:ext',ns)
            bb=(int(o.get('x')),int(o.get('y')),int(s.get('cx')),int(s.get('cy')))
            if bb[2]>=.85*W and bb[3]>=.85*H:continue
            if bb[2]>=.9*W and e.tag==q('pic'):continue
            txt=''.join(e.itertext()).strip();items.append((sid,bb,e.tag==q('sp'),txt,len(items)))
        un=[i for i in items if i[0] not in animated]
        if not un:continue
        # group small shapes into the largest unanimated shape that contains their centre
        un.sort(key=lambda i:-i[1][2]*i[1][3])
        groups=[]
        for sid,bb,issp,txt,ix in un:
            cx=bb[0]+bb[2]/2;cy=bb[1]+bb[3]/2
            for g in groups:
                gb=g['bb']
                if gb[0]<=cx<=gb[0]+gb[2] and gb[1]<=cy<=gb[1]+gb[3] and bb[2]*bb[3]<gb[2]*gb[3]:
                    g['ids'].append(sid);break
            else:groups.append({'bb':bb,'ids':[sid],'txt':txt,'ix':ix})
        if len(groups)+ (1 if animated else 0)<2 and not animated and len(groups)<2:continue
        seen={}
        for g in sorted(groups,key=lambda g:g['ix']):
            g['b']=0
            if 'أحسنت' in g['txt']:g['b']=2
            elif g['txt'] and g['txt'] in seen and len(g['txt'])<40:g['b']=1
            seen.setdefault(g['txt'],1)
        groups.sort(key=lambda g:(g['b'],round(g['bb'][1]/(H*0.06)),-g['bb'][0]))
        mx=max([int(c.get('id')) for c in root.iterfind('.//p:cTn',ns)]+[2])
        cnt=[mx]
        def c():
            cnt[0]+=1;return cnt[0]
        def eff(spid,first):
            return (f'<p:par xmlns:p="{P}"><p:cTn id="{c()}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" nodeType="{"clickEffect" if first else "withEffect"}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
              f'<p:set><p:cBhvr><p:cTn id="{c()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
              f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{c()}" dur="600"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>')
        pars=''
        for g in groups:
            a=c();b=c()
            effs=''.join(eff(s,k==0) for k,s in enumerate(g['ids']))
            pars+=f'<p:par><p:cTn id="{a}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="{b}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{effs}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
        frag=etree.fromstring(f'<x xmlns:p="{P}">{pars}</x>')
        tm=root.find('p:timing',ns)
        if tm is None:
            tx=(f'<p:timing xmlns:p="{P}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst/></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>')
            tm=etree.fromstring(tx)
            ext=root.find('p:extLst',ns)
            if ext is not None:ext.addprevious(tm)
            else:root.append(tm)
        ml=tm.find('.//p:cTn[@nodeType="mainSeq"]/p:childTnLst',ns)
        for ch in list(frag):ml.append(ch)
        out[n]=etree.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
        stat[0]+=1;stat[1]+=len(groups)
    if out:
        tmp=f+'.tmp';zo=zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED)
        for it in zin.infolist():zo.writestr(it,out.get(it.filename,zin.read(it.filename)))
        zo.close();zin.close();os.replace(tmp,f)
    return stat
if __name__=='__main__':
    tot=[0,0]
    for f in sorted(glob.glob('*.pptx')+glob.glob('ar4/*.pptx')):
        s=run(f);tot[0]+=s[0];tot[1]+=s[1]
    print(tot)
