# يضيف إلى كل هدف معرفي في بنوك الأسئلة صيغًا بديلة بمستويات أخرى (alts)، ليحوّره المعلم من الورقة.
# القواعد محافظة: لا يُنتج صيغة إلا إذا بقيت الجملة سليمة المعنى والنحو. تُشغَّل من مجلد bousla/.
import json,glob,re,sys
INFO={'يبيّن','يوضح','يوضّح','يشرح','يذكر','يعدّد','يعدد','يحدد'}        # أفعال عرض المعلومة: يصح بينها التبديل
SAFE=INFO|{'يتعرف','يعرّف','يستنبط','يستنتج','يحلل','يحلّل','يفسّر'}
HEAD_ANALYZE={'حكم','أحكام','سبب','أسباب','حكمة','آداب','أدب','شروط','أركان','أدلة','دليل','صفات','أنواع','فضل','فضائل','مظاهر','أمثلة','خصائص','عناصر'}
HEAD_APPLY={'آداب','أدب','أحكام','حكم','شروط','أركان','فضل','فضائل','مظاهر','صفات'}
COG=('تذكر','فهم','تطبيق','تحليل','تقويم')
def strip_al(w): return w[2:] if w.startswith('ال') and len(w)>4 else w
def ok_rest(r):
    if not r or r.startswith(('أن ','ما ','كيف','متى','لماذا','بين','من ','على ','في ','أثر ')):return False
    if re.search(r'(^|\s)و[يتن][\u0621-\u064A]',r):return False       # فعل معطوف
    if re.search(r'\s(ثم|حتى|إذا|عندما|حين|لأن)\s',r):return False
    if re.search(r'[:(]',r):return False                              # قوائم وأرقام آيات
    if len(r.split(' '))>9:return False                               # الجملة الطويلة تبقى كما هي
    return True
def make(o):
    lv=o.get('level');
    if lv not in('تذكر','فهم','تحليل'):return {}
    t=o['text'].strip().rstrip('.');p=t.split(' ',1)
    if len(p)<2:return {}
    v,r=p
    if v not in SAFE or not ok_rest(r):return {}
    head=strip_al(r.split(' ')[0]);A={}
    if v in INFO and lv!='تذكر': A['تذكر']=f'{"يعدّد" if v in("يعدّد","يعدد") else "يذكر"} {r}.'
    if lv!='فهم': A['فهم']=f'يوضّح {r}.' if v in('يشرح','يوضح','يوضّح') else f'يشرح {r}.'
    if head in HEAD_ANALYZE and lv!='تحليل': A['تحليل']=f'يحلّل {r}.'
    if head in HEAD_APPLY:
        A['تطبيق']=f'يطبّق ما تعلّمه عن {r} في مواقف من حياته.'
        A['تقويم']=f'يقيّم موقفًا من حياته في ضوء {r}.'
    A.pop(lv,None)
    return A
def dump(path,obj,raw):
    ind=2
    m=re.match(r'\{\n( +)"',raw)
    if m: ind=len(m.group(1))
    s=json.dumps(obj,ensure_ascii=False,indent=ind)
    return s+('\n' if raw.endswith('\n') else '')
if __name__=='__main__':
    tot=ch=0;per={}
    for d in ('manhaj/bank-ar4-f2','manhaj/bank-f2','manhaj/bank'):
        n=m=0
        for f in sorted(glob.glob(d+'/*.json')):
            if f.endswith('index.json'):continue
            raw=open(f,encoding='utf-8').read();j=json.loads(raw)
            if not isinstance(j,dict) or 'objectives' not in j:continue
            for o in j['objectives']:
                o.pop('alts',None);a=make(o)
                if o['level'] in('تذكر','فهم','تحليل'):n+=1
                if a:o['alts']=a;m+=1
            new=dump(f,j,raw)
            if new!=raw:open(f,'w',encoding='utf-8').write(new);ch+=1
        per[d]=(n,m)
    print(per,'files changed',ch)
