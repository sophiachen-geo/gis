import json, numpy as np, shapely
from shapely.geometry import shape, Polygon, Point
from shapely.ops import unary_union
from shapely import transform as stf
from pyproj import Transformer
import skfmm
T=Transformer.from_crs(4326,32188,always_xy=True)
proj=lambda g: stf(g, lambda xy: np.column_stack(T.transform(xy[:,0],xy[:,1])))
RES=0.5; X0,Y0,X1,Y1=297900,5045950,299000,5046950
def load(fn): return [proj(shape(f['geometry'])).buffer(0) for f in json.load(open(fn))['features']]
row=unary_union(load('chaussees.geojson')+load('trottoirs.geojson')+load('intersections.geojson')).buffer(0.25).buffer(-0.1)
xs=np.arange(X0,X1,RES)+RES/2; ys=np.arange(Y0,Y1,RES)+RES/2
XX,YY=np.meshgrid(xs,ys)
INROW=shapely.contains_xy(row,XX,YY)
blocks=json.load(open('blocks.json'))
LOTS={'ESR':Polygon(blocks['ESR'][0]),'CdR':Polygon(blocks['CdR_ref'][0])}
def field(lot):
    inlot=shapely.contains_xy(lot,XX,YY)
    phi=np.where(inlot,-1.0,1.0)
    mask=~(INROW|inlot)
    d=skfmm.distance(np.ma.MaskedArray(phi,mask),dx=RES,order=2)
    out=np.where(d.mask,np.inf,d.data)
    return out, None
def attach(x,y):
    # nearest public-way cell to the door point
    p=Point(x,y); q=shapely.ops.nearest_points(row,p)[0]
    i=int((q.y-Y0)/RES); j=int((q.x-X0)/RES)
    # walk to a true row cell nearby
    best=None
    for di in range(-2,3):
        for dj in range(-2,3):
            ii,jj=i+di,j+dj
            if 0<=ii<INROW.shape[0] and 0<=jj<INROW.shape[1] and INROW[ii,jj]:
                d=np.hypot(xs[jj]-x,ys[ii]-y)
                if best is None or d<best[0]: best=(d,ii,jj)
    return best
def straight(lot,x,y): return 0.0 if lot.contains(Point(x,y)) else lot.exterior.distance(Point(x,y))
