import cv2,numpy as np,json
def key(img):
    b,g,r=[img[...,i].astype(np.float32) for i in range(3)]
    gr=g-np.maximum(r,b)
    a=np.clip(1-(gr-25)/60,0,1)  # gr>85 -> transparent
    m=(a>0.5).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
    big=1+np.argmax(st[1:,4]);keep=(lab==big)
    keep=cv2.dilate(keep.astype(np.uint8),np.ones((5,5),np.uint8))>0
    a=a*keep
    # despill
    out=img.astype(np.float32).copy()
    lim=np.maximum(out[...,0],out[...,2])
    out[...,1]=np.minimum(out[...,1],lim*1.0+ (out[...,1]-lim)*0.0)
    out[...,1]=np.where(gr>0,lim,out[...,1])
    return np.dstack([out,a*255]).astype(np.uint8)
info={}
for n in ['chanakya','rohan']:
    P=cv2.imread(f'rig/{n}_P.png');B=cv2.imread(f'rig/{n}_body.png')
    kp=key(P);kb=key(B)
    # stump top: first row with body alpha in centre columns
    cols=np.where(kb[...,3].max(0)>128)[0];cx=int(cols.mean())
    rows=np.where(kb[:,cx-60:cx+60,3].max(1)>128)[0];stump=int(rows.min())
    # head top
    hrows=np.where(kp[:,cx-200:cx+200,3].max(1)>128)[0];htop=int(hrows.min())
    def dbox(k,y0,y1):
        V=cv2.imread(f'rig/{n}_{k}.png').astype(np.float32)
        d=np.abs(P.astype(np.float32)-V).mean(2);d[:y0]=0;d[y1:]=0;d[:, :cx-250]=0;d[:,cx+250:]=0
        d=cv2.GaussianBlur((d>30).astype(np.float32),(0,0),6)
        ys,xs=np.where(d>0.3);return [int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
    mb=dbox('wide',htop,stump+40); eb=dbox('blink',htop,stump)
    info[n]=dict(cx=cx,stump=stump,htop=htop,mouth=mb,eyes=eb)
    cv2.imwrite(f'rig/{n}_Pk.png',kp);cv2.imwrite(f'rig/{n}_bodyk.png',kb)
    for k in ['open','wide','oo','blink']: cv2.imwrite(f'rig/{n}_{k}k.png',key(cv2.imread(f'rig/{n}_{k}.png')))
    print(n,info[n])
json.dump(info,open('rig/info.json','w'))
