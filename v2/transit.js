import * as T from 'three'
import data from './shuttles.json'
import {vehicle} from './vehicles.js'
import {canvas,texture} from './world.js'
import {sticker} from './keepsakes.js'

function track({name,stops,loop,path,color},id){
  const dist=[0]
  for(let i=1;i<path.length;i++)dist.push(dist[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
  const length=dist.at(-1)
  function sample(d){
    const at=loop?(d+length)%length:T.MathUtils.clamp(d,0,length)
    let i=1
    while(i<dist.length-1&&dist[i]<at)i++
    const [a,b]=path[i-1],[x,z]=path[i],k=(at-dist[i-1])/(dist[i]-dist[i-1])
    return [a+(x-a)*k,b+(z-b)*k]
  }
  function point(d){
    const [x,z]=sample(d),[a,b]=sample(Math.max(0,d-2.8)),[u,v]=sample(Math.min(length,d+2.8))
    return {x,z,angle:Math.atan2(u-a,v-b)}
  }
  const big=id===1||id===3
  return {name,color,length,path,point,loop,id,big,kind:'bus',type:big?'求是号':'小白车',
    stops:stops.map(({name,at})=>({name,at,...point(at)}))}
}
export const lines=data.map(track)

function sign(scene,s,line){
  const c=canvas(136,68)
  c.fillStyle='#1e3851';c.fillRect(0,0,136,68)
  c.fillStyle='#fff9dd';c.fillRect(4,4,128,60)
  c.fillStyle='#2265a1';c.fillRect(4,4,128,28)
  c.drawImage(sticker(line),6,6)
  c.fillStyle='white';c.font='17px Pixel';c.fillText('校园巴士',39,24)
  c.fillStyle='#162c47';c.textAlign='center';c.font='18px Pixel';c.fillText(s.name,68,55,120)
  const sign=new T.Sprite(new T.SpriteMaterial({map:texture(c),alphaTest:.6}))
  sign.position.set(s.x,3.2,s.z);sign.scale.set(4,2,1)
  const pole=new T.Mesh(new T.BoxGeometry(.18,2.4,.18),new T.MeshLambertMaterial({color:0x214862}))
  pole.position.set(s.x,1.2,s.z);scene.add(sign,pole)
  return sign
}
export function transit(scene,world){
  const stations=new Map()
  const fleet=(world.yq?[]:lines).map(line=>{
    for(const stop of line.stops){
      if(stations.has(stop.name))continue
      const {name,x,z,angle}=stop
      const [u,v]=world.land(x+4.5*Math.cos(angle),z-4.5*Math.sin(angle))
      const s={name,x:u,z:v,kind:'bus',line}
      s.pin=sign(scene,s,line);stations.set(name,s)
    }
    const model=vehicle(line.big,line.color)
    scene.add(model)
    const origin=[1,5,7,0][line.id]
    return {model,line,d:line.stops[origin].at,next:origin+1,dwell:2}
  })
  const bar=document.querySelector('#busRide'),label=bar.querySelector('span'),skip=document.querySelector('#skipStop')
  let active
  function depart(line,i){
    active=fleet[line.id];active.next=i+1;active.d=line.stops[i].at;active.dwell=1.35
    bar.hidden=false;document.body.classList.add('aboard')
    const {x,z,angle}=line.point(active.d)
    return {x,z,yaw:Math.atan2(-Math.sin(angle),-Math.cos(angle)),zoom:.59}
  }
  function dropPoint(){
    const {x,z,angle}=active.line.point(active.d)
    return {x:x+3.2*Math.cos(angle),z:z-3.2*Math.sin(angle),yaw:angle+Math.PI,zoom:.81}
  }
  function leave(){
    const p=dropPoint()
    active=null;bar.hidden=true;document.body.classList.remove('aboard')
    return p
  }
  function target(bus){return bus.next===bus.line.stops.length?bus.line.length:bus.line.stops[bus.next].at}
  function arrive(bus){
    bus.d=target(bus)
    if(bus.d>=bus.line.length&&bus.line.loop)bus.d=0
    bus.next=bus.next%bus.line.stops.length+1
    bus.dwell=bus===active?5:2.8
  }
  function skipStop(){if(active&&active.next<=(active.line.loop?active.line.stops.length:active.line.stops.length-1))arrive(active)}
  function tick(dt,pos){
    for(const bus of fleet){
      const {line,model}=bus,here=active===bus
      if(bus.dwell>0)bus.dwell=Math.max(0,bus.dwell-dt)
      else if(!line.loop&&bus.next===line.stops.length){
        if(!here){bus.next=1;bus.d=0;bus.dwell=3}
      }else{
        const left=target(bus)-bus.d
        bus.d+=dt*Math.min(here?30:13,5+left*.95)
        if(bus.d>=target(bus))arrive(bus)
      }
      const {x,z,angle}=line.point(bus.d)
      const side=line.id===2?.78:1.27
      model.position.set(x-side*Math.cos(angle),.061,z+side*Math.sin(angle))
      model.rotation.y=angle
      const distance=Math.hypot(x-pos.x,z-pos.z)
      model.visible=here||distance<120&&(!active||distance>9)
      if(!here)continue
      pos.copy(model.position)
      const end=!line.loop&&bus.next===line.stops.length
      skip.hidden=end
      const now=line.stops[bus.next-1],next=line.stops[bus.next%line.stops.length]
      const status=end?'终点 · '+now.name:bus.dwell>0?'停靠 · '+now.name:'下一站 · '+next.name+'　'+Math.ceil(target(bus)-bus.d)+' m'
      const str=line.name+'　'+status
      if(label.textContent!==str)label.textContent=str
    }
    let closest
    for(const s of stations.values()){
      const dist=Math.hypot(s.x-pos.x,s.z-pos.z)
      s.pin.visible=dist<72
      if(dist<8)closest=s
    }
    return closest
  }
  return {depart,leave,dropPoint,tick,stations,skipStop,get active(){return active}}
}
