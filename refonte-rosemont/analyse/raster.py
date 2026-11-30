import os,json,numpy as np
os.chdir('/tmp/ros'); exec(open('/tmp/ros/grid.py').read())
from PIL import Image
F={k:np.load(f'/tmp/ros/field_{k}.npy') for k in ('ESR','CdR')}
j0=int((297930-X0)/RES); i0=int((5046150-Y0)/RES)
W,H=790*2,750*2
cols={'CdR':(34,81,201),'ESR':(106,61,154)}
for k,f in F.items():
    sub=f[i0:i0+H, j0:j0+W][::-1]  # north up
    sub=sub.reshape(750,2,790,2).min(axis=(1,3))  # 1 m cells
    img=np.zeros((750,790,4),np.uint8)
    r,g,b=cols[k]
    bands=[(0,50,235),(50,100,185),(100,150,140),(150,200,70),(200,250,40),(250,300,20)]
    for lo,hi,a in bands:
        m=(sub>=lo)&(sub<hi)
        img[m]=(r,g,b,a)
    Image.fromarray(img,'RGBA').save(f'/home/claude/course/site/assets/dist-{k.lower()}.png',optimize=True)
    print(k, os.path.getsize(f'/home/claude/course/site/assets/dist-{k.lower()}.png'))
# zoom grid of values around C attach (CdR field), 1 m cells
m=json.load(open('map.json')); cx,cy=m['cand']['C']['mtm']
a=attach(cx,cy); print('attach C',a, xs[a[2]], ys[a[1]])
ii,jj=a[1],a[2]
# 14 cols x 9 rows of 1 m cells (2x2 of 0.5 m, take min) centered on attach
vals=[]; 
for r in range(4,-5,-1):
    row=[]
    for c in range(-7,7):
        blk=F['CdR'][ii+2*r:ii+2*r+2, jj+2*c:jj+2*c+2]
        v=float(blk.min()); row.append(None if not np.isfinite(v) else round(v,1))
    vals.append(row)
ox=xs[jj]-7; oy=ys[ii]+5
json.dump({'vals':vals,'x0':round(ox-297930,1),'y0':round(5046900-oy,1),'cell':1,'attach':[round(xs[jj]-297930,1),round(5046900-ys[ii],1)]},open('/tmp/ros/zoomgrid.json','w'))
for row in vals: print(' '.join('  .  ' if v is None else f'{v:5.1f}' for v in row))
