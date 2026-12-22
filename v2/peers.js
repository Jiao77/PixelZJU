import * as T from 'three'
import {avatar} from './avatar.js'

// 与 avatar 的八种外套同色。
export const colors=['#2476ed','#fd605d','#15a997','#ffa018','#b280fc','#3577b9','#ff85a1','#88bf56']
export const coat=p=>p.color||colors[p.look]
const navy='#1d3751',cream='#fff8da'

// 名牌和短句合成一张透明贴图，随场景一起拍进明信片。
function badge(name,color,speech){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  const font='30px Pixel,sans-serif'
  c.font=font
  const width=s=>Math.ceil(c.measureText(s).width/4)*2
  const tag=width(name)+29,bubble=speech?width(speech)+20:0
  const w=Math.max(tag,bubble),top=speech?33:0,h=top+29
  canvas.width=w*2;canvas.height=h*2
  c.scale(2,2);c.font='15px Pixel,sans-serif';c.textBaseline='middle'
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function panel(x,y,w,h,color){
    rect(x+2,y,w-4,h,color);rect(x,y+2,w,h-4,color)
  }
  const x=Math.floor((w-tag)/2)
  panel(x,top,tag,23,navy)
  rect(x+6,top+7,9,9,color);rect(x+7,top+8,3,2,cream)
  for(let j=0;j<3;j++)rect(w/2-5+j*2,top+23+j*2,10-j*4,2,navy)
  c.fillStyle=cream;c.fillText(name,x+20,top+12)
  if(speech){
    const left=Math.floor((w-bubble)/2)
    panel(left,0,bubble,28,navy);panel(left+2,2,bubble-4,24,cream)
    rect(w/2-5,28,10,2,navy);rect(w/2-3,30,6,2,navy);rect(w/2-3,26,6,3,cream)
    c.fillStyle=navy;c.fillText(speech,left+10,14)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.LinearFilter
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}))
  sprite.center.set(.5,0);sprite.renderOrder=1000
  return {sprite,w,h,name,speech}
}

function removeBadge(p){
  if(!p.tag)return
  const {sprite}=p.tag
  sprite.removeFromParent()
  sprite.material.map.dispose()
  sprite.material.dispose()
  p.tag=null
}

function release(p){
  removeBadge(p)
  if(!p.model)return
  // 每个部件的几何体独有，材质由所有角色共用。
  p.model.removeFromParent()
  p.model.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
  p.model=null
}

