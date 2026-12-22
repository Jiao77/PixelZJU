import * as T from 'three'
import zijingang from './map.json'
import yuquan from './yuquan.json'
import {yuquanArt} from './yuquanArt.js'
import {yuquanPlaces,yuquanFlowers} from './yuquan.js'
import {platforms,stopsFor} from './intercampus.js'
import {hillside} from './hillside.js'
import {buildLandmarks} from './landmarks.js'
import {landscape} from './landscape.js'
import {structures,voxels} from './architecture.js'
import {passage} from './teaching.js'
import {readingRooms,colonnade} from './libraries.js'
import {gardens} from './blossoms.js'
import {picnics} from './picnics.js'
import {avenues} from './avenues.js'
import {stalls} from './stalls.js'

export const places=[
  {id:'gate',name:'南大门',x:1540.6,z:1929,spawn:[1540.6,1961],hint:'从石板广场向前走，穿过南大门的拱门。',title:'初到浙大',story:'把校门框进第一张照片。再往前，到路口向西就是成均苑，向东可以去医学院。'},
  {id:'hall',name:'求是大讲堂',x:1334.8,z:1223,spawn:[1334.8,1242],hint:'走到中心湖北岸的红柱与重檐下。',title:'弦歌不辍',story:'大讲堂前一阵风，吹皱了中心湖。坐在台阶上，背后是飞檐，眼前是水。'},
  {id:'lake',name:'启真湖',x:2002,z:1276,spawn:[1990,1276],yaw:-Math.PI/2,hint:'从西教走向湖岸，留意水里的黑天鹅。',title:'湖光与羽毛',story:'黑天鹅慢慢转了个弯。它身后的那道涟漪，把对岸教学楼的倒影分成两半。'},
  {id:'library',name:'基础图书馆',x:2205,z:1025,spawn:[2209.8,1047],yaw:.215,hint:'在启真湖东侧，走近基图的南立面。',title:'靠窗的位置',story:'借一本没列在书单里的书，坐在靠湖的那一排。等你抬起头，天鹅已经游到对岸了。'},
  {id:'dining',name:'大食堂',x:1828,z:562,spawn:[1832,586],yaw:.16,hint:'沿着林荫路走到东区大食堂南面。',title:'下课铃响',story:'一起吃饭的人还在路上。先找个空位，把两份餐盘放好，等他从人群里朝你挥手。'},
  {id:'classroom',name:'东教学楼',x:2223,z:1191,spawn:[2223,1207],hint:'从东一和东二之间，走到东一楼下。',title:'最后一排',story:'课间十分钟，晚风把笔记翻到前一页。你在页角画了只小猫，它和楼下那只长得一模一样。'}
]
export function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
}
export function texture(c,pixel=false){
  const t=new T.CanvasTexture(c.canvas)
  t.colorSpace=T.SRGBColorSpace;t.magFilter=pixel?T.NearestFilter:T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4
  return t
}
let seed=816
export function rnd(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
export const pick=a=>a[Math.floor(rnd()*a.length)]
export function drawPath(coords,closed=true){
  const path=new Path2D()
  for(const r of coords){
    path.moveTo(r[0],r[1])
    for(let i=2;i<r.length;i+=2)path.lineTo(r[i],r[i+1])
    if(closed)path.closePath()
  }
  return path
}
// 逐格查找实际外轮廓，内院、河上的道路和校门拱洞均保留通行空间。
function collision(special,data,yq){
  const geo=canvas(2,2),border=drawPath(data.border),cells=new Map()
  const ground=[...data.border]
  if(yq)ground.push(...special.ground)
  const has=(p,x,z)=>geo.isPointInPath(p,x,z,'evenodd')
  function index(p,h,low=0,id=null){
    if(low===0)ground.push(...p)
    const path=drawPath(p),xs=[],zs=[]
    for(let i=0;i<p[0].length;i+=2){xs.push(p[0][i]);zs.push(p[0][i+1])}
    const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs)
    const rec={path,h,a,b,c,d,low,id}
    for(let i=a>>6;i<=b>>6;i++)for(let j=c>>6;j<=d>>6;j++){
      const key=i+j*64
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(rec)
    }
  }
  for(const b of data.buildings){
    if(yq?b.id==='w529027093':b.id==='w519369434'||passage(b))continue
    if(b.gate){
      for(const wall of b.gate.walls)index([wall],b.gate.height,0,b.id)
      index(b.p,b.h,b.gate.height,b.id)
      continue
    }
    index(b.n==='基础图书馆'?readingRooms:b.p,b.h,0,b.id)
  }
  if(!yq)for(const [x,z] of colonnade)index([[x-.94,z-.94,x+.94,z-.94,x+.94,z+.94,x-.94,z+.94]],15.6)
  for(const p of data.wet)index(p,0)
  for(const [x,z,k] of data.trees){
    const r=k*.0033
    index([[x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r]],2.5)
    const s=.0235*k
    index([[x-s,z-s,x+s,z-s,x+s,z+s,x-s,z+s]],k*.072,k*.025)
  }
  function blocked(x,z,y){
    if(special.blocked(x,z,y))return true
    const recs=cells.get((x>>6)+(z>>6)*64)
    if(recs)for(const r of recs){
      if(y<r.low||y>r.h||x<r.a||x>r.b||z<r.c||z>r.d)continue
      if(has(r.path,x,z))return true
    }
    return false
  }
  const can=(x,z)=>has(border,x,z)&&!blocked(x,z,0)
  function land(x,z){
    if(can(x,z))return [x,z]
    for(let d=1;d<140;d+=2)for(let i=0;i<36;i++){
      const a=i*2.4,px=x+d*Math.cos(a),pz=z+d*Math.sin(a)
      if(can(px,pz))return [px,pz]
    }
    return null
  }
  // 取人物脚边指向相机的射线，正好挡在前面的楼以底层轮廓显示，保留通道的完整视野。
  function foreground(x,z,yaw,pitch){
    const ids=new Set(),dx=Math.sin(yaw),dz=Math.cos(yaw),slope=Math.tan(pitch)
    for(let i=.4;i*slope<59;i+=1.25){
      const u=x+dx*i,v=z+dz*i,records=cells.get((u>>6)+(v>>6)*64)
      if(!records)continue
      for(const r of records)if(r.id&&!ids.has(r.id)&&r.h+1.4>i*slope&&has(r.path,u,v))ids.add(r.id)
    }
    return ids
  }
  return {can,blocked,land,foreground,ground}
}
function trail(scene){
  const group=new T.Group();scene.add(group)
  const mat=new T.MeshBasicMaterial({color:0x0860c5}),light=new T.MeshBasicMaterial({color:0xffed89})
  function route(r){
    for(const obj of group.children)obj.geometry.dispose()
    group.clear()
    if(!r)return
    const a=r.path,steps=[]
    let left=0
    for(let i=2;i<a.length;i+=2){
      const x=a[i-2],z=a[i-1],dx=a[i]-x,dz=a[i+1]-z,len=Math.hypot(dx,dz)
      for(;left<len;left+=4.6)steps.push([x+dx*left/len,z+dz*left/len,Math.atan2(dx,dz)])
      left-=len
    }
    const t=new T.Object3D()
    for(const [i,m] of [mat,light].entries()){
      const mesh=new T.InstancedMesh(new T.BoxGeometry(i?.22:.39,.035,i?.8:1),m,steps.length*2)
      let j=0
      for(const [x,z,angle] of steps)for(const k of [-1,1]){
        t.position.set(x+Math.cos(angle)*k*.25,.097+.035*i,z-Math.sin(angle)*k*.25)
        t.rotation.y=angle-k*.73;t.updateMatrix();mesh.setMatrixAt(j++,t.matrix)
      }
      group.add(mesh)
    }
  }
  return route
}
export function build(scene,yq=false){
  const data=yq?yuquan:zijingang
  const stops=stopsFor(yq)
  seed=816
  // 主馆西侧中轴留给草坪和铜鼎。
  if(!yq)data.trees=data.trees.filter(([x,z])=>{
    if(x>1319&&x<1355&&Math.abs(z-1072.5)<10)return false
    if(x>1990&&x<2018&&z>860&&z<897)return false
    if(x>1945&&x<1960&&z>870&&z<924)return false
    if(x>2212&&x<2238&&z>930&&z<956)return false
    return true
  })
  const {atlas,overview,drawAtlas}=landscape(scene,data,yq),batch=voxels(scene,yq)
  const special=yq?yuquanArt(scene,batch,data):buildLandmarks(scene)
  const physical=collision(special,data,yq)
  const architecture=structures(scene,batch,physical,data,yq)
  if(yq)hillside(batch,data)
  const station=platforms(scene,batch,stops,yq)
  batch.finish()
  const decor=[gardens(scene,physical,yq?yuquanFlowers:undefined)]
  if(!yq)decor.push(picnics(scene,physical),stalls(scene,physical))
  decor.push(avenues(scene,physical,data,yq,stops))
  let night=false
  return {atlas,drawAtlas,...physical,route:trail(scene),lamps:[...batch.lamps,...special.lamps],
    data,yq,places:yq?yuquanPlaces:places,name:yq?'玉泉':'紫金港',stops,
    hour(i){night=i===2;architecture.hour(i);batch.hour(i);for(const group of decor)group.hour(i)},
    update(x,z,d,full=false,foreground){
      overview(full)
      station(x,z,full)
      special.update(x,z,night,foreground)
      batch.update(x,z,d);architecture.update(x,z,d,foreground)
      for(const group of decor)group.update(x,z,d,full)
    }
  }
}
