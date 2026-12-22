import {yuquanPoints,yuquanDistricts} from './yuquan.js'
import {stopTitle} from './intercampus.js'
import {coat} from './peers.js'

const ink='#20344b', paper='#fffbe7'
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const numeral='零一二三四五六七八九'
const normalize=name=>name.normalize('NFKC').toLowerCase().replace(/十([一二三四五六七八九])/g,'1$1').replace(/十/g,'10')
  .replace(/[零一二三四五六七八九]/g,c=>numeral.indexOf(c))
  .replace(/浙江大学|紫金港校区|玉泉校区|学园|宿舍|[幢栋舍]|[\s·()、,/-]/g,'')

const aliases={
  '玉泉正门':['正大门','东门','玉泉门'],
  '玉泉图书馆':['玉泉分馆','玉图'],
  '毛像广场':['毛像','雕像广场'],
  '永谦活动中心':['永谦学生活动中心','永谦剧场'],
  '麦香餐厅':['交叉','交叉食堂','交叉餐厅'],
  '东2教学楼':['东二麦思威','麦思威','东二咖啡','东二食堂'],
  '西1辅楼':['音乐厅','西一音乐厅'],
  '东6东7教学楼':['东六','东七','东六教学楼','东七教学楼'],
  '南大门':['南一门','南门','校门','校门口'],
  '大食堂':['东区食堂','紫金港食堂','大饭堂'],
  '基础图书馆':['基图','基础馆','图书信息A楼'],
  '临水报告厅':['咏曼阁'],
  '主图书馆':['西区图书馆','图书馆主馆','主馆','观通堂'],
  '求是大讲堂':['大讲堂','求是讲堂'],
  '紫金港校区农医图书馆':['农医馆','农医图书馆'],
  '开物苑':['机械学院','机械大楼','机械工程学院'],
  '艺术与考古博物馆':['艺博馆','艺术博物馆','ZJUMAA'],
  '体育馆':['亚运比赛馆','体育中心'],
  '游泳馆':['室内游泳馆','游泳池'],
  '生物实验中心':['生物中心'],
  '月牙楼':['校史馆','月牙桥'],
  '银泉餐厅':['银泉食堂'],'玉湖餐厅':['玉湖食堂'],'澄月食堂':['澄月餐厅'],
  '新农村发展研究院':['观通楼','农科教大楼'],
  '浙江加州国际纳米技术研究所':['纳米楼'],
  '成章楼（管院）':['管理学院','成章苑'],
  '材料科学与工程学院':['和同苑','材料大楼'],
  '高分子大楼':['和同苑','高分子系'],
  '小剧场A座':['紫金港剧场','桃园剧院','小剧场']
}

// 校门坐标以校图方位和校内道路交点为准，落脚点放在校园一侧。
const zjgPoints=[
  ['东一门',2146,469,'藕舫路口'],['东二门',2499,874,'东大门','东门'],
  ['东三门',2529,1744,'小东门'],['南二门',809,1873,'求真桥'],
  ['西一门',451,1032,'西门'],['西二门',464,1287],['西三门',411,1580,'艺博馆西门'],
  ['北一门',1661,303,'北门'],['北二门',833,608],
  ['临湖餐厅',1938,1000,'临湖食堂'],['小白楼',1624,1682,'求是物业'],
  ['中心湖',1118,1441,'西区中心湖','西湖边'],['阳明桥',2134,881],
  ['田径场西侧跑道',1565,771,'操场','红色跑道'],['田径场东侧跑道',1701,749,'操场','红色跑道'],
  ['网球场',1634,1024,'蓝色球场'],['排球场',1714,1008,'蓝色球场'],['篮球场',1600,646],
  ['文化艺术中心（规划）',734,1648,'文化中心'],['西区主体育场（规划）',605,1181,'西区田径场','运动场']
]
const zjgDistricts=[
  ['银泉学园',801,751],['玉湖学园',571,1471],['澄月学园',1300,1856],
  ['蓝田学园',1554,377],['丹阳学园',1736,381],['青溪学园',1845,352],
  ['白沙学园',2013,470],['翠柏学园',1948,333],['紫云学园',1631,533],
  ['碧峰学园',1522,551],['和同苑',777,1158],['海纳苑',876,1523],
  ['成均苑',1291,1667],['开物苑',905,916],['成章楼',950,1812],
  ['北教学区',1112,822],['西教学区',1872,1232],['东教学区',2387,1269],
  ['主图书馆',1408,1073],['中心湖',1249,1363],['体育馆',2260,726],
  ['艺博馆',550,1651],['医学院',1772,1822],['惟学',617,762]
]
function outline(b){
  const path=new Path2D()
  for(const ring of b.gate?b.gate.walls:b.p){
    path.moveTo(ring[0],ring[1])
    for(let i=2;i<ring.length;i+=2)path.lineTo(ring[i],ring[i+1])
    path.closePath()
  }
  return {...b,path}
}
const svg=path=>'<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="'+path+'"/></svg>'
const searchIcon=svg('M3 1h7v2h2v7h-1v1h2v2h2v2h-3v-2h-2v-2H3V9H1V3h2Zm1 2v1H3v4h1v1h5V8h1V4H9V3Z')
const roadIcon=svg('M1 1h6v6H4v4h5V9h6v6H9v-2H2V7H1Zm2 2v2h2V3Zm8 8v2h2v-2Z')
const targetIcon=svg('M7 0h2v2h3v2h2v3h2v2h-2v3h-2v2H9v2H7v-2H4v-2H2V9H0V7h2V4h2V2h3ZM4 5v6h1v1h6v-1h1V5h-1V4H5v1Zm2 1h4v4H6Z')
const pinIcon=svg('M5 0h6v2h2v7h-2v2H9v3H7v-3H5V9H3V2h2Zm1 3v4h4V3Z')

