# 玉泉校区地图

在项目根目录，用已安装 [地理处理依赖](requirements.txt) 的 Python 3.11 执行 `python geo/yuquan.py` 可离线重建 [v2/yuquan.json](../v2/yuquan.json)。重建只写这一份游戏数据。随后执行 `npm run build` 更新游戏。

## 数据来源

地图整理于 2026 年 12 月 22 日。坐标使用 WGS84 局部等距方位投影，东经 120.118°、北纬 30.266° 对应游戏坐标 (1350, 1110)，向东、向南各增加一米分别为 x、z 增加一。

- [OSM 地物选集](osm/yuquan.geojson) 取自 [OpenStreetMap API](https://api.openstreetmap.org/api/0.6/map?bbox=120.1100,30.2570,120.1320,30.2750)。保留了校界、建筑、道路、水池、广场和运动场等要素及其标识，几何按局部坐标取整到 0.1 米后转回 WGS84。地图数据库及其衍生数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，遵循 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。
- [楼层对照表](official/yuquan.json) 依据 [浙江大学电子地图玉泉校区的公开地物信息](https://map.zju.edu.cn/geoserver/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=hotmap_221027&bbox=1867750,1972880,1869820,1974690&outputFormat=application/json) 核对名称、楼层和大致位置。`fid` 是校图编号，`iou` 是投影换算后的交并比。校图点选区域包含楼体立面，交并比仅供辨认楼群。合用一个轮廓的建筑可能有多个名字，部分名称沿用历史记录。
- 道路名称和走向参考[浙大玉泉校区介绍](https://www.zjucce.zju.edu.cn/zh-cn/yuquanxiaoqu.html)及校图。主干路包括智泉路、体苑路、崇德路、树人路和分为南北两支的求是路。树木布局参考[校园行道树养护记录](https://zulg.zju.edu.cn/info/1036/2760.htm)。

## 游戏中的近似处理

正门前的[广场](https://www.openstreetmap.org/way/1558879148)与[校区边界](https://www.openstreetmap.org/way/28907128)合并，方便从校门外进入。建筑取自 113 个 OSM 要素，体苑路从[司令台下方](https://www.openstreetmap.org/way/555050874)通过，游戏将司令台拆成两侧看台。校医院、李达三能源科学楼等 19 个补充体量根据校图位置、层数和建筑面积近似绘制，共 133 个建筑轮廓。楼高优先参考已有高度或层数，特殊建筑依造型调整。没有楼层资料时按占地面积估算。

道路裁切后有 151 段 OSM 中心线，合计约 16.14 千米，包含平行车道和步道。另补 6 段游戏步道，连接正门、毛像广场、图书馆前的雕像、碧玉池及四舍一带。运动场外侧按跑道、内场按足球场绘制。楼前落点是可供角色站立的游戏位置，行道树和绿地植被采用固定随机种子生成。请勿用游戏地图做现实导航。
