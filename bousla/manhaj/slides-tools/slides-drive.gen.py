import zipfile,re,os,glob,copy
from lxml import etree
P='http://schemas.openxmlformats.org/presentationml/2006/main';R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
RL='http://schemas.openxmlformats.org/package/2006/relationships';CT='http://schemas.openxmlformats.org/package/2006/content-types'
ns={'p':P}
def build(src,dst):
    z=zipfile.ZipFile(src)
    pres=etree.fromstring(z.read('ppt/presentation.xml'))
    prel=etree.fromstring(z.read('ppt/_rels/presentation.xml.rels'))
    ct=etree.fromstring(z.read('[Content_Types].xml'))
    rid2t={r.get('Id'):r.get('Target') for r in prel}
    lst=pres.find('p:sldIdLst',ns)
    order=[rid2t[s.get('{%s}id'%R)] for s in lst]
    newfiles={};slides=[]
    for t in order:
        name='ppt/'+t if not t.startswith('/') else t[1:]
        root=etree.fromstring(z.read(name))
        rels=etree.fromstring(z.read(name.replace('slides/','slides/_rels/')+'.rels'))
        for r in list(rels):
            if r.get('Type').endswith('/notesSlide'):rels.remove(r)
        tree=root.find('.//p:spTree',ns)
        tm=root.find('p:timing',ns)
        groups=[]
        if tm is not None:
            ms=tm.find('.//p:cTn[@nodeType="mainSeq"]/p:childTnLst',ns)
            for par in (ms if ms is not None else []):
                ids=[]
                for e in par.iterfind('.//p:spTgt',ns):
                    if e.get('spid') not in ids:ids.append(e.get('spid'))
                if ids:groups.append(ids)
            root.remove(tm)
        def byid(r,i):
            for c in r.iterfind('.//p:cNvPr',ns):
                if c.get('id')==i:
                    e=c
                    while e.getparent() is not None and e.getparent().tag!=P and e.getparent() is not tree:e=e.getparent()
                    return e
        variants=[]
        if not groups:variants=[(root,rels)]
        else:
            for k in range(1,len(groups)+1):
                r2=copy.deepcopy(root);t2=r2.find('.//p:spTree',ns)
                for g in groups[k:]:
                    for i in g:
                        for c in t2.iterfind('.//p:cNvPr',ns):
                            if c.get('id')==i:
                                e=c.getparent()
                                while e.getparent() is not t2:e=e.getparent()
                                if e.getparent() is t2:t2.remove(e)
                                break
                variants.append((r2,rels))
        slides+=variants
    # write package
    for it in list(z.namelist()):pass
    zo=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)
    skip=lambda n:re.match(r'ppt/(slides/slide\d+\.xml|slides/_rels/.*|notesSlides/.*)$',n) or n in('ppt/presentation.xml','ppt/_rels/presentation.xml.rels','[Content_Types].xml')
    for it in z.infolist():
        if not skip(it.filename):zo.writestr(it,z.read(it.filename))
    # clear old overrides for slides/notes, rebuild
    for o in list(ct):
        pn=o.get('PartName','')
        if pn.startswith('/ppt/slides/slide') or pn.startswith('/ppt/notesSlides/'):ct.remove(o)
    for r in list(prel):
        if r.get('Type').endswith('/slide'):prel.remove(r)
    for s in list(lst):lst.remove(s)
    nid=256
    for i,(r2,rels) in enumerate(slides,1):
        zo.writestr(f'ppt/slides/slide{i}.xml',etree.tostring(r2,xml_declaration=True,encoding='UTF-8',standalone=True))
        zo.writestr(f'ppt/slides/_rels/slide{i}.xml.rels',etree.tostring(rels,xml_declaration=True,encoding='UTF-8',standalone=True))
        o=etree.SubElement(ct,'{%s}Override'%CT);o.set('PartName',f'/ppt/slides/slide{i}.xml');o.set('ContentType','application/vnd.openxmlformats-officedocument.presentationml.slide+xml')
        rr=etree.SubElement(prel,'{%s}Relationship'%RL);rr.set('Id',f'rIdS{i}');rr.set('Type',R+'/slide');rr.set('Target',f'slides/slide{i}.xml')
        sd=etree.SubElement(lst,'{%s}sldId'%P);sd.set('id',str(nid+i));sd.set('{%s}id'%R,f'rIdS{i}')
    zo.writestr('ppt/presentation.xml',etree.tostring(pres,xml_declaration=True,encoding='UTF-8',standalone=True))
    zo.writestr('ppt/_rels/presentation.xml.rels',etree.tostring(prel,xml_declaration=True,encoding='UTF-8',standalone=True))
    zo.writestr('[Content_Types].xml',etree.tostring(ct,xml_declaration=True,encoding='UTF-8',standalone=True))
    zo.close()
    return len(slides)
if __name__=='__main__':
    os.makedirs('drive/ar4',exist_ok=True)
    tot=0
    for f in sorted(glob.glob('*.pptx')+glob.glob('ar4/*.pptx')):
        tot+=build(f,'drive/'+f)
    print(tot)
