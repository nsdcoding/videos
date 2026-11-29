import json,re,numpy as np
ch=json.load(open('chapters.json'))
sil=[tuple(map(float,l.split())) for l in open('silences.txt')]  # (end, dur)
sil=[(e-d,e,d) for e,d in sil]
TOTAL=1025.88
def w(s): return len(re.sub(r'\s','',s))+3
def dp(a,b,units,minlen=0.6):
    """choose len(units)-1 boundaries among silences in (a,b)"""
    K=len(units)
    cand=[(s0,s1,d) for s0,s1,d in sil if a+0.5<(s0+s1)/2<b-0.5]
    if K==1: return [(a,b)]
    W=np.array([w(u) for u in units],float);cum=np.cumsum(W)/W.sum()
    exp=a+(b-a)*cum[:-1]
    N=len(cand);mids=np.array([(c[0]+c[1])/2 for c in cand]);durs=np.array([c[2] for c in cand])
    INF=1e18;best=np.full((K-1,N),INF);bk=np.zeros((K-1,N),int)
    sig=(b-a)*0.06+1.0
    cost=lambda k,j: ((mids[j]-exp[k])/sig)**2 - 2.5*min(durs[j],1.2)
    for j in range(N): best[0,j]=cost(0,j) if mids[j]-a>minlen else INF
    for k in range(1,K-1):
        for j in range(N):
            c=cost(k,j);m=INF;mi=0
            for i in range(j):
                if mids[j]-mids[i]>minlen and best[k-1,i]<m: m=best[k-1,i];mi=i
            best[k,j]=m+c;bk[k,j]=mi
    j=int(np.argmin(best[K-2]));path=[j]
    for k in range(K-2,0,-1): j=bk[k,j];path.append(j)
    path=path[::-1];bounds=[a]+[float(mids[j]) for j in path]+[b]
    return [(bounds[i],bounds[i+1]) for i in range(K)]
# refine chapter starts: snap to silence near given start
def snap(t):
    if t==0: return 0.0
    c=min(sil,key=lambda s:abs((s[0]+s[1])/2-t)-0.3*s[2]);return (c[0]+c[1])/2
units=[]
starts=[snap(c['start']) for c in ch]+[TOTAL]
for ci,c in enumerate(ch):
    a,b=starts[ci],starts[ci+1]
    us=[c['title']]+c['sents']
    for k,(s,e) in enumerate(dp(a,b,us)):
        units.append(dict(ch=c['n'],idx=k-1,text=us[k],start=s,end=e))
json.dump(units,open('units.json','w'),ensure_ascii=False,indent=0)
for u in units[:20]: print(u['ch'],u['idx'],round(u['start'],2),round(u['end'],2),u['text'][:40])
print(len(units))
