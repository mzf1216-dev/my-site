import sys,json; sys.path.insert(0,'/tmp/claude-0/s/320128383841/scratchpad/logo2/lib')
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
D='/tmp/claude-0/s/320128383841/scratchpad/logo2/'
def run(font,text,size,rtl,track=0):
    f=TTFont(D+font); gs=f.getGlyphSet(); order=f.getGlyphOrder(); upm=f['head'].unitsPerEm; k=size/upm
    face=hb.Face(open(D+font,'rb').read()); hf=hb.Font(face); buf=hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf,buf,{})
    total=sum(p.x_advance for p in buf.glyph_positions)*k+track*(len(buf.glyph_infos)-1)
    x=0; parts=[]; bounds=[]
    for i,(g,p) in enumerate(zip(buf.glyph_infos,buf.glyph_positions)):
        name=order[g.codepoint]; tr=(k,0,0,-k,x+p.x_offset*k,-p.y_offset*k)
        pen=SVGPathPen(gs); gs[name].draw(TransformPen(pen,tr)); bp=BoundsPen(gs); gs[name].draw(TransformPen(bp,tr))
        parts.append(pen.getCommands()); bounds.append(bp.bounds)
        x+=p.x_advance*k+track
    bb=[min(b[0] for b in bounds if b),min(b[1] for b in bounds if b),max(b[2] for b in bounds if b),max(b[3] for b in bounds if b)]
    return {'d':' '.join(parts),'w':total,'bb':bb,'glyphs':bounds}
json.dump({'ar':run('amiri.ttf','ـوصلة',250,True),'lat':run('cinzel.ttf','BOUSLA',54,False,34)},open(D+'out.json','w'))
o=json.load(open(D+'out.json')); print(o['ar']['bb'],o['ar']['w'],o['lat']['bb']); print([ [round(v) for v in b] if b else None for b in o['ar']['glyphs']])
