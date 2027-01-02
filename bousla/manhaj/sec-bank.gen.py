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


# ————— «التقويم التفاعلي»: بنك الدروس والاختبارات الأسبوعية واختبارا الفترتين —————
import os
import re

LEVELS = ['تذكر', 'فهم', 'تطبيق', 'تحليل', 'تقويم']
KIND = {'التذكر': 0, 'الفهم': 1, 'التطبيق': 2, 'التحليل': 3}
FIG = re.compile('الشكل|الشّكل|المخطط الآتي|الرسم|الجدول|الصورة|البياني')
AN = {'١': 0, '٢': 1, '٣': 2, '٤': 3, '٥': 4, 'a': 0, 'b': 1, 'c': 2, 'd': 3, 'أ': 0, 'ب': 1, 'ج': 2, 'د': 3}
GRADE = {'grade': 'الثاني الثانوي', 'semester': 'الفصل الثاني 1448', 'status': 'مسودة تنتظر مراجعة المعلم'}


def norm(s):
    return re.sub(r'[^\w]+', '', re.sub('[\u064b-\u0652\u0640]', '', s)).replace('أ', 'ا').replace('إ', 'ا')


def mcqs(deck):
    """أسئلة الاختيار من متعدد في اختبار الفصل، ما كان جوابها يطابق خيارًا واحدًا بلا لبس."""
    d = load('slides/web/%s.json' % deck)
    out = []
    for s in (d['slides'] if isinstance(d, dict) else d):
        head = [t[0].replace('\n', ' ').strip() for t in s[0]['t'] if isinstance(t[0], str)]
        if len(head) < 2 or 'اختيار من متعدد' not in head[0]:
            continue
        q = ' '.join(head[1:])
        if FIG.search(q) or any(not isinstance(t[0], str) for b in s for t in b['t']):
            continue
        opts = [txt(b) for b in s[1:] if not b.get('a') and txt(b)]
        ans = ' '.join(txt(b) for b in s[1:] if b.get('a'))
        ans = re.sub(r'^\s*الإجابة\s*:\s*', '', ans)
        lead = norm(re.split('[؛،.]', ans)[0])
        hit = [i for i, o in enumerate(opts) if norm(o) and (norm(o) == lead or (len(norm(o)) > 3 and norm(ans).startswith(norm(o))))]
        if not hit:
            m = re.match(r'(?:العبارة|الخيار|الفقرة|الرقم)?\s*\(?([١-٥a-dأبجد])\)?(?:\W|$)', ans)
            hit = [AN[m.group(1)]] if m else []
        if len(hit) != 1:
            longest = sorted([i for i, o in enumerate(opts) if len(norm(o)) > 3 and norm(o) in norm(ans)], key=lambda i: -len(opts[i]))
            hit = longest[:1] if len(longest) == 1 else hit
        if len(hit) == 1 and hit[0] < len(opts) and len(opts) >= 3:
            out.append({'t': 'mcq', 'q': q, 'opts': opts, 'a': hit[0]})
    return out


