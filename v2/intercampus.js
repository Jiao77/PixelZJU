import * as T from 'three'
import {canvas,texture} from './world.js'
import {vehicle} from './vehicles.js'
import {sticker} from './keepsakes.js'
import {music} from './audio.js'

// 站号取自浙大智慧交通。乘客在路肩落脚，车辆沿相邻车道放置。
function stop(id,name,x,z,angle,offset,alias=[]){
  return {id,name,x,z,angle,offset,alias,kind:'coach',yaw:angle+Math.PI,zoom:.49}
}
export const outbound=[
  stop(1001,'生活区',1464.5,585,.16,5,['云峰西侧','紫云']),
  stop(54243,'北教学区',966,778,-1.116,5.1,['段永平教学楼','北教']),
  stop(32324,'理工组团',719,1479,.476,5.3,['海纳苑']),
  stop(9310,'人文社科组团',1413,1751,1.584,4.3,['成均苑']),
  stop(1007,'风雨操场',2306,919,1.555,4.3,['蒙民伟楼'])
]
export const inbound=[
  stop(1107,'风雨操场',2269,856,-1.413,4.6),
  stop(9210,'人文社科组团',1298,1738,-1.562,4.2),
  stop(233,'理工组团',701,1378,-2.946,5.1),
  stop(23423,'段永平教学楼',1008,772,2.026,4.8,['北教学区']),
  stop(1101,'东生活区',1701.8,532,-2.974,4.3)
].map(s=>({...s,drop:true}))
export const dorm=stop(2001,'四舍南侧',1512,842,-2.96,4.6,['4舍南侧','四舍','玉泉'])
export const stopsFor=yq=>yq?[dorm]:[...outbound,...inbound]
export const stopTitle=s=>s.name+' · '+(s.drop?'下车点':'校车站')

function board(text,bg,fg,w,h){
  const c=canvas(576,128)
  c.scale(2,2)
  c.fillStyle=bg;c.fillRect(0,0,288,64)
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold 37px system-ui,sans-serif'
  c.fillText(text,144,34,264)
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(c)}))
}
export function platforms(scene,{box},stops,yq){
  const boards=stops.map(s=>{
    const {x,z,angle:a,offset}=s,cs=Math.cos(a),sn=Math.sin(a)
    const local=(u,y,v,w,h,d,col)=>box(x+cs*u+sn*v,y,z-sn*u+cs*v,w,h,d,col,a)
    const blue='#125194',cream='#fff6d3',ink='#1b3855'
    const sign=new T.Group()
    scene.add(sign)
    sign.position.set(x,0,z);sign.rotation.y=a
    const c=canvas(592,232)
    c.scale(2,2)
    c.fillStyle=ink;c.fillRect(0,0,296,116)
    c.fillStyle=cream;c.fillRect(5,5,286,106)
    c.fillStyle=s.drop?'#506985':blue;c.fillRect(5,5,286,49)
    c.drawImage(sticker({kind:'bus',color:'#19b59c'}),17,7,44,41)
    c.fillStyle='white';c.textAlign='center';c.font='bold 27px system-ui,sans-serif'
    c.fillText(s.drop?'校车 · 下车点':'校车 → '+(yq?'紫金港':'玉泉'),170,40)
    c.fillStyle=ink;c.font='bold 35px system-ui,sans-serif';c.fillText(s.name,148,96,266)
    const sprite=new T.Sprite(new T.SpriteMaterial({map:texture(c)}))
    sprite.position.set(-.7,5.2,3.6);sprite.scale.set(5.4,2.12,1)
    sign.add(sprite)
    local(-.7,2.1,3.6,.15,4.2,.15,ink)
    local(-.7,.25,3.6,.42,.5,.42,'#536b81')
    if(!s.drop){
      // 候车亭外沿、木椅和指示灯都在等候点后方。
      local(-1.93,.067,-.65,3.88,.132,6.1,'#e7d6b0')
      local(-2.55,3.06,-.65,2.92,.23,6.46,ink)
      local(-2.55,3.24,-.65,2.78,.18,6.36,blue)
      for(let i=-3;i<=3;i++)local(-2.55,3.37,-.65+i*.87,2.6,.09,.79,i%2?'#58abbf':'#79c7ce')
      for(const v of [-3.38,2.08]){
        local(-3.4,1.5,v,.19,3,.19,ink)
        local(-2.53,2.87,v,2.64,.19,.19,cream)
      }
      for(const v of [-2.43,.7])local(-2.91,.36,v,.64,.57,.19,ink)
      for(const u of [-3.21,-2.92,-2.63])local(u,.72,-.85,.26,.14,4,'#c67943')
      local(-3.33,1.11,-.85,.12,.39,4,'#e6a654')
      const coach=vehicle(true,'#2caaa9',true)
      coach.scale.set(1.17,1.17,1.51)
      coach.position.set(offset,.065,-.7)
      const target=board(yq?'紫金港':'玉 泉',ink,'#ffde6d',1.45,.28)
      target.position.set(0,2.46,3.36)
      coach.add(target)
      for(const k of [-1,1]){
        const label=board('浙江大学',cream,blue,1.9,.4)
        label.rotation.y=k*Math.PI/2;label.position.set(k*1.096,.75,0)
        coach.add(label)
      }
      sign.add(coach)
    }
    return {s,sign,sprite}
  })
  return (x,z,full)=>{
    for(const {s,sign,sprite} of boards){
      const r=Math.hypot(x-s.x,z-s.z)
      sign.visible=!full&&r<200
      sprite.visible=r<66
    }
  }
}

