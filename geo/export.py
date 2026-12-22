from base import *
from shapely.geometry import LineString
from collections import Counter

data=json.loads((root/'districts.geojson').read_text())
data['attribution']='© OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0 · https://opendatacommons.org/licenses/odbl/1-0/ · Two adapted footprints from Zhang, Zhao & Long (2025), CMAB, https://doi.org/10.17632/b4t2wxhn2y.5 (CC BY 4.0 https://creativecommons.org/licenses/by/4.0/), simplified and translated.'
data['description']='紫金港游戏室外模型。校图近似轮廓、游戏补路、屋面和高度有估计，规划图形单列。路段含平行车道、园路和步道。路线按路网和校园通行经验重绘，仅供游戏。'
data['references']=['https://map.zju.edu.cn/','https://www.openstreetmap.org/way/288874844','https://www.cc98.org/topic/6621853']
routes=json.loads((root/'../v2/routes.json').read_text())
for i,r in enumerate(routes):
    p=r['path']
    g=LineString(zip(p[::2],p[1::2]))
    data['features'].append(dict(type='Feature',id='route'+str(i+1),geometry=transform(g,ll,interleaved=False).__geo_interface__,properties=dict(feature='route',name=r['name'],length_m=r['length'],source='游戏路线示意')))
features=data['features']
assert len({f['id'] for f in features})==len(features)
assert all(shape(f['geometry']).is_valid for f in features)
print(Counter(f['properties']['feature'] for f in features))
dump(data,'../outputs/紫金港校区-路网与建筑.geojson')
