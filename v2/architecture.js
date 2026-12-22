import * as T from 'three'
import {customYuquan} from './yuquanArt.js'
import {rooftop} from './roofs.js'
import {masonry} from './masonry.js'
import {teaching,passage} from './teaching.js'
import {crescent} from './crescent.js'
import {libraries,skylight,readingRooms} from './libraries.js'
import {shores} from './shores.js'
import {canvas,texture,rnd,pick,drawPath} from './world.js'

const palette=[
  ['#f5d2a4','#cd996e','#ffecbd','#365775','#77b1c6','#8794a0'],
  ['#d78a63','#a7533c','#ffe2ad','#435574','#8cc5ce','#785456'],
  ['#e5dfc6','#b0b5ac','#fff3ca','#24516c','#81bfd1','#657e88'],
  ['#99c6cc','#537484','#dbe3d7','#275471','#88c9d7','#678790'],
  ['#c16449','#813e39','#edb381','#403c51','#88aeb5','#414f59'],
  ['#93b6a9','#607e77','#cfd4b6','#507873','#94c2b2','#79958b']
]
function style(b){
  if(b.n.includes('在建'))return 5
  if(/主图书馆|古籍图书馆|成章楼|北.教学楼|海纳苑|开物苑/.test(b.n))return 4
  if(/体育馆|气膜|游泳|剧场|医学|基础图书馆|月牙|图书信息|报告厅|蒙民伟|风雨操场|亚运/.test(b.n)||b.type==='greenhouse')return 3
  if(/舍|幢|公寓|学园/.test(b.n))return b.c[0]<1450?1:2
  if(/教学楼|食堂|餐厅/.test(b.n))return 0
  return b.c[0]<1400?1:b.c[1]>1580?2:0
}
function facade(i){
  const [wall,shadow,frame,deep,glass]=palette[i],c=canvas(128,128),lit=canvas(128,128)
  const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
  rect(0,0,128,128,wall)
  for(let y=0;y<128;y+=4)for(let x=(y%8?-4:0);x<128;x+=9){
    c.globalAlpha=.07+rnd()*.16;rect(x,y,8,3,pick([shadow,frame]))
  }
  c.globalAlpha=1
  rect(0,0,128,7,shadow);rect(0,2,128,3,frame)
  rect(0,113,128,15,shadow);rect(0,115,128,8,frame);rect(0,123,128,3,wall)
  for(const j of [0,1]){
    const x=j*64+(i===3?2:9),y=18,w=i===3?60:46,h=i===3?86:69
    rect(x-3,y-3,w+6,h+6,frame);rect(x-2,y-2,w+4,h+4,shadow)
    rect(x,y,w,h,deep);rect(x+2,y+6,w-4,h-9,glass)
    rect(x+2,y+h-20,w-4,17,'#5f91a3')
    for(let q=0;q<5;q++)rect(x+3+q*4,y+38-q*5,8,6,'#b5e2df')
    lit.fillStyle='#ffc45a';lit.fillRect(x+2,y+6,w-4,h-9)
    lit.fillStyle='#ffe191';lit.fillRect(x+3,y+9,w-6,h-24)
    for(const b of [c,lit]){
      b.fillStyle=b===c?deep:'#000';b.fillRect(x+w/2-1,y,3,h);b.fillRect(x,y+18,w,3)
    }
    rect(x-5,y+h+3,w+10,5,shadow);rect(x-5,y+h,w+10,4,frame)
    if(i===1||i===2){
      rect(x-3,y+h-18,w+6,2,deep)
      for(let a=x-3;a<=x+w+3;a+=6)rect(a,y+h-18,1,18,deep)
      rect(x-4,y+h+1,w+8,8,wall);rect(x-4,y+h+9,w+8,2,deep)
    }
  }
  if(i===4||i===0){rect(0,0,6,128,shadow);rect(0,0,4,128,frame)}
  if(i===5)for(let j=0;j<128;j+=8){rect(j,0,2,128,shadow);rect(0,j,128,2,shadow)}
  const map=texture(c),emissiveMap=texture(lit)
  for(const tex of [map,emissiveMap])tex.wrapS=tex.wrapT=T.RepeatWrapping
  return new T.MeshLambertMaterial({map,emissiveMap,emissive:0xffcb82,emissiveIntensity:0,side:T.DoubleSide})
}
// 每一立面按边长分窗。屋顶直接对含内院的多边形剖分，保证楼与楼之间的夹道可见。
function shell(b,kind,bottom){
  const xyz=[],normal=[],uv=[],index=[],g=new T.BufferGeometry()
  const h=b.h,levels=Math.max(1,Math.min(b.f,Math.round((h-bottom)/2.7)))
  const rings=b.p.map(r=>{
    const v=[]
    for(let i=0;i<r.length;i+=2)v.push(new T.Vector2(r[i],r[i+1]))
    return v
  })
  const triangles=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))
  let front,score=-Infinity
  for(const [j,ring] of rings.entries()){
    const reverse=(T.ShapeUtils.isClockWise(ring)!==(j===0))
    if(reverse)ring.reverse()
    for(let i=0;i<ring.length;i++){
      const a=ring[i],v=ring[(i+1)%ring.length],length=a.distanceTo(v)
      if(length<.02)continue
      const nx=(a.y-v.y)/length,nz=(v.x-a.x)/length
      const count=Math.max(1,Math.round(length/(kind===3?4.2:5.55))),start=xyz.length/3
      xyz.push(a.x,bottom,a.y,v.x,bottom,v.y,v.x,h,v.y,a.x,h,a.y)
      uv.push(0,0,count,0,count,levels,0,levels)
      for(let j=0;j<4;j++)normal.push(nx,0,nz)
      index.push(start,start+1,start+2,start,start+2,start+3)
      const x=(a.x+v.x)/2,z=(a.y+v.y)/2
      const facing=(b.go[0]-x)*nx+(b.go[1]-z)*nz
      const val=Math.min(length,22)-.26*Math.hypot(x-b.go[0],z-b.go[1])+nz*5
      if(j===0&&facing>0&&length>=7&&val>score){
        score=val;front={x,z,nx,nz,angle:Math.atan2(nx,nz),length}
      }
    }
    if(reverse)ring.reverse()
  }
  g.addGroup(0,index.length,0)
  const start=xyz.length/3,offset=index.length
  for(const v of rings.flat()){xyz.push(v.x,h,v.y);normal.push(0,1,0);uv.push(v.x/12,v.y/12)}
  for(const [a,v,c] of triangles)index.push(start+a,start+c,start+v)
  g.addGroup(offset,index.length-offset,1)
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeBoundingSphere()
  return {g,front}
}
function roof(i){
  const c=canvas(96,96)
  c.fillStyle=palette[i][5];c.fillRect(0,0,96,96)
  for(let y=0;y<96;y+=8){
    c.fillStyle='#00000018';c.fillRect(0,y,96,1)
    c.fillStyle='#ffffff14';c.fillRect(0,y+2,96,1)
  }
  const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
function label(scene,b,f,box){
  const {x,z,angle,nx,nz,length}=f
  const name=b.n.replace('紫金港校区','').replace(/（.*?）/g,'').slice(0,15)
    .replace(/([东西北])(\d)教学楼/,(_,d,j)=>d+'〇一二三四五六七八'[j]+'教学楼')
  const w=Math.min(length-.6,Math.max(6,1.45*name.length+1.8)),h=Math.min(2,w/(name.length+.55)*1.39)
  const c=canvas(Math.round(w/h*80),80),cw=c.canvas.width
  c.fillStyle='#2a4352';c.fillRect(0,0,cw,80);c.strokeStyle='#ecbd71';c.lineWidth=3;c.strokeRect(4,4,cw-8,72)
  c.font='bold 53px sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff2bc';c.fillText(name,cw/2,42,cw-14)
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:texture(c),emissive:'#423224'}))
  m.position.set(x+nx*.48,4.48+h/2,z+nz*.48);m.rotation.y=angle;m.receiveShadow=true;scene.add(m)
  const door=Math.min(w,6.4)
  const local=(u,y,d,width,ht,depth,color)=>box(x+u*nz+d*nx,y,z-u*nx+d*nz,width,ht,depth,color,angle)
  local(0,2,.15,door,4,.42,'#35495b');local(0,1.9,.4,door-.4,3.6,.18,'#587d8c')
  for(let i=-2;i<=2;i++)local(i*(door-.3)/4,1.9,.53,.14,3.7,.12,'#e5d9c3')
  local(0,3.3,.53,door-.2,.12,.1,'#dbc9b3')
  local(0,4.1,1.01,w+1,.39,2.48,'#614d47');local(0,4.34,1.03,w+1.2,.16,2.55,'#f8d698')
  return m
}
export function structures(scene,batch,physical,data,yq){
  const craft=masonry()
  const unique=new Map([['月牙楼',crescent],['基础图书馆',libraries],['图书信息C楼',libraries],['主图书馆',libraries],['临水报告厅',shores],['小剧场A座',shores],['小剧场B座',shores]])
  const facades=palette.map((_,i)=>facade(i)),roofs=palette.map((_,i)=>roof(i))
  const list=[],box=batch.box,geo=canvas(2,2)
  for(const b of data.buildings){
    if(yq?customYuquan(b):b.id==='w519369434'||b.id==='w529029530')continue
    const builder=passage(b)||/^([东西]\d.*教学楼|西1辅楼)$/.test(b.n)?teaching:unique.get(b.n)
    if(builder){
      const mesh=craft.make(b,builder)
      scene.add(mesh)
      const entry={x:b.c[0],z:b.c[1],r:140,mesh,id:b.id}
      if(!passage(b)){
        entry.base=craft.make(b,(b,{slab})=>slab(b.n==='基础图书馆'?readingRooms:b.p,0,.48,'#737e82','#b0b7b2'))
        scene.add(entry.base)
      }
      if(b.n==='基础图书馆'){
        entry.cap=craft.make(b,skylight)
        mesh.add(entry.cap)
      }
      list.push(entry)
      continue
    }
    const bottom=b.gate?b.gate.height+.18:0
    const kind=yq&&/教学大楼|教学楼/.test(b.n)?1:style(b),{g,front}=shell(b,kind,bottom),mesh=new T.Mesh(g,[facades[kind],roofs[kind]])
    mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
    const [x,z]=b.c
    // 普通楼的门、屋檐和设备跟随各自的楼体切换，避免让遮挡人物的屋顶悬在半空。
    let sign
    mesh.add(craft.make(b,(_,tools)=>{
      if(b.gate){
        const {walls,height}=b.gate
        for(const wall of walls)tools.slab([wall],0,height,'#d5b189')
        tools.slab(b.p,height,bottom,'#795345')
        tools.sign('碧峰学园',1565.4,bottom+.6,549.1,7.8,1.45,1.73,'#fff4cd','#264c55')
      }
      if(front&&b.n&&b.s!=='CMAB'&&b.h>6&&!b.n.includes('在建'))sign=label(mesh,b,front,tools.box)
      details(b,kind,mesh,tools.box)
    }))
    const base=craft.make(b,(b,{slab})=>{
      if(b.gate)for(const wall of b.gate.walls)slab([wall],0,.48,'#737e82','#b0b7b2')
      else slab(b.p,0,.48,'#737e82','#b0b7b2')
    })
    scene.add(base)
    list.push({x,z,mesh,base,id:b.id,sign,r:g.boundingSphere.radius})
  }
  function details(b,kind,mesh,box){
    const [x,z]=b.c
    const p=b.p[0],path=drawPath(b.p)
    for(let j=0;j<p.length;j+=2){
      const x0=p[j],z0=p[j+1],x1=p[(j+2)%p.length],z1=p[(j+3)%p.length]
      const w=Math.hypot(x0-x1,z0-z1),a=Math.atan2(z0-z1,x1-x0)
      if(w<1.15)continue
      box((x0+x1)/2,b.h+.09,(z0+z1)/2,w+.23,.52,.64,palette[kind][2],a)
      if(!b.gate&&w>7&&b.h>9)box((x0+x1)/2,.5,(z0+z1)/2,w,.99,.34,'#ad9c8d',a)
      if(kind===4&&w>8)for(let j=0;j<4;j++){
        box((x0+x1)/2,b.h+.16+j*.32,(z0+z1)/2,w+.42,.29,1.35-j*.3,j===0?'#773c2c':'#455967',a)
      }
    }
    if(!yq&&rooftop(b,box))return
    if(/体育馆/.test(b.n)){
      const rx=Math.max(...p.filter((_,i)=>i%2===0))-x,rz=Math.max(...p.filter((_,i)=>i%2===1))-z
      for(let i=0;i<9;i++){
        const scale=Math.sqrt(1-(i/10)**2)*.96
        const cap=new T.Mesh(new T.CylinderGeometry(1,1,.85,28),new T.MeshLambertMaterial({color:i%2===0?'#f5f1dc':'#dbe0d7'}))
        cap.position.set(x,b.h+.36+i*.79,z);cap.scale.set(rx*scale,1,rz*scale);cap.receiveShadow=true;mesh.add(cap)
      }
    }else if(geo.isPointInPath(path,x,z,'evenodd')&&mesh.geometry.boundingSphere.radius>15){
      box(x,b.h+.92,z,7.3,1.8,5.7,'#c2bcb1')
      box(x,b.h+1.87,z,7.7,.28,6,palette[kind][5])
      for(const j of [-2,0,2])box(x+j,b.h+2.2,z,1.3,.6,2,'#d5d8cb')
    }
  }
  for(const [x,z,k,i] of data.trees)batch.tree(x,z,k/100,i)
  for(const [width,kind,p,name,bridge] of data.roads){
    if(bridge){
      for(let i=2;i<p.length;i+=2){
        const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=Math.hypot(dx,dz),angle=Math.atan2(-dz,dx)
        if(len<.6)continue
        for(const side of [-1,1]){
          const x=p[i-2]-side*dz/len*(width/2+.2),z=p[i-1]+side*dx/len*(width/2+.2)
          box(x+dx/2,.92,z+dz/2,len+.1,.19,.23,'#d6c5a0',angle)
          box(x+dx/2,.39,z+dz/2,len,.3,.24,'#afafa1',angle)
          for(let j=0;j<len;j+=3.5)box(x+dx*j/len,.57,z+dz*j/len,.31,1.14,.31,'#ece6d0',angle)
        }
      }
    }
    if((kind!==2&&!(yq&&kind===1&&width>=5))||bridge)continue
    let step=14
    for(let i=2;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=Math.hypot(dx,dz)
      for(;step<len;step+=40){
        const x=p[i-2]+(dx*step-dz*(width/2+1.16))/len,z=p[i-1]+(dz*step+dx*(width/2+1.16))/len
        if(physical.can(x,z))batch.lamp(x,z)
      }
      step-=len
    }
  }
  return {
    hour(i){craft.hour(i);for(const m of facades)m.emissiveIntensity=[0,.19,.85][i]},
    update(x,z,d,foreground){
      const range=Math.max(390,d*2)
      for(const v of list){
        const dist2=(v.x-x)**2+(v.z-z)**2
        v.mesh.visible=dist2<(range+v.r)**2
        if(v.base){
          v.base.visible=!!foreground?.has(v.id)
          if(v.base.visible)v.mesh.visible=false
        }
        if(v.cap)v.cap.visible=!(foreground&&x>=2205&&x<2238&&z>947&&z<=980)
        if(v.sign)v.sign.visible=dist2<180**2&&d<140
      }
    }
  }
}

