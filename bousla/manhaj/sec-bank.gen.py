"""يولّد sijil/sec-bio2.js و sijil/sec-chm2.js: دروس الأحياء ٢ والكيمياء ٢ في «المنهج والدروس».
كل نص منقول من عروض الدروس slides/web كما هو، دون تأليف:
الأهداف من شريحة «أهداف درسنا»، والخريطة والملخص من شرائح الشرح، والأسئلة وأجوبتها من شرائح «اكتب إجابتك».
يُشغَّل من مجلد bousla بعد تعديل العروض: python3 manhaj/sec-bank.gen.py"""
import json

AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
SKIP = ('ماذا تعرف', 'فكّر معي', 'قبل أن نغادر', 'أهداف درسنا')


def load(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def txt(block):
    return ' '.join(t[0].replace('\n', ' ').strip() for t in block['t'] if isinstance(t[0], str)).strip()


def lesson_data(deck):
    d = load('slides/web/%s.json' % deck)
    slides = d['slides'] if isinstance(d, dict) else d
    obj, branches, qs = [], [], []
    for i, s in enumerate(slides):
        head = [t[0].replace('\n', ' ').strip() for t in s[0]['t'] if isinstance(t[0], str)]
        if not head:
            continue
        h = head[0]
        if h == 'أهداف درسنا':
            obj = [txt(b) for b in s[1:] if txt(b)]
        elif 'اكتب إجابتك' in h:
            kind = h.split('·')[0].strip()
            ans = ' '.join(txt(b) for b in s[1:] if b.get('a') and txt(b))
            q = ' '.join(head[1:]) or ' '.join(txt(b) for b in s[1:] if not b.get('a'))
            if q and ans:
                lv = 'حرفي' if kind in ('الفهم', 'التذكر') else 'تقويمي' if ('التقويم' in kind and '،' not in kind) or 'الإبداع' in kind else 'استنتاجي'
                qs.append({'lv': lv, 'k': kind, 't': q, 'a': ans})
        elif i and not h.startswith(SKIP):
            pts = [txt(b) for b in s[1:] if txt(b) and not b.get('a')]
            if pts:
                branches.append((h, pts))
    return obj, branches, qs


# الهدف الوجداني لكل درس، بترتيب دروس المادة. مستنبط من محتوى الدرس (وليس من شريحة أهدافه)
AFF = load('manhaj/sec-affective.json')

for sub, name in (('bio2', 'الأحياء ٢'), ('chm2', 'الكيمياء ٢')):
    taw = load('manhaj/tawzee-%s-f2-1448.json' % sub)
    units, lessons, seen, count = [], [], {}, {}
    mm, rc = {}, {}
    for w in taw['weeks']:
        for l in w.get('lessons') or []:
            u = 'الفصل %s · %s' % (str(l['chapter']).translate(AR), l['unit'])
            if u not in units:
                units.append(u)
            key = (u, l['title'])
            if key not in seen:
                count[u] = count.get(u, 0) + 1
                seen[key] = {'u': u, 'c': l['chapter'], 'n': count[u], 'title': l['title'], 'w': w['week'],
                             'slides': l.get('slides', ''), 'test': ''}
                lessons.append(seen[key])
            if l.get('test'):
                seen[key]['test'] = l['test']
    assert len(AFF[sub]) == len(lessons), (sub, len(AFF[sub]), len(lessons))
    for x, aff in zip(lessons, AFF[sub]):
        obj, branches, qs = lesson_data(x['slides'])
        # obj0: الصيغة السابقة، لتُحدَّث بها الأهداف المحفوظة التي لم يعدّلها المعلم
        x['obj0'] = '\n'.join('%d. %s' % (i + 1, o) for i, o in enumerate(obj))
        x['obj'] = 'أولًا: المجال المعرفي\n' + x['obj0'] + '\nثانيًا: المجال الوجداني\n1. ' + aff
        k = x['u'] + '|' + x['title']
        src = 'عرض الدرس «%s»، من كتاب الطالب، %s' % (x['title'], name)
        if branches:
            mm[k] = {'src': src, 'b': [{'t': t, 'n': [{'x': p} for p in pts]} for t, pts in branches]}
        if branches and qs:
            rc[k] = {'src': src, 'sum': ['%s: %s' % (t, ' '.join(pts)) for t, pts in branches], 'q': qs}
        print(sub, x['u'][:8], x['n'], x['title'][:30], 'obj', len(obj), 'mm', len(branches), 'q', len(qs))
    out = {'units': units, 'lessons': lessons, 'mm': mm, 'rc': rc}
    with open('sijil/sec-%s.js' % sub, 'w', encoding='utf-8') as f:
        f.write('/* مولَّد من manhaj/sec-bank.gen.py */\nwindow.SECB=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
