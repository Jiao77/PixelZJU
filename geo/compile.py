from base import *
from collections import Counter
from shapely import union_all, STRtree, prepare, segmentize, contains_xy
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import nearest_points
import numpy as np
import math, random
random.seed(1897)

# 采用局部等距投影。三维坐标的 z 轴向南，原点留出校界外的河面和桥头。
floors=json.loads((root/'official/floors.json').read_text())
bldg=[];water=[];paths=[];fields=[];pads=[];roads=[];lines=[];build=[];channels=[]
features=[];nodes=[]
bifeng_passage='w478767321'
names={'w161322492':'大食堂','w161324040':'图书信息C楼','w237812466':'基础图书馆','w237810389':'医学院','w255623995':'蒙民伟楼','w322644189':'艺术与考古博物馆','w703251450':'成章楼（管院）','w1073555298':'海洋与计算中心','w1112646412':'银泉餐厅','w519369434':'南大门','w519369449':'游泳馆','w161417065':'体育馆','w322445520':'亚运比赛馆','w504974815':'农生环C座','w237812468':'校医院','w232499325':'小剧场A座','w1502850910':'西区动物中心B座','w1502850911':'西区动物中心C座','w703251448':'成章楼北楼','w703251449':'成章楼西楼','w703251440':'成均苑 · 传媒学院','w703251437':'成均苑 · 人文学院','w703251442':'成均苑 · 经济学院','w703251443':'成均苑 · 公管学院','w703251444':'成均苑 · 教育学院'}
street_names={322220203:'天目路',519369436:'西溪路',519369437:'建德路',519369441:'玉泉路',1183620478:'华家池路',652569973:'遵义西路',519369440:'尚亭桥',519369442:'知聪桥',1073555296:'有质桥',1032412953:'知至桥',519369446:'思睿桥',1032412951:'和同桥',1032412949:'新之桥',519369444:'观通桥',1280073134:'求是大道',1280073135:'求是大道'}
def addfeature(key,props,g):
    features.append({'type':'Feature','id':key,'properties':props,'geometry':transform(g,ll,interleaved=False).__geo_interface__})
def number(v):
    return float(str(v).split(' ')[0])
def building(key,t,g,source):
    n=names.get(key,t.get('name','')).replace('浙江大学','')
    typ=t.get('building','yes')
    rec=floors.get(key,{})
    if not n and rec.get('confidence')=='high':n=rec['name']
    if t.get('height'):h=number(t['height']);src='OSM 高度'
    elif t.get('building:levels'):h=number(t['building:levels'])*3.55+.7;src='OSM 层数'
    elif rec and rec['confidence'] in ('high','medium') and 1<=rec['floors']<=30:
        h=rec['floors']*(3.15 if '舍' in n or '幢' in n and '泉' in n else 3.85)+.7;src='校图层数'
    elif t.get('floors'):
        h=float(t['floors'])*3.54+.7
        src={'zju':'校图层数','plan':'方案层数'}.get(t.get('floor_source'),'类型估算')
    elif typ=='greenhouse':h=4;src='类型估算'
    elif typ in ['dormitory','apartments'] or '舍' in n:h=19;src='类型估算'
    else:h=6 if g.area<200 else 10 if g.area<700 else 17 if g.area<3500 else 21;src='类型估算'
    if key in ['w519369434','w529029530','w161417065','w519369449','dome']:
        h={'w519369434':14.6,'w529029530':22,'w161417065':14,'w519369449':14,'dome':8}[key]
        if key!='w161417065':src='单体造型'
    if not g.is_valid:g=g.buffer(0)
    lev=int(t.get('building:levels') or t.get('floors') or (rec.get('floors') if src=='校图层数' else 0) or max(1,round(h/3.8)))
    if key in ['w1208408934','w1112646412']:
        lev=6 if key=='w1208408934' else 3
        h=lev*4.4+.7;src='官网楼层参考'
    if t.get('status')=='construction' and '在建' not in n:n+='（在建）'
    addfeature(key,dict(feature='building',name=n,source=source,h_m=round(h,1),height_basis=src),g)
    for p in parts(g):
        if p.area<5:continue
        data={'id':key,'p':poly(p.simplify(.23)),'h':round(h,1),'f':lev,'n':n,'type':typ,'src':src,'s':source}
        if key=='w306107363':
            # 碧峰东门沿穿楼道路留出八米宽的门洞，楼上仍用完整轮廓。
            opening=osm[bifeng_passage][1].buffer(4,cap_style='square')
            walls=[poly(w)[0] for w in parts(p.difference(opening))]
            assert len(walls)==2, '碧峰东门应将底层分为两侧墙体'
            data['gate']={'height':4,'walls':walls}
        build.append(p);bldg.append(data)
