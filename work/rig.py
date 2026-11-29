import cv2,numpy as np,json
SC=0.55
CFG={
 'chanakya':dict(chin=800,mouth=(890,670,1160,790),eyes=(880,530,1130,610),neck=120),
 'rohan':dict(chin=930,mouth=(930,735,1115,870),eyes=(870,560,1160,665),neck=130),
}
def feather_box(shape,box,f=18):
    m=np.zeros(shape[:2],np.float32);x0,y0,x1,y1=box
    cv2.ellipse(m,((x0+x1)//2,(y0+y1)//2),((x1-x0)//2,(y1-y0)//2),0,0,360,1,-1)
    return cv2.GaussianBlur(m,(0,0),f)
def build(n):
    info=json.load(open('rig/info.json'))[n];c=CFG[n]
    P=cv2.imread(f'rig/{n}_Pk.png',cv2.IMREAD_UNCHANGED).astype(np.float32)
    H,W=P.shape[:2];cx=info['cx']
    yy,xx=np.mgrid[0:H,0:W]
    M=((yy<c['chin']+30)|((yy<c['chin']+150)&(np.abs(xx-cx)<c['neck']))).astype(np.float32)
    M=cv2.GaussianBlur(M,(0,0),12)
    heads={}
    for st in ['P','open','wide','oo','blink']:
        img=P.copy()
        if st!='P':
            V=cv2.imread(f'rig/{n}_{st}k.png',cv2.IMREAD_UNCHANGED).astype(np.float32)
            box=c['eyes'] if st=='blink' else c['mouth']
            m=feather_box(P.shape,box)[...,None]
            img[...,:3]=img[...,:3]*(1-m)+V[...,:3]*m
        img[...,3]*=M
        heads[st]=cv2.resize(img,None,fx=SC,fy=SC,interpolation=cv2.INTER_AREA)
    B=cv2.imread(f'rig/{n}_bodyk.png',cv2.IMREAD_UNCHANGED).astype(np.float32)
    # fill body: use P's body where body alpha (so neck region gets P skin under head)
    B2=P.copy(); B2[...,3]=np.maximum(P[...,3]*(1-M*0)*(yy>c['chin']-40),B[...,3]*0)  # P below chin
    body=cv2.resize(B,None,fx=SC,fy=SC,interpolation=cv2.INTER_AREA)
    pivot=(cx*SC,(c['chin']+100)*SC)
    return dict(heads=heads,body=body,pivot=pivot,top=info['htop']*SC)
if __name__=='__main__':
    for n in CFG:
        r=build(n)
        np.savez_compressed(f'rig/{n}_rig.npz',body=r['body'].astype(np.uint8),pivot=r['pivot'],top=r['top'],**{('h_'+k):v.astype(np.uint8) for k,v in r['heads'].items()})
        row=[]
        for k in ['P','open','wide','oo','blink']:
            h=r['heads'][k];b=r['body']
            a=h[...,3:]/255;comp=b[...,:3]*(b[...,3:]/255)*(1-a)+h[...,:3]*a
            bg=np.full_like(comp,200);ta=np.clip(b[...,3:]/255+a,0,1)
            comp=comp+bg*(1-ta)
            row.append(comp[100:700,250:880])
        cv2.imwrite(f'rig/{n}_states.jpg',np.hstack(row).astype(np.uint8))
