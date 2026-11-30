import sys; sys.path.insert(0,'/tmp/ros')
import json, numpy as np
from skimage import measure
from shapely.geometry import LineString
exec(open('/tmp/ros/grid.py').read().split('blocks=json.load')[0])  # row, grid, INROW
m=json.load(open('/tmp/ros/map.json'))
out={}
for k in ['ESR','CdR']:
    f=np.load(f'/tmp/ros/field_{k}.npy')
    assert f.shape==INROW.shape,(f.shape,INROW.shape)
    mask=((f<150)&INROW).astype(float)
    pad=np.pad(mask,1)
    rings=[]
    for c in measure.find_contours(pad,0.5):
        ii=c[:,0]-1; jj=c[:,1]-1
        x=X0+(jj+0.5)*RES; y=Y0+(ii+0.5)*RES
        ls=LineString(np.column_stack([x-297930,5046900-y])).simplify(0.35)
        if ls.length<4: continue
        rings.append([[round(a,1),round(b,1)] for a,b in ls.coords])
    out[k]=rings
    print(k,len(rings),sum(len(r) for r in rings))
m['reach']=out
json.dump(m,open('/tmp/ros/map.json','w'),separators=(',',':'))
import os;print(os.path.getsize('/tmp/ros/map.json')//1024,'KB')
