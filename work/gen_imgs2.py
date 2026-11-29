import vx,os,sys,time,json,traceback
from concurrent.futures import ThreadPoolExecutor
import plan
v=vx.VX();M=sys.argv[1]
STYLE=(" Rich hand-painted digital illustration, premium animated feature film concept art, inspired by Indian miniature painting with modern cinematic lighting, "
 "warm saffron, ochre, deep indigo navy and antique gold palette, visible painterly brushstrokes, atmospheric depth, soft volumetric light, highly detailed, wide 16:9 cinematic composition. "
 "Absolutely no text, no letters, no numbers, no captions, no watermark, no border, no frame.")
REF={'C':'chars/chanakya_ref.png','G':'chars/chandragupta_ref.png','N':'chars/nanda_ref.png','R':'chars/rohan_ref.png'}
NAME={'C':'Chanakya (the bald strategist with a tied tuft, saffron shawl and tilak)','G':'Chandragupta (young prince in indigo and gold)','N':'King Dhana Nanda (heavy crowned king in crimson)','R':'Rohan (modern young man in mustard kurta)'}
jobs=[]
for k,p in plan.ENVS.items(): jobs.append((f'env_{k}',p,[]))
for n,lst in plan.PLAN.items():
    for i,e in enumerate(lst):
        es=e if isinstance(e,list) else [e]
        for j,x in enumerate(es):
            if x['kind']=='img':
                jobs.append((f'c{n:02d}_{i:02d}{"abc"[j]}',x['prompt'],list(x['ch'])))
def run(job):
    jid,p,ch=job;out=f'img/{jid}.png'
    if os.path.exists(out): return
    try: os.close(os.open(out+'.lock',os.O_CREAT|os.O_EXCL))
    except FileExistsError: return
    refs=[REF[c] for c in ch]
    pr=p
    if ch: pr=("Use the reference image(s) only to keep these characters' exact faces, costumes and colors consistent: "+", ".join(NAME[c] for c in ch)+". Paint a NEW scene: "+p)
    for a in range(3):
        try:
            v.img(pr+STYLE,out,refs=refs,model=M,aspect='16:9',size='2K');print('ok',jid,flush=True);return
        except SystemExit as e: print('ERR',jid,e,flush=True);time.sleep(10)
        except Exception as e: print('EXC',jid,e,flush=True);time.sleep(10)
print(len(jobs),'jobs',flush=True)
jobs=jobs[::-1] if sys.argv[2]=='rev' else (jobs[len(jobs)//2:]+jobs[:len(jobs)//2] if sys.argv[2]=='mid' else jobs)
with ThreadPoolExecutor(int(sys.argv[3])) as ex: list(ex.map(run,jobs))
print('DONE',flush=True)