export function voxels(scene,yq){
  const cells=new Map(),objects=[],lamps=[]
  const trunk=['#7c543b','#855e3c','#89593f','#775541']
  const leaves=[['#338955','#5fa93d','#81c64a','#abdd64'],['#267364','#3e9251','#60af49','#8cc64f'],['#c77279','#ee939d','#ffafbc','#ffdcce'],['#53762e','#7da238','#a7be3f','#dcce56']]
  let bucket=0
  function box(x,y,z,w,h,d,color,angle=0){
    const key=(x>>7)+(z>>7)*32+bucket*1024
    if(!cells.has(key))cells.set(key,{x:(x>>7)*128+64,z:(z>>7)*128+64,items:[],bucket})
    cells.get(key).items.push([x,y,z,w,h,d,color,angle])
  }
  function tree(x,z,k,i){
    const col=leaves[i],s=rnd()>.5?-1:1
    bucket=1
    box(x,k*1.63,z,.52*k,3.26*k,.55*k,trunk[i])
    box(x,k*3.77,z,3.75*k,1.95*k,3.64*k,col[0])
    box(x,k*4.82,z,4.25*k,1.58*k,3.15*k,col[1])
    box(x+.29*k*s,k*5.89,z,2.87*k,1.04*k,2.68*k,col[2])
    bucket=2
    box(x,k*4.71,z,2.89*k,1.95*k,4.37*k,col[1])
    box(x-.95*k*s,k*5.46,z+.92*k,1.98*k,1.06*k,1.91*k,col[2])
    box(x+.53*k*s,k*6.55,z-.36*k,1.84*k,.6*k,1.9*k,col[3])
    box(x+1.5*k*s,k*4.14,z-1.2*k,1.81*k,1.34*k,1.98*k,col[2])
    box(x-1.61*k*s,k*4.59,z-.92*k,1.18*k,1.11*k,1.88*k,col[1])
    bucket=0
  }
  function lamp(x,z){
    box(x,2.41,z,.14,4.82,.14,'#3e535b');box(x,.34,z,.32,.66,.32,'#53696c')
    box(x,5.47,z,.7,.15,.7,'#344858')
    bucket=3;box(x,5.11,z,.46,.62,.46,'#fff1ae');bucket=0
    if(lamps.length<24&&placesOfLight(x,z))lamps.push([x,5.11,z])
  }
  const placesOfLight=(x,z)=>yq?Math.abs(z-1278-(x-1353)*.37)<19:Math.hypot(x-2030,z-890)<215||Math.hypot(x-1700,z-640)<120
  const mat=new T.MeshLambertMaterial(),lampMat=new T.MeshLambertMaterial({emissive:'#ffc251',emissiveIntensity:0})
  function finish(){
    const cube=new T.BoxGeometry(),t=new T.Object3D(),col=new T.Color()
    for(const cell of cells.values()){
      const mesh=new T.InstancedMesh(cube,cell.bucket===3?lampMat:mat,cell.items.length)
      cell.items.forEach(([x,y,z,w,h,d,color,a],i)=>{
        t.position.set(x,y,z);t.scale.set(w,h,d);t.rotation.y=a;t.updateMatrix()
        mesh.setMatrixAt(i,t.matrix);mesh.setColorAt(i,col.set(color))
      })
      mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh)
      objects.push({mesh,x:cell.x,z:cell.z,bucket:cell.bucket})
    }
    cells.clear()
  }
  function update(x,z,d){
    const range=Math.max(435,d*2.1+80)
    for(const v of objects){
      const r=(v.x-x)**2+(v.z-z)**2
      v.mesh.visible=v.bucket===2?r<Math.max(218,d*1.5)**2&&d<410:r<range**2
      v.mesh.castShadow=r<Math.max(164,d*1.7+65)**2
    }
  }
  return {box,tree,lamp,lamps,finish,update,hour(i){lampMat.emissiveIntensity=i===2?1:.1}}
}