def addroad(key,t,g,source):
    k=t['highway']
    if t.get('tunnel') not in [None,'no'] and key!=bifeng_passage:return
    if float(t.get('layer',0))<0 or t.get('bridge')=='abandoned':return
    if k in ('construction','proposed','elevator','platform','trunk_link','trunk'):return
    oneway=t.get('oneway')=='yes'
    width=number(t['width']) if t.get('width') else {'footway':2.6,'path':2,'steps':3,'cycleway':3.2,'service':5,'pedestrian':5,'track':3.5,'residential':6,'tertiary':9,'secondary':10}.get(k,5.6 if oneway else 9)
    n=street_names.get(t.get('osm_id'),t.get('name',''))
    if k=='unclassified' and t.get('game_zone')=='求是大道':n='求是大道'
    if k in ['footway','path','steps','cycleway','pedestrian']:style=0
    elif k in ['service','track']:style=1
    else:style=2
    bridge=t.get('bridge','no')!='no'
    if g.length<.3:return
    addfeature(key,dict(feature='road',name=n,source=source,road_type=k,width_m=width,bridge=bridge),g)
    for s in parts(g,'LineString'):
        if s.length<.28:continue
        lines.append(s);roads.append([width,style,line(s.simplify(.17)),n,int(bridge),key])
addfeature('w288874844',{'feature':'boundary','name':'浙江大学紫金港校区','source':'OSM'},bound)
zone=bound.buffer(70)
for key,(t,g) in osm.items():
    if not g.intersects(zone):continue
    if t.get('building') and g.centroid.within(bound):building(key,t,g,'OSM')
    if t.get('natural')=='water':
        g0=g.intersection(bound.buffer(116))
        if g0.area>10:
            water.append(g0)
            addfeature(key,{'feature':'water','name':t.get('name',''),'source':'OSM'},g0)
    if t.get('waterway') and g.geom_type=='LineString' and not t.get('tunnel') and t.get('waterway') in ['stream','canal','river']:
        width={'river':12,'canal':7,'stream':4.2}[t['waterway']]
        gg=g.intersection(bound)
        if gg.length>2:
            channels.append(gg.buffer(width/2,quad_segs=3))
            addfeature(key,{'feature':'stream','name':t.get('name',''),'source':'OSM','width_m':width},gg)
    if g.geom_type=='Polygon' and g.centroid.within(bound):
        if 'highway' in t or t.get('amenity')=='parking' or t.get('place')=='square':pads.append(g)
        if t.get('leisure') in ('pitch','track'):
            fields.append((t.get('sport','running'),g))
            addfeature(key,{'feature':'sport','name':t.get('name',''),'source':'OSM'},g)
    if t.get('highway') and g.geom_type=='LineString':
        gg=g.intersection(bound)
        if gg.length>.3:addroad(key,t,gg,'OSM')
# 依据校园分区与使用功能，补充地图上标为球场的气膜馆。
building('dome',dict(name='紫云气膜馆',building='sports_hall'),osm['w252088093'][1],'OSM 场地')
for folder,name in [('official/new.geojson','校图近似'),('aux/extra.geojson','CMAB')]:
    if not (root/folder).exists():continue
    for j,(t,g) in enumerate(read(folder)):
        if not g.centroid.within(bound):continue
        if max((p.intersection(g).area/min(p.area,g.area) for p in build if p.intersects(g)),default=0)>.22:
            print('排除重复',t.get('name'),g.bounds);continue
        building(folder.split('/')[0]+str(j),t,g,name)
planned=[]
for j,(t,g) in enumerate(read('official/planned.geojson')):
    planned.append([t['name'],poly(g)])
    addfeature('plan'+str(j),dict(feature='planned',name=t['name'],source='规划位置示意'),g)
