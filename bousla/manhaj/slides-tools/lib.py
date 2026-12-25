# مولّد شرائح «بوصلة»: يبني شرائح بنفس تصميم العروض الحالية ويضيف حركاتها نقرةً نقرة
import re,os,shutil,zipfile
from xml.sax.saxutils import escape
NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
INK='1F2E52'
SHADOW='<a:effectLst> <a:outerShdw sx="100000" sy="100000" kx="0" ky="0" algn="bl" rotWithShape="0" blurRad="114300" dist="50800" dir="5400000"> <a:srgbClr val="C9A77E"> <a:alpha val="30000"/></a:srgbClr> </a:outerShdw></a:effectLst>'
HIN='٠١٢٣٤٥٦٧٨٩'
def hin(n):return ''.join(HIN[int(c)] for c in str(n))
class S:
    def __init__(s,rels):
        s.sh=[];s.id=2;s.groups=[];s.bld=[];s.rels=rels  # rels: dict name->rId
    def nid(s):
        s.id+=1;return s.id
    def pic(s,rid,x,y,w,h,descr='',name='Image'):
        i=s.nid()
        s.sh.append(f'<p:pic><p:nvPicPr><p:cNvPr id="{i}" name="{name}" descr="{escape(descr)}"></p:cNvPr><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr></p:nvPr></p:nvPicPr><p:blipFill><a:blip r:embed="{rid}"></a:blip><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>')
        return i
    def box(s,x,y,w,h,fill,line,adj):
        i=s.nid()
        s.sh.append(f'<p:sp><p:nvSpPr><p:cNvPr id="{i}" name="Shape {i}"></p:cNvPr><p:cNvSpPr/><p:nvPr></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val {adj}"/></a:avLst></a:prstGeom><a:solidFill><a:srgbClr val="{fill}"/></a:solidFill><a:ln w="38100"><a:solidFill><a:srgbClr val="{line}"/></a:solidFill><a:prstDash val="solid"/></a:ln>{SHADOW}</p:spPr></p:sp>')
        s.bld.append(f'<p:bldP spid="{i}" grpId="0" animBg="1"/>')
        return i
    def text(s,x,y,w,h,lines,sz,color=INK,algn='ctr'):
        i=s.nid()
        if isinstance(lines,str):lines=[lines]
        ps=''.join(f'<a:p><a:pPr rtl="1" algn="{algn}" indent="0" marL="0"><a:buNone/></a:pPr><a:r><a:rPr lang="ar-SA" altLang="en-US" sz="{sz}" b="1" dirty="0"><a:solidFill><a:srgbClr val="{color}"/></a:solidFill><a:latin typeface="Cairo" pitchFamily="34" charset="0"/><a:ea typeface="Cairo" pitchFamily="34" charset="-122"/><a:cs typeface="Cairo"/></a:rPr><a:t>{escape(l)}</a:t></a:r><a:endParaRPr lang="ar-SA" sz="{sz}" dirty="0"><a:cs typeface="Cairo"/></a:endParaRPr></a:p>' for l in lines)
        s.sh.append(f'<p:sp><p:nvSpPr><p:cNvPr id="{i}" name="Text {i}"></p:cNvPr><p:cNvSpPr txBox="1"/><p:nvPr></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst></a:avLst></a:prstGeom><a:noFill/><a:ln></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="635" tIns="635" rIns="635" bIns="635" rtlCol="0" anchor="ctr"></a:bodyPr><a:lstStyle/>{ps}</p:txBody></p:sp>')
        s.bld.append(f'<p:bldP spid="{i}" grpId="0"/>')
        return i
    def header(s,label,color):
        a=s.box(2898648,228600,6400800,1051560,color,color,24348)
        b=s.text(2898648,228600,6400800,1051560,label,3600,'FFFFFF')
        return [a,b]
    def card(s,x,y,w,h,lines,sz,line,fill='FFFFFF',adj=14000,color=INK):
        a=s.box(x,y,w,h,fill,line,adj)
        b=s.text(x+228600,y+45720,w-457200,h-91440,lines,sz,color)
        return [a,b]
    def click(s,ids,zoom_first=False):
        s.groups.append((ids,zoom_first))
    def timing(s):
        if not s.groups:return ''
        n=[2];
        def c():
            n[0]+=1;return n[0]
        def eff(spid,first,zoom):
            if zoom:
                pid,sub='23','16'
                inner=f'<p:set><p:cBhvr><p:cTn id="{c()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
                for an in ('ppt_w','ppt_h'):
                    inner+=f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="{c()}" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>{an}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#{an}"/></p:val></p:tav></p:tavLst></p:anim>'
            else:
                pid,sub='10','0'
                inner=f'<p:set><p:cBhvr><p:cTn id="{c()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{c()}" dur="600"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect>'
            nt='clickEffect' if first else 'withEffect'
            return f'<p:par><p:cTn id="{c()}" presetID="{pid}" presetClass="entr" presetSubtype="{sub}" fill="hold" grpId="0" nodeType="{nt}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{inner}</p:childTnLst></p:cTn></p:par>'
        out=''
        for ids,zoom in s.groups:
            a=c();b=c()
            effs=''.join(eff(sp,k==0,zoom and k<2) for k,sp in enumerate(ids))
            out+=f'<p:par><p:cTn id="{a}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="{b}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{effs}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
        return f'<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>{out}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>{"".join(s.bld)}</p:bldLst></p:timing>'
    def xml(s,name):
        return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld {NS}><p:cSld name="{name}"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>{"".join(s.sh)}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr><p:transition spd="med"><p:fade/></p:transition>{s.timing()}</p:sld>'