export function classmates(scene){
  const members=new Map(),point=new T.Vector3()
  const origin=new T.Vector3()
  let nearby=[],dirty=false
  function sync(peers){
    dirty=true
    const ids=new Set(peers.map(a=>a.id))
    for(const [id,p] of members)if(!ids.has(id)){
      release(p);members.delete(id)
    }
    for(const a of peers){
      let p=members.get(a.id)
      if(!p){
        p={at:new T.Vector3().copy(a),from:new T.Vector3().copy(a),elapsed:.25,yaw:a.yaw}
        members.set(a.id,p)
      }else if(p.peer.x!==a.x||p.peer.y!==a.y||p.peer.z!==a.z){
        // 只有本人的坐标变化才开始新一段插值，别人的网络包不会让他停下来。
        p.from.copy(p.at)
        p.elapsed=p.at.distanceToSquared(a)>256?.25:0
      }
      if(p.peer&&(p.peer.look!==a.look||p.peer.gender!==a.gender||p.peer.color!==a.color))release(p)
      if(p.seq!==a.seq||!a.emote&&p.words){
        p.seq=a.seq
        p.words=Array.from(a.emote).slice(0,12).join('')
        p.ttl=4
      }
      p.peer=a
    }
    if(!members.size)nearby=[]
  }

  function select(pos){
    // 只有新批次到达或自己走出一段距离时才重新择近，静止同学无需每帧排序。
    origin.copy(pos);dirty=false
    const next=[...members.values()]
    if(next.length>=10){
      for(const p of next)p.dist=pos.distanceToSquared(p.peer)
      next.sort((a,b)=>a.dist-b.dist)
      if(next.length>20)next.length=20
    }
    for(const p of nearby)if(!next.includes(p))release(p)
    nearby=next
  }

  function update(t,dt,cam,pos,photoYaw){
    if(!members.size)return
    if(dirty||members.size>=10&&origin.distanceToSquared(pos)>16)select(pos)
    const crowded=nearby.length>=10
    const group=photoYaw===undefined?null:[]
    cam.updateMatrixWorld()
    const {innerWidth:w,innerHeight:h}=window
    const unit=(cam.top-cam.bottom)/h
    const axis=cam.matrixWorld.elements,blend=1-Math.exp(-dt*15)
    const placed=[pos],labels=[]
    for(const p of nearby){
      const a=p.peer
      p.ttl-=dt
      // 每秒四帧的远端坐标之间匀速走完，长距离传送则直接就位。
      p.elapsed=Math.min(.25,p.elapsed+dt)
      p.at.lerpVectors(p.from,a,p.elapsed*4)
      const delta=a.yaw-p.yaw
      p.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*blend
      const d=p.at.distanceToSquared(pos)
      if(p.tag)p.tag.sprite.visible=false
      if(p.model)p.model.visible=false
      if(d>105*105)continue
      point.copy(p.at)
      if(!a.bus){
        if(!p.model){
          p.model=avatar(a.look,a.gender,a.color)
          p.model.scale.setScalar(1.12)
          scene.add(p.model)
        }
        // 人多时沿镜头横轴排成几行，避免一排站进远处建筑。地图始终使用真实坐标。
        let dx=0,dy=0
        for(let i=1;placed.some(q=>q.distanceToSquared(point)<1.3);i++){
          const col=crowded?i%5:i,row=crowded?Math.floor(i/5):0
          dx=Math.ceil(col/2)*(col%2?1.5:-1.5)
          dy=Math.ceil(row/2)*(row%2?3.5:-3.5)
          point.set(p.at.x+axis[0]*dx+axis[2]*dy,p.at.y,p.at.z+axis[2]*dx-axis[0]*dy)
        }
        p.offset=T.MathUtils.lerp(p.offset??dx,dx,blend)
        p.row=T.MathUtils.lerp(p.row??dy,dy,blend)
        point.set(p.at.x+axis[0]*p.offset+axis[2]*p.row,p.at.y,p.at.z+axis[2]*p.offset-axis[0]*p.row)
        p.model.visible=true
        p.model.position.copy(point);placed.push(p.model.position)
        p.model.rotation.y=group&&d<100&&!a.ride?photoYaw:p.yaw
        p.model.userData.pose(t+a.look*.47,a.moving||p.elapsed<.25,a.sprint,a.air,a.ride)
      }
      if(d>65*65)continue
      point.y+=a.bus?4.8:a.ride?3.8:3.5
      point.project(cam)
      if(Math.abs(point.x)>1||Math.abs(point.y)>1)continue
      if(group&&!a.bus&&d<100)group.push(a.name)
      if(crowded&&labels.length>=6)continue
      const words=p.ttl>0?p.words:'',name=a.name+(a.bus?' · 乘车中':'')
      if(!p.tag||p.tag.name!==name||p.tag.speech!==words){
        removeBadge(p)
        p.tag=badge(name,coat(a),words)
        scene.add(p.tag.sprite)
      }
      const {sprite,w:width,h:height}=p.tag
      const x=T.MathUtils.clamp(Math.round((1+point.x)*w/2),width/2+3,w-width/2-3)
      let y=Math.round((1-point.y)*h/2)-3
      const anchor=y
      // 用屏幕像素排版。正交相机缩放时保持字号不变，邻近名牌向上叠放。
      for(const box of labels)if(Math.abs(box.x-x)<(box.width+width)/2+3&&y>box.top-3&&y-height<box.y+3)y=box.top-3
      if(crowded&&(y<height+3||anchor-y>86))continue
      y=Math.max(y,height+3)
      labels.push({x,y,width,top:y-height})
      labels.sort((a,b)=>b.y-a.y)
      sprite.scale.set(unit*width,unit*height,1)
      sprite.position.set(x*2/w-1,1-y*2/h,point.z).unproject(cam)
      sprite.visible=true
    }
    return group
  }

  function mini(ctx,xx,zz){
    if(!members.size)return
    ctx.save()
    const dots=[{x:80,y:68,r:14}]
    const occupied=(x,y)=>dots.some(q=>Math.hypot(x-q.x,y-q.y)<q.r)
    // 人群只标小色点，近处少量大图钉继续按原方位避让。
    if(members.size>=10)for(const {peer} of members.values()){
      const x=Math.round((peer.x-xx)/2),y=Math.round((peer.z-zz)/2)
      if(x<0||x>=160||y<0||y>=136)continue
      ctx.fillStyle=navy;ctx.fillRect(x-2,y-2,5,5)
      ctx.fillStyle=coat(peer);ctx.fillRect(x-1,y-1,3,3)
    }
    const entries=members.size>=10?nearby:members.values()
    for(const {at,peer} of entries){
      if(members.size>=10&&dots.length>6)break
      const u=Math.round((at.x-xx)/2),v=Math.round((at.z-zz)/2)
      let x=u,y=v
      if(x<0||x>=160||y<0||y>=136)continue
      // 标记重叠时沿原方位寻找空位，用引线指回实际位置。
      if(occupied(u,v)){
        const near=Math.hypot(u-80,v-68)<14,a=Math.atan2(v-68,u-80)
        for(const step of [0,1,-1,2,-2,3,-3,4]){
          const angle=a+step*Math.PI/4
          x=(near?80:u)+Math.round(15*Math.cos(angle));y=(near?68:v)+Math.round(15*Math.sin(angle))
          if(x>=5&&x<=155&&y>=5&&y<=131&&!occupied(x,y))break
        }
        ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(x,y)
        ctx.lineWidth=1.5;ctx.strokeStyle=navy;ctx.stroke()
      }
      dots.push({x,y,r:10})
      ctx.fillStyle=navy;ctx.fillRect(x-5,y-3,11,7);ctx.fillRect(x-3,y-5,7,11)
      ctx.fillStyle=cream;ctx.fillRect(x-3,y-3,7,7)
      ctx.fillStyle=coat(peer);ctx.fillRect(x-2,y-2,5,5)
    }
    ctx.restore()
  }
  return {sync,update,mini,clear:()=>sync([])}
}