def dump(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write('\n')


def spread(groups, n):
    """يأخذ من المجموعات بالتناوب حتى n."""
    out, i = [], 0
    while len(out) < n and any(i < len(g) for g in groups):
        for g in groups:
            if i < len(g) and len(out) < n:
                out.append(g[i])
        i += 1
    return out


# مزاوجة كل درس: ثلاثة أزواج ومشتّتان، منسوخة من شرائح الدرس حرفيًا
MATCHES = load('manhaj/sec-match.json')


MARKS = '[\u2060\u2066-\u2069\u200e\u200f]'


def plain(s):
    return re.sub(r'\s+', ' ', re.sub(MARKS, '', s)).strip()


def matching(deck):
    d = load('slides/web/%s.json' % deck)
    raw = ' '.join(t[0] for s in (d['slides'] if isinstance(d, dict) else d) for b in s for t in b['t'] if isinstance(t[0], str))
    # نص بلا رموز الاتجاه للمطابقة، ومواضعه في الأصل ليُنقل برموزه كما في العرض
    body, at = '', []
    for i, c in enumerate(raw):
        if re.match(MARKS, c):
            continue
        c = ' ' if c.isspace() else c
        if c == ' ' and body.endswith(' '):
            continue
        body += c
        at.append(i)

    def orig(s):
        i = body.find(plain(s))
        assert i >= 0, (deck, 'ليس في العرض', s)
        a, b = at[i], at[i + len(plain(s)) - 1] + 1
        while a and re.match(MARKS, raw[a - 1]):
            a -= 1
        while b < len(raw) and re.match(MARKS, raw[b]):
            b += 1
        return re.sub(r'\s+', ' ', raw[a:b]).strip()
    m = MATCHES[deck]
    p, x = [[orig(c) for c in r] for r in m['p']], [orig(c) for c in m['x']]
    assert len(set([r[1] for r in p] + x)) == 5, (deck, 'خيار مكرر')
    return {'p': p, 'x': x}


for sub, name in (('bio2', 'الأحياء ٢'), ('chm2', 'الكيمياء ٢')):
    taw = load('manhaj/tawzee-%s-f2-1448.json' % sub)
    sec = json.loads(open('sijil/sec-%s.js' % sub, encoding='utf-8').read().split('window.SECB=', 1)[1].rstrip().rstrip(';'))
    bank, week = 'manhaj/bank-%s-f2' % sub, 'manhaj/weekly-%s-f2' % sub
    os.makedirs(bank, exist_ok=True)
    os.makedirs(week, exist_ok=True)
    ls = sec['lessons']
    pages = sorted(x_['page'] for w in taw['weeks'] for x_ in (w.get('lessons') or []) if x_.get('page'))
    info, index = {}, []
    for x in ls:
        page = next(l['page'] for w in taw['weeks'] for l in (w.get('lessons') or []) if l['title'] == x['title'])
        end = next((p - 1 for p in pages if p > page), page)
        cog = [o.split('. ', 1)[1] for o in x['obj0'].split('\n') if '. ' in o]
        aff = x['obj'].rsplit('\n1. ', 1)[1]
        objs = [{'id': 'o%d' % (i + 1), 'domain': 'معرفي', 'level': LEVELS[min(i, 4)], 'text': t} for i, t in enumerate(cog)]
        objs.append({'id': 'o%d' % (len(cog) + 1), 'domain': 'وجداني', 'level': 'استقبال وتقدير', 'text': aff})
        qs = []
        for q in sec['rc'].get(x['u'] + '|' + x['title'], {}).get('q', []):
            if FIG.search(q['t']):
                continue
            i = min(KIND.get(q['k'], len(cog) - 1), max(len(cog) - 1, 0))
            qs.append({'id': 'q%d' % (len(qs) + 1), 'obj': 'o%d' % (i + 1), 'bloom': LEVELS[KIND.get(q['k'], 4)],
                       't': 'text', 'ref': 'ص %d' % page, 'q': q['t'], 'm': q['a']})
        f = x['slides'] + '.json'
        info[x['title']] = {'x': x, 'page': page, 'end': end, 'objs': objs, 'qs': qs, 'file': f}
        dump(bank + '/' + f, dict(GRADE, id=x['slides'], title=x['title'], unit=x['u'],
                                  book={'lesson': None, 'pages': [page, end]}, objectives=objs, questions=qs,
                                  match=matching(x['slides'])))
        index.append({'file': f, 'title': x['title'], 'unit': x['u'], 'page': page, 'end': end})
    dump(bank + '/index.json', index)

    def paper(pid, kind, title, sub_, wk, titles, n, extra):
        """ورقة من دروس titles: الاختيار من متعدد (extra) أولًا ثم الأسئلة المقالية موزعة على الدروس."""
        objs, groups = [], []
        for t in titles:
            it = info[t]
            ids = {}
            for o in it['objs']:
                ids[o['id']] = 'o%d' % (len(objs) + 1)
                objs.append(dict(o, id=ids[o['id']], unit=it['x']['u']))
            groups.append([dict(q, obj=ids[q['obj']], unit=it['x']['u']) for q in it['qs']])
        qs = [dict(q) for q in extra] + spread(groups, n - len(extra))
        for i, q in enumerate(qs):
            q['id'] = 'q%d' % (i + 1)
        dump('%s/%s.json' % (week, pid), dict(GRADE, id=pid, kind=kind, title=title, sub=sub_, week=wk,
             sections=[{'unit': info[t]['x']['u'], 'lesson': t, 'pages': [info[t]['page'], info[t]['end']]} for t in titles],
             objectives=objs, questions=qs))
        return {'file': pid + '.json', 'kind': kind, 'title': title, 'sub': sub_, 'week': wk}

    widx, byweek = [], {}
    for w in taw['weeks']:
        ts = [l['title'] for l in (w.get('lessons') or [])]
        if ts:
            byweek[w['week']] = ts
            widx.append(paper('w%02d' % w['week'], 'weekly', 'الأسبوع %d' % w['week'], '، '.join(ts), w['week'], ts, 8, []))
    for pid, title, lo, hi in (('p1', 'اختبار الفترة الأولى', 1, 8), ('p2', 'اختبار الفترة الثانية', 9, 17)):
        ts = []
        for wk in range(lo, hi + 1):
            ts += [t for t in byweek.get(wk, []) if t not in ts]
        tests = []
        for t in ts:
            if info[t]['x']['test']:
                ch = info[t]['x']['u']
                tests.append([dict(q, obj=None, bloom='فهم', unit=ch, ref='اختبار الفصل') for q in mcqs(info[t]['x']['test'])])
        mc = spread(tests, 20)
        doc = paper(pid, 'exam', title, 'الأسابيع %d–%d' % (lo, hi), hi, ts, 30, mc)
        widx.append(doc)
        d = load('%s/%s.json' % (week, pid))
        for q in d['questions']:
            if q['obj'] is None:
                q['obj'] = next(o['id'] for o in d['objectives'] if o['unit'] == q['unit'])
        dump('%s/%s.json' % (week, pid), d)
        print(sub, pid, 'mcq', len(mc), 'total', len(d['questions']))
    dump(week + '/index.json', widx)
    print(sub, 'lessons', len(index), 'bank questions', sum(len(i['qs']) for i in info.values()), 'weeks', len(byweek))
