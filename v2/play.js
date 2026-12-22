import * as T from 'three'
import {build} from './world.js'
import {avatar} from './avatar.js'
import {activity} from './life.js'
import {HUD,$} from './ui.js'
import {music} from './audio.js'
import {gallery as makeGallery} from './views.js'
import {sightline} from './obstacles.js'
import {libraryFloor} from './libraries.js'
import {adventure} from './adventure.js'
import {transit} from './transit.js'
import {rush} from './race.js'
import {steering} from './steering.js'
import {planner} from './navigation.js'
import routes from './routes.json'
import {crossing,dorm} from './intercampus.js'

// 地面两轴等长，直立边与两条地面轴在画面中的夹角均为 120°。
const quarter=Math.PI/2,isoTilt=Math.atan(1/Math.SQRT2)
const diagonal=a=>(Math.floor(a/quarter)+.5)*quarter

export function play({scene,cam,renderer,lights,el}){
  // 两校区各自保留场景和寻路索引，只挂载正在漫游的一个。角色、联机和输入始终共用。
  const campuses=new Map()
  let world,protect,life,stroll,buses,roads,places,changing=false
  function load(yq){
    if(!campuses.has(yq)){
      const group=new T.Group()
      const next=build(group,yq)
      next.group=group
      next.protect=sightline(group,renderer.getContext().getContextAttributes().antialias)
      next.life=activity(group,next)
      next.stroll=adventure(group,next)
      next.buses=transit(group,next)
      next.roads=steering(next.data.roads)
      next.stamps=new Set()
      if(yq){
        next.findPath=planner(next.data.roads,next)
        next.routes=[[0,1],[1,2],[dorm,5],[3,4]].map(([a,b])=>{
          const start=a===dorm?dorm:next.places[a],end=next.places[b]
          const route=next.findPath(start,end)
          if(route.error)throw new Error(start.name+' → '+end.name+' '+route.error)
          route.name=start.name+' → '+end.name
          return route
        })
      }else next.routes=routes
      campuses.set(yq,next)
    }
    if(world)scene.remove(world.group)
    world=campuses.get(yq)
    ;({protect,life,stroll,buses,roads,places}=world)
    scene.add(world.group)
    document.body.dataset.campus=yq?'yuquan':'zijingang'
    el.setAttribute('aria-label','像素浙大，'+world.name+'校园漫游')
  }
  load(new URLSearchParams(location.search).get('campus')==='yuquan')
  const model=new T.Group()
  function dress(look,gender,color){
    for(const child of model.children)child.traverse(obj=>obj.geometry?.dispose())
    model.clear()
    const body=avatar(look,gender,color)
    model.add(body)
    model.userData.pose=body.userData.pose
  }
  // 衣柜和游戏共用一次 WebGL 上下文，预览只在切换造型时渲染。
  function portrait(canvas,look,gender,color){
    const {width:w,height:h}=canvas,stage=new T.Scene()
    const body=avatar(look,gender,color),key=new T.DirectionalLight(0xfff7ed,2.2)
    key.position.set(-3,5,4)
    stage.add(body,key,new T.HemisphereLight(0xfffaff,0xefe1f6,2.06))
    const camera=new T.OrthographicCamera(-1.12,1.12,1.4,-1.4,.1,20)
    camera.position.set(2.2,2.48,6);camera.lookAt(0,1.18,0)
    const target=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace,samples:4})
    const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h)
    renderer.setRenderTarget(target)
    renderer.setClearColor(0,0)
    renderer.render(stage,camera)
    renderer.readRenderTargetPixels(target,0,0,w,h,new Uint8Array(image.data.buffer))
    renderer.setRenderTarget(null)
    renderer.setClearColor(0,1)
    target.dispose()
    body.traverse(obj=>obj.geometry?.dispose())
    // WebGL 从左下角读取，画布从左上角显示。
    ctx.putImageData(image,0,0)
  }
  dress(0)
  model.scale.multiplyScalar(1.12);scene.add(model)
  const pos=model.position
  const race=rush(scene,model,()=>stroll.rainbow,restoreView)
  $('#raceExit').onclick=()=>{race.stop();clear();render(0)}
  const keys=new Set(),fingers=new Map(),joy=$('#joy'),knob=joy.firstElementChild
  let travel=null
  let assist=true,following=false,arrived=false
  function release(){
    roads.reset();following=false;arrived=false
  }
  function route(path,done){
    travel=null
    arrived=done&&roads.gold
    following=false
    roads.route(path)
  }
  let yaw=quarter/2,goal=yaw,home=yaw,heading=0,originX=0,originZ=0
  let zoom=1,startZoom=1,ride=false,overhead=false,vy=0,alt=0,jx=0,jy=0
  const cap=T.MathUtils.clamp
  const floor=(x,z)=>world.yq?.057:Math.abs(x-1334.85)<9.75&&z>=1219.6&&z<1223.8?Math.min(2.29,.057+(1223.8-z)*.56):libraryFloor(x,z)
  const can=(x,z)=>world.can(x,z)
  const skycam=new T.OrthographicCamera(-1,1,1,-1,1,5900)
  let flight=null
  const tilt=isoTilt,bearing=-quarter/2,co=Math.cos(bearing),sn=Math.sin(bearing)
  function shift(u,v){const f=v/Math.sin(tilt);return [u*co+f*sn,-u*sn+f*co]}
  function fly(active){
    if(active&&buses.active)alight()
    flight=!active?null:world.yq?{x:1320,z:1120,width:Math.max(1740,1070*cam.aspect),dirty:true}:{x:1556.625,z:1236.375,width:Math.max(2600,1550*cam.aspect),dirty:true}
    document.body.classList.toggle('flying',active)
    $('#fly span').textContent=active?'返回漫游':'全校鸟瞰'
    clear()
  }
  $('#fly').onclick=()=>{fly(!flight);render(0)}
  window.addEventListener('resize',()=>{if(flight)flight.dirty=true})
  function pan(dx,dy){
    const [x,z]=shift(dx,dy)
    flight.x=cap(flight.x+x,168,2570)
    flight.z=cap(flight.z+z,170,2040)
    flight.dirty=true
  }
  function magnify(k,x=innerWidth/2,y=innerHeight/2){
    if(gallery.open){gallery.magnify(k);return}
    if(!flight){zoom=cap(zoom*k,overhead?.3:.4,overhead?4:3);return}
    const width=flight.width
    flight.width=cap(width*k,155,Math.max(2900,1800*cam.aspect))
    const f=(width-flight.width)/innerWidth
    pan((x-innerWidth/2)*f,(y-innerHeight/2)*f)
  }
  function aerial(){
    protect(null)
    const {x,z,width}=flight,half=width/2
    Object.assign(skycam,{left:-half,right:half,top:half/cam.aspect,bottom:-half/cam.aspect})
    skycam.updateProjectionMatrix()
    skycam.position.set(x+3100*Math.cos(tilt)*sn,3100*Math.sin(tilt),z+3100*Math.cos(tilt)*co)
    skycam.rotation.set(-tilt,bearing,0,'YXZ')
    const d=Math.max(240,Math.hypot(half,half/cam.aspect)*.8)
    world.update(x,z,d,true);lights.update(x,z,d)
    $('#area').textContent='全校鸟瞰'
    renderer.render(scene,skycam)
    flight.dirty=false
  }
  function reset(){
    release()
    if(flight)fly(false)
    if(gallery.open)gallery.close()
    zoom=startZoom;overhead=false;yaw=goal=home
  }
  // 换乘时只留第一次出发前的漫游镜头。人物的位置由终点或下车点决定。
  let savedView=null
  function saveView(){
    savedView??={yaw,goal,zoom,overhead,home,startZoom,originX,originZ,heading,facing:model.rotation.y}
  }
  function restoreView(){
    model.rotation.y=savedView.facing
    ;({yaw,goal,zoom,overhead,home,startZoom,originX,originZ,heading}=savedView)
    savedView=null
  }
  function to(i,boarding=false){
    const p=typeof i==='number'?places[i]:i
    const target=world.land(...(p.spawn||[p.x,p.z]))
    if(!target)return false
    if(travel)hud.cancelRoute()
    if(!boarding&&buses.active){buses.leave();savedView=null}
    model.visible=!buses.active
    const [x,z]=target
    heading=p.yaw??0
    // 从车尾一侧沿路看向站牌，给车身和候车亭之间的乘客留出空隙。
    home=p.kind==='coach'?heading-.24:diagonal(heading)
    // 道路两侧都能看到前进方向时，选不被高楼挡住的一侧。
    const other=home+(heading<home?-quarter:quarter)
    if(Math.abs(other-heading)<Math.PI/3&&world.foreground(x,z,home,isoTilt).size&&!world.foreground(x,z,other,isoTilt).size)home=other
    originX=x;originZ=z
    startZoom=p.zoom??(i===0?1.49:i===2?.67:.99)
    reset()
    pos.set(x,floor(x,z),z);model.rotation.y=Math.PI+heading;alt=0;vy=0
    return true
  }
  function jump(){
    if(alt===0&&vy===0){vy=7.4;music.fx('jump')}
  }
  function alight(){
    if(!buses.active)return
    clear();to(buses.leave());restoreView();render(0)
  }
  function startRace(r,result){
    if(buses.active)alight()
    saveView()
    const [x,z]=r.point(0)
    to({x,z,yaw:r.yaw,zoom:.91})
    race.start(r,result)
    render(0)
  }
  $('#alight').onclick=alight
  $('#skipStop').onclick=()=>buses.skipStop()
  function clear(){
    release()
    if(goal!==home)goal=diagonal(goal)
    keys.clear();fingers.clear();jx=0;jy=0;knob.style.transform=''
  }
  function picture(){return {shot:el,group:render(0,true)}}
  function plan(target){
    world.findPath??=planner(world.data.roads,world)
    let from=pos
    if(buses.active){
      const point=buses.dropPoint()
      const [x,z]=world.land(point.x,point.z)
      from={x,z}
    }
    return world.findPath(from,typeof target==='number'?places[target]:target)
  }
  function navigate(path){
    if(buses.active)alight()
    if(flight)fly(false)
    if(gallery.open)gallery.close()
    clear()
    travel={...path,next:2,remaining:path.length}
  }
  function interrupt(){
    hud.cancelRoute()
    hud.notify('已停止自动寻路',1050)
  }
  function advance(distance){
    const {path,name}=travel
    while(distance>0){
      const i=travel.next,x=path[i]-pos.x,z=path[i+1]-pos.z,d=Math.hypot(x,z)
      const step=Math.min(d,distance,.35)
      const u=d<=step?path[i]:pos.x+x*step/d,v=d<=step?path[i+1]:pos.z+z*step/d
      if(!can(u,v)){
        hud.cancelRoute()
        hud.notify('前方无法通行，已停下。请重新选点。')
        return
      }
      pos.x=u;pos.z=v
      distance-=step;travel.remaining-=step
      if(step===d)travel.next+=2
      if(travel.next>=path.length){
        hud.cancelRoute({name,x:u,z:v})
        hud.notify('已到达 · '+name)
        return
      }
    }
  }
  function view(){if(flight)fly(false);if(gallery.open)gallery.close();overhead=!overhead;zoom=overhead?1:startZoom}
  function hour(i){
    if(i!==2)stroll.celebrate(null)
    lights.setHour(i);life.lamps.visible=i===2;world.hour(i)
    render(0)
  }
  async function transfer(trip,mate){
    if(changing)return
    changing=true
    clear()
    if(buses.active)alight()
    if(flight)fly(false)
    if(gallery.open)gallery.close()
    hud.cancelRoute()
    stroll.celebrate(null)
    if(trip){
      saveView()
      to(trip.from)
      render(0)
    }
    try{
      await crossing(world,trip)
      load(!world.yq)
      hud.enter()
      const target=mate||trip?.to||0
      if(!to(target))throw new Error('目标校区没有可用落点')
      if(trip)restoreView()
      hour(hud.hour)
      $('#journey').hidden=true
      hud.notify(mate?'已前往'+world.name+' · '+mate.name+'附近':trip?'到站 · '+world.name+' '+trip.to.name:'欢迎来到'+world.name+'校区',2300)
    }catch(error){
      $('#journey').textContent='校区加载失败，请刷新页面重试。'
      throw error
    }
    changing=false
  }
  const hud=HUD(pos,{
    get world(){return world},transfer,
    // 模型默认朝 +Z（南），地图箭尖默认朝北，画布的正角度为顺时针。
    get mapAngle(){return Math.PI-(buses.active?buses.active.model:model).rotation.y},
    scene,dress,portrait,
    pose(){
      const idle=hud.paused()||flight||gallery.open||document.hidden
      return {x:pos.x,y:pos.y,z:pos.z,yaw:model.rotation.y,yq:world.yq,
        moving:!idle&&(!!travel||race.active||!!buses.active||!!(jx||jy||down('KeyW','ArrowUp')||down('KeyA','ArrowLeft')||down('KeyS','ArrowDown')||down('KeyD','ArrowRight'))),
        sprint:!!down('ShiftLeft','ShiftRight'),air:alt>0,ride:ride||race.active,bus:!!buses.active}
    },
    plan,navigate,get travel(){return travel},
    route,get assist(){return assist},get guided(){return roads.gold},toggleAssist(){assist=!assist;release()},
    get stroll(){return stroll},get buses(){return buses},startRace,alight,board(line,i){clear();saveView();to(buses.depart(line,i),true);render(0)},
    jump,clear,bike:on=>{ride=on;render(0)},view:()=>{view();render(0)},
    hour,to:i=>{const ok=to(i);if(ok)render(0);return ok},yaw:()=>yaw,picture
  })
  const gallery=makeGallery({scene,renderer,current:()=>world,lights,clear,onVisit:p=>{hud.cancelRoute(p);to(p);render(0)}})
  to(0)
  const cmds={KeyY:'transfer',KeyU:'team',KeyX:'assist',KeyB:'bike',KeyM:'map',KeyP:'photo',KeyJ:'book',KeyC:'journal',KeyL:'race',KeyF:'interact',KeyN:'music',KeyT:'hour',KeyH:'help',KeyV:'view',Space:'jump'}
  window.addEventListener('keydown',e=>{
    if(changing||e.metaKey||e.altKey||e.ctrlKey||e.isComposing||e.target.matches('input,select,textarea'))return
    const k=e.code
    if(race.active){
      e.preventDefault()
      if(e.repeat)return
      if(k==='Escape')$('#raceExit').click()
      if(k==='Space')race.tap()
      if(k==='KeyN')hud.run('music')
      return
    }
    if(hud.paused()){
      if(!e.repeat&&(cmds[k]===$('#window').dataset.type||['KeyC','KeyF','KeyH','KeyP'].includes(k)))$('#window').close()
      return
    }
    if(k.startsWith('Arrow')||k==='Space')e.preventDefault()
    if(e.repeat)return
    if(travel&&(['KeyW','KeyA','KeyS','KeyD','Escape'].includes(k)||k.startsWith('Arrow')))interrupt()
    if(!flight&&k==='KeyK'){if(buses.active)alight();gallery.open?gallery.close():gallery.show(0);return}
    if(gallery.open){
      if(k==='Escape')gallery.close()
      if(k==='ArrowLeft'||k==='KeyA')gallery.next(-1)
      if(k==='ArrowRight'||k==='KeyD')gallery.next(1)
      if(k==='Enter'&&!e.target.matches('a,button')){e.preventDefault();gallery.visit()}
      if(['KeyP','KeyT','KeyN','KeyH'].includes(k))hud.run(cmds[k])
      return
    }
    if(k==='KeyG'||flight&&k==='Escape'){fly(!flight);render(0);return}
    if(!flight&&/^Digit[1-6]$/.test(k)){hud.team.say(+k.at(-1)-1);return}
    if(flight&&k==='KeyU')return
    if(!flight&&(k==='KeyQ'||k==='KeyE')){
      goal=diagonal(goal)+(k==='KeyQ'?quarter:-quarter)
      return
    }
    if(flight&&['Space','KeyF','KeyB','KeyC','KeyL','KeyX'].includes(k))return
    keys.add(k)
    if(cmds[k])hud.run(cmds[k])
    if(k==='KeyR')reset()
  })
  window.addEventListener('keyup',e=>{
    keys.delete(e.code)
    if(e.code==='KeyW'||e.code==='ArrowUp')arrived=false
  })
  window.addEventListener('blur',clear)
  window.addEventListener('visibilitychange',clear)
  let stick
  function steer(e){
    const b=joy.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=Math.max(34,Math.hypot(x,y))
    knob.style.transform='translate('+x/d*34+'px,'+y/d*34+'px)'
    // 屏幕纵向距离经过俯角压缩，摇杆要反投影才会和画面里的道路对齐。
    const v=y/Math.sin(overhead?.86:isoTilt)
    const factor=Math.hypot(x,y)/(d*Math.max(1,Math.hypot(x,v)))
    jx=x*factor;jy=v*factor
    if(travel&&Math.hypot(jx,jy)>.062)interrupt()
  }
  joy.onpointerdown=e=>{stick=e.pointerId;joy.setPointerCapture(stick);steer(e)}
  joy.onpointermove=e=>{if(e.pointerId===stick)steer(e)}
  joy.onlostpointercapture=()=>{stick=undefined;jx=0;jy=0;knob.style.transform=''}
  el.onpointerdown=e=>{
    if(e.button!==0)return
    el.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,[e.clientX,e.clientY]);el.style.cursor='grabbing'
  }
  el.onlostpointercapture=e=>{
    fingers.delete(e.pointerId)
    if(!fingers.size){
      if(goal!==home)goal=diagonal(goal)
      el.style.cursor='grab'
    }
  }
  el.ondblclick=e=>{
    if(!flight)return
    const k=flight.width/innerWidth
    const [dx,dz]=shift((e.clientX-innerWidth/2)*k,(e.clientY-innerHeight/2)*k)
    const x=flight.x+dx,z=flight.z+dz
    if(!to({x,z}))hud.notify('请在校内双击落点')
    else{hud.cancelRoute();render(0)}
  }
  el.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return
    const [x,y]=fingers.get(e.pointerId)
    if(fingers.size===1){
      if(flight)pan((x-e.clientX)*flight.width/innerWidth,(y-e.clientY)*flight.width/innerWidth)
      else if(gallery.open)gallery.rotate(e.clientX-x)
      else yaw=goal=yaw+(e.clientX-x)*.008
    }else{
      const [a,b]=[...fingers.entries()].find(([id])=>id!==e.pointerId)[1]
      magnify(Math.hypot(a-x,b-y)/Math.max(1,Math.hypot(a-e.clientX,b-e.clientY)),(a+x)/2,(b+y)/2)
    }
    fingers.set(e.pointerId,[e.clientX,e.clientY])
  }
  el.onwheel=e=>{e.preventDefault();magnify(Math.exp(e.deltaY*.0014),e.clientX,e.clientY)}
  function camera(){
    const a=overhead?.86:isoTilt
    const h=zoom*(overhead?150:cap(32/cam.aspect,46,86)),w=h*cam.aspect
    // 初到目的地时朝入口多留一些画面，走出广场后平滑回到人物居中。
    const dist=Math.hypot(pos.x-originX,pos.z-originZ)
    const centered=overhead||buses.active||race.active
    const bias=centered?0:Math.min(w*.34,h*.35)*Math.sin(yaw-heading)*(1-T.MathUtils.smoothstep(dist,1,34))
    const bottom=centered?-.46:-.29
    Object.assign(cam,{left:bias-w/2,right:bias+w/2,top:(1+bottom)*h,bottom:bottom*h})
    cam.updateProjectionMatrix()
    const reach=340*Math.cos(a)
    cam.position.set(pos.x+reach*Math.sin(yaw),floor(pos.x,pos.z)+340*Math.sin(a),pos.z+reach*Math.cos(yaw))
    cam.rotation.set(-a,yaw,0,'YXZ')
    protect(buses.active?null:cam,el,a,alt,ride||race.active)
    const range=Math.max(24,Math.max(h,w*.67)*.78)
    lights.update(pos.x,pos.z,range)
    world.update(pos.x,pos.z,range,false,world.foreground(pos.x,pos.z,yaw,a))
  }
  function down(a,b){return keys.has(a)||keys.has(b)?1:0}
  function move(dt,t){
    yaw=T.MathUtils.damp(yaw,goal,15,dt)
    if(Math.abs(goal-yaw)<.001)yaw=goal
    if(buses.active||race.active)return
    const right=down('KeyD','ArrowRight'),left=down('KeyA','ArrowLeft'),back=down('KeyS','ArrowDown'),up=down('KeyW','ArrowUp')
    const dx=right-left+jx,dz=back-up+jy
    const single=assist&&right+left+back+up===1&&stick===undefined&&yaw===goal
    if(!single||!up)arrived=false
    const len=arrived?0:Math.hypot(dx,dz),sprint=!!down('ShiftLeft','ShiftRight')||Math.hypot(jx,jy)>.89
    if(!single&&(len>.062||yaw!==goal))release()
    if(len<=.062)following=false
    const speed=(ride?(sprint?39:24):sprint?16:8.6)*dt/Math.max(1,len)
    const x=pos.x,z=pos.z
    if(travel)advance(speed)
    else if(len>.062&&dt>0){
      const steps=Math.ceil(speed/.38),step=speed/steps
      const vx=(dx*Math.cos(yaw)+dz*Math.sin(yaw))*step,vz=(dz*Math.cos(yaw)-dx*Math.sin(yaw))*step
      for(let i=0;i<steps;i++){
        const p=single&&roads.step(pos,dx,dz,yaw,step)
        if(p&&can(p.x,p.z)){
          pos.x=p.x;pos.z=p.z;following=true
        }else{
          release()
          if(can(pos.x+vx,pos.z))pos.x+=vx
          if(can(pos.x,pos.z+vz))pos.z+=vz
        }
      }
    }
    if(x!==pos.x||z!==pos.z)model.rotation.y=Math.atan2(pos.x-x,pos.z-z)
    if(vy!==0||alt>0){
      vy-=17.8*dt;alt+=vy*dt
      if(alt<=0){alt=0;vy=0}
    }
    pos.y=floor(pos.x,pos.z)+alt
    model.userData.pose(t,!!travel||len>.062,sprint,alt>0,ride)
  }
  const options=[...document.querySelectorAll('#turns kbd')],anchor=new T.Vector3()
  function showTurns(){
    const branches=roads.turns(pos)
    options.forEach((label,i)=>{
      const point=branches[i]
      label.hidden=!point||!can(point.x,point.z)
      if(label.hidden)return
      anchor.set(point.x,floor(point.x,point.z)+.3,point.z).project(cam)
      label.textContent=point.key
      label.style.left=(1+anchor.x)*50+'%'
      label.style.top=(1-anchor.y)*50+'%'
    })
  }
  let last=performance.now(),t=0
  function render(dt,photo=false){
    if(gallery.open){protect(null);gallery.render(!dt);return}
    if(flight){
      const dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),dy=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
      if(dx||dy)pan(dx*dt*flight.width*.5,dy*dt*flight.width*.5)
      if(!dt||flight.dirty)aerial()
      return
    }
    t+=dt
    move(dt,t)
    race.update(dt,t,ride)
    const station=buses.tick(dt,pos),nearby=life.tick(t,pos,dt)
    const event=stroll.tick(t,dt,pos,yaw,buses.active||race.active,photo)
    camera()
    const group=hud.team.update(t,dt,cam,pos,photo&&!buses.active?yaw:undefined)
    const coach=world.stops.find(s=>Math.hypot(pos.x-s.x,pos.z-s.z)<9)
    hud.update(coach||event||nearby||station,following?(roads.gold?'循迹中':'沿路中'):null)
    // 只在明信片这一帧面向镜头，不能把拍照姿势同步回房间。
    const facing=model.rotation.y
    if(group?.length&&!ride)model.rotation.y=yaw
    renderer.render(scene,cam)
    model.rotation.y=facing
    showTurns()
    return group
  }
  function frame(now){
    requestAnimationFrame(frame)
    const dt=cap((now-last)/1000,0,.09)
    last=now
    if(changing||hud.paused())return
    render(dt)
  }
  frame(last)
  $('#wait').remove()
  hud.team.begin()
}
