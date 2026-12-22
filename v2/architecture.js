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
  ['#93b6a9','#607e77','#cfd4b6','#507873','#94c2b2','#79958b'],
  ['#e7c291','#a65538','#fff1cf','#294658','#72aeb4','#6e8489']
]
function style(b){
  if(b.n.includes('在建'))return 5
  if(/食堂|餐厅|怡膳堂|靓园/.test(b.n))return 6
  if(/主图书馆|古籍图书馆|成章楼|北.教学楼|海纳苑|开物苑/.test(b.n))return 4
  if(/体育馆|气膜|游泳|剧场|医学|基础图书馆|月牙|图书信息|报告厅|蒙民伟|风雨操场|亚运/.test(b.n)||b.type==='greenhouse')return 3
  if(/舍|幢|公寓|学园/.test(b.n))return b.c[0]<1450?1:2
  if(/教学楼/.test(b.n))return 0
  return b.c[0]<1400?1:b.c[1]>1580?2:0
}
// 每张立面图覆盖四层、每层十二个开间，窗帘、树影和灯光共用同一个窗框。
const columns=12
function facade(i){
  const [wall,shadow,frame,deep,glass]=palette[i],c=canvas(columns*48,240),lit=canvas(columns*48,240)
  c.scale(.75,.75)
  const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
  const wide=i===3||i===6,x=wide?2:i===4?6:10,y=wide?9:13,w=64-2*x,h=wide?60:46
  rect(0,0,columns*64,320,wall)
  for(let v=0;v<320;v+=5)for(let u=v%10?-6:0;u<columns*64;u+=13){
    c.globalAlpha=.04+rnd()*.11;rect(u,v,12,4,pick([shadow,frame]))
  }
  c.globalAlpha=1
  for(let row=0;row<4;row++)for(let col=0;col<columns;col++){
    c.setTransform(.75,0,0,.75,col*48,row*60)
    lit.setTransform(.75,0,0,.75,col*48,row*60)
    const shade=rnd(),blind=rnd(),on=rnd()<(i===6?.84:i===5?.12:.6)
    rect(0,0,64,7,shadow);rect(0,0,64,4,frame)
    if(!wide){
      rect(x-3,y-3,w+6,h+6,frame)
      rect(x-2,y-2,w+4,h+4,shadow)
    }
    rect(x,y,w,h,deep)
    rect(x+2,y+3,w-4,h-6,glass)
    rect(x+2,y+3,w-4,h-6,shade<.28?'#20446d66':shade<.64?'#26446130':'#e4fff126')
    rect(x+2,y+3,w-4,5,'#13345354')
    const horizon=y+Math.floor(h*(.48+shade*.22))
    rect(x+2,horizon,w-4,y+h-horizon-3,'#20456940')
    for(let u=x+2;u<=x+w-9;u+=7){
      const t=horizon+Math.floor(8*rnd())
      rect(u,t,7,y+h-t-3,'#21425538')
    }
    if(on){
      lit.fillStyle=pick(['#ffbd74','#ffe787','#fff5dc','#ffd695','#ffdf9e'])
      lit.fillRect(x+2,y+3,w-4,h-6)
      lit.fillStyle='#a8442852';lit.fillRect(x+2,y+h-16,w-4,13)
    }
    if(blind<.42&&!wide){
      const n=Math.floor(9+blind*54)
      rect(x+2,y+3,w-4,n,pick(['#88afb5','#e6cf9f','#9bbcb6','#bbcbc7']))
      rect(x+2,y+3+n,w-4,2,deep)
      lit.clearRect(x+2,y+3,w-4,n+2)
    }else if(shade>.62){
      for(let j=0;j<5;j++)rect(x+5+j*4,y+28-j*4,9,5,'#d5fcfa57')
    }
    const bar=(u,v,width,height)=>{rect(u,v,width,height,deep);lit.clearRect(u,v,width,height)}
    bar(x,y+12,w,2)
    if(wide){bar(22,y,2,h);bar(40,y,2,h)}
    else bar(31,y,2,h)
    rect(x-2,y+h+1,w+4,4,shadow);rect(x-2,y+h,w+4,3,frame)
    if(i===5){rect(2,0,3,80,shadow);rect(0,41,64,2,shadow)}
  }
  const map=texture(c),emissiveMap=texture(lit)
  for(const tex of [map,emissiveMap]){
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.magFilter=T.LinearFilter
  }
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
  const walls=[]
  let front,score=-Infinity
  for(const [j,ring] of rings.entries()){
    const reverse=(T.ShapeUtils.isClockWise(ring)!==(j===0))
    if(reverse)ring.reverse()
    for(let i=0;i<ring.length;i++){
      const a=ring[i],v=ring[(i+1)%ring.length],length=a.distanceTo(v)
      if(length<.02)continue
      const nx=(a.y-v.y)/length,nz=(v.x-a.x)/length
      const bays=Math.round(length/(kind===3?2.55:3.15)),start=xyz.length/3
      const u=(Math.round(a.x+v.y)%columns)/columns,t=(Math.round(a.y+v.x)%4)/4
      xyz.push(a.x,bottom,a.y,v.x,bottom,v.y,v.x,h,v.y,a.x,h,a.y)
      uv.push(u,t,u+bays/columns,t,u+bays/columns,t+levels/4,u,t+levels/4)
      for(let j=0;j<4;j++)normal.push(nx,0,nz)
      index.push(start,start+1,start+2,start,start+2,start+3)
      const x=(a.x+v.x)/2,z=(a.y+v.y)/2
      const side={x,z,nx,nz,angle:Math.atan2(nx,nz),length,bays}
      if(j===0)walls.push(side)
      const facing=(b.go[0]-x)*nx+(b.go[1]-z)*nz
      const val=Math.min(length,22)-.26*Math.hypot(x-b.go[0],z-b.go[1])+nz*5
      if(j===0&&facing>0&&length>=7&&val>score){
        score=val;front=side
      }
    }
    if(reverse)ring.reverse()
  }
  g.addGroup(0,index.length,0)
  const start=xyz.length/3,offset=index.length
  const main=walls.reduce((a,b)=>a.length>b.length?a:b)
  for(const v of rings.flat()){
    xyz.push(v.x,h,v.y);normal.push(0,1,0)
    uv.push((v.x*main.nz-v.y*main.nx)/12,(v.x*main.nx+v.y*main.nz)/12)
  }
  for(const [a,v,c] of triangles)index.push(start+a,start+c,start+v)
  g.addGroup(offset,index.length-offset,1)
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeBoundingSphere()
  return {g,front,walls,main,levels}
}
function roof(i){
  const c=canvas(192,192)
  c.fillStyle=palette[i][5];c.fillRect(0,0,192,192)
  for(let y=0;y<192;y+=24)for(let x=(y%48?-48:0);x<192;x+=96){
    c.fillStyle=pick(['#e1f6ff08','#273c5312','#ffffff08'])
    c.fillRect(x,y,96,24)
    c.fillStyle='#192d422b';c.fillRect(x,y,96,2);c.fillRect(x,y,1,24)
    c.fillStyle='#f4fbff20';c.fillRect(x,y+2,96,1)
  }
  const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
function label(scene,b,f,box,dining){
  const {x,z,angle,nx,nz,length}=f
  const name=b.n.replace('紫金港校区','').replace(/（.*?）/g,'').slice(0,15)
    .replace(/([东西北])(\d)教学楼/,(_,d,j)=>d+'〇一二三四五六七八'[j]+'教学楼')
  const w=Math.min(length-.6,Math.max(dining?9:6.5,1.66*name.length+2.1)),h=Math.min(dining?2.65:2.2,w/(name.length+.55)*1.37)
  const c=canvas(Math.round(w/h*80),80),cw=c.canvas.width
  c.fillStyle=dining?'#8c3529':'#203d50';c.fillRect(0,0,cw,80);c.strokeStyle='#e6b674';c.lineWidth=2;c.strokeRect(4,4,cw-8,72)
  c.font='bold 56px sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff8d8';c.fillText(name,cw/2,42,cw-16)
  const map=texture(c);map.magFilter=T.LinearFilter
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map,emissiveMap:map,emissive:'#c5ab7d',emissiveIntensity:.53}))
  const scale=Math.min(1,b.h/6.8),door=Math.min(w,dining?9:6.4),top=4.3*scale
  const depth=dining?2.86:1.97
  m.position.set(x+nx*depth,top+.18+h/2,z+nz*depth);m.rotation.y=angle;scene.add(m)
  const local=(u,y,d,width,ht,depth,color)=>box(x+u*nz+d*nx,y,z-u*nx+d*nz,width,ht,depth,color,angle)
  local(0,top/2,.18,door,top,.42,'#35495b');local(0,top*.45,.4,door-.4,top*.83,.18,'#507484')
  for(let i=-2;i<=2;i++)local(i*(door-.3)/4,top*.45,.53,.14,top*.86,.12,'#e5d9c3')
  local(0,top*.74,.53,door-.2,.12,.1,'#dbc9b3')
  local(0,top-.24,depth/2,w+1,.39,depth+.68,'#614d47');local(0,top,depth/2,w+1.2,.16,depth+.77,'#f8d698')
  local(0,top+.18+h/2,depth-.19,w+.18,h+.16,.32,'#785443')
  for(const s of [-1,1]){
    local(s*(w/2+.1),top/2,.92,.48,top,1.65,'#f0d9b5')
    local(s*(w/2+.1),.37,.92,.58,.74,1.8,'#947666')
  }
  return m
}

