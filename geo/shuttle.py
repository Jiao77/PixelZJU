import json

from shapely import LineString, Point

from routes import boundary, follow, root, walls, wet


# 站名与相邻关系参照何塞林的校园巴士图。游戏把上车点吸附到可见的道路中心线。
qingxi = (1908.4, 435)
cloud = ('云峰东侧', 1708.8, 591)
east = ['w424012298', 'w1032412967', 'w1032412966', 'w479420774', 'w424012300',
        'w424012297', 'w411343696']
west = ['w411343701', 'w652569973', 'w519369440', 'w519369439', 'w519369435',
        'w519369442', 'w519369441', 'w1023113081', 'w495232445', 'w519369444',
        'w519369443', 'w519369446', 'w519369445', 'w1502850917', 'w1502850916']
east_stops = [('东教学区', 2310, 1165), ('农生环组团', 2360, 1495)]
west_stops = [('成均苑', 1360, 1741), ('成章楼', 978, 1692), ('海纳苑', 732, 1490),
              ('和同苑', 690, 1148), ('段永平教学楼', 1070, 735)]
# 东生活区的起终站共用吉安路。两条迪臣路中心线分别接去程与回程。
north = ['w154084755', 'w411343691']
back = ['w411343692', 'w154084755']
loop = follow(qingxi, [*north, *east, 'w411343652', *west, *back], qingxi)
short = follow(qingxi, [*north, *west, *back], qingxi)
reverse = follow(qingxi, ['w154084755', *reversed(west), 'w411343652', *reversed(east), *back], qingxi)
express = follow((1908, 548), ['E5.0', 'w411343692', *east], loop.interpolate(loop.project(Point(2360, 1495))).coords[0])
main_stops = east_stops + [('医药组团', 1895, 1737)] + west_stops


def service(name, path, color, stops, start='青溪东侧'):
    points = [[round(x, 2), round(z, 2)] for x, z in path.coords]
    track = LineString(points)
    assert boundary.covers(track), name
    print(name, round(track.length), 'm', '与建筑、水域交叠长度', track.intersection(walls).length, track.intersection(wet).length)
    assert track.disjoint(walls) and track.disjoint(wet)
    stations = [{'name': start, 'at': 0}]
    for label, x, z in stops:
        at = round(track.project(Point(x, z)), 2)
        assert at > stations[-1]['at'] + 50
        stations.append({'name': label, 'at': at})
    return dict(name=name, color=color, loop=track.is_closed, path=points, stops=stations)


result = [
    service('1 号线', loop, '#e54350', [cloud, *main_stops]),
    service('2 号线', reverse, '#ff892f', [('云峰北侧', 1574, 490), *reversed(main_stops), cloud]),
    service('3 号线', short, '#1da775', [cloud, ('西教学区', 1769, 1180), ('生物实验中心', 1773, 1590)] + west_stops),
    service('区间 1 号线', express, '#388ac5', east_stops, '大食堂东')
]
(root / 'shuttles.json').write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')))
