import * as T from 'three'
import {canvas,drawPath} from './world.js'
import {flowers} from './blossoms.js'
import {lines} from './transit.js'

// 先把地物、路肩和已有地面摆件投到同一张一米网格上，再沿路试放。
function survey(scene,data,yq,stops){
  const w=2700,h=2220,c=canvas(w,h)
  c.lineCap=c.lineJoin='round'
  c.fillRect(0,0,w,h)
  const boundary=drawPath(data.border)
  c.globalCompositeOperation='destination-out';c.fill(boundary,'evenodd')
  c.globalCompositeOperation='source-over';c.lineWidth=17;c.stroke(boundary)
  function reserve(p,margin){
    const path=drawPath(p)
    c.fill(path,'evenodd');c.lineWidth=margin*2;c.stroke(path)
  }
  for(const b of data.buildings)reserve(b.p,2.3)
  for(const p of data.ponds)reserve(p,2)
  for(const [,p] of [...data.planned,...data.sports])reserve(p,.7)
  for(const [width,k,p] of data.roads){
    c.lineWidth=width+[1,1.7,2.8][k];c.stroke(drawPath([p],false))
  }
  function space(x,z,r){c.fillRect(x-r,z-r,2*r,2*r)}
  for(const [x,z,k] of data.trees)space(x,z,.021*k+.48)
  for(const s of stops)space(s.x,s.z,10)
  if(yq){
    space(1614,1375,27);space(1353,1279,18)
  }else{
    for(const f of flowers)space(f.x-f.depth*Math.sin(f.yaw),f.z-f.depth*Math.cos(f.yaw),14)
    for(const line of lines)for(const s of line.stops)space(s.x,s.z,8)
    for(const [x,z,r] of [[1540,1943,49],[1334,1229,22],[2001,1276,23],[2206,1028,20],
      [1833,572,27],[2222,1197,27],[1840,1177,27],[2005,876,24],[1349,1072,17],[2220,950,20],
      [1491,1962,12],[561,1474,12],[2122,1384,12],[1289,1210,12],
      [1215,1495,12],[1983,1470,12],[1802,716,12]])space(x,z,r)
  }
  // 路灯、野餐小景、草丛的底座是使用世界坐标的实例方块。
  for(const m of scene.children){
    if(!m.isInstancedMesh||m.geometry.type!=='BoxGeometry')continue
    const a=m.instanceMatrix.array
    for(let j=0;j<m.count*16;j+=16){
      if(a[j+13]>3||a[j+12]<1)continue
      const r=Math.max(Math.abs(a[j])+Math.abs(a[j+8]),Math.abs(a[j+2])+Math.abs(a[j+10]))
      if(a[j+5]>4&&r<.35)space(a[j+12],a[j+14],2.8)
      else if(a[j+13]<=1.3&&r<8)space(a[j+12],a[j+14],r*.5+.65)
    }
  }
  const mask=c.getImageData(0,0,w,h).data
  // 沿道路切线检查摆件两端，在弯道、街角和桥头也保留净空。
  return (x,z,dx,dz,r)=>{
    for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
      const u=x+dx*i*r/4-dz*j*.92,v=z+dz*i*r/4+dx*j*.92
      if(mask[4*((u|0)+(v|0)*w)+3]>108)return false
    }
    return true
  }
}

