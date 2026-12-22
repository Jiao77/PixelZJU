# 像素浙大 · PixelZJU

**[公测网站](https://zju.jiao77.com/) · [报告问题](https://github.com/Jiao77/PixelZJU/issues) · [玩法与地图资料](v2/README.md)**

从紫金港南大门出发，沿启真湖骑到东教，或坐校车去玉泉，在老和山脚的图书馆前看日落。这款非官方校园小游戏支持单人漫游、公共校园和好友房间，浏览器需要支持 WebGL 2。

## 双校区画面与联机更新

紫金港和玉泉的楼面、树冠、水岸、运动场和道路都补了细节。按 **M** 搜「跑道」或「蓝色球场」，可以直接去场边。漫游和 **G** 鸟瞰共用同一套场地标线，放大地图也能看清弯道和球场分区。

| 紫金港跑道 | 玉泉网球场 |
| --- | --- |
| ![紫金港东侧跑道](screenshots/track.png) | ![玉泉网球场](screenshots/tennis.png) |

| 自定义角色 | 地图找人 |
| --- | --- |
| ![角色造型、昵称和自选外套颜色](screenshots/wardrobe.png) | ![在玉泉地图跟随同行玩家](screenshots/players.png) |

按 **U** 选造型、性别和外套颜色，输入昵称后点「改名」。公共校园默认使用随机昵称，小房间的改名不会同步到公共校园。按 **M** 点「玩家」，输入昵称就能在地图上跟随同校区的伙伴，或到另一校区会合。

## 玉泉 DLC

从[玉泉正门](https://zju.jiao77.com/?campus=yuquan)或[紫金港南大门](https://zju.jiao77.com/)进入公测服。已经打开的旧版页面刷新一次即可，原浏览器中的紫金港收集进度会保留。想离线游玩，可以按下方步骤构建，再打开 `outputs/像素浙大-玉泉DLC.html`。

| 玉泉正门 | 四舍南侧 |
| --- | --- |
| ![玉泉正门](screenshots/yuquan-gate.png) | ![研究生一号班车](screenshots/yuquan-coach.png) |

按 **Y** 或点左上角的校车，直接传送到另一校区的大门，或者选站乘车。想自己去站台，可以按 **M** 搜「校车」，骑到站牌旁按 **F**。玉泉在四舍南侧上车，紫金港分设上车站和下车点。游戏随到随发，站点选择和实际班次的区别见[校际班车说明](references/校际班车.md)。

两校区各有六枚地标章，进度分开保存。到玉泉后可以按 **K** 看建筑，按 **C** 找松子、墨点和豆花，或按 **L** 挑战从四舍南侧赶到教七。联机时按 **U** 可以直接去另一校区与伙伴会合。

![像素浙大里的启真湖两岸](screenshots/lake.jpg)

## 头一次来

| 想做什么 | 操作 |
| --- | --- |
| 逛校园 | WASD 移动，B 骑车，Shift 加速。按住一个方向键会沿路走，X 切换吸附。 |
| 找教室 | M 打开地图，搜楼名或点目的地，选择走过去或骑过去。按 WASD 随时接管。 |
| 找猫、赏花、坐小白车 | C 打开校园奇遇，靠近后按 F 互动。 |
| 赶早八 | L 选路线，星星进黄框时按空格冲刺。 |
| 和朋友见面 | U 创建房间并复制邀请链接，P 拍明信片。知道房号的人都能进入。 |

| 黄昏的月牙楼 | 启真湖畔的基础馆 |
| --- | --- |
| ![月牙楼](screenshots/crescent-dusk.jpg) | ![基础馆](screenshots/library-night.jpg) |
| **大食堂到西教** | **和猫一起看星星** |
| ![早八冲刺](screenshots/race5.jpg) | ![星光营地](screenshots/night-stars.jpg) |

目前开放公测。建筑主要做到外观，教室和宿舍内部还进不去。部分桥头、小路和楼高按资料估算，请勿用作现实导航。个人收集记录保存在当前浏览器，换设备不会自动同步。

发现问题可以[提 Issue](https://github.com/Jiao77/PixelZJU/issues/new)。如果是迷路或卡住了，写清从哪里到哪里、怎么走的，附上地图截图会很有用。

## 本地运行

使用 Node.js 24 和 npm。在仓库根目录执行以下命令。

```sh
npm ci
npm ci --prefix v2
npm run build
npm start
```

浏览器打开 [http://127.0.0.1:18787/](http://127.0.0.1:18787/)。前端生成在 `public/index.html`，修改后需要重新构建并重启服务。用两个浏览器窗口可以测试联机。自行部署时将 `ORIGIN` 设为浏览器访问的完整源地址，例如 `https://game.example.org`，反向代理需保留 Host 并允许 `/play` 升级为 WebSocket。

从[玉泉正门](http://127.0.0.1:18787/?campus=yuquan)进入可直接开始探索新地图。构建命令同时生成离线 HTML。

- `npm test` 在临时端口验证服务端协议、房间隔离和位置同步。
- `node v2/verify.mjs` 校验两校区的落点、碰撞和自动寻路。
- `node v2/campus.test.mjs` 在本机启动临时服务，验证双校区切换、校车往返、独立进度与跨校区会合。两个浏览器测试都需要 Chrome。
- `node smoke.mjs http://127.0.0.1:18787/` 使用已安装的 Chrome 验证桌面与手机模拟端。
- `node crowd.mjs` 启动独立的本机服务，使用一个 Chrome 页面和 499 个模拟客户端检查满员场景。

## 目录

- `v2/` 是客户端。两张地图在 `map.json` 和 `yuquan.json`。寻路、角色控制和校际班车分别见 `navigation.js`、`play.js` 和 `intercampus.js`。
- `server.mjs` 和 `game.mjs` 负责 HTTP 与 WebSocket。房间存在单个进程内，公共校园上限为 500 人，六位房号的小房间上限为 10 人。人多时优先绘制附近 20 位伙伴。
- `geo/` 存放地理数据和处理脚本，`references/` 记录建筑、猫和植物的参考资料。重建地图的方法见[开发说明](v2/README.md#构建与校验)。

## 致谢与许可

感谢绘制校区手绘图、整理认路帖和校园巴士图的同学。项目使用了 AI 辅助开发。

本项目的原创程序代码使用 [MIT 许可](LICENSE)。地图数据库及其衍生数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，沿用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。两个附楼轮廓改编自 Zhang、Zhao 和 Long 的 [CMAB](https://doi.org/10.17632/b4t2wxhn2y.5)，经过简化和平移，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。字体和第三方依赖保留[各自的许可证](licenses/)。更多来源见[资料与许可](v2/README.md#资料与许可)。
