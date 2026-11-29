import numpy as np,cv2,subprocess
# banner
cap=cv2.VideoCapture('banner.mp4');fr=[]
while True:
    ok,f=cap.read()
    if not ok: break
    fr.append(f)
print(len(fr))
def keyf(f):
    b,g,r=[f[...,i].astype(np.float32) for i in range(3)]
    gr=g-np.maximum(r,b)
    a=np.clip(1-(gr-30)/70,0,1)
    out=f.astype(np.float32)
    lim=np.maximum(out[...,0],out[...,2]);out[...,1]=np.where(gr>0,np.minimum(out[...,1],lim+5),out[...,1])
    return out,a
ys=[];xs=[]
alph=[]
for f in fr:
    _,a=keyf(f);yy,xx=np.where(a>0.02)
    if len(yy): ys+= [yy.min(),yy.max()];xs+=[xx.min(),xx.max()]
y0,y1,x0,x1=min(ys)-4,max(ys)+4,min(xs)-4,max(xs)+4
print(x0,y0,x1,y1)
arr=np.zeros((len(fr),y1-y0,x1-x0,4),np.uint8)
for i,f in enumerate(fr):
    c,a=keyf(f[y0:y1,x0:x1]);arr[i,...,:3]=c[...,::-1].clip(0,255);arr[i,...,3]=(a*255)
np.save('banner_rgba.npy',arr);open('banner_pos.txt','w').write(f'{x0} {y0}')
# emblem from cover
cv=cv2.imread('cover.jpg');cx,cy,r=588,1248,470
crop=cv[cy-r:cy+r,cx-r:cx+r].astype(np.float32)
lum=crop.mean(2);bg=np.median(crop[:20,:20].reshape(-1,3),0)
d=np.abs(crop-bg).sum(2)
a=np.clip((d-40)/60,0,1)
yy,xx=np.mgrid[-r:r,-r:r];a*=np.clip((r-8-np.hypot(xx,yy))/10,0,1)
rgb=crop[...,::-1]/255
np.save('emblem.npy',np.dstack([rgb,a]).astype(np.float32))
cv2.imwrite('probe/emblem.png',np.dstack([crop,a*255]).astype(np.uint8))
