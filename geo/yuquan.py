import json
import math
import random
from collections import Counter
from pathlib import Path

from pyproj import Proj
from shapely import prepare, transform, union_all
from shapely.affinity import rotate, translate
from shapely.geometry import LineString, Point, box, shape
from shapely.ops import nearest_points

root = Path(__file__).resolve().parent
projection = Proj(proj='aeqd', lat_0=30.266, lon_0=120.118, ellps='WGS84')


def xy(lon, lat):
    x, y = projection(lon, lat)
    return 1350 + x, 1110 - y


def parts(geom, kind='Polygon'):
    if geom.is_empty:
        return
    if geom.geom_type == kind:
        yield geom
    elif hasattr(geom, 'geoms'):
        for g in geom.geoms:
            yield from parts(g, kind)


def coords(s):
    return [round(x, 1) for point in s.coords for x in point]


def polygon(p):
    return [coords(loop)[:-2] for loop in [p.exterior, *p.interiors]]


def polygons(g):
    return [polygon(p) for p in parts(g) if p.area > 1]


def point(p):
    return [round(p.x, 1), round(p.y, 1)]


source = json.loads((root / 'osm/yuquan.geojson').read_text())
osm = {f['id']: (f['properties'], transform(shape(f['geometry']), xy, interleaved=False))
       for f in source['features']}
floors = json.loads((root / 'official/yuquan.json').read_text())
# 校界外的正门前广场也可步行，方便正面取景。
campus = osm['w28907128'][1]
bound = campus.union(osm['w1558879148'][1])
names = {
    'w529027093': '玉泉正门', 'w255607738': '玉泉图书馆',
    'w28728161': '第十三教学大楼（原行政楼）', 'w28728177': '外经贸楼（第十四教学大楼）',
    'w30411681': '第十八教学大楼（智能系统和控制研究所）',
    'w196957135': '怡膳堂（三食堂）', 'w52160154': '竺可桢国际教育大楼（留学生宿舍）',
    'w1393249571': '费巩亭', 'w28728165': '第十一教学大楼', 'w28728176': '第十二教学大楼',
    'w30411673': '体苑路', 'w468226925': '体苑路', 'w555050874': '体苑路',
    'w555050873': '体苑路', 'w1408201220': '体苑路', 'w581615327': '体苑路',
    'w468226923': '崇德路', 'w468226919': '崇德路', 'w554475680': '崇德路',
    'w30411667': '树人路', 'w30411669': '树人路', 'w30411671': '树人路',
}
special = {'w529027093': 11, 'w255607738': 34, 'w28728155': 18, 'w1393249571': 5.4}
buildings, blocks, roads, lines, fields, pads, ponds = [], [], [], [], [], [], []


def add_building(key, p, name, kind, levels, source, basis, height=None):
    if not levels:
        levels = 1 if p.area < 200 else 2 if p.area < 700 else 5
        basis = '类型估算'
    levels = int(levels)
    h = levels * (3.3 if '舍' in name else 3.85) + .7
    if height:
        h, basis = float(height), 'OSM 高度'
    elif key in special:
        h, basis = special[key], '单体造型'
    blocks.append(p)
    buildings.append(dict(id=key, n=name, type=kind, h=round(h, 1), f=levels,
                          c=point(p.centroid), p=polygon(p), src=basis, s=source))


def add_road(key, line, width, style, name='', bridge=False):
    for s in parts(line, 'LineString'):
        if s.length > .5:
            lines.append(s)
            roads.append([width, style, coords(s), name, int(bridge), key])


for key, (tags, g) in osm.items():
    name = names.get(key, tags.get('name', '')).replace('浙江大学玉泉校区', '').replace('浙江大学', '')
    if 'building' in tags:
        if not name and key in floors:
            name = floors[key]['name']
        levels, basis = tags.get('building:levels'), 'OSM 层数'
        if not levels and key in floors:
            levels, basis = floors[key]['floors'], '校图层数'
        if key == 'w555050871':
            # 体苑路从司令台下穿，游戏将上盖简化为两侧体量，保持路面贯通。
            path = osm['w555050874'][1]
            west, east = sorted(parts(g.difference(path.buffer(4.1))), key=lambda p: p.centroid.x)
            add_building(key + '-west', west, '', tags['building'], levels, 'OSM', basis)
            g = east
        add_building(key, g, name, tags['building'], levels, 'OSM', basis, tags.get('height'))
    elif g.geom_type == 'Polygon':
        if tags.get('natural') == 'water' or tags.get('amenity') == 'fountain' or tags.get('leisure') == 'swimming_pool':
            ponds.append(g)
        elif tags.get('leisure') == 'pitch':
            sport = 'running' if key == 'w554475695' else tags.get('sport', 'basketball')
            fields.append((sport, g))
        elif 'highway' in tags or tags.get('place') == 'square' or tags.get('amenity') == 'parking':
            pads.append(g)
    elif 'highway' in tags:
        kind = tags['highway']
        style = {'residential': 2, 'service': 1}.get(kind, 0)
        width = {'residential': 6.3 if tags.get('oneway') == 'yes' else 8.4, 'service': 5,
                 'pedestrian': 5, 'steps': 2.4}.get(kind, 2.6)
        add_road(key, g.intersection(bound), width, style, name, tags.get('bridge') == 'yes')

