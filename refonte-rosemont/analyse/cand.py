exec(open('/tmp/ros/net.py').read())
import unicodedata,re
def norm(s): return unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
streetnodes={}
for s,ks in segs: streetnodes.setdefault(norm(s['nom']),[]).extend(ks)
def attach(x,y,addr):
    a=norm(addr); best=None
    for nm,ks in streetnodes.items():
        core=nm.split(' ',1)[1] if ' ' in nm else nm
        if core and core.replace(' est','').replace(' ouest','') in a:
            for k in ks:
                d=math.dist(nodes[k],(x,y))
                if best is None or d<best[0]: best=(d,k,nm)
    if best is None or best[0]>60:
        for k,p in nodes.items():
            d=math.dist(p,(x,y))
            if best is None or d<best[0]: best=(d,k,'nearest')
    return best
def straight(poly,x,y): return 0 if poly.contains(Point(x,y)) else poly.exterior.distance(Point(x,y))
