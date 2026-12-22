import * as T from 'three'
import {token} from './tokens.js'
import {music} from './audio.js'

const $=s=>document.querySelector(s)
const tiers=['wood','bronze','silver','medal'],ranks=['完赛','铜牌','银牌','金牌']
const courses=[
  {index:2,name:'食堂出发',beats:9,pace:23},
  {index:9,name:'玉湖晨风',beats:16,pace:27},
  {index:0,name:'冲过阳明桥',beats:21,pace:30}
]
const hillCourses=[
  {index:0,name:'初入玉泉',beats:8,pace:19},
  {index:2,name:'赶到教七',beats:17,pace:24},
  {index:3,name:'穿过林荫道',beats:13,pace:22}
]
function course({index,name,beats,pace},routes){
  const {path,name:route}=routes[index]
  const legs=[]
  let length=0
  for(let i=2;i<path.length;i+=2){
    const x=path[i-2],z=path[i-1],dx=path[i]-x,dz=path[i+1]-z
    const dist=Math.hypot(dx,dz)
    legs.push({x,z,dx,dz,dist,at:length})
    length+=dist
  }
  // 按累计弧长取样，拐弯处也沿原路走。
  function point(d){
    const a=legs.find(k=>k.at+k.dist>=d)
    const t=(d-a.at)/a.dist
    return [a.x+t*a.dx,a.z+t*a.dz]
  }
  const yaw=Math.atan2(path[0]-path.at(-2),path[1]-path.at(-1))
  return {index,name,route,beats,pace,length,point,yaw,step:length/beats,id:'cycling-'+index+'-'}
}
export const awards=new Set([...courses,...hillCourses].flatMap(r=>tiers.map((_,i)=>'cycling-'+r.index+'-'+i)))

function ribbons(scene){
  const node=new T.Object3D(),mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),180)
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
  const palette=['#ff677a','#ffbe40','#fff67f','#77e7ac','#6ccaff','#bf9dff']
  const colors=palette.map(c=>new T.Color(c)),sun=new T.Color('#ffda70')
  let last
  const tail=[]
  return (dt,p,on,rainbow)=>{
    mesh.visible=false
    if(!on){last=null;tail.length=0;return}
    if(last&&Math.hypot(p.x-last.x,p.z-last.z)>8)tail.length=0
    if(last)for(const dot of tail)dot.t+=dt
    if(!last||last.distanceTo(p)>.3){
      if(last&&tail.length){
        const angle=Math.atan2(p.x-last.x,p.z-last.z)
        tail.unshift({x:p.x,y:p.y,z:p.z,t:0,angle})
      }else tail.push({x:p.x,y:p.y,z:p.z,t:0,angle:0})
      last=p.clone()
    }
    while(tail.length>27||tail.length&&tail.at(-1).t>.49)tail.pop()
    let n=0
    for(let i=1;i<tail.length;i++){
      const a=tail[i],b=tail[i-1],f=Math.min(1-a.t/.52,1-i/28),angle=b.angle
      const d=Math.hypot(a.x-b.x,a.z-b.z)
      for(let k=0;k<6;k++){
        const side=(k-2.5)*.29*f
        node.position.set((a.x+b.x)*.5+Math.cos(angle)*side,a.y+.21+.16*f,(a.z+b.z)*.5-Math.sin(angle)*side)
        node.rotation.y=angle;node.scale.set(.3*f,.07,d+.04);node.updateMatrix()
        mesh.setColorAt(n,rainbow?colors[k]:sun);mesh.setMatrixAt(n++,node.matrix)
      }
    }
    mesh.visible=n>0;mesh.count=n
    if(n){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  }
}