# 校图点选区域带有楼的立面，不能直接当足迹。补楼取近似位置，用总建筑面积除以层数估算底面积。
for fid, name, levels, x, z, w, d, angle in [
    (455, '玉泉校医院（门诊）', 4, 1492, 684, 34, 15, -71),
    (490, '校医院住院部', 4, 1516, 652, 50, 17, 19),
    (439, '李达三能源科学楼', 6, 1237, 1412, 40, 14, 20),
    (494, '国能楼', 4, 1189, 962, 33, 12, -70),
    (6015, '热能实验楼', 3, 1148, 994, 44, 25, -70),
    (480, '水煤浆实验楼', 1, 1192, 926, 29, 16, 20),
    (599, '水利楼', 3, 1114, 957, 44, 16, 20),
    (519, '水利实验楼', 2, 1134, 923, 38, 19, 20),
    (483, '化工热力学实验楼', 3, 1320, 1376, 40, 16, 20),
    (498, '出版社楼', 4, 1455, 1563, 46, 13, 20),
    (517, '二噁英实验楼', 2, 937, 1140, 15, 12, -35),
    (734, '光仪厂CAD纺织楼（科工楼）', 3, 1459, 1527, 31, 24, 20),
    (777, '光电工程中心（大恒温楼）', 2, 1481, 1495, 40, 20, 20),
    (747, '精密机械实验楼', 3, 1114, 1019, 30, 20, 20),
    (1364, '土木环境实验室', 1, 1373, 1481, 18, 10, 20),
    (6011, '近代物理中心', 2, 1041, 1533, 20, 15, 20),
    (733, '化机实验楼', 2, 1297, 1402, 29, 14, 20),
    (742, '化机实验楼', 2, 1325, 1412, 26, 15, -70),
    (512, '双水内冷楼', 1, 1343, 1473, 36, 14, 20),
]:
    rect = translate(rotate(box(-w / 2, -d / 2, w / 2, d / 2), angle), x, z)
    add_building('yq' + str(fid), rect, name, 'hospital' if '医院' in name else 'university',
                 levels, '校图近似', '校图层数')

solid = union_all([p for b, p in zip(buildings, blocks) if b['id'] != 'w529027093'])
water = union_all(ponds).difference(solid)
road_count = len(roads)
# 小径沿真实门区、雕像广场及水池组织，雕像中轴留给底座与观景。
extras = [
    (6, [(1636, 1382.7), (1613.9, 1374.5), (1596.5, 1368), (1545.3, 1350.6)]),
    (3, [(1545.3, 1350.6), (1502.5, 1335.6), (1383.5, 1290.5), (1362.3, 1282)]),
    (4, [(1348, 1249.5), (1339, 1274), (1330, 1296)]),
    (3, [(1339, 1274), (1272, 1247.5)]),
    (3, [(1241, 1236.2), (1202, 1222.4), (1198, 1224.8), (1190, 1222.5), (1186, 1216), (1168, 1210.5), (1152, 1204.5)]),
    (3, [(1489, 793.2), (1481.4, 815.3), (1478.5, 826.2)]),
]
for i, (width, pts) in enumerate(extras):
    path = LineString(pts).difference(solid.buffer(.6)).difference(water).intersection(bound)
    add_road('yq-path-' + str(i), path, width, 0)