function locationIndex(places,outlines,points,stops){
  const items=[]
  function add(name,x,z,fields){
    const other=[...(aliases[name]||[]),...(fields.alias||[])]
    const number=name.match(/第([一二三四五六七八九十]+)教学/)
    if(number)other.push('教'+number[1],number[1]+'教','教学楼')
    if(/^北\d/.test(name))other.push('北教','段永平教学楼','北教学区')
    if(/^东\d/.test(name))other.push('东教','东教学区')
    if(/^西\d/.test(name))other.push('西教','西教学区')
    if(/门$/.test(name))other.push('校门')
    if(name.startsWith('综合训练馆'))other.push('体育活动中心','西区体育馆','段永平文体中心')
    const multi=name.match(/^(.+?)(\d+)[/、,](\d+)/)
    if(multi)other.push(multi[1]+multi[2],multi[1]+multi[3])
    items.push({name,x,z,...fields,keys:[name,...other].map(normalize)})
  }
  places.forEach((p,i)=>add(p.name,p.x,p.z,{i}))
  for(const s of stops)add(stopTitle(s),s.x,s.z,{stop:s,alias:['校车','班车','校际班车',...s.alias]})
  for(const b of outlines)if(b.n&&!places.some(p=>p.name===b.n))add(b.n,...b.c,{b})
  for(const [n,x,z,...alias] of points)add(n,x,z,{alias})
  return items
}