blocks=union_all([p for p,b in zip(build,bldg) if b['id']!='w519369434'])
ponds=union_all(water+channels).difference(blocks).simplify(.25)
roadcount=len(roads)
east=[
 (12,[(1540,1828),(1540,1963)]),(5,[(1506,1868),(1573,1868)]),
 (5,[(1506,1899),(1573,1899)]),(6,[(1507,1946),(1574,1946)]),
 (3,[(1424,482),(1433,540),(1441,598),(1445,616)]),
 (3,[(1713,580),(1803,566),(1894,550),(1908,548)]),
 (4,[(1799,567),(1803,589),(1822,626),(1835,654),(1843,684)]),
 (3,[(1781,670),(1767,657),(1755,642),(1744,617),(1738,584)]),
 (3,[(1788,792),(1776,834),(1773,888),(1770,906),(1775,936)]),
 (3,[(1755,880),(1775,880),(1811,857),(1848,839)]),
 (3,[(1759,916),(1726,927),(1690,939),(1620,949),(1532,965),(1477,971)]),
 (3,[(1489,975),(1472,904),(1455,790),(1445,707),(1435,625)]),
 (3,[(1609,920),(1613,885),(1608,820),(1598,781),(1583,737),(1580,710)]),
 (4,[(2207,602),(2226,621),(2279,614),(2339,605),(2350,601)]),
 (3,[(2116,686),(2092,707),(2074,740),(2074,767),(2096,795),(2127,828),(2143,870)]),
 (3,[(2430,777),(2452,797),(2476,831),(2487,853),(2498,864)]),
 (4,[(2497,878),(2490,903),(2488,960),(2492,1012),(2504,1047),(2509,1116)]),
 (4,[(2137,934),(2164,926),(2198,918),(2230,914)]),
 (4,[(2059,1067),(2056,1099),(2054,1123),(2052,1151),(2041,1201),(2019,1256),(2008,1284),(1986,1321),(1967,1341)]),
 (3,[(1903,1091),(1946,1094),(1975,1104),(2005,1121),(2030,1150)]),
 (3,[(1900,1143),(1940,1140),(1979,1140),(2017,1162)]),
 (3,[(1900,1216),(1931,1215),(1950,1215),(1998,1221)]),
 (3,[(1900,1259),(1942,1257),(1963,1261),(1990,1278)]),
 (4,[(2161,1070),(2170,1042),(2208,1030),(2239,1034),(2258,1056),(2260,1096)]),
 (4,[(2226,1195),(2249,1196),(2332,1196),(2357,1192)]),
 (4,[(2209,1314),(2186,1298),(2166,1293),(2146,1299),(2120,1312)]),
 (3,[(2144,1388),(2164,1403),(2194,1408),(2233,1412),(2260,1400)]),
 (3,[(2395,1194),(2434,1196),(2479,1191),(2506,1171)]),
 (3,[(2485,1210),(2503,1233),(2514,1266),(2517,1371),(2497,1410)]),
 (3,[(2272,1487),(2271,1538),(2328,1542),(2361,1543)]),
 (3,[(2063,1554),(2052,1590),(2041,1627),(2028,1674),(2021,1719)]),
 (3,[(1780,1321),(1792,1402),(1827,1466),(1848,1504),(1865,1575),(1868,1662),(1870,1733)]),
 (3,[(1767,1657),(1810,1658),(1868,1657),(1946,1651),(1987,1634)]),
 (3,[(1807,1502),(1842,1503),(1903,1495),(1955,1508)]),
 (3,[(1937,1729),(1937,1675),(1931,1633),(1895,1616),(1863,1615)]),
 (4,[(2201,1739),(2204,1762),(2270,1761),(2331,1763),(2400,1761),(2445,1756)]),
 (3,[(2313,1853),(2378,1856),(2415,1862),(2438,1870),(2506,1871)]),
 (9,[(1949.5,916.7),(1962.8,914.4)])
]
westcut=blocks.buffer(.45);eastcut=blocks.buffer(1.55)
if (root/'osm/supplement.geojson').exists():
    for j,(t,g) in enumerate(read('osm/supplement.geojson')):
        cut=g.intersection(bound).difference(westcut)
        if cut.length>2:addroad('W'+str(j),t,cut,'西区推定连接')
# 仅保留避开楼体、水面且不重复既有道路的补充步道。
known=union_all([s.buffer(1.4,quad_segs=2) for s in lines])
for j,(width,pts) in enumerate(east):
    s=LineString(pts).intersection(bound).difference(eastcut).difference(ponds)
    for i,part in enumerate(parts(s,'LineString')):
        if part.length<9 or part.difference(known).length/part.length<.44:continue
        tags={'highway':'pedestrian' if width>4 else 'footway','width':width}
        if width==9:tags.update(highway='unclassified',name='宜山路')
        addroad(f'E{j}.{i}',tags,part,'东区及门区推定连接')
pads.extend([box(1492,1905,1588,1966),box(1515,1840,1565,1856),box(1355,1123,1462,1146),box(2197,1020,2229,1037),box(2192,1186,2249,1201),box(2396,844,2504,894)])
# 分别保存路面和可行走的水上跨越面。并行的上下行车道保留各自中心线。
roadbeds=[s.buffer(d[0]/2,quad_segs=3) for d,s in zip(roads,lines)]
total=union_all(roadbeds)
walkable=total.buffer(.1)
bridges=union_all([p for p in roadbeds if p.intersects(ponds)])
wet=ponds.difference(bridges).simplify(.23)
park=union_all([p for k,p in fields])
paving=union_all(pads).difference(ponds)
blockers=union_all([blocks.buffer(.68),wet.buffer(.44),park])
free=bound.buffer(-1.8).difference(blockers)
def xylist(p):return [round(p.x,1),round(p.y,1)]
def camspot(p):
    near=nearest_points(p,free)[1]
    return xylist(near)