export function avenues(scene,world,data,yq,stops){
  const fits=survey(scene,data,yq,stops),cells=new Map(),batches=[]
  let seed=503
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const navy=0x214460,ink=0x2b3845,blue=0x1965bc,white=0xfff4d4,gold=0xffb93a
  const wood=0xb35b31,oak=0xe6954a,green=0x3e904b
  const colors=[[0xe84568,0xff91ad,0xffddd9],[0x5569d5,0x8298ff,0xc6e5ff],
    [0xe77d2e,0xffc433,0xfffbc2],[0x934fba,0xcb8bea,0xffd9ff]]
  let x,z,yaw,cs,sn,cell,petals
  function box(u,y,v,w,h,d,c,rot=0,lit=false){
    cell[lit?1:0].push([x+u*cs+v*sn,y,z+v*cs-u*sn,w,h,d,c,yaw,rot])
  }
  function sprig(u,y,v,k){
    box(u,y+.19*k,v,.72*k,.48*k,.7*k,green)
    box(u+.1*k,y+.35*k,v+.04*k,.9*k,.32*k,.54*k,0x89c54b)
    box(u,y+.62*k,v,.56*k,.42*k,.56*k,petals[0])
    box(u+.11*k,y+.78*k,v+.07*k,.54*k,.33*k,.47*k,petals[1])
    box(u-.11*k,y+.94*k,v+.02*k,.26*k,.16*k,.32*k,petals[2])
  }
  function flowersBox(u,count){
    const w=count*.77+.23
    box(u,.38,0,w,.69,1.05,wood)
    box(u,.21,0,w+.07,.11,1.1,oak)
    box(u,.68,0,w+.14,.15,1.19,0xffdb9e)
    box(u,.78,0,w-.12,.14,.94,green)
    for(let j=0;j<count;j++)sprig(u+.77*(j-(count-1)/2),.79,j%2?.13:-.13,.72+rnd()*.38)
  }
  function bench(){
    for(const s of [-1,1]){
      const u=1.22*s
      box(u,.37,0,.15,.73,.88,ink)
      box(u,.91,-.42,.14,1.21,.16,ink)
      box(u,.91,.31,.13,.45,.13,ink)
      box(u,1.1,0,.15,.12,.87,navy)
    }
    for(let j=-1;j<=1;j++)box(0,.7,j*.33,3.24,.12,.29,j?oak:0xc67533)
    for(const j of [0,1])box(0,1.06+j*.32,-.4,3.24,.27,.13,j?oak:0xcc7439)
    flowersBox(2.68,2)
  }
  function banner(){
    const u=-.86
    box(u,2.6,0,.18,5.2,.18,ink)
    box(u,.4,0,.49,.8,.49,navy)
    box(u,.85,0,.35,.15,.35,gold)
    box(u,5.08,0,.82,.16,.82,navy)
    box(u,5.47,0,.56,.64,.56,white,0,true)
    box(u,5.89,0,.91,.21,.91,ink)
    box(u,6.09,0,.53,.2,.53,blue)
    box(u,6.31,0,.18,.23,.18,gold)
    box(.13,4.61,0,2.34,.12,.12,navy)
    box(.22,3.23,0,1.58,2.65,.1,blue)
    box(.22,2.05,0,1.59,.18,.12,gold)
    // 旗面两侧各排一层像素，背面看过去字母也朝正向。
    for(const s of [-1,1]){
      box(.22,3.44+.54*s,0,1,.22,.14,white)
      for(let j=-1;j<=1;j++)box(.22+s*j*.21,3.44+j*.24,s*.063,.32,.28,.025,white)
    }
    box(.22,2.51,0,1.08,.13,.14,0x76d9ff)
    sprig(.04,.03,.15,.96)
    sprig(.88,.03,.02,1.27)
  }
  function waymark(){
    box(0,1.85,0,.21,3.7,.21,wood)
    box(0,3.79,0,.46,.31,.46,white,0,true)
    for(const s of [-1,1]){
      const y=2.68+s*.43,c=s>0?0x148f8a:blue
      box(.17*s,y,.16,2.45,.71,.18,c)
      box(1.5*s,y,.16,.29,.4,.19,c)
      box(.48*s,y,.165,1.27,.12,.21,white)
      for(const j of [-1,1])box(.98*s,y+j*.12,.17,.45,.11,.22,white,-s*j*.69)
      box(-.63*s,y,.17,.31,.32,.21,gold)
    }
    sprig(-.52,0,0,1.16);sprig(.48,0,.13,.84)
  }
  function bikes(){
    box(0,.18,-.45,5,.19,.18,0x657383)
    for(const s of [-1,1]){
      const u=s*1.24,c=pick([0x309be0,0xff583b,0x00b399,gold])
      for(const t of [-1,1]){
        const v=u+t*.63
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4
          box(v+.425*Math.cos(a),.49+.425*Math.sin(a),0,.106,.37,.12,ink,a)
        }
        box(v,.49,0,.19,.19,.21,0xe4e8df)
        box(v,.42,-.23,.1,.57,.12,0x718194)
      }
      box(u-.34,.51,0,.67,.107,.15,c)
      box(u-.38,.83,0,.11,.86,.15,c,-.64)
      box(u-.14,.88,0,.12,.91,.15,c,.34)
      box(u+.23,.78,0,.13,.76,.14,c,-.75)
      box(u+.56,.99,0,.11,1.11,.13,c,.15)
      box(u-.29,1.3,0,.54,.15,.31,ink)
      box(u+.49,1.52,0,.14,.11,.67,ink)
      box(u+.83,1.31,0,.47,.36,.55,0x73838b)
      box(u+.83,1.51,0,.53,.08,.61,0xc2dfde)
    }
  }
  function hydrangea(){
    for(let j=0;j<5;j++)sprig((j-2)*.94,0,j%2?.16:-.12,1.1+.64*rnd())
  }
  const occupied=new Set()
  const themes=[banner,hydrangea,bench,waymark,()=>flowersBox(0,5),bikes]
  const rhythm=[0,4,1,2,4,3,1,5,0,2,4,1]
  // 两侧错开半个间隔，主干道保留旗幡节奏，小路以花箱和休息点为主。
  for(const kind of [2,1,0])for(const [width,k,p,,bridge] of data.roads){
    if(k!==kind||bridge||width<2.5)continue
    const spacing=[60,21,16][k],phase=Math.floor(rnd()*12)
    let t=4+rnd()*8,n=phase
    for(let j=2;j<p.length;j+=2){
      const vx=p[j]-p[j-2],vz=p[j+1]-p[j-1],len=Math.hypot(vx,vz)
      if(len<.001)continue
      const dx=vx/len,dz=vz/len
      for(;t<len;t+=spacing*.5,n++){
        const side=n%2?1:-1
        let type=rhythm[(n+phase)%rhythm.length]
        if(!k&&type===0)type=1
        const r=[1.66,2.74,3.71,1.78,2.22,2.62][type]
        for(const shift of [0,-.55,1.32]){
          const off=side*(.5*width+[2.47,2.85,3.38][k]+shift)
          x=p[j-2]+t*dx-dz*off;z=p[j-1]+t*dz+dx*off
          if(!fits(x,z,dx,dz,r))continue
          const index=(x/4|0)+1024*(z/4|0)
          if(occupied.has(index)||!world.can(x,z))continue
          for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)occupied.add(index+a+b*1024)
          const key=(x>>7)+32*(z>>7)
          if(!cells.has(key))cells.set(key,[[],[]])
          cell=cells.get(key)
          yaw=Math.atan2(-dz,dx)+(side===1?Math.PI:0)
          cs=Math.cos(yaw);sn=Math.sin(yaw)
          petals=colors[(phase+Math.floor(n/4))%4]
          themes[type]()
          break
        }
      }
      t-=len
    }
  }
  const cube=new T.BoxGeometry(),unit=new T.Object3D(),tone=new T.Color()
  const paint=new T.MeshLambertMaterial(),lamp=new T.MeshLambertMaterial({emissive:0xffbe52,emissiveIntensity:0})
  for(const buckets of cells.values())buckets.forEach((list,i)=>{
    if(!list.length)return
    const mesh=new T.InstancedMesh(cube,i?lamp:paint,list.length)
    list.forEach(([x,y,z,w,h,d,c,a,b],j)=>{
      unit.position.set(x,y,z);unit.scale.set(w,h,d);unit.rotation.set(0,a,b,'YXZ')
      unit.updateMatrix();mesh.setMatrixAt(j,unit.matrix);mesh.setColorAt(j,tone.set(c))
    })
    mesh.receiveShadow=!i
    mesh.computeBoundingSphere()
    scene.add(mesh)
    batches.push(mesh)
  })
  cells.clear()
  function update(x,z,d,full){
    for(const mesh of batches){
      const {center,radius}=mesh.boundingSphere
      const dist=(center.x-x)**2+(center.z-z)**2
      mesh.visible=!full&&d<204&&dist<(radius+1.95*d+10)**2
      mesh.castShadow=mesh.visible&&mesh.material===paint&&d<84
    }
  }
  return {update,hour(i){lamp.emissiveIntensity=[0,.4,1.2][i]}}
}