// 车票上的像素窗景。过场继续使用同一幅图，车身与沿途景物分层。
function panorama(ride){
  const c=canvas(300,66)
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
  const cream='#fff6d6',ink='#20344c'
  r(0,0,300,66,'#88d6e7')
  for(const [x,y] of [[-5,12],[90,8],[155,17],[247,7]]){
    r(x,y+4,36,4,cream);r(x+7,y+1,20,5,cream);r(x+13,y-2,9,6,cream)
  }
  for(let x=0;x<300;x+=3){
    r(x,24+6*Math.sin(x*.064)+4*Math.cos(x*.147),3,28,'#6bb3ae')
    r(x,32+6*Math.sin(x*.05)+3*Math.cos(x*.107),3,22,'#358985')
  }
  for(const [x,y,w] of [[-3,26,52],[199,25,33],[230,18,22],[253,25,38]]){
    r(x,y,w,29,'#cc7657');r(x,y,w,3,'#fff0c1');r(x-1,y-2,w+2,2,'#3e5972')
    for(let u=4;u<w-2;u+=5)for(let v=y+5;v<45;v+=7){
      r(x+u,v,3,5,'#ffe7ab');r(x+u,v,2,4,'#40627c')
    }
  }
  for(const x of [3,13,29,43,57,72,89,108,123,164,183,202,213,234,260,281,296]){
    const y=26+Math.floor(7*Math.sin(x*7))
    r(x,36,3,17,'#754c40');r(x-6,y+4,15,13,'#246458')
    r(x-8,y+3,17,10,'#46974f');r(x-5,y,12,7,'#99c851');r(x-3,y-2,7,4,'#c4de62')
  }
  r(0,49,300,17,'#45627c');r(0,48,300,3,cream);r(0,51,300,2,'#9baba5')
  for(let x=0;x<300;x+=24)r(x,60,12,2,cream)
  const scene=document.createElement('div')
  scene.className='coach-scene'+(ride?' rolling':'')
  const bus=canvas(56,26)
  const b=(x,y,w,h,col)=>{bus.fillStyle=col;bus.fillRect(x,y,w,h)}
  b(2,2,50,20,ink);b(0,5,54,15,ink);b(3,1,46,3,ink);b(8,0,19,2,ink)
  b(2,5,50,14,cream);b(4,3,45,4,cream);b(2,15,50,4,'#2a7bc4')
  for(let x=4;x<46;x+=6){
    b(x,5,5,9,ink);b(x+1,6,4,6,'#66adc4');b(x+1,6,2,2,'#d5ffff')
  }
  b(46,5,6,9,ink);b(48,7,4,5,'#5bb0cd');b(50,16,3,2,'#ffda42')
  b(4,16,23,1,'#73e5dd')
  for(const x of [11,42]){
    b(x-4,18,8,6,ink);b(x-3,17,6,8,ink);b(x-2,19,4,4,'#bde5ea');b(x-1,20,2,2,'#668196')
  }
  scene.append(c.canvas,bus.canvas)
  return scene
}

