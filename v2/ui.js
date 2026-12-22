import {canvas,drawPath} from './world.js'
import {openAtlas} from './atlas.js'
import {yuquanStamp} from './yuquanStamps.js'
import {sticker} from './keepsakes.js'
import {travelDesk,stopTitle} from './intercampus.js'
import {CampusArt} from './buildings.js'
import {Sprites} from './sprites.js'
import {music} from './audio.js'
import {journal} from './journal.js'
import {cyclingMenu,awards} from './race.js'
import {teamRoom} from './team.js'
export const $=s=>document.querySelector(s)
const win=$('#window'), content=$('#content')
const navy='#20334b',ivory='#fff5c8',gold='#ffc42d',red='#fa5940',blue='#489cde'
function icon(el,key){
  const logo=key==='logo',c=canvas(logo?28:16,logo?23:16)
  const r=(x,y,w,h,f=navy)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
  const b=(x,y,w,h,f)=>{r(x,y,w,h);r(x+1,y+1,w-2,h-2,f)}
  if(logo){
    b(2,7,24,14,'#c76041')
    for(const x of [4,11,20]){
      const w=x===11?6:4
      r(x,13,w,8);r(x+1,12,w-2,2)
      r(x+1,14,w-2,6,'#71bfed')
    }
    for(const x of [2,8,18,24]){r(x,9,2,12,ivory);r(x,11,2,1,'#d6a464');r(x,19,2,1,'#d6a464')}
    b(0,19,28,4,'#fae3a5');b(0,6,28,4,ivory)
    b(8,4,12,5,ivory);r(10,6,8,1,'#b74733')
    r(13,0,1,5);b(13,0,7,4,blue)
  }else if(key==='sun'){
    r(5,3,6,10);r(3,5,10,6);r(5,4,6,8,'#f99217');r(4,5,8,5,gold);r(6,5,3,2,ivory)
    for(const a of [2,12])for(const d of [2,12])r(a,d,2,2)
    for(const a of [0,14]){r(a,7,2,2);r(7,a,2,2)}
  }else if(key==='dusk'){
    b(3,5,10,8,'#ff814d');r(5,4,6,2);r(0,10,16,2);r(3,13,10,1,blue);r(6,1,2,2);r(1,4,2,2);r(13,4,2,2)
  }else if(key==='moon'){
    r(3,4,10,9);r(2,5,10,6);r(5,2,4,12);r(5,3,3,10,gold);r(3,5,4,6,gold);r(5,8,7,4,gold);r(8,1,7,7,ivory);r(9,8,5,2);r(8,2,1,6);r(12,2,1,3);r(11,3,3,1)
  }else if(key==='mute'||key==='music'){
    r(2,6,6,6);r(4,5,4,8);r(5,4,4,10);r(7,3,2,12);r(3,7,4,4,blue);r(6,6,2,7,blue)
    if(key==='mute')for(let i=0;i<5;i++){r(i+10,i+6,1,1,red);r(i+10,10-i,1,1,red)}
    else{r(10,6,1,6);r(13,6,1,6);r(12,4,1,2);r(12,12,1,2)}
  }else if(key==='camera'){
    b(4,2,7,5,'#7891aa');b(0,4,16,10,'#7891aa');r(1,5,14,3,'#d5e4ed')
    b(5,6,6,6,blue);r(6,7,2,2,'#fff');r(12,5,2,2,red);r(1,3,2,1)
  }else if(key==='book'){
    b(2,1,12,14,'#dc4834');r(4,2,1,11,'#872e2b');r(3,12,10,2,ivory);r(6,3,6,5,ivory);r(7,5,4,1,'#ad522a');r(9,10,2,5,gold)
  }else if(key==='help'){
    r(5,1,6,3);r(3,3,3,3);r(10,3,3,4);r(8,6,4,3);r(6,8,3,3);r(6,12,3,3)
  }else if(key==='pin'){
    r(4,1,8,10,red);r(2,3,12,6,red);r(6,10,4,3,red);r(7,13,2,2,red);r(6,4,4,4,'#fff')
  }else if(key==='mouse'){
    r(3,3,10,10);r(5,1,6,14)
    r(4,3,8,10,ivory);r(5,2,6,12,ivory);r(4,7,8,1);r(7,1,1,6);r(4,3,3,4,gold)
  }else if(key==='bike'){
    b(0,8,6,6,ivory);b(10,8,6,6,ivory);r(4,4,2,7);r(3,3,4,2);r(10,3,2,7);r(10,2,4,2);r(5,6,6,2,red);r(4,10,6,2,red)
  }else if(key==='jump'){
    for(let i=0;i<6;i++)r(7-i,2+i,2+i*2,2)
    r(6,8,4,5);r(2,14,12,1)
  }
  el.replaceChildren(c.canvas)
}
const shotSizes=[[256,86],[256,130],[206,100],[210,115],[192,95],[180,105]]
function art(i,world){
  if(world.yq)return yuquanStamp(i)
  const [w,h]=shotSizes[i], c=canvas(w,h)
  CampusArt[world.places[i].id](c,w/2,h)
  return c.canvas
}
const names=canvas(2,2)
function localName(x,z,world){
  for(const [width,path,name] of world.streets){
    names.lineWidth=width
    if(names.isPointInStroke(path,x,z))return name
  }
  let nearest=78,title=world.yq?'老和山麓':x<1480?'西区林荫道':'东区林荫道'
  for(const b of world.data.buildings){
    if(!b.n||b.s==='CMAB')continue
    const d=Math.hypot(x-b.c[0],z-b.c[1])
    if(d<nearest){nearest=d;title=b.n}
  }
  if(world.yq)return title
  if(nearest>55&&x>1010&&x<1490&&z>1140&&z<1520)return '中心湖畔'
  if(nearest>49&&x>1950&&x<2195&&z>1060&&z<1575)return '启真湖畔'
  return title
}
function drawArrow(ctx,x,y,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,7);ctx.lineTo(0,4);ctx.lineTo(-7,7);ctx.closePath()
  ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle=navy;ctx.stroke()
  ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke()
  ctx.fillStyle='#fb553c';ctx.fill();ctx.restore()
}
function action(title,cmd){
  const b=document.createElement('button');b.className='primary';b.textContent=title;b.dataset.action=cmd;content.append(b)
  return b
}
function line(words,cls=''){
  const p=document.createElement('p');p.className=cls;p.textContent=words;content.append(p);return p
}
export function HUD(player,control){
  const c=$('#mini').getContext('2d'),area=$('#area'),act=$('#act')
  c.canvas.width=320;c.canvas.height=272
  c.scale(2,2)
  $('#travel i').append(sticker({kind:'bus',color:'#1389a2'}))
  document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon))
  let world,atlas,places,stamps,storageKey,found,notebook
  function restore(target,id){
    if(target.places.some(p=>p.id===id))target.stamps.add(id)
    if(target.ids.has(id)||awards.has(id))target.stroll.found.add(id)
  }
  let blocked=false
  let sound=false,hour=0,riding=false,timer,closest,focus,lastPrompt
  const count=()=>$('#count').textContent=stamps.size+'/6'
  function storageError(error){
    console.error(error)
    blocked=true
    if(win.open)line('无法同步，进度仅在本次游玩中保留。','note')
    else notify('无法同步，进度仅在本次游玩中保留。')
  }
  async function album(target){
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')])
    const id=await user?.id()
    if(!db||!id)throw new Error('此视图不支持个人存档')
    const collection=db.collection('players/'+id+(target.yq?'/yuquan':'/stamps'))
    collection.onSnapshot(snapshot=>{
      for(const doc of snapshot.docs)if(doc.data().visited===true)restore(target,doc.id)
      if(world===target)count()
    },storageError)
    return collection
  }
  function enter(){
    world=control.world
    ;({atlas,places,stamps}=world)
    storageKey=world.yq?'yq.team.stamps.v1':'zjg.team.stamps.v1'
    world.streets??=world.data.roads.filter(r=>r[3]).sort((a,b)=>b[4]-a[4]).map(([w,,r,n])=>[w+2,drawPath([r],false),n])
    const {sites,blooms}=world.stroll.album
    found=world.stroll.found
    world.ids??=new Set([...sites.map(p=>p.id),...blooms.map(p=>'petal-'+p.id)])
    // 切换校区不清空内存中的进度；浏览器禁止存储时仍能来回游玩。
    if(window.claude){
      world.album??=album(world).catch(storageError)
    }else try{
      const saved=localStorage.getItem(storageKey)
      if(saved)for(const id of saved.split(','))restore(world,id)
    }catch(e){if(e.name!=='SecurityError')throw e;blocked=true}
    count()
    $('#campusName').textContent=world.name
    $('#travel span').textContent=world.yq?'去紫金港':'去玉泉'
    $('#journal').title=world.yq?'校猫、花笺与夜游 C':'猫、花与校园巴士 C'
    notebook=journal({win,content,modal,line,control,record,notify,setHour,run,atlas,clearTrip})
    team.syncCampus()
  }
  function record(id){
    if(stamps.has(id)||found.has(id))return
    restore(world,id);count()
    if(world.album){
      world.album.then(collection=>collection?.doc(id).set({visited:true})).catch(storageError)
    }else if(!blocked){
      try{localStorage.setItem(storageKey,[...stamps,...found].join(','))}
      catch(e){if(!['SecurityError','QuotaExceededError'].includes(e.name))throw e;blocked=true}
    }
    if(blocked)notify('浏览器无法保存，进度仅在本次游玩中保留。')
  }
  function notify(words,ms=2300){
    clearTimeout(timer)
    $('#notice').textContent=words;$('#notice').hidden=false
    timer=setTimeout(()=>$('#notice').hidden=true,ms)
  }
  function modal(type,title){
    control.clear()
    win.dataset.type=type;win.querySelector('h2').textContent=title;content.replaceChildren()
    if(!win.open)win.showModal()
    win.scrollTop=0
  }
  const trip=$('#trip')
  let route=null,destination
  function chooseRoute(r,done=false){
    route=r;world.route(r);control.route(r?.path,done);destination=null
    trip.classList.remove('navigating')
    trip.title='结束路线'
    trip.hidden=!r
    if(!r)return
    const [x,z,x1,z1]=r.path
    win.close()
    control.to({x,z,yaw:Math.atan2(x-x1,z-z1)})
    notify(control.assist&&!matchMedia('(pointer:coarse)').matches?'按住 W 沿金线前进 · S 返回 · B 骑车':'跟着金色箭头走 · 按 B 骑车',2500)
  }
  trip.onclick=()=>{
    if(control.travel)notify('已停止自动寻路',1050)
    chooseRoute(null)
  }
  function setHour(i){
    hour=i;control.hour(i);icon($('nav [data-action="hour"] i'),['sun','dusk','moon'][i])
  }
  function clearTrip(){chooseRoute(null);if(riding)run('bike')}
  const raceMenu=cyclingMenu({win,content,modal,line,control,record,begin:clearTrip})
  function start(plan,byBike){
    win.close()
    chooseRoute(null)
    control.navigate(plan)
    if(byBike!==riding)run('bike')
    world.route(plan)
    trip.hidden=false
    trip.classList.add('navigating')
    trip.title='停止自动寻路'
    notify(matchMedia('(pointer:coarse)').matches?'自动寻路中 · 推动摇杆可接管':'自动寻路中 · 按 WASD 接管，B 切换骑行',2300)
  }
  function map(yaw){
    modal('map',world.name+' · 校园地图')
    $('#mapTransfer').textContent=world.yq?'去紫金港':'去玉泉'
    const t=control.travel
    const auto=t&&{name:t.name,path:[player.x,player.z,...t.path.slice(t.next)],length:t.remaining}
    openAtlas({world,content,atlas,player,team,yaw,mapAngle:control.mapAngle,places,stamps,route,onRoute:chooseRoute,auto,plan:control.plan,start,
      go(i){
        win.close()
        chooseRoute(null)
        if(!control.to(i)){notify('落点离校园较远，请在校内选点');return}
        if(typeof i==='object'&&i.name!=='地图落点')destination=i
        notify(typeof i==='number'?places[i].hint:'已到达 · '+i.name,2400)
      }
    })
  }
  const team=teamRoom({win,content,control,modal,notify,player,start,
    meet(point){
      const yaw=control.yaw()
      if(point.yq!==world.yq){
        win.close()
        control.transfer(null,{x:point.x+2.6*Math.cos(yaw),z:point.z-2.6*Math.sin(yaw),yaw,zoom:.65,name:point.name})
        return
      }
      const spot=world.land(point.x+2.6*Math.cos(yaw),point.z-2.6*Math.sin(yaw))
      if(!spot)return '附近没有可以会合的空地'
      if(control.buses.active)control.alight()
      chooseRoute(null)
      win.close()
      const [x,z]=spot
      control.to({x,z,yaw,zoom:.65})
      notify('已到 '+point.name+' 身边 · 按 P 拍合影')
    }
  })
  function transfer(here){
    travelDesk({world,player,content,modal,here,
      cycle(stop){
        const plan=control.plan({...stop,name:stop.name+'校车站'})
        if(plan.error){content.querySelector('.ticket-foot').textContent=plan.error;return}
        start(plan,true)
      },
      teleport(trip){
        win.close()
        if(trip&&riding)run('bike')
        control.transfer(trip)
      }
    })
  }
  function guide(xx,zz){
    const auto=control.travel
    if(!route&&!auto)return
    const p=(auto||route).path
    let remaining=0,dist=Infinity,tail=0
    c.beginPath();c.moveTo(((auto?player.x:p[0])-xx)/2,((auto?player.z:p[1])-zz)/2)
    for(let j=auto?auto.next:2;j<p.length;j+=2)c.lineTo((p[j]-xx)/2,(p[j+1]-zz)/2)
    c.lineWidth=4.5;c.strokeStyle='#225580';c.stroke();c.lineWidth=2.1;c.strokeStyle='#ffe452';c.stroke()
    if(auto){
      const msg=(riding?'骑行':'步行')+' → '+auto.name+'　余 '+Math.ceil(auto.remaining)+' m　×'
      if(trip.textContent!==msg)trip.textContent=msg
      trip.style.setProperty('--progress',(100-100*auto.remaining/auto.length)+'%')
      return
    }
    for(let j=p.length-2;j>0;j-=2){
      const dx=p[j-2]-p[j],dz=p[j-1]-p[j+1],l=Math.hypot(dx,dz)
      const vx=player.x-p[j],vz=player.z-p[j+1]
      const t=Math.max(0,Math.min(1,(dx*vx+dz*vz)/(l*l)))
      const d=Math.hypot(vx-dx*t,vz-dz*t)
      if(d<dist){dist=d;remaining=tail+t*l}
      tail+=l
    }
    if(remaining<(control.guided?.01:8)&&dist<9){
      notify('到达终点 · '+route.name.split(' → ')[1]);chooseRoute(null,true);return
    }
    const msg=route.name+'　'+(dist>22?'偏离 '+Math.round(dist)+' m':'余 '+Math.round(remaining)+' m')+'　×'
    if(trip.textContent!==msg)trip.textContent=msg
  }
  function book(){
    modal('book',world.name+'集章册　'+stamps.size+' / 6')
    const list=document.createElement('div');list.className='cards';content.append(list)
    places.forEach(({name,id},i)=>{
      const b=document.createElement('button')
      b.className='badge'+(stamps.has(id)?' got':'')
      b.append(art(i,world),name);b.onclick=()=>detail(i,false)
      list.append(b)
    })
    line(stamps.size===6?'六枚印章集齐了！去拍一张带有纪念印章的明信片吧。':'点开地标看线索，到达后按 F 或点屏幕提示盖章。','note')
    if(blocked)line('当前浏览器限制存储，进度仅在本次游玩中保留。','note')
    action(stamps.size===6?'拍纪念明信片':'打开地图',stamps.size===6?'photo':'map')
  }
  function detail(i,visit){
    const p=places[i],unlocked=stamps.has(p.id)
    if(visit&&!unlocked){
      record(p.id);music.fx('stamp')
    }
    modal('stamp',p.name+'　'+(visit&&!unlocked?'盖章成功':unlocked?'已盖章':'待探索'))
    const image=art(i,world);image.className='illo';content.append(image)
    const fresh=visit&&!unlocked
    line(stamps.has(p.id)?p.title:'寻找'+p.name,'stamptitle')
    line(stamps.has(p.id)?p.story:p.hint)
    if(visit){
      line(stamps.size===6?'已集齐全部印章 · 纪念明信片已解锁':world.name+'集章册　'+stamps.size+' / 6','note')
      if(blocked)line('浏览器无法保存印章，离开后进度将丢失。','note')
      if(fresh&&stamps.size===6)action('拍纪念明信片','photo')
      action('继续漫游','close')
    }else{
      action('前往'+p.name,'go').onclick=()=>{win.close();control.to(i);notify(p.hint)}
      action('返回集章册','book')
    }
  }
  function help(){
    modal('help','漫游指南')
    line('按 Y 或点左上角的校车，直接传送到另一校区的大门，也可以乘坐校际班车。地图搜「校车」可找站，靠近上车站按 F。两校区各有六枚印章。')
    if(!document.body.hasAttribute('data-offline')){
      line(window.claude?'这个试玩页的公共校园只在本机开放。另开一个窗口就能一起玩，也可以在两个窗口输入相同的六位房号。':'打开游戏自动进入公共校园，使用随机昵称。按 U 可以创建房间，复制邀请链接发给朋友。知道房号的人都可以加入。')
      line('按 U 改昵称、选性别和外套颜色，按 1 到 6 打招呼。按 M 打开地图，点「玩家」查找伙伴或跨校会合。靠近后按 P 拍合影，两人同时到达地标附近就能点亮双人足迹。')
    }
    line('按 M 打开地图，点地面、地标或搜索结果预览路线，再选「走到这里」或「骑到这里」。小鱼会沿金色箭头自动前进。按 B 切换骑行，按住 Shift 加速。按任一 WASD、方向键、Esc，推动摇杆或点击剩余距离，都能停止自动寻路。')
    line('道路吸附默认开启。靠近道路，单按 W、A、S、D 或方向键就能沿路走，松手即停。路口保持原键优先直行，换成薄荷色路标上的键可转弯。双键斜走、摇杆都能自由离开道路。按 X 开关吸附。')
    line('按 L 玩「早八冲刺」，在星星滑进黄框时按空格或点「冲刺」。在紫金港按 C 选「小摊」，收齐四件礼物可让普通骑车也带上彩虹。')
    line('按 C 打开校园奇遇。遇见一只猫、收集三种花笺，就可以在夜游点点亮星空。去六个地标盖章，还能拍一张集章纪念明信片。')
    line('在紫金港，奇遇手记里的巴士页还能乘坐小白车和求是号，按 F 下车。小地图的橙点是猫，粉点是花，紫点是夜游地，浅蓝点是巴士站，青绿方块是校际班车站。','note')
    const list=document.createElement('div');list.className='shortcuts';content.append(list)
    for(const [k,v] of [['WASD','移动'],['Shift','奔跑'],['空格','跳跃'],['B','骑车 / 下车'],['F','互动 / 盖章'],['横拖','转动视角'],['Q / E','左右旋转'],['滚轮','缩放'],['K','看建筑'],['G','全校鸟瞰'],['V','俯瞰附近'],['M','地图传送'],['J','查看集章册'],['P','拍明信片'],['T','切换时段'],['N','开关音乐'],['R','回正视角'],['Esc','关闭窗口']]){
      const s=document.createElement('span'),key=document.createElement('kbd')
      key.textContent=k;s.append(key,v);list.append(s)
    }
    line('触屏用左下角摇杆移动，滑动画面转向，双指缩放。点右下角骑车或跳跃。','note')
    line('斜 45° 漫游，Q / E 每次转 90°。横拖后松手，镜头会停在最近的斜角。用两个方向键沿斜路走，例如在南大门按 W + D 走向拱门。','note')
    line('按 K 看建筑，左右键切换，横拖环视，按回车去楼边，Esc 回原地。','note')
    line('按 M 搜索楼名或选择上课路线。开启吸附时，靠近金色箭头按住 W 前进、S 原路返回，点击剩余距离可结束路线。按 G 全校鸟瞰，拖动平移，双击地面前往。','note')
    line('按地理坐标等比例绘制平面，楼高部分估算，支路和在建区域有补绘。移动速度已加快。仅供游戏探索。','note')
    line('地图 © OpenStreetMap 贡献者 · ODbL。补充轮廓改编自 Zhang、Zhao 与 Long 的 CMAB（CC BY 4.0）。','note')
    action('切换俯瞰视角','view')
  }
  function talk(person){
    modal('talk',person.name)
    const pic=canvas(52,38);pic.canvas.className='illo';pic.canvas.style.width='132px'
    Sprites.person(pic,26,33,'down',-1,person.look,false)
    content.append(pic.canvas);line(person.words)
    action('回头见','close')
  }
  function photo(){
    music.fx('photo')
    const {shot,group}=control.picture(),w=shot.width,h=shot.height,pad=Math.round(w*.028),footer=Math.round(w*.08)
    const pic=canvas(w+pad*2,h+pad+footer)
    pic.fillStyle='#fff9e8';pic.fillRect(0,0,pic.canvas.width,pic.canvas.height)
    pic.drawImage(shot,pad,pad)
    pic.fillStyle=navy;pic.font=Math.round(w*.032)+'px Pixel';pic.textBaseline='middle'
    pic.fillText('像素浙大  /  '+area.textContent,pad,h+pad+footer/2,w*.48)
    pic.textAlign='right';pic.fillStyle=stamps.size===6?'#be4337':'#406184';pic.font=Math.round(w*.025)+'px Pixel'
    const caption=group?.length===1?team.name+'  &  '+group[0]:group?.length?world.name+'同行  ·  '+(group.length+1)+' 人':stamps.size===6?'✦ '+world.name+'全景纪念 ✦':'ZJU  ·  '+(world.yq?'YUQUAN':'ZIJINGANG')
    pic.fillText(caption,w+pad,h+pad+footer/2,w*.49)
    if(stamps.size===6){
      pic.save();pic.translate(w-pad,h-pad*1.2);pic.rotate(-.22)
      pic.strokeStyle='#c23c2e';pic.lineWidth=pad*.15;pic.strokeRect(-pad*2,-pad*2,pad*4,pad*4)
      pic.fillStyle='#c23c2e';pic.textAlign='center';pic.font=pad*1.7+'px Scroll';pic.fillText('求是',0,-pad*.82);pic.fillText('创新',0,pad*.82);pic.restore()
    }
    notebook.decorate(pic,pad,w,h)
    modal('photo',group?.length?'同行纪念明信片':'校园明信片')
    pic.canvas.id='photo';content.append(pic.canvas)
    const save=action('保存 PNG','save')
    const filename='像素浙大-'+area.textContent+'.png'
    save.onclick=async()=>{
      if(window.claude){
        const downloads=await window.claude.use('downloads')
        if(!downloads){line('此视图不支持保存照片。','note');return}
        save.disabled=true
        try{await downloads.save({filename,data:await new Promise(done=>pic.canvas.toBlob(done))})}
        catch(e){if(e.code!=='declined')line('保存失败，请检查下载权限。','note')}
        finally{save.disabled=false}
        return
      }
      const a=document.createElement('a');a.download=filename;a.href=pic.canvas.toDataURL();a.click()
    }
  }
  function run(cmd){
    if(win.open&&cmd===win.dataset.type){win.close();return}
    if(control.buses.active){
      if(cmd==='interact'){control.alight();return}
      if(cmd==='bike'||cmd==='jump'||cmd==='assist')return
    }
    switch(cmd){
      case 'transfer':transfer();break
      case 'team':team.show();break
      case 'race':raceMenu();break
      case 'journal':notebook.show();break
      case 'close':win.close();break
      case 'map':map(control.yaw());break
      case 'book':book();break
      case 'help':help();break
      case 'photo':photo();break
      case 'jump':control.jump();break
      case 'assist':
        control.toggleAssist()
        showAssist(null)
        notify(control.assist?'道路吸附开启 · 单键沿路，双键自由走':'道路吸附关闭 · 自由移动',1650)
        break
      case 'bike':
        riding=!riding;control.bike(riding);music.fx('bike')
        document.querySelectorAll('[data-action="bike"]').forEach(b=>b.classList.toggle('on',riding))
        $('#keys button span').textContent=riding?'下车':'骑车'
        notify(riding?'骑车出发！':'已下车',1250);break
      case 'music':
        sound=!sound;music.set(sound);icon($('nav [data-action="music"] i'),sound?'music':'mute')
        notify(sound?'正在播放《湖畔的下课铃》':'音乐已关闭');break
      case 'hour':
        setHour((hour+1)%3)
        notify(['晴日','日落','星夜'][hour],1200);break
      case 'view':if(win.open)win.close();control.view();break
      case 'interact':
        if(focus?.kind==='coach')transfer(focus)
        else if(focus?.kind)notebook.meet(focus,true)
        else if(focus)talk(focus)
        else if(!act.hidden&&closest!==undefined)detail(closest,true)
        break
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]')
    if(b)run(b.dataset.action)
    if(e.target===win){const r=win.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)win.close()}
  })
  const assist=$('#assist')
  function showAssist(active){
    const label=active||(control.assist?'吸附开':'吸附关')
    if(assist.lastElementChild.textContent===label)return
    assist.setAttribute('aria-pressed',String(control.assist))
    assist.lastElementChild.textContent=label
    assist.classList.toggle('active',!!active)
    assist.classList.toggle('guided',active==='循迹中')
  }
  let prevArea=''
  function update(nearby,active){
    showAssist(active)
    const px=player.x,pz=player.z
    const xx=Math.round(px-160),zz=Math.round(pz-136)
    c.fillStyle='#7eb354';c.fillRect(0,0,160,136)
    c.drawImage(atlas,xx,zz,320,272,0,0,160,136)
    guide(xx,zz)
    for(const p of places){
      c.fillStyle='#273f55';c.fillRect((p.x-xx)/2-4,(p.z-zz)/2-4,8,8)
      c.fillStyle=stamps.has(p.id)?gold:ivory;c.fillRect((p.x-xx)/2-3,(p.z-zz)/2-3,6,6)
    }
    notebook.mini(c,xx,zz)
    for(const s of world.stops){
      const x=Math.round((s.x-xx)/2),z=Math.round((s.z-zz)/2)
      c.fillStyle=navy;c.fillRect(x-4,z-4,9,9)
      c.fillStyle=s.drop?'#ccdde8':'#6affce';c.fillRect(x-3,z-3,7,7)
      c.fillStyle=navy;c.fillRect(x-2,z-2,5,2)
    }
    team.mini(c,xx,zz)
    drawArrow(c,(px-xx)/2,(pz-zz)/2,control.mapAngle)
    let best=Infinity
    places.forEach(({x,z},i)=>{
      const d=Math.hypot(player.x-x,player.z-z)
      if(d<best){best=d;closest=i}
    })
    const n=places[closest]
    let current=n.name
    if(best>49)current=localName(px,pz,world)
    if(destination&&Math.hypot(px-destination.x,pz-destination.z)<28)current=destination.name
    if(!control.buses.active&&nearby?.kind)current=nearby.kind==='coach'?stopTitle(nearby):nearby.kind==='bus'?nearby.name+'站':nearby.place
    if(current!==prevArea||area.textContent!==current){area.textContent=current;prevArea=current}
    focus=nearby
    let prompt=''
    if(nearby?.kind==='coach')prompt=nearby.drop?'查看返程站点':'乘校车 · '+nearby.name
    else if((!world.yq&&Math.abs(px-1540.6)<42&&Math.abs(pz-1924)<5.2)||best<(closest===0?8.5:closest===2?6:7)){
      focus=null;prompt=(stamps.has(n.id)?'回看 · ':'盖章 · ')+n.name
    }else if(nearby)prompt=nearby.kind?({cat:'摸摸',flower:'赏花 · ',night:'夜游 · ',bus:'乘车 · ',stall:'逛摊 · '})[nearby.kind]+nearby.name:'和'+nearby.name+'聊聊'
    if(prompt!==lastPrompt){act.hidden=!prompt;act.querySelector('span').textContent=prompt;lastPrompt=prompt}
  }
  enter()
  return {run,team,enter,get hour(){return hour},update,notify,paused:()=>win.open,cancelRoute:p=>{chooseRoute(null);destination=p}}
}