# 基础交叉研究院附近四处连廊围成封闭内院，落点留在靠路的外侧。
outer_doors={'w703249691':[1408.2,1156],'w703249694':[1456,1185],
             'w703249695':[1425.9,1159],'w703249696':[1381.2,1159]}
for p,b in zip(build,bldg):
    c=p.centroid
    b['c']=xylist(c)
    if b['id']=='w519369434':b['go']=[1540.6,1960];continue
    if b['id'] in outer_doors:
        b['go']=outer_doors[b['id']]
        continue
    ring=p.buffer(14,quad_segs=5).exterior
    avail=ring.intersection(free)
    if avail.is_empty:avail=p.buffer(6).exterior.intersection(free)
    if avail.is_empty:avail=free
    # 优先选靠近出入口道路的南侧地点。
    target=Point(c.x,p.bounds[3]+16)
    walk=avail.intersection(walkable) if avail.geom_type!='MultiPolygon' else avail
    b['go']=xylist(nearest_points(target,walk if not walk.is_empty and target.distance(walk)<45 else avail)[1])
reserved=union_all([box(1480,1846,1598,1979),box(1280,1147,1480,1258),box(1770,551,1870,593),box(2190,1182,2278,1205),box(2170,1002,2234,1048),box(1980,1250,2015,1291)])
# 成片植被为景观近似，使用真实道路和水系留白，不把单株坐标当作测绘数据。
no_trees=union_all([blocks.buffer(3),ponds.buffer(2.9),total.buffer(1.8),paving.buffer(.9),park.buffer(2),reserved]+[Point(*v['go']).buffer(3.3) for v in bldg])
prepare(no_trees);prepare(bound)
treepts=[];grid={}
def addtree(x,y,isrow):
    if not bound.contains(Point(x,y)) or no_trees.contains(Point(x,y)):return
    gx,gy=int(x//6),int(y//6)
    for ax in range(gx-1,gx+2):
        for ay in range(gy-1,gy+2):
            if (ax,ay) in grid and math.dist(grid[ax,ay],(x,y))<6:return
    if (gx,gy) in grid:return
    grid[gx,gy]=x,y
    treepts.append([round(x,1),round(y,1),random.randint(78,114) if isrow else random.randint(81,138),random.choice([0,0,0,1,1,1,2] if isrow else [0,1,1,0,0,1,3])])
for s,r in zip(lines,roads):
    if s.length<45 or r[1]<1 or r[4]:continue
    for i in range(5,int(s.length),13):
        p=s.interpolate(i);n=s.interpolate(i+1)
        for d in [1,-1]:
            rad=(r[0]*.5+3.2)*d
            addtree(p.x+(p.y-n.y)*rad,p.y+(n.x-p.x)*rad,True)
for i in range(10300):
    x=random.uniform(192,2548);z=random.uniform(220,2000)
    if 1760<x<2000 and 1390<z<1720 and random.random()<.9:continue
    if 1520<x<1760 and 605<z<945:continue
    if 1130<x<1450 and 410<z<930 and random.random()<.68:continue
    addtree(x,z,False)
stat={'area':round(bound.area),'bounds':[round(v,1) for v in bound.bounds],'buildings':dict(Counter(p['s'] for p in bldg)),'heights':dict(Counter(p['src'] for p in bldg)),'roadLength':round(sum(g.length for g in lines[:roadcount])),'roadParts':roadcount,'extraLength':round(sum(g.length for g in lines[roadcount:])),'extraParts':len(roads)-roadcount,'bridges':sum(d[4] for d in roads),'trees':len(treepts)}
print(stat)
def polygons(geom):return [poly(v) for v in parts(geom) if v.area>1]
scene={'stats':stat,'buildings':bldg,'border':poly(bound.simplify(.3)),'roads':roads,'ponds':polygons(ponds),'wet':polygons(wet),'paved':polygons(paving),'sports':[[k,poly(f)] for k,f in sorted(fields,key=lambda v:-v[1].area)],'trees':treepts}
scene['planned']=planned
dump(scene,'../v2/map.json')
dump({'type':'FeatureCollection','name':'Zijingang campus · WGS84','attribution':'© OpenStreetMap contributors (ODbL 1.0) and supplementary game estimates, see README','features':features},'districts.geojson')
