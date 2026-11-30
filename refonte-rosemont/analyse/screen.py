import sys,json,numpy as np
import os; os.chdir('/tmp/ros'); exec(open('/tmp/ros/grid.py').read())
from shapely.geometry import Point, Polygon
b=json.load(open('/tmp/ros/blocks.json')); LOT={'ESR':Polygon(b['ESR'][0]),'CdR':Polygon(b['CdR_ref'][0])}
F={k:np.load(f'/tmp/ros/field_{k}.npy') for k in ('ESR','CdR')}
def route(x,y,k):
    a=attach(x,y)
    if a is None: return None
    d,i,j=a; return d+F[k][i,j]
m=json.load(open('/tmp/ros/map.json'))
for k,c in m['cand'].items():
    print(k,[round(route(*c['mtm'],s),1) for s in ('ESR','CdR')], c['route'])
c=json.load(open('/tmp/ros/commerces.json'))
X0m,Y1m=297930,5046900
res=[]
for r in c:
    x,y=r['x'],r['y']
    if not (X0m<=x<=X0m+790 and Y1m-750<=y<=Y1m): continue
    rE,rC=route(x,y,'ESR'),route(x,y,'CdR')
    sE,sC=LOT['ESR'].distance(Point(x,y)),LOT['CdR'].distance(Point(x,y))
    res.append(dict(a=r['ADRESSE'],u=r['USAGE1'],v=r['NOM_ETAB']=='VACANT',rE=rE,rC=rC,sE=sE,sC=sC))
print('locaux dans la carte',len(res),'vacants',sum(r['v'] for r in res))
ok=[r for r in res if r['rE'] and r['rC'] and r['rE']>=150 and r['rC']>=150]
oks=[r for r in res if r['sE']>=150 and r['sC']>=150]
print('conformes voies publiques',len(ok),'dont vacants',sum(r['v'] for r in ok))
print('conformes vol oiseau',len(oks))
for r in sorted(res,key=lambda r:r['a']):
    if r['v']: print(r['a'], round(r['rE']), round(r['rC']), round(r['sE']), round(r['sC']))
json.dump(res,open('/tmp/ros/screen.json','w'),ensure_ascii=False)