export function travelDesk({world,player,content,modal,teleport,cycle,here}){
  const {yq}=world,other=yq?'紫金港':'玉泉'
  modal('transfer','校区旅行')
  const add=(tag,cls,text)=>{
    const el=document.createElement(tag)
    el.className=cls;el.textContent=text;content.append(el)
    return el
  }
  const list=yq?inbound:outbound
  const distance=s=>Math.hypot(player.x-s.x,player.z-s.z)
  let selected=world.returnStation??0
  if(!yq){
    const nearest=outbound.reduce((a,b)=>distance(a)<distance(b)?a:b)
    selected=outbound.indexOf(here&&!here.drop?here:nearest)
  }
  const direct=add('button','direct','直接传送至'+other+' · '+(yq?'南大门':'正门')+'　›')
  direct.onclick=()=>teleport()
  const ticket=add('section','ticket','')
  ticket.append(panorama(false))
  const head=add('div','ticket-head','')
  head.innerHTML='<strong>'+world.name+' → '+other+'</strong><span>研究生 1 号</span>'
  const sub=add('div','ticket-note','')
  const pick=add('div','ticket-stops','')
  const buttons=add('div','ticket-actions','')
  const go=add('button','to-stop','')
  const board=add('button','take-coach','')
  buttons.append(go,board)
  const hint=add('div','ticket-foot','')
  ticket.append(head,sub,pick,buttons,hint)
  for(const [i,s] of list.entries()){
    const btn=document.createElement('button')
    const name=s.name+(s.id===1001?'（云峰西侧）':s.id===54243?'（段永平教学楼）':'')
    btn.textContent=name
    btn.onclick=()=>{
      selected=i
      // 在玉泉先骑到四舍的玩家，到站后仍然选中出发时指定的下车点。
      if(yq)world.returnStation=i
      update()
    }
    pick.append(btn)
  }
  function update(){
    const from=yq?dorm:list[selected],to=yq?list[selected]:dorm
    const near=distance(from)<9
    sub.textContent=yq?'四舍南侧上车，选择紫金港下车点':'选择紫金港上车站，抵达玉泉四舍南侧'
    ;[...pick.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===selected))
    go.hidden=near
    go.textContent='骑到车站'
    go.onclick=()=>cycle(from)
    board.textContent=near?'上车去'+other:'到站乘校车'
    board.onclick=()=>teleport({from,to})
    hint.textContent=(here?.drop?'这里仅下车。':'')+(near?'已在'+from.name+'站。':'可先骑到站牌旁按 F，也可直接到站乘车。')
  }
  update()
  add('small','transport-note','按浙大班车站点改编。返程下车点为游戏选取，班车随到随发。')
}

export async function crossing(world,trip){
  const panel=document.querySelector('#journey')
  const other=world.yq?'紫金港':'玉泉'
  const caption=document.createElement('strong')
  caption.textContent=trip?trip.from.name+' → '+trip.to.name:'正在走进'+other+'…'
  panel.replaceChildren(caption)
  if(trip){
    music.fx('bike')
    panel.prepend(panorama(true))
  }
  panel.hidden=false
  if(trip&&!matchMedia('(prefers-reduced-motion: reduce)').matches)await panel.querySelector('canvas:last-child').getAnimations()[0].finished
  else await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
}