export function openAtlas({world,content,atlas,player,team,yaw,mapAngle,places,stamps,go,route,onRoute,plan,start,auto}){
  const {yq,data,stops,routes}=world
  const points=yq?yuquanPoints:zjgPoints,districts=yq?yuquanDistricts:zjgDistricts
  const outlines=data.buildings.map(outline)
  const roads=data.roads.filter(r=>r[3]&&/[路街道桥]$/.test(r[3])).sort((a,b)=>b[0]-a[0])
  const root=document.createElement('div')
  root.className='atlas'
  root.innerHTML='<div id="mapbox">'+
    '<canvas tabindex="0" aria-label="'+world.name+'全校地图，可拖动、缩放或点选目的地"></canvas>'+
    '<div class="atlas-tabs" role="group" aria-label="地图范围"><button>全校</button><button>西区</button><button>东区</button></div>'+
    '<div class="atlas-north" aria-label="上北下南">N<svg viewBox="0 0 16 22"><path fill="#de4e3f" d="M8 0L15 11H1Z"/><path fill="#244565" d="M1 11H15L8 22Z"/><path fill="#fff" opacity=".5" d="M8 0V22L15 11Z"/></svg></div>'+
    '<div class="atlas-zoom"><button aria-label="放大" title="放大">+</button><button aria-label="缩小" title="缩小">−</button><button aria-label="定位到我" title="定位到我">'+targetIcon+'</button></div>'+
    '<div class="atlas-scale"><b></b><span></span></div></div>'+
    '<aside class="atlas-side"><label class="atlas-search">'+searchIcon+'<input type="search" placeholder="搜楼宇、校门、校车" aria-label="搜索楼宇、校门、校车" autocomplete="off"></label>'+
    '<div class="atlas-shortcuts"><button>教学楼</button><button>'+(yq?'宿舍':'学园')+'</button><button>食堂</button><button>校门</button><button>校车</button></div>'+
    '<div class="atlas-list"><div class="atlas-heading"><span>集章地点</span><span class="atlas-count"></span></div><div class="atlas-items"></div></div>'+
    '<div class="atlas-route"><label class="atlas-picker">'+roadIcon+'<select aria-label="选择参考路线"><option value="">选择参考路线</option></select></label>'+
    '<div class="atlas-route-info" hidden><span></span><button class="atlas-clear">清除路线</button><button class="atlas-start">从起点出发</button></div></div>'+
    '<div class="atlas-nav" hidden><div class="nav-title"><strong></strong><span></span><button class="nav-close">取消选择</button></div>'+
    '<div class="nav-note" role="status" hidden></div><div class="nav-actions"><button class="nav-walk">走到这里</button><button class="nav-bike">骑到这里</button><button class="nav-jump">传送</button></div></div></aside>'+
    '<div class="atlas-foot"><span class="atlas-hint"></span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap 贡献者 · ODbL</a></div>'
  content.append(root)
  const $=s=>root.querySelector(s)
  const dialog=content.closest('dialog')
  const box=$('#mapbox'), canvas=$('canvas'), ctx=canvas.getContext('2d')
  const hit=document.createElement('canvas').getContext('2d')
  const search=$('input'), list=$('.atlas-items'), side=$('.atlas-side'), hint=$('.atlas-hint')
  const select=$('select'), routeInfo=$('.atlas-route-info'), nav=$('.atlas-nav')
  const walk=$('.nav-walk'),bike=$('.nav-bike'),note=$('.nav-note')
  const tabs=[...$('.atlas-tabs').children], [plus,minus,locate]=$('.atlas-zoom').children
  const players=document.createElement('button')
  players.className='atlas-players'
  players.title='查看其他玩家的位置'
  players.setAttribute('aria-pressed','false')
  if(!document.body.hasAttribute('data-offline'))$('.atlas-tabs').append(players)
  if(yq){tabs[1].textContent='教学区';tabs[2].textContent='生活区'}
  const items=locationIndex(places,outlines,points,stops)
  const pins=places.map((p,i)=>{
    const btn=document.createElement('button')
    btn.className='stop'+(stamps.has(p.id)?' got':'')
    btn.textContent=p.name
    btn.title='预览去往'+p.name+'的路线'+(stamps.has(p.id)?' · 已盖章':'')
    btn.onclick=()=>focusItem(items[i])
    box.append(btn)
    return btn
  })
  const friends=new Map()
  const rows=new Map()
  let locating=false,tracked=null
  let W=0,H=0,scale=1,base=1,cx=1350,cz=1110,area=0
  let chosen=route,selected=null,preview=null,hover=null,frame=0
  // 临时选点覆盖地图上的线条，只有确认出发或结束导航才修改游戏状态。
  const path=()=> (preview||chosen||auto)?.path
  const X=x=>(x-cx)*scale+W/2, Y=z=>(z-cz)*scale+H/2
  const from=(x,y)=>[cx+(x-W/2)/scale,cz+(y-H/2)/scale]
  const update=()=>{if(!frame)frame=requestAnimationFrame(paint)}
  const compact=()=>W<500||H<330
  function status(){
    const place=hover?.n||selected?.name
    const building=hover||selected?.b
    if(building){
      const geom=building.s==='OSM'?'OSM 轮廓':'近似轮廓'
      hint.textContent=(building.n||'未命名建筑')+' · '+geom+' · '+building.src+' '+building.h+' m'
      return
    }
    hint.textContent=place?'目的地 · '+place:compact()?'双指缩放 · 点选目的地 · 金色为已盖章':'拖动平移 · 滚轮缩放 · 点击建筑或地面预览路线 · 金色为已盖章'
  }
  function center(x,z,s,region=-1){
    rows.get(tracked)?.classList.remove('active')
    tracked=null
    scale=clamp(s,base,4)
    cx=clamp(x,0,atlas.width);cz=clamp(z,0,atlas.height)
    area=region
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(!locating&&i===area)))
    plus.disabled=scale>=4
    minus.disabled=scale<=base+.0001
    hover=null
    status();update()
  }
  function fitBounds([x,z,r,b],region=-1,margin=24){
    const s=Math.min((W-margin*2)/(r-x),(H-margin*2)/(b-z))
    center((x+r)/2,(z+b)/2,s,region)
  }
  function showArea(i){
    const [x,z,r,b]=data.stats.bounds
    if(!i)fitBounds([x,z,r,b],0,compact()?12:22)
    else if(yq)fitBounds(i===1?[835,970,1670,b]:[1190,z,r,1005],i,14)
    else if(i===1)fitBounds([x,370,1540,b],1,14)
    else fitBounds([1450,z,r,b],2,14)
  }
  function showRoute(path){
    let x=Infinity,z=Infinity,r=-Infinity,b=-Infinity
    for(let i=0;i<path.length;i+=2){
      x=Math.min(x,path[i]);z=Math.min(z,path[i+1]);r=Math.max(r,path[i]);b=Math.max(b,path[i+1])
    }
    fitBounds([x,z,r,b],-1,Math.min(72,W*.23,H*.26))
  }
  function resize(){
    if(!root.isConnected||!dialog.open||!box.clientWidth||!box.clientHeight)return
    const was=base
    W=box.clientWidth;H=box.clientHeight
    const dpr=Math.min(2,window.devicePixelRatio||1)
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
    const [x,z,r,b]=data.stats.bounds, space=compact()?24:44
    base=Math.min((W-space)/(r-x),(H-space)/(b-z))
    if(path()?.length)showRoute(path())
    else if(area>=0)showArea(area)
    else center(cx,cz,scale*base/was)
    status()
  }
  function zoom(factor,x=W/2,y=H/2){
    const [wx,wz]=from(x,y)
    const next=clamp(scale*factor,base,4)
    if(next===base)showArea(0)
    else center(wx-(x-W/2)/next,wz-(y-H/2)/next,next)
  }
  tabs.forEach((t,i)=>t.onclick=()=>{if(locating)togglePlayers();showArea(i)})
  plus.onclick=()=>zoom(1.65)
  minus.onclick=()=>zoom(1/1.65)
  locate.onclick=()=>center(player.x,player.z,Math.max(scale,1.1))

  function target(t){
    if(t.i!==undefined)return t.i
    if(t.stop)return {...t.stop,name:t.name}
    if(t.b){
      const {go:[x,z],c}=t.b
      return {x,z,name:t.name,yaw:Math.atan2(x-c[0],z-c[1])}
    }
    return {x:t.x,z:t.z,name:t.name,yaw}
  }
  function focusItem(t){
    selected=t
    preview=plan(target(t))
    $('.nav-title strong').textContent=preview.name||t.name
    $('.nav-title span').textContent=preview.error?'':Math.round(preview.length)+' 米'
    note.textContent=preview.error||(preview.adjusted?'终点已移至附近可通行处':'')
    note.hidden=!note.textContent
    walk.hidden=bike.hidden=!!preview.error
    search.blur()
    side.classList.remove('searching')
    routeState()
    if(preview.path?.length)showRoute(preview.path)
    else center(t.x,t.z,Math.max(1,base*3))
  }
  walk.onclick=()=>start(preview,false)
  bike.onclick=()=>start(preview,true)
  $('.nav-jump').onclick=()=>go(target(selected))
  $('.nav-close').onclick=()=>{
    selected=preview=null
    routeState()
    if(path()?.length)showRoute(path())
    else showArea(0)
  }
  function matches(query){
    if(query==='校车'||query==='班车')return items.filter(t=>t.stop)
    if(yq&&query==='食堂')return items.filter(t=>/食堂|怡膳堂|靓园/.test(t.name))
    if(yq&&query==='宿舍')return items.filter(t=>/宿舍|\d舍/.test(t.name)&&!t.stop)
    if(query==='食堂')return items.filter(t=>['大食堂','玉湖餐厅','澄月食堂','麦香餐厅','东2教学楼','临湖餐厅','银泉餐厅'].includes(t.name))
    if(query==='学园'||query==='宿舍')return items.filter(t=>/^(银泉|玉湖|澄月|丹阳|青溪|紫云|碧峰|白沙|蓝田|翠柏|惟学)(学园)?\d|宿舍/.test(t.name))
    const q=normalize(query)
    if(!q)return items.slice(0,places.length)
    const rank=k=>k===q?0:k.startsWith(q)?1:k.includes(q)?2:3
    return items.map(t=>[t,Math.min(...t.keys.map(rank))]).filter(([,r])=>r<3)
      .sort((a,b)=>a[1]-b[1]).map(([t])=>t)
  }
  function resultList(){
    if(locating){playerList();side.classList.add('searching');return}
    const query=search.value.trim(),results=matches(query)
    side.classList.toggle('searching',!!query)
    for(const btn of $('.atlas-shortcuts').children)btn.setAttribute('aria-pressed',String(query===btn.textContent))
    $('.atlas-heading span').textContent=query?'搜索结果':'集章地点'
    $('.atlas-count').textContent=query?results.length+' 处':stamps.size+' / '+places.length+' 已盖章'
    list.replaceChildren()
    for(const item of results){
      const row=document.createElement('div')
      row.className='atlas-item'
      row.item=item
      const find=document.createElement('button'),jump=document.createElement('button')
      find.className='atlas-find'
      find.title='预览去往'+item.name+'的路线'
      row.classList.toggle('active',selected===item)
      if(item.i!==undefined){
        const mark=document.createElement('span')
        mark.textContent=String(item.i+1).padStart(2,'0')
        if(stamps.has(places[item.i].id))mark.className='collected'
        find.append(mark)
      }else find.innerHTML=pinIcon
      const same=results.filter(t=>item.name===t.name)
      const suffix=same.length>1?' · '+(same.indexOf(item)+1):''
      const dining={'麦香餐厅':'交叉 · 麦香餐厅','东2教学楼':'东二麦思威'}
      find.append((query==='食堂'&&dining[item.name]||item.name)+suffix)
      find.onclick=()=>focusItem(item)
      jump.className='atlas-go';jump.textContent='传送'
      jump.setAttribute('aria-label','传送至'+item.name)
      jump.onclick=()=>go(target(item))
      row.append(find,jump);list.append(row)
    }
    if(!results.length){
      const empty=document.createElement('span')
      empty.className='atlas-empty'
      empty.textContent=yq?'没找到这个地点。试试“教七”“四舍”或“校车”。':'没找到这个地点。试试“东六”“银泉”或“北二门”。'
      list.append(empty)
    }
    list.scrollTop=0
  }
  // 玩家名单按连接编号更新。重名、同坐标或标签放不下时，也能分别定位和会合。
  function playerList(){
    const q=search.value.trim().toLowerCase()
    const ids=new Set()
    for(const p of team.all){
      if(!p.name.toLowerCase().includes(q))continue
      ids.add(p.id)
      let row=rows.get(p.id)
      if(!row){
        row=document.createElement('div')
        row.className='atlas-item playerRow'
        row.innerHTML='<button class="atlas-find"><i></i><b></b><small></small></button><button class="atlas-go"></button>'
        row.firstChild.onclick=()=>{
          const mate=row.peer
          search.blur();side.classList.remove('searching')
          selected=preview=null;routeState()
          center(mate.x,mate.z,Math.max(1.25,scale))
          tracked=mate.id
          playerList()
        }
        row.lastChild.onclick=()=>{
          const error=team.meet(row.peer)
          if(error)hint.textContent=error
        }
        rows.set(p.id,row);list.append(row)
      }
      const away=p.yq!==yq,previous=row.peer
      row.peer=p
      row.classList.toggle('active',p.id===tracked)
      if(!previous||coat(previous)!==coat(p))row.querySelector('i').style.background=coat(p)
      if(previous?.name!==p.name||previous.yq!==p.yq){
        row.querySelector('b').textContent=p.name
        row.firstChild.disabled=away
        row.firstChild.title=away?'在另一校区':('在地图上定位'+p.name)
        row.lastChild.textContent=away?'跨校会合':'会合'
      }
      const place=(p.yq?'玉泉':'紫金港')+(away?'':' · '+Math.round(Math.hypot(p.x-player.x,p.z-player.z))+' 米')
      if(place!==row.place){row.querySelector('small').textContent=place;row.place=place}
    }
    for(const [id,row] of rows)if(!ids.has(id)){row.remove();rows.delete(id)}
    $('.atlas-heading span').textContent='点昵称定位'
    $('.atlas-count').textContent='同校区 '+team.peers.length+' 人'
    if(!rows.size){
      const empty=document.createElement('span')
      empty.className='atlas-empty'
      empty.textContent=q?'没有找到这位玩家。':'还没有其他玩家。按 U 邀请伙伴。'
      list.replaceChildren(empty)
    }else $('.atlas-empty')?.remove()
  }
  function togglePlayers(){
    locating=!locating
    players.setAttribute('aria-pressed',locating)
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(!locating&&i===area)))
    search.placeholder=locating?'搜玩家昵称':'搜楼宇、校门、校车'
    search.setAttribute('aria-label',locating?'搜索玩家昵称':'搜索楼宇、校门、校车')
    search.value='';list.replaceChildren();rows.clear()
    $('.atlas-shortcuts').hidden=locating
    tracked=null
    resultList();update()
  }
  players.onclick=togglePlayers
  function refreshPlayers(){
    players.textContent='玩家 '+team.all.length
    if(tracked!==null){
      const mate=team.peers.find(p=>p.id===tracked)
      if(mate){cx=mate.x;cz=mate.z}
      else tracked=null
    }
    if(locating)playerList()
    update()
  }
  refreshPlayers()
  search.oninput=resultList
  for(const btn of $('.atlas-shortcuts').children)btn.onclick=()=>{
    search.value=search.value===btn.textContent?'':btn.textContent
    search.oninput()
  }
  search.onfocus=()=>side.classList.toggle('searching',locating||!!search.value.trim())
  search.onkeydown=e=>{
    e.stopPropagation()
    if(e.isComposing)return
    if(e.key==='Enter'&&locating){e.preventDefault();list.querySelector('.atlas-find:not(:disabled)')?.click();return}
    if(e.key==='Enter'&&list.firstChild?.item){e.preventDefault();focusItem(list.firstChild.item)}
    if(e.key==='Escape'&&search.value){e.preventDefault();search.value='';search.oninput()}
  }
  root.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.atlas-search,.atlas-list'))side.classList.remove('searching')
  })
  resultList()
  for(const [i,r] of routes.entries())select.add(new Option(r.name,String(i)))
  function routeState(){
    nav.hidden=!preview
    for(const row of list.children)row.classList.toggle('active',row.item===selected)
    select.value=chosen&&!preview?String(routes.findIndex(r=>r.name===chosen.name)):''
    routeInfo.hidden=!!preview||!(chosen||auto)
    if(routeInfo.hidden)return
    $('.atlas-start').hidden=!chosen
    $('.atlas-clear').textContent=chosen?'清除路线':'结束导航'
    $('.atlas-route-info span').textContent=chosen?'全程 '+Math.round(chosen.length)+' 米':'还剩 '+Math.round(auto.length)+' 米 · '+auto.name
  }
  function clearRoute(){
    if(chosen&&auto){
      chosen=null;routeState();showRoute(path());return
    }
    chosen=auto=null;routeState();onRoute(null);showArea(0)
  }
  select.onchange=()=>{
    side.classList.remove('searching')
    if(!select.value&&!auto)return clearRoute()
    chosen=select.value?routes[+select.value]:null
    selected=preview=null;routeState();showRoute(path())
  }
  select.onkeydown=e=>e.stopPropagation()
  $('.atlas-clear').onclick=clearRoute
  $('.atlas-start').onclick=()=>onRoute(chosen)
  routeState()

  // 所有地理数据以米为单位，绘制文字和图钉时切回屏幕坐标。
  function routeLine(path){
    ctx.beginPath()
    ctx.moveTo(X(path[0]),Y(path[1]))
    for(let i=2;i<path.length;i+=2)ctx.lineTo(X(path[i]),Y(path[i+1]))
    for(const [w,color] of [[8,'#fff8e0'],[6,'#283f6b'],[3,'#ff8240']]){
      ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
    }
  }
  function routeMarkers(path){
    for(const [i,t,c] of [[0,'起','#186454'],[path.length-2,'终','#b63338']]){
      if(!i&&(preview||!chosen))continue
      const x=Math.round(X(path[i])),y=Math.round(Y(path[i+1]))
      ctx.fillStyle=ink;ctx.fillRect(x-13,y-13,26,27)
      ctx.fillStyle=paper;ctx.fillRect(x-11,y-11,22,22)
      ctx.fillStyle=c;ctx.fillRect(x-10,y-10,20,20)
      ctx.font='bold 14px Pixel,sans-serif';ctx.fillStyle=paper;ctx.fillText(t,x,y)
    }
  }
  // 只缓存屏幕范围的底图，伙伴移动和鼠标经过建筑时仅重画上层标注。
  const terrain=document.createElement('canvas'),baseCtx=terrain.getContext('2d')
  let lastView=''
  function paint(){
    frame=0
    if(!W||!H||!root.isConnected)return
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    const view=[W,H,canvas.width,canvas.height,cx,cz,scale].join(',')
    if(view!==lastView){
      lastView=view
      if(terrain.width!==canvas.width||terrain.height!==canvas.height){
        terrain.width=canvas.width;terrain.height=canvas.height
      }
      baseCtx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
      baseCtx.fillStyle='#d6dcba';baseCtx.fillRect(0,0,W,H)
      baseCtx.translate(X(0),Y(0));baseCtx.scale(scale,scale)
      if(scale*canvas.width/W>.78)world.drawAtlas(baseCtx)
      else baseCtx.drawImage(atlas,0,0)
    }
    ctx.drawImage(terrain,0,0,W,H)
    ctx.save()
    ctx.translate(X(0),Y(0));ctx.scale(scale,scale)
    ctx.save()
    ctx.beginPath();ctx.rect(-atlas.width*2,-atlas.height*2,atlas.width*5,atlas.height*5)
    for(const r of data.border){
      ctx.moveTo(r[0],r[1])
      for(let i=2;i<r.length;i+=2)ctx.lineTo(r[i],r[i+1])
      ctx.closePath()
    }
    ctx.clip('evenodd')
    ctx.fillStyle='#d6dcba';ctx.fillRect(-atlas.width*2,-atlas.height*2,atlas.width*5,atlas.height*5)
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    ctx.fillStyle='#8d9c7236'
    for(let i=0;i<W;i+=20)ctx.fillRect(i,0,1,H)
    for(let i=0;i<H;i+=20)ctx.fillRect(0,i,W,1)
    ctx.restore()
    for(const b of [selected?.b,hover])if(b){
      ctx.fillStyle='#ffb41cb0';ctx.fill(b.path,'evenodd')
      ctx.strokeStyle='#843922';ctx.lineWidth=2/scale;ctx.stroke(b.path)
    }
    ctx.restore()
    ctx.lineCap='round';ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle'
    const px=X(player.x),py=Y(player.z)
    const blocked=[[px-13,py-13,px+13,py+13]]
    for(const el of box.querySelectorAll('.atlas-tabs,.atlas-north,.atlas-zoom,.atlas-scale')){
      const a=el.offsetLeft,b=el.offsetTop
      blocked.push([a-3,b-3,a+el.offsetWidth+3,b+el.offsetHeight+5])
    }
    function reserve(x,y,w,h){
      const a=x-w/2,b=y-h/2,c=x+w/2,d=y+h/2
      if(a<2||b<2||c>W-2||d>H-2||blocked.some(r=>a<r[2]&&b<r[3]&&c>r[0]&&d>r[1]))return false
      blocked.push([a,b,c,d]);return true
    }
    const p=path()
    if(p?.length){
      routeLine(p)
      for(const i of [0,p.length-2]){
        const x=X(p[i]),y=Y(p[i+1])
        blocked.push([x-16,y-16,x+16,y+16])
      }
    }
    const compactView=compact()
    function caption(text,x,y,kind,angle=0){
      if(x<0||x>W||y<0||y>H)return
      const major=kind==='district',street=kind==='road'
      const size=major?(compactView?12:15):street?(compactView?11:12):(compactView?12:13)
      ctx.font=(street?'':'bold ')+size+'px system-ui,sans-serif'
      const w=ctx.measureText(text).width+8,h=size+7,co=Math.abs(Math.cos(angle)),si=Math.abs(Math.sin(angle))
      if(!reserve(x,y,w*co+h*si,h*co+w*si))return
      ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle)
      ctx.strokeStyle=street?'#fff4cc':'#fffce8'
      ctx.lineWidth=major?4:3.5
      ctx.fillStyle=street?'#6b4630':major?'#194d48':ink
      ctx.strokeText(text,0,0);ctx.fillText(text,0,0);ctx.restore()
      return true
    }
    if(selected&&selected.i===undefined){
      const x=X(selected.x),y=Y(selected.z)
      if(!p?.length||Math.hypot(x-X(p.at(-2)),y-Y(p.at(-1)))>30){
        ctx.strokeStyle='#fffdf0';ctx.lineWidth=5;ctx.strokeRect(x-7,y-7,14,14)
        ctx.strokeStyle='#bd342c';ctx.lineWidth=2.5;ctx.strokeRect(x-7,y-7,14,14)
        blocked.push([x-10,y-10,x+10,y+10])
      }
      caption(selected.name,x,y-29,'building')
    }
    // 伙伴的位置随收包刷新。选中后取这一刻的位置规划路线，避免行进中反复改道。
    let marked=team.peers
    if(marked.length>=10){
      // 拥挤时只给可见范围内近处的同学挂名牌，其他人以可点选的衣服色块显示。
      const range=p=>p.id===tracked?-1:(p.x-player.x)**2+(p.z-player.z)**2
      const candidates=marked.filter(p=>X(p.x)>=0&&X(p.x)<=W&&Y(p.z)>=0&&Y(p.z)<=H)
      candidates.sort((a,b)=>range(a)-range(b))
      marked=[]
      for(const p of candidates){
        const x=Math.round(X(p.x)),y=Math.round(Y(p.z))
        if(marked.length<(compactView?5:8)&&!marked.some(q=>Math.hypot(q.x-p.x,q.z-p.z)*scale<22)){
          marked.push(p)
        }else{
          ctx.fillStyle=ink;ctx.fillRect(x-4,y-4,9,9)
          ctx.fillStyle=coat(p);ctx.fillRect(x-3,y-3,7,7)
        }
      }
    }
    for(const [id,b] of friends)if(!marked.some(p=>p.id===id)){
      b.remove();friends.delete(id)
    }
    for(const mate of marked){
      let b=friends.get(mate.id)
      if(!b){
        b=document.createElement('button');b.className='stop matePin'
        b.onclick=()=>focusItem({x:b.mate.x,z:b.mate.z,name:b.mate.name+'的位置'})
        friends.set(mate.id,b);box.append(b)
      }
      if(b.mate?.name!==mate.name)b.textContent=mate.name
      if(!b.mate||coat(b.mate)!==coat(mate))b.style.setProperty('--coat',coat(mate))
      b.classList.toggle('tracked',mate.id===tracked)
      if(b.mate!==mate)b.title='去找'+mate.name+' · '+Math.round(Math.hypot(mate.x-player.x,mate.z-player.z))+' 米'
      b.mate=mate
    }
    // 集章点和伙伴共用图钉避让规则。
    const dot=(x,y,mate)=>{
      if(mate&&mate.id===tracked){
        ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2)
        ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.stroke()
        ctx.strokeStyle='#ffdc65';ctx.lineWidth=3;ctx.stroke()
      }
      ctx.fillStyle=ink;ctx.fillRect(x-5,y-5,10,10)
      ctx.fillStyle=mate?coat(mate):'#fff2c7';ctx.fillRect(x-3,y-3,6,6)
    }
    const mates=[...friends.values()].sort((a,b)=>Number(b.mate.id===tracked)-Number(a.mate.id===tracked))
    for(const btn of [...mates,...pins]){
      const p=btn.mate||places[pins.indexOf(btn)]
      const x=Math.round(X(p.x)),y=Math.round(Y(p.z))
      btn.hidden=x<0||x>W||y<0||y>H
      if(btn.hidden)continue
      const w=btn.offsetWidth,h=btn.offsetHeight
      let pos
      for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,1],[-1,1],[1,-1],[0,-2],[0,2],[-1,2],[1,-2],[-2,-1],[-2,1],[-2,0],[0,2.5],[0,-2.5],[0,3],[0,-3],[-1.5,-2],[-1.5,2]]){
        const a=clamp(x+dx*(w/2+8),w/2+5,W-w/2-5)
        const b=clamp(y+dy*(h/2+10),h/2+5,H-h/2-5)
        if(reserve(a,b,w+5,h+6)){pos=[a,b];break}
      }
      if(pos){
        const [a,b]=pos
        btn.style.left=Math.round(a-w/2)+'px';btn.style.top=Math.round(b-h/2)+'px'
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b)
        ctx.strokeStyle=ink;ctx.lineWidth=2.5;ctx.stroke()
      }else btn.hidden=true
      dot(x,y,btn.mate)
    }
    if(scale>=.6)caption('我的位置',px,py+28,'district')
    for(const s of stops){
      const x=Math.round(X(s.x)),y=Math.round(Y(s.z))
      if(s.drop&&scale<.66)continue
      ctx.fillStyle=ink;ctx.fillRect(x-6,y-6,13,13)
      ctx.fillStyle=s.drop?'#e1eff4':'#85ffda';ctx.fillRect(x-5,y-5,11,10)
      ctx.fillStyle=ink;ctx.fillRect(x-4,y-4,9,4)
      if(scale>.78)caption(stopTitle(s),x,y-18,'district')
    }
    for(const [n,x,z] of points)if(n.includes('规划'))caption(scale<.55?'规划':n,X(x),Y(z),'building')
    if(scale<.93){
      for(const [n,x,z] of districts)caption(n,X(x),Y(z),'district')
    }
    if(scale>.31)for(const [n,x,z] of points)if(n.endsWith('门'))caption(n,X(x),Y(z),'district')
    if(scale>.45)for(const b of outlines){
      if(!b.n||selected?.b===b||places.some(p=>p.name===b.n))continue
      const text=b.n.replace(/（[^）]*）/g,'').replace('紫金港校区','').replace('教学楼','')+(b.n.includes('在建')?'·在建':'')
      caption(text,X(b.c[0]),Y(b.c[1]),'building')
    }
    const used=new Set()
    for(const [, ,r,n] of roads){
      if(used.has(n))continue
      // 只画当前视口中足够长的直线段，避免文字跨越急弯。
      for(let i=2;i<r.length;i+=2){
        const ax=X(r[i-2]),ay=Y(r[i-1]),bx=X(r[i]),by=Y(r[i+1])
        const dx=bx-ax,dy=by-ay
        if(Math.hypot(dx,dy)<n.length*12+10)continue
        const angle=Math.atan2(dy,dx)
        const x=(clamp(ax,0,W)+clamp(bx,0,W))/2,y=(clamp(ay,0,H)+clamp(by,0,H))/2
        if(Math.abs((x-ax)*dy-(y-ay)*dx)>Math.hypot(dx,dy)*4)continue
        if(caption(n,x,y,'road',dx<0?angle+Math.PI:angle)){used.add(n);break}
      }
    }
    // 图钉引线从建筑中心伸出，终点需要盖在这些引线上方。
    if(p?.length)routeMarkers(p)
    ctx.save();ctx.translate(px,py);ctx.rotate(mapAngle)
    ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(8,8);ctx.lineTo(0,5);ctx.lineTo(-8,8);ctx.closePath()
    ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.stroke()
    ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
    ctx.fillStyle='#fb5034';ctx.fill();ctx.restore()
    const meters=[1000,500,250,200,100,50,25,20,10].find(n=>n*scale<=90)
    $('.atlas-scale b').textContent=meters+' 米'
    $('.atlas-scale span').style.width=Math.round(meters*scale)+'px'
  }

  const pointers=new Map()
  let dragged=false
  function coords(e){
    const r=canvas.getBoundingClientRect()
    return [e.clientX-r.left,e.clientY-r.top]
  }
  function buildingAt(x,z){
    return outlines.find(b=>hit.isPointInPath(b.path,x,z,'evenodd'))
  }
  box.onwheel=e=>{
    e.preventDefault()
    zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-300,300)*.0025),...coords(e))
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,coords(e))
    dragged=pointers.size>1
  }
  canvas.onpointermove=e=>{
    const [x,y]=coords(e),p=pointers.get(e.pointerId)
    if(!p){
      if(e.pointerType==='mouse'){
        const b=buildingAt(...from(x,y))
        if(hover!==b){hover=b;canvas.style.cursor=b?'pointer':'';status();update()}
      }
      return
    }
    const dx=x-p[0],dy=y-p[1]
    if(!dragged&&Math.hypot(dx,dy)<5)return
    dragged=true
    if(pointers.size===1)center(cx-dx/scale,cz-dy/scale,scale)
    else{
      const q=[...pointers.values()].find(a=>a!==p)
      const ratio=Math.hypot(x-q[0],y-q[1])/Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1]))
      const [wx,wz]=from((p[0]+q[0])/2,(p[1]+q[1])/2),next=clamp(scale*ratio,base,4)
      center(wx-(x+q[0]-W)/(2*next),wz-(y+q[1]-H)/(2*next),next)
    }
    pointers.set(e.pointerId,[x,y])
  }
  canvas.onpointerleave=()=>{hover=null;status();update()}
  canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
  canvas.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)||dragged)return
    const [x,z]=from(...coords(e))
    if(x<0||z<0||x>atlas.width||z>atlas.height)return
    const mate=team.peers.find(p=>Math.hypot(x-p.x,z-p.z)*scale<=6)
    if(mate)return focusItem({x:mate.x,z:mate.z,name:mate.name+'的位置'})
    for(const [i,p] of places.entries())if(Math.hypot(x-p.x,z-p.z)*scale<8)return focusItem(items[i])
    const s=stops.find(s=>(!s.drop||scale>=.66)&&Math.hypot(x-s.x,z-s.z)*scale<10)
    if(s)return focusItem(items.find(t=>t.stop===s))
    const b=buildingAt(x,z)
    if(b)return focusItem(items.find(t=>t.b===b||t.i!==undefined&&t.name===b.n)||{b,x:b.c[0],z:b.c[1],name:'楼前入口'})
    focusItem({x,z,name:'地图落点'})
  }
  canvas.onkeydown=e=>{
    const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(d){e.preventDefault();center(cx+d[0]*64/scale,cz+d[1]*64/scale,scale)}
    if(e.key==='+'||e.key==='=')zoom(1.5)
    if(e.key==='-')zoom(1/1.5)
    if(e.key==='Home')showArea(0)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(box)
  content.addEventListener('mates',refreshPlayers)
  // 弹窗复用时，前一个窗口的 close 事件可能在新地图已打开后才触发。
  const life=new MutationObserver(()=>{
    if(dialog.open&&root.parentNode===content)return
    content.removeEventListener('mates',refreshPlayers)
    observer.disconnect();life.disconnect();cancelAnimationFrame(frame)
  })
  life.observe(content,{childList:true})
  life.observe(dialog,{attributes:true,attributeFilter:['open']})
  resize()
  cancelAnimationFrame(frame)
  paint()
}