export function rush(scene,model,rainbow,onStop){
  const streak=ribbons(scene),wing=token('wing'),tex=new T.CanvasTexture(wing)
  tex.magFilter=T.NearestFilter;tex.colorSpace=T.SRGBColorSpace
  const star=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}))
  star.scale.set(3.5,3.5,1);star.visible=false;scene.add(star)
  const lane=$('#raceBar'),button=$('#raceHit'),score=$('#raceScore'),cue=$('#raceCue')
  $('#raceOpen i').append(token('race'))
  $('#raceCursor').append(wing)
  let state,finish
  function start(r,callback){
    finish=callback
    state={r,meters:0,next:0,combo:0,hits:0,max:0,elapsed:0,wait:1.8,boost:0,cool:0,feedback:0}
    $('#raceName').textContent=r.route
    document.body.classList.add('racing')
    cue.textContent='准备出发';button.disabled=false
    button.classList.remove('ready')
  }
  function stop(){
    state=null;star.visible=false
    document.body.classList.remove('racing')
    onStop()
  }
  function tap(){
    const s=state
    if(!s||s.wait>0||s.cool>0||s.next===s.r.beats)return
    if(Math.abs(s.next+.68-s.meters/s.r.step)<=.13){
      s.combo++;s.hits++;s.max=Math.max(s.max,s.combo);s.next++
      s.boost=1.32;s.cool=.24
      cue.textContent=s.combo>1?'连中 × '+s.combo:'接住了！'
      music.fx('jump')
    }else{
      s.combo=0;s.cool=.43;cue.textContent='早了，等星星进框'
    }
    s.feedback=.64
  }
  button.onpointerdown=e=>{e.preventDefault();tap()}
  button.onclick=e=>{if(!e.detail)tap()}
  function update(dt,t,ride){
    const s=state
    if(!s){streak(dt,model.position,ride&&rainbow(),true);return}
    const {r}=s
    if(s.wait>0)s.wait=Math.max(0,s.wait-dt)
    else{
      s.elapsed+=dt
      s.meters=Math.min(r.length,s.meters+dt*(r.pace+Math.min(1,s.boost*2)*12))
      for(const key of ['feedback','boost','cool'])s[key]=Math.max(0,s[key]-dt)
    }
    const [x,z]=r.point(s.meters),[x1,z1]=r.point(Math.min(r.length,s.meters+1.8))
    model.position.set(x,.057,z)
    if(s.meters<r.length)model.rotation.y=Math.atan2(x1-x,z1-z)
    model.userData.pose(t,s.wait===0,s.boost>0,false,true)
    const unlocked=rainbow()
    streak(dt,model.position,s.boost>0||unlocked,unlocked||s.combo>=3)
    const u=s.meters/r.step
    if(u>s.next+.81&&s.next<r.beats){
      s.combo=0;s.next++;s.feedback=.48;cue.textContent='错过啦'
    }
    const upcoming=s.next<r.beats,phase=u-s.next
    const ready=upcoming&&Math.abs(phase-.68)<=.13
    if(s.wait>0)cue.textContent='准备　'+Math.ceil(s.wait)
    else if(ready)cue.textContent='现在！'
    else if(!s.feedback)cue.textContent=upcoming?'等星星进黄框':'终点就在前面'
    button.classList.toggle('ready',ready)
    lane.style.setProperty('--pos',Math.max(0,phase)*100+'%')
    $('#raceCursor').hidden=!upcoming||phase<0
    $('#raceDistance').textContent=Math.ceil(r.length-s.meters)+' m'
    $('#raceProgress').style.width=100*s.meters/r.length+'%'
    score.textContent='★ '+s.hits+' / '+r.beats
    star.visible=upcoming&&(.68-phase)*r.step<44
    if(star.visible){
      const [u1,v1]=r.point((s.next+.68)*r.step)
      star.position.set(u1,2.28+.35*Math.sin(t*5),v1)
    }
    if(s.meters===r.length){stop();finish(s)}
  }
  return {start,stop,update,tap,get active(){return !!state}}
}

export function cyclingMenu({win,content,modal,line,control,record,begin}){
  const best=r=>tiers.findLastIndex((_,i)=>control.stroll.found.has(r.id+i))
  function choice(title,fn){
    const b=document.createElement('button')
    b.className='primary';b.textContent=title;b.onclick=fn;content.append(b)
    return b
  }
  function launch(r){
    win.close();begin()
    control.startRace(r,result)
  }
  function result({r,hits,max,elapsed}){
    const score=hits/r.beats,rank=score>=.85?3:score>=.65?2:score>=.4?1:0
    const previous=best(r)
    modal('race','骑行结束 · '+ranks[rank])
    if(previous<rank)record(r.id+rank)
    const medal=token(tiers[rank])
    medal.className='race-medal';content.append(medal)
    line(r.route+'　'+elapsed.toFixed(1)+' 秒','race-line')
    line('接住 '+hits+' / '+r.beats+' 颗星　最长连击 '+max+(previous>=0&&rank>previous?'　新纪录！':''),'race-line')
    line(rank===3?'金牌到手！下课以后，换条路线试试吧。':'接住 40% 的星星得铜牌，65% 得银牌，85% 得金牌。','note')
    choice('再骑一次',()=>launch(r))
    choice('换条路线',open)
    choice('在终点逛逛',()=>win.close())
    music.fx('stamp')
  }
  function open(){
    modal('race','早八冲刺')
    line('自行车会沿上课路线前进。等星星滑进黄框，按空格或点「冲刺」加速。连续接住三颗星就会拖出彩虹。')
    for(const [i,options] of (control.world.yq?hillCourses:courses).entries()){
      const r=course(options,control.world.routes)
      const rank=best(r),b=choice('',()=>launch(r))
      b.dataset.course=i;b.className='race-option'
      const meta=document.createElement('span')
      meta.textContent=r.name+'　·　'+r.route
      const detail=document.createElement('small')
      detail.textContent=Math.round(r.length)+' m　'+r.beats+' 颗星　'+(rank<0?'尚未挑战':'最佳 · '+ranks[rank])
      meta.append(detail);b.append(token(rank<0?'race':tiers[rank]),meta,'▶')
    }
    line('每条路线单独记录最佳奖牌。按 Esc 或点「退出」可以中途下车。','note')
  }
  return open
}
