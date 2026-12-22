import {flowers} from './blossoms.js'

export const yuquanPlaces=[
  {id:'yq-gate',name:'玉泉正门',x:1617.6,z:1375.9,spawn:[1634.5,1382.3],yaw:1.211,zoom:.86,
    hint:'沿校名下的门廊走进玉泉，脚下就是通往毛像的林荫大道。',title:'玉古路的早晨',story:'你和一辆叮铃作响的自行车同时穿过校门。树影铺了一路，车铃声还没追上前面的人。'},
  {id:'yq-square',name:'毛像广场',x:1361.2,z:1281.8,spawn:[1376.2,1287.2],yaw:1.224,zoom:.94,
    hint:'从正门沿主路向西，走到白色雕像前。',title:'老地方见',story:'“在哪儿等？”“毛像见。”两句话约好了整个傍晚。有同学抱着一摞书，从广场这头一直跑到那头。'},
  {id:'yq-library',name:'玉泉图书馆',x:1163.8,z:1207.5,spawn:[1170.4,1209.9],yaw:1.231,zoom:1.26,
    hint:'走过竺可桢像，在玉泉图书馆东侧找入口。',title:'山脚下的灯',story:'最后一节课的铃声停了。高处还有几扇窗亮着，山那边的天一点点变蓝。'},
  {id:'yq-hall',name:'永谦活动中心',x:1441.5,z:963,spawn:[1435,975],yaw:-.28,zoom:1.16,
    hint:'去邵逸夫体育馆北侧，站在永谦的弧形外墙前。',title:'散场以后',story:'舞台上最后一个和弦还在耳边。走出永谦，大家不约而同把那段副歌又唱了一遍。'},
  {id:'yq-pond',name:'碧玉池',x:1268,z:1247,spawn:[1272,1251],yaw:.98,zoom:.55,
    hint:'沿毛像和图书馆之间的树荫走，找一汪小小的碧水。',title:'一池树影',story:'掉进池子的一片叶子绕了个弯。刚刚还在赶路的你，站着看它漂到了另一岸。'},
  {id:'yq-seven',name:'第七教学大楼',x:1108,z:1096,spawn:[1106,1103],yaw:-.3054,zoom:1.3,
    hint:'在图书馆北边找教七，走近南侧的入口。',title:'靠山那一排',story:'笔记写到纸边，你抬头看了一眼窗外。山坡上的树又深了一层绿。'}
]

const shots=[
  [0,[1614,3,1375],70,47,'沿着玉古路，穿过玉泉的老校门','https://www.zjucce.zju.edu.cn/res/2c1ed46038d64259ac07fedc4f153969.jpeg'],
  [1,[1353,6,1279],73,47,'主路在这里分开，树影绕过广场','https://upload.wikimedia.org/wikipedia/commons/6/65/Yuquan_campus_4.jpg'],
  [2,[1123,12,1193],136,104,'竺可桢像背后是山脚下的图书馆','https://upload.wikimedia.org/wikipedia/commons/9/9c/Yuquan_campus_18.jpg'],
  [3,[1434,5,940],145,100,'从体育馆一侧看永谦的曲面与连廊','https://map.zju.edu.cn/upload/entity/thumb/YQ233N-B%281%29.jpg'],
  [5,[1096,13,1061],140,102,'教七南侧，背后是连绵的山林','https://map.zju.edu.cn/upload/entity/thumb/YQ143DN-XB%282%29.jpg']
]
export const yuquanViews=shots.map(([i,center,span,depth,note,ref])=>{
  const place=yuquanPlaces[i]
  return {name:place.name,ref,note,center,span,depth,angle:Math.atan(1/Math.SQRT2),
    yaw:(i===5?-1:1)*Math.PI/4,walk:[...place.spawn,place.yaw]}
})

export const yuquanPoints=[
  ['北门',1515,468],['新桥门',1777,937],['小桥门',1723,1094],['南门',1114,1624],['西门',1004,1363],
  ['竺可桢像',1198,1221,'竺老','竺可桢雕像'],['求是碑',1261.2,1621.3],['西迁之路石雕',1503,846.4],
  ['新桥门足球场',1748,858],['田径场',1512,1131,'操场'],['灯光球场',1402,1114,'篮球场'],
  ['田径场跑道',1564,1073,'操场','红色跑道'],['网球场（东侧）',1784,790,'蓝色球场'],['网球场（西侧）',1642,771,'蓝色球场']
]
export const yuquanDistricts=[['老和山麓',979,996],['教学区',1340,1430],['运动区',1512,1131],['学生生活区',1478,722],['曹光彪楼群',1241,1640]]

export const yuquanCats=[
  {kind:'cat',id:'cat-pine',name:'松子',place:'玉泉正门',coat:'gingerwhite',color:'#f59c49',x:1624,z:1384,hint:'守着主路的橘白猫。',story:'你弯下腰，松子把一粒小小的果子拨到你的鞋边。'},
  {kind:'cat',id:'cat-ink',name:'墨点',place:'竺可桢像',coat:'tuxedo',color:'#3b4253',x:1185,z:1212,hint:'留意图书馆前穿黑外套的小猫。',story:'它在你的笔记旁端端正正地坐好。最后一行多了一朵梅花。'},
  {kind:'cat',id:'cat-tofu',name:'豆花',place:'四舍南侧',coat:'white',color:'#fff2d1',x:1491,z:821,hint:'在校车站附近晒太阳。',story:'司机刚把门打开，豆花就翻了个身。今天它也没有打算去上课。'}
]
export const yuquanFlowers=[
  ['flower-plum','永谦南侧',1423,985,1.2,'散场的路上，花香从背后追了上来。'],
  ['flower-cherry','碧玉池边',1240,1238,-.8,'花瓣掉进水里，几圈细细的波纹慢慢散开。'],
  ['flower-violet','教七楼前',1080,1096,.3,'树荫深处，紫色的小花开到了台阶边。']
].map(([id,place,x,z,yaw,story])=>({...flowers.find(v=>v.id===id),kind:'flower',place,x,z,yaw,story,hint:place+'的花影'}))
export const yuquanNights=[
  {kind:'night',id:'night-hill',name:'山麓星光',place:'竺可桢像东侧',x:1208,z:1224,yaw:1.23,color:'#b992ff',story:'晚风吹过树梢，顺着路灯的方向，一颗颗星星在面前亮起。'}
]
export const yuquanStudents=[
  [4,1628,1379,'小禾','往西走到毛像，再往前就是碧玉池和图书馆。教七在图书馆北面。'],
  [2,1371,1279,'阿川','你也在等人吗？大家说好毛像见，结果每个人站了一面。'],
  [6,1483,820,'云朵','这里是四舍南侧。去紫金港的话，靠近站牌按 F 就可以选下车站了。'],
  [5,1169,1215,'青山','按 T 等到天黑吧。身后的山看不清了，图书馆就亮起来了。']
]
