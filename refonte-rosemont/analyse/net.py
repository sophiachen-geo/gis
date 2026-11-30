import json, math, heapq, numpy as np
from shapely.geometry import shape, LineString, Point, Polygon
from shapely.ops import polygonize, unary_union
from shapely import transform as stf
from pyproj import Transformer
T=Transformer.from_crs(4326,32188,always_xy=True)
proj=lambda g: stf(g, lambda xy: np.column_stack(T.transform(xy[:,0],xy[:,1])))
st=json.load(open('streets.json'))
PUBLIC={0,1,5,6,7}
# --- school lots
blocks=json.load(open('blocks.json'))
ESR=Polygon(blocks["ESR"][0]); CdRmax=Polygon(blocks["CdR"][0]); CdR=Polygon(blocks["CdR_ref"][0])
# --- graph: densify public centerlines every ~2 m, snap shared endpoints
nodes={}; adj={}
def key(p): return (round(p[0],1),round(p[1],1))
def add_edge(a,b,w):
    adj.setdefault(a,[]).append((b,w)); adj.setdefault(b,[]).append((a,w))
segs=[]
for s in st:
    if s['cl'] not in PUBLIC: continue
    L=LineString(s['coords']); n=max(1,int(L.length//2))
    pts=[L.interpolate(i/n,normalized=True) for i in range(n+1)]
    ks=[key((p.x,p.y)) for p in pts]
    for k,p in zip(ks,pts): nodes[k]=(p.x,p.y)
    for a,b in zip(ks,ks[1:]): add_edge(a,b,math.dist(nodes[a],nodes[b]))
    segs.append((s,ks))
# snap endpoints within 1.5 m (topology)
ends=[k for s,ks in segs for k in (ks[0],ks[-1])]
for i,a in enumerate(ends):
    for b in ends[i+1:]:
        if a!=b and math.dist(nodes[a],nodes[b])<1.5: add_edge(a,b,math.dist(nodes[a],nodes[b]))
def dijkstra(src):  # src: dict node->initial cost
    dist=dict(src); pq=[(d,k) for k,d in src.items()]; heapq.heapify(pq); prev={}
    while pq:
        d,k=heapq.heappop(pq)
        if d>dist.get(k,1e18): continue
        for nb,w in adj.get(k,[]):
            nd=d+w
            if nd<dist.get(nb,1e18): dist[nb]=nd; prev[nb]=k; heapq.heappush(pq,(nd,nb))
    return dist,prev
def sources(poly,maxoff=25):
    out={}
    for k,(x,y) in nodes.items():
        d=poly.exterior.distance(Point(x,y)) if not poly.contains(Point(x,y)) else 0
        if d<=maxoff: out[k]=d
    return out
