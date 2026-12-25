import re,unicodedata
t=open('book.txt',encoding='utf8').read()
pg=re.split(r'\[\*\*Page (\d+)\*\*\]\(\)',t)
D={int(pg[i]):pg[i+1] for i in range(1,len(pg),2)}
def clusters(s):
    out=[]
    for ch in s:
        if unicodedata.category(ch)=='Mn' and out:out[-1]+=ch
        else:out.append(ch)
    return out
def fix(line):
    line=line.replace('**','').strip()
    if not re.search(r'[\u0600-\u06FF]',line):return line
    # words reversed in order? we reverse whole string by clusters
    s=''.join(reversed(clusters(line)))
    s=s.replace('�','ص')  # placeholder artifact (س� etc.)
    s=re.sub(r'([أإآ])ا',r'\1',s)  # duplicated alef artifact
    return s
def page(n):
    return '\n'.join(fix(l) for l in D[n].split('\n') if l.strip() and not l.strip().startswith(('|','-----')))
if __name__=='__main__':
    import sys
    print(page(int(sys.argv[1])))
