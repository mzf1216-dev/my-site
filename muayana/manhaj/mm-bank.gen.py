# يبني خرائط الدروس من بنك الأسئلة: فرع لكل هدف، وتحته أسئلته وأجوبتها
import json,glob,re
out={}
for g,d in (('g9','manhaj/bank-f2'),('ar4','manhaj/bank-ar4-f2')):
    out[g]={}
    for f in sorted(glob.glob(d+'/*.json')):
        j=json.load(open(f))
        if not isinstance(j,dict): continue
        b=[]
        for o in j['objectives']:
            n=[]
            for q in j['questions']:
                if q['obj']!=o['id']: continue
                if q['t']=='mcq':
                    if re.search('مما يلي|الآتي|التالي|أيٌّ من|أي من',q['q']): continue
                    n.append({'q':q['q'],'a':q['opts'][q['a']]})
                else: n.append({'q':q['q'],'a':q['m']})
            if not n: n=[{'x':'يُقاس بملاحظة المعلم أثناء الحصة.'}]
            b.append({'t':o['text'].rstrip('.'),'n':n})
        pg=j.get('book',{}).get('pages') or []
        out[g][j['title']]={'src':'من أهداف الدرس وبنك أسئلته'+(' (كتاب الطالب ص %d إلى %d)'%tuple(pg) if len(pg)==2 else '')+'، وتنتظر مراجعة المعلم','b':b}
# خرائط صيغت من الكتاب تحل محل المولّدة
for g,v in json.load(open('manhaj/mm-bank.hand.json')).items(): out[g].update(v)
open('sijil/mm-bank.js','w').write('window.MMB='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print({g:len(v) for g,v in out.items()})
