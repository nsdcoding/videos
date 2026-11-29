import re,json
txt=open('script.md').read()
chs=re.split(r'\n## (\d+)\. ',txt)[1:]
out=[]
def ts(s):
    m,s2=s.split(':');return int(m)*60+int(s2)
for i in range(0,len(chs),2):
    n=int(chs[i]);body=chs[i+1]
    title=body.split('\n')[0].strip()
    m=re.search(r'\*(\d+:\d+) – (\d+:\d+)\*',body)
    a,b=ts(m.group(1)),ts(m.group(2))
    paras=[p.strip() for p in body.split('\n')[1:] if p.strip() and not p.startswith('*')]
    sents=[]
    for p in paras:
        for s in re.split(r'(?<=[।?!])\s+',p):
            if s.strip(): sents.append(s.strip())
    out.append(dict(n=n,title=title,start=a,end=b,sents=sents))
json.dump(out,open('chapters.json','w'),ensure_ascii=False,indent=1)
print(sum(len(c['sents']) for c in out))
for c in out: print(c['n'],c['start'],c['end'],len(c['sents']),sum(len(s) for s in c['sents'])/(c['end']-c['start']))