// 沿真实外墙分段，层间构件与贴图的开间对齐。共用该楼原有的实例批次。
function baysAlongWall(b,kind,wall,front,levels,box){
  if(b.gate||(b.h<5&&kind!==6)||kind===5)return
  const {x,z,nx,nz,bays,angle,length}=wall
  const dorm=/舍|公寓|学园|惟学|银泉\d+幢/.test(b.n),dining=kind===6
  const [stone,trim,cream,ink]=palette[kind]
  const floor=b.h/levels,step=length/bays
  const local=(u,y,d,w,h,t,c)=>box(x+u*nz+d*nx,y,z-u*nx+d*nz,w,h,t,c,angle)
  const edge=kind===4?'#993f2e':kind===6?'#914733':cream
  for(const s of [-1,1])local(s*(length/2-.19),b.h/2,.08,.48,b.h,.42,edge)
  if(length<13)return
  if(dorm||dining||kind===1||kind===4){
    for(let i=1;i<levels;i++){
      const y=i*floor
      local(0,y,.21,length+.28,.22,dining?1.12:.73,dining?'#b45634':cream)
      if(dorm&&bays>=6){
        local(0,y+.92,.62,length,.12,.14,ink)
        local(0,y+.42,.6,length,.61,.12,stone)
      }
    }
  }
  const span=dorm?3:dining?2:4
  for(let j=span;j<bays;j+=span){
    const u=j*step-length/2
    local(u,b.h*.5,.3,dining?.39:.31,b.h,dorm?.86:.64,edge)
    if(kind===4)local(u,b.h*.5,.62,.21,b.h,.07,cream)
  }
  if(dining){
    const start=Math.min(4.2,floor,4.3*b.h/6.8)
    local(0,start-.21,.85,length+.25,.35,2.12,'#98432e')
    local(0,start+.03,.86,length+.35,.14,2.22,'#f9dfa2')
    for(let j=0;j<bays;j+=2){
      const u=j*step-length/2
      if(wall!==front||Math.abs(u)>6)local(u,start/2,1.49,.62,start,.62,'#f6d6a3')
    }
  }else if(bays>=10&&kind!==3){
    const u=(Math.floor(bays/4)-bays/2)*step,base=wall===front?floor*2:.9
    const width=step*.95
    if(base>=b.h-1)return
    local(u,(b.h+base)/2,.45,width+.5,b.h-base,.96,trim)
    local(u,(b.h+base)/2,.97,width,b.h-base,.15,ink)
    for(let j=levels-1;j*floor>base-.1;j--){
      const y=(j+.51)*floor
      local(u,y,1.12,width-.4,floor*.68,.18,'#709dab')
      local(u,y,1.24,.17,floor*.7,.1,cream)
    }
    local(u,b.h+.24,.54,width+.92,.47,1.96,cream)
  }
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
    const kind=yq&&/教学大楼|教学楼/.test(b.n)?1:style(b)
    const {g,front,walls,main,levels}=shell(b,kind,bottom),mesh=new T.Mesh(g,[facades[kind],roofs[kind]])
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
      for(const wall of walls)if(wall.length>6)baysAlongWall(b,kind,wall,front,levels,tools.box)
      if(front&&b.n&&b.s!=='CMAB'&&(b.h>6||kind===6)&&!b.n.includes('在建'))sign=label(mesh,b,front,tools.box,kind===6)
      details(b,kind,mesh,tools.box,main)
    }))
    const base=craft.make(b,(b,{slab})=>{
      if(b.gate)for(const wall of b.gate.walls)slab([wall],0,.48,'#737e82','#b0b7b2')
      else slab(b.p,0,.48,'#737e82','#b0b7b2')
    })
    scene.add(base)
    list.push({x,z,mesh,base,id:b.id,sign,r:g.boundingSphere.radius})
  }
  function details(b,kind,mesh,box,main){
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
    }else if(main.length>=15&&b.h>=4){
      // 设备间顺着屋脊放置。凹形楼体的中心可能落在内院，候选位置须容得下整组构件。
      const {nx,nz,angle,length}=main
      const room=(cx,cz,light)=>{
        for(const u of [-4,0,4])for(const v of [-3,0,3]){
          if(!geo.isPointInPath(path,cx+u*nz+v*nx,cz-u*nx+v*nz,'evenodd'))return
        }
        const add=(u,y,v,w,h,d,c)=>box(cx+u*nz+v*nx,b.h+y,cz-u*nx+v*nz,w,h,d,c,angle)
        if(light){
          add(0,.27,0,7.9,.6,5.4,'#465b68')
          for(const s of [-1,1])add(0,.61,s*1.29,7.6,.33,2.46,s<0?'#60a7b6':'#8bcad3')
          for(let j=-2;j<=2;j++)add(j*1.89,.82,0,.14,.19,5.32,'#e0e0ca')
          add(0,.91,0,7.91,.27,.27,'#c8d3c5')
          return
        }
        add(0,.88,0,7.32,1.8,5.41,'#b5b4ac')
        add(0,1.85,0,7.76,.29,5.86,'#dedac8')
        add(0,2,0,7.32,.14,5.42,palette[kind][5])
        for(const s of [-1,1]){
          add(s*1.68,2.29,0,2.68,.59,2.59,'#d5d8cb')
          add(s*1.68,2.59,0,2.14,.15,1.84,'#52626b')
          add(0,1,s*2.71,5.87,.63,.11,'#637379')
        }
      }
      if(length<36)room(x,z,kind===6)
      else for(const s of [-1,1]){
        const u=s*length*.23
        room(main.x+u*nz-7*nx,main.z-u*nx-7*nz,s===1||kind===6)
      }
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
  let bucket=0
  function box(x,y,z,w,h,d,color,angle=0){
    // 近景树群再分四块做视锥裁剪，切换远近时仍按同一块 128 米网格同步。
    const quadrant=bucket>=4?((x>>6)&1)+2*((z>>6)&1):0
    const key=(x>>7)+(z>>7)*32+bucket*1024+quadrant*8192
    if(!cells.has(key))cells.set(key,{x:(x>>7)*128+64,z:(z>>7)*128+64,items:[],bucket})
    cells.get(key).items.push([x,y,z,w,h,d,color,angle])
  }
  function tree(x,z,k,i){
    const col=foliage[i],u=rnd(),a=Math.floor(u*4)*Math.PI/2
    const w=k*(.91+.18*(u*4%1)),h=k*(1.09-.18*(u*4%1))
    // 远景只画树干和三层冠幅，近景整棵树复用一份有顶点色的几何体。
    bucket=1
    box(x,h*1.63,z,.48*w,3.26*h,.48*w,'#865536')
    box(x,h*3.73,z,3.54*w,1.75*h,3.63*w,col[1])
    box(x,h*4.78,z,4.21*w,1.47*h,3.27*w,col[2],a)
    box(x,h*5.78,z,2.55*w,1.25*h,2.79*w,col[3])
    bucket=4+i
    box(x,0,z,w,h,k,['#e2f0ff','#fff7e5','#f7fffe','#fffdf6'][Math.floor(u*19)%4],a)
    bucket=0
  }
  function lamp(x,z){
    const metal='#2d4653',brass='#d7a350'
    box(x,2.41,z,.16,4.82,.16,metal)
    box(x,.36,z,.35,.72,.35,'#445866')
    box(x,5.52,z,.82,.16,.82,metal)
    bucket=2
    box(x,.11,z,.54,.22,.54,metal)
    box(x,.75,z,.33,.1,.33,brass)
    box(x,4.67,z,.32,.22,.32,brass)
    box(x,4.77,z,.66,.12,.66,metal)
    for(const i of [-1,1])for(const j of [-1,1])box(x+.26*i,5.12,z+.26*j,.06,.68,.06,metal)
    box(x,5.66,z,.49,.13,.49,metal)
    box(x,5.78,z,.14,.15,.14,brass)
    bucket=3;box(x,5.11,z,.51,.64,.51,'#fff1ae');bucket=0
    if(lamps.length<24&&placesOfLight(x,z))lamps.push([x,5.11,z])
  }
  const placesOfLight=(x,z)=>yq?Math.abs(z-1278-(x-1353)*.37)<19:Math.hypot(x-2030,z-890)<215||Math.hypot(x-1700,z-640)<120
  const mat=new T.MeshLambertMaterial(),lampMat=new T.MeshLambertMaterial({emissive:'#ffc251',emissiveIntensity:0})
  function finish(){
    const cube=new T.BoxGeometry(),t=new T.Object3D(),col=new T.Color()
    const trees=foliage.map((_,i)=>treeModel(cube,i))
    const foliageMat=new T.MeshLambertMaterial({vertexColors:true})
    for(const cell of cells.values()){
      const crown=trees[cell.bucket-4]
      const mesh=new T.InstancedMesh(crown||cube,crown?foliageMat:cell.bucket===3?lampMat:mat,cell.items.length)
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
      const near=d<175&&r<(105+d*1.6)**2
      v.mesh.visible=v.bucket>=4||v.bucket===2?near:(!near||v.bucket!==1)&&r<range**2
      v.mesh.castShadow=r<Math.max(164,d*1.7+65)**2
    }
  }
  return {box,tree,lamp,lamps,finish,update,hour(i){lampMat.emissiveIntensity=i===2?1:.1}}
}

