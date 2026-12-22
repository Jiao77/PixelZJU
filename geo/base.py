import json
from pathlib import Path
from shapely import transform
from shapely.geometry import shape
from pyproj import Proj
root = Path(__file__).resolve().parent
proj=Proj(proj='aeqd',lat_0=30.305,lon_0=120.075,ellps='WGS84')
def xy(lon,lat):
    x,y=proj(lon,lat)
    return x+1350,1110-y
def ll(x,y):
    return proj(x-1350,1110-y,inverse=True)
def read(path):
    for f in json.loads((root/path).read_text())['features']:
        t=f['properties']
        g=transform(shape(f['geometry']),xy,interleaved=False)
        yield t,g
def parts(g,k='Polygon'):
    if g.is_empty:return
    if g.geom_type==k:yield g
    elif hasattr(g,'geoms'):
        for item in g.geoms:yield from parts(item,k)
def osm_key(t):
    return t['osm_type'][0]+str(t['osm_id'])
osm={osm_key(t):(t,g) for t,g in read('osm/campus.geojson')}
bound=osm['w288874844'][1]
def dump(geo,where):
    (root/where).write_text(json.dumps(geo,ensure_ascii=False,separators=(',',':')))
def line(g):
    return [round(v,1) for p in g.coords for v in p]
def poly(g):
    return [line(p)[:-2] for p in [g.exterior,*g.interiors]]
