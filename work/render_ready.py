import os,time,numpy as np
from multiprocessing import Pool
import render as R, timeline as TL
FPS=30;WD=R.WD
total=int(TL.TOTAL*FPS)+1;nseg=48
b=np.linspace(0,total,nseg+1).astype(int)
segs=[(int(b[i]),int(b[i+1]),WD+f'seg/s{i:02d}.mp4') for i in range(nseg)]
os.makedirs(WD+'seg',exist_ok=True)
def need(f0,f1):
    t0,t1=f0/FPS-1,f1/FPS+1
    out=set()
    for s in R.SHOTS:
        if s['end']>=t0 and s['start']<=t1:
            for k in ('img','env','bg'):
                if s.get(k): out.add(s[k])
    return out
def ready(sg): return all(os.path.exists(WD+p) for p in need(sg[0],sg[1]))
if __name__=='__main__':
    pool=Pool(3);pending={}
    while True:
        todo=[s for s in segs if not os.path.exists(s[2])]
        if not todo and not pending: break
        for s in todo:
            if s[2] not in pending and ready(s):
                pending[s[2]]=pool.apply_async(R.render_range,(s,))
                print('queued',s[2],flush=True)
        for k in list(pending):
            if pending[k].ready():
                try: pending[k].get();print('done',k,flush=True)
                except Exception as e: print('FAIL',k,e,flush=True)
                del pending[k]
        time.sleep(20)
    print('ALL SEGMENTS DONE',flush=True)