const foliage=[
  ['#236347','#338450','#519f47','#74ba48','#98d35a','#c3e77b'],
  ['#1a5146','#216f54','#368c57','#50ab50','#78c657','#abdf6c'],
  ['#974e64','#bd627b','#e1829c','#f8a7bb','#ffcad1','#fff0df'],
  ['#626c35','#7e9434','#a5ad32','#c8c83a','#f1d35a','#ffed94']
]

// 将枝叶组合成几团错开的冠幅，亮色留在枝梢，低处露出分叉和根脚。
export function canopy(box,i,phase){
  const col=foliage[i],wide=i===2?1.08:i===1?.89:1,high=i===2?.86:i===1?1.16:1
  const trunk='#79513a'
  box(0,1.72,0,.43,3.44,.42,trunk)
  box(0,.28,0,.62,.56,.58,'#654533')
  box(-.17,1.61,.16,.14,2.31,.15,'#986138')
  for(const s of [-1,1]){
    box(.49*s,2.28+.27*s,.075*s,.87,.28,.31,trunk)
    box(.82*s,2.85+.27*s,.075*s,.29,1.33,.29,'#805737')
  }
  function tuft(x,y,z,w,h,shade,side){
    x*=wide;z*=wide;w*=wide;y=3+(y-3)*high;h*=high
    box(x,y,z,.81*w,h,w,col[shade])
    box(x,y+.09*h,z,w,.93*h,.69*w,col[shade+1])
    box(x+.065*w*side,y+.54*h,z-.06*w,.68*w,.39*h,.65*w,col[shade+2])
    box(x-.24*w*side,y+.44*h,z+.28*w,.33*w,.31*h,.36*w,col[shade+2])
    box(x+.21*w*side,y+.735*h,z-.14*w,.29*w,.13*h,.27*w,col[shade+3])
  }
  for(let j=0;j<5;j++){
    const a=phase+j*Math.PI*.4
    tuft(Math.cos(a)*1.27,3.87+.32*Math.sin(a*2),Math.sin(a)*1.23,1.96+.21*Math.sin(a*3),1.53,j%2,j%2?1:-1)
  }
  tuft(-.65,4.99,.29,2.47,1.64,1,-1)
  tuft(.69,5.25,-.39,2.28,1.51,2,1)
  tuft(.02,5.97,.06,1.78,1.13,2,-1)
}

function treeModel(cube,i){
  const pos=[],normal=[],rgb=[],index=[],tone=new T.Color()
  const {position:p,normal:n}=cube.attributes
  canopy((x,y,z,w,h,d,color)=>{
    const start=pos.length/3
    tone.set(color)
    for(let j=0;j<p.count;j++){
      pos.push(x+w*p.getX(j),y+h*p.getY(j),z+d*p.getZ(j))
      normal.push(n.getX(j),n.getY(j),n.getZ(j))
      rgb.push(tone.r,tone.g,tone.b)
    }
    for(const j of cube.index.array)index.push(start+j)
  },i,i*.37)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(index)
  return g
}
