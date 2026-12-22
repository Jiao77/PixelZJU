import json
from pathlib import Path

from shapely import LineString, MultiPoint, Point, Polygon, remove_repeated_points, union_all
from shapely.ops import nearest_points, substring


root = Path(__file__).resolve().parent.parent / 'v2'
scene = json.loads((root / 'map.json').read_text())


def pairs(flat):
    return list(zip(flat[::2], flat[1::2]))


def polygon(rings):
    return Polygon(pairs(rings[0]), [pairs(h) for h in rings[1:]]).buffer(0)


def entrance(name):
    return next(b['go'] for b in scene['buildings'] if b['n'] == name)


roads = {key: LineString(pairs(flat)) for _, _, flat, _, _, key in scene['roads']}
boundary = polygon(scene['border'])
wet = union_all([polygon(r) for r in scene['wet']])
walls = union_all([polygon(b['p']) for b in scene['buildings']])
trees = MultiPoint([(x, z) for x, z, *_ in scene['trees']])


def follow(origin, ways, target):
    # 指定常用街道顺序。每一段沿道路中心线走，在邻接两路最近的路口换道。
    segments = [Point(origin)] + [roads[key] for key in ways] + [Point(target)]
    points = [origin]
    last = segments[0]
    for i, (a, b) in enumerate(zip(segments, segments[1:])):
        end, start = nearest_points(a, b)
        if a.geom_type == 'LineString':
            points.extend(substring(a, a.project(last), a.project(end)).coords)
        # 图上仅有极少量分隔车道、广场及楼前出入口没有连续中心线。
        assert end.distance(start) <= 16, (ways[max(i - 1, 0):i + 1], end, start)
        points.append(start.coords[0])
        last = start
    return remove_repeated_points(LineString(points), .2).simplify(.12)


def checked_route(name, origin, ways, target):
    line = follow(origin, ways, target)
    flat = [round(v, 1) for point in line.coords for v in point]
    # 量化后再对完整折线做几何检查，窄水渠和楼角不依赖采样步长。
    path = LineString(pairs(flat))
    assert path.is_simple, (name, '折返', flat)
    assert boundary.contains(path), (name, '校外', path.difference(boundary))
    clear = [path.distance(g) for g in (walls, wet, boundary.boundary, trees)]
    print(name, round(path.length), 'm，距楼、水、校界、树', *(round(d, 1) for d in clear))
    assert min(clear) >= .8, (name, clear)
    return {'name': name, 'length': round(path.length), 'path': flat}


def build():
    # 从楼前步道的第一个转角起步，避免一出发就背向路线。
    dine = (1801.2, 566.3)
    dorm = (528, 1428.6)
    # 玉湖出发的北线经过和同苑、银泉、开物苑、北教，南线经海纳苑、尚亭桥和南门。
    dorm_north = ['w1023113080', 'w1023113079', 'w519369442', 'w519369441',
                  'w1023113081', 'w495232445', 'w519369444', 'w519369443']
    dorm_south = ['w1023113080', 'W75', 'w519369435', 'w519369439', 'w519369440',
                  'w652569973', 'w411343701', 'w411343692']
    stadium = ['w519369446', 'w519369445', 'w1502850917', 'w1502850916']
    dine_south = ['E5.0', 'w411343692']
    # 从小剧场北侧往东，过月牙楼、阳明桥，沿基图东侧的藕舫路南下。
    yishan = ['w424012298', 'w1032412967', 'w1032412966', 'w479420774', 'w424012300', 'w424012297']
    east = yishan + ['w411343696', 'E24.1']
    east_six = yishan + ['w411343700', 'w504974723']
    north = ['w1112644921']
    routes = []
    for label, origin, to_east, to_west, to_north in (
        ('大食堂', dine, dine_south, dine_south, ['E5.0', *reversed(stadium), 'w519369443']),
        ('玉湖学园', dorm, dorm_north + stadium + ['w411343691'], dorm_south, dorm_north),
    ):
        for dest, streets, at in (
            ('东一东二', to_east + east, (2286, 1196)),
            ('东六', to_east + east_six, (2412, 1208)),
            ('西教', to_west + ['w411343574'], entrance('西1教学楼')),
            ('计算中心', to_west + ['w411343557'], entrance('海洋与计算中心')),
            ('北教', to_north + north, (1091, 833.7)),
        ):
            routes.append(checked_route(f'{label} → {dest}', origin, streets, at))
    return routes


if __name__ == '__main__':
    result = build()
    (root / 'routes.json').write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')))