pads.extend([
    LineString([(1597, 1368.4), (1636, 1382.7)]).buffer(18, cap_style='flat'),
    Point(1352.75, 1278.7).buffer(16, quad_segs=6),
    LineString([(1461, 812.2), (1509.6, 828.8), (1512, 840.7), (1512, 848)]).buffer(4, cap_style='flat'),
    Point(1192.9, 1218.9).buffer(8, quad_segs=5),
    Point(1257.9, 1242.1).buffer(13, quad_segs=6),
])
paved = union_all(pads).intersection(bound).difference(water)
sports = union_all([p for _, p in fields])
roadbed = union_all([s.buffer(r[0] / 2, quad_segs=3) for s, r in zip(lines, roads)])
wet = water.difference(roadbed)
reserved = union_all([Point(1352.75, 1278.7).buffer(7), Point(1192.9, 1218.9).buffer(5)])
free = bound.buffer(-1.6).difference(union_all([solid.buffer(1), wet.buffer(.8), reserved, sports]))
walk = free.intersection(roadbed)
doors = {'w529027093': [1613.9, 1374.5], 'w255607738': [1157, 1205],
         'w28728155': [1441, 978], 'w28907118': [1482.5, 812.5]}
for b, p in zip(buildings, blocks):
    if b['id'] in doors:
        b['go'] = doors[b['id']]
        continue
    ring = p.buffer(10).exterior
    available = ring.intersection(free)
    if available.is_empty:
        available = free
    near = ring.intersection(walk)
    target = Point(p.centroid.x, p.bounds[3] + 10)
    b['go'] = point(nearest_points(target, near if not near.is_empty and near.distance(target) < 40 else available)[1])

# 主轴保持视线通畅，正门和雕像旁的树由专属地标模型放置。
exclude = union_all([solid.buffer(3), water.buffer(2), sports.buffer(2), paved.buffer(1),
                     roadbed.buffer(1.6), Point(1613.9, 1374.5).buffer(40),
                     Point(1352.75, 1278.7).buffer(40), box(1453, 797, 1528, 860),
                     Point(1568.3, 1384.4).buffer(12), Point(1595.2, 1340.1).buffer(12),
                     Point(1386.7, 1560).buffer(9),
                     Point(1108, 1096).buffer(10), Point(1080, 1096).buffer(7),
                     Point(1432, 980).buffer(14),
                     LineString([(1141, 1199), (1597, 1368)]).buffer(11),
                     *[Point(*b['go']).buffer(3.3) for b in buildings]])
prepare(exclude)
prepare(bound)
rng = random.Random(1956)
trees, grid = [], {}


def tree(x, z, row):
    pt = Point(x, z)
    if not bound.contains(pt) or exclude.contains(pt):
        return
    u, v = int(x // 6), int(z // 6)
    for i in range(u - 1, u + 2):
        for j in range(v - 1, v + 2):
            if (i, j) in grid and math.dist(grid[i, j], (x, z)) < 6:
                return
    if (u, v) in grid:
        return
    grid[u, v] = x, z
    trees.append([round(x, 1), round(z, 1), rng.randint(98, 131) if row else rng.randint(80, 145),
                  rng.choice([0, 1, 1, 2, 0, 1] if row else [0, 0, 0, 1, 1, 3])])


for s, (width, kind, *_) in zip(lines, roads):
    if kind and s.length > 32:
        for k in range(5, int(s.length) - 1, 11):
            a, b = s.interpolate(k), s.interpolate(k + 1)
            for d in [width / 2 + 3, -width / 2 - 3]:
                tree(a.x + (a.y - b.y) * d, a.y + (b.x - a.x) * d, True)
left, top, right, bottom = bound.bounds
for _ in range(6900):
    tree(rng.uniform(left, right), rng.uniform(top, bottom), False)

stats = dict(area=round(campus.area), bounds=[round(v, 1) for v in bound.bounds],
             buildings=dict(Counter(b['s'] for b in buildings)), heights=dict(Counter(b['src'] for b in buildings)),
             roadLength=round(sum(g.length for g in lines[:road_count])), roadParts=road_count,
             extraLength=round(sum(g.length for g in lines[road_count:])), extraParts=len(roads) - road_count,
             bridges=sum(d[4] for d in roads), trees=len(trees))
scene = dict(stats=stats, buildings=buildings, border=polygon(bound), roads=roads, ponds=polygons(water),
             wet=polygons(wet), paved=polygons(paved), sports=[[k, polygon(p)] for k, p in sorted(fields, key=lambda f: -f[1].area)],
             trees=trees, planned=[])
(root.parent / 'v2/yuquan.json').write_text(json.dumps(scene, ensure_ascii=False, separators=(',', ':')))
print(stats)
