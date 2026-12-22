import * as T from 'three'
import {canvas,texture,drawPath} from './world.js'

// 地表纹理在两个校区之间复用，局部图案用独立种子，避免改变行道树的布局。
const tiles=new Map()
function tile(name,w,h,paint){
  if(tiles.has(name))return tiles.get(name)
  let seed=1897
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const c=canvas(w,h)
  paint(c,rnd)
  const map=texture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  tiles.set(name,map)
  return map
}

export function meadow(w,h){
  const map=tile('grass',512,512,(c,rnd)=>{
    c.fillStyle='#ddd';c.fillRect(0,0,512,512)
    for(let i=0;i<1350;i++){
      const x=rnd()*512|0,y=rnd()*512|0
      c.fillStyle=i%2?'#ccc':'#ececec'
      c.fillRect(x,y,1+rnd()*5,1.25)
      if(i%5)continue
      c.fillStyle='#a3a3a3'
      c.fillRect(x,y,5,1.25);c.fillRect(x+2,y-2,1.5,3)
      c.fillRect(x-1,y-1,1.5,1.5);c.fillRect(x+5,y-1,1.5,1.5)
      c.fillStyle='#fff';c.fillRect(x+2,y-3,1.6,1.8);c.fillRect(x+5,y-2,1.5,1.25)
    }
  })
  map.colorSpace=T.NoColorSpace
  map.repeat.set(w/29,h/29)
  return map
}

function vertices(r){
  const points=[]
  for(let j=0;j<r.length;j+=2){
    const p=new T.Vector2(r[j],r[j+1])
    if(!points.length||!p.equals(points.at(-1)))points.push(p)
  }
  if(points[0].equals(points.at(-1)))points.pop()
  return points
}

// 沿原始外轮廓剖分，水中小岛与跑道内场均保留。每种纹理合并为一次绘制。
function surface(parent,map,patches,transparent=false){
  const xyz=[],uv=[],indices=[]
  for(const {rings,at,y} of patches){
    const loops=rings.map(vertices)
    const base=xyz.length/3
    const tris=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
    for(const loop of loops)for(const p of loop){
      xyz.push(p.x,y,p.y)
      uv.push(...at(p.x,p.y))
    }
    for(const [a,b,c] of tris)indices.push(base+a,base+c,base+b)
  }
  draw(parent,map,xyz,uv,indices,transparent)
}

function draw(parent,map,xyz,uv,indices,transparent=false){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  const obj=new T.Mesh(g,new T.MeshLambertMaterial({map,transparent,depthWrite:!transparent}))
  obj.receiveShadow=true
  parent.add(obj)
}

function ripples(c,rnd){
  for(let i=0;i<300;i++){
    const x=rnd()*512|0,y=rnd()*512|0,n=4+rnd()*18|0
    c.fillStyle=i%3?'#23789e37':'#d5fff945'
    c.fillRect(x,y,n,1.5)
    if(i%3)continue
    c.fillStyle='#b4f7ef94';c.fillRect(x,y-2,n*.6,1.7)
    c.fillRect(x+n*.55,y-3,n*.6,1.45)
    c.fillStyle='#dbfffc68';c.fillRect(x+n*.48,y+4,n*.44,1.15)
    if(i%5)continue
    c.fillStyle='#f2ffedd7'
    c.fillRect(x-2,y-2,9,1.5);c.fillRect(x+2,y-5,1.3,7)
  }
}

function shoreline(parent,ponds,yq){
  const map=tile('bank',192,64,(c,rnd)=>{
    for(const [y,color] of [[0,'#83b569'],[8,'#699e58'],[12,'#aeab79'],[16,'#e0ce99'],[31,'#ffedc5'],[34,'#93866b'],[40,'#447e81'],[49,'#77c9b3'],[58,'#97e3c4']]){
      c.fillStyle=color;c.fillRect(0,y,192,64-y)
    }
    for(let x=0;x<192;x+=32){
      c.fillStyle='#af9f74';c.fillRect(x,16,1.4,18)
      c.fillStyle='#f5e6b987';c.fillRect(x+1.4,16,1.5,15)
      c.fillStyle='#c9bb8d75';c.fillRect(x+4,18,rnd()*21,3)
      c.fillStyle='#cbffeb';c.fillRect(x+1,51,rnd()*28+5,2.5)
      c.fillStyle='#c5e893';c.fillRect(x+9,6,rnd()*20,1.8)
    }
  })
  map.wrapT=T.ClampToEdgeWrapping
  const xyz=[],uv=[],indices=[]
  for(const rings of ponds)for(const [k,r] of rings.entries()){
    const p=vertices(r),n=p.length
    // 对岸与岛屿的外法线相反。用相邻边的角平分线让转角处的压顶石连成一体。
    const side=T.ShapeUtils.isClockWise(p)===(k===0)?1:-1
    const dirs=p.map((v,i)=>p[(i+1)%n].clone().sub(v).normalize())
    let length=0
    for(let i=0;i<=n;i++){
      const a=dirs[(i+n-1)%n],b=dirs[i%n],v=p[i%n]
      const d=side*(yq?.51:1.03)/Math.max(.74,1+a.dot(b))
      const x=-d*(a.y+b.y),z=d*(a.x+b.x)
      const j=xyz.length/3
      xyz.push(v.x-x,.001,v.y-z,v.x+x,.001,v.y+z)
      if(i){
        length+=v.distanceTo(p[i-1])
        if(side===1)indices.push(j-2,j-1,j,j-1,j+1,j)
        else indices.push(j-2,j,j-1,j-1,j,j+1)
      }
      uv.push(length/7,0,length/7,1)
    }
  }
  draw(parent,map,xyz,uv,indices)
}

function courts(c,kind){
  const soccer=kind==='soccer',basket=kind==='basketball',track=kind==='running'
  c.scale(c.canvas.width/320,c.canvas.height/200)
  const paint=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const arc=(x,y,r,a=0,b=2*Math.PI)=>{
    c.beginPath();c.arc(x,y,r,a,b);c.stroke()
  }
  const line=(x,y,u,v)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  c.strokeStyle='#fff9da';c.lineWidth=soccer?1.25:1.94
  if(kind==='shooting'){
    paint(0,0,320,200,'#598e71')
    paint(0,0,28,200,'#b3a287')
    for(let i=0;i<=6;i++){
      const y=7+i*31
      line(25,y,310,y)
      if(i<6)paint(298,y+8,5,15,'#ffdc98')
    }
    return
  }
  if(track){
    paint(0,0,320,200,'#cc664e')
    c.lineWidth=.87
    for(let i=0;i<=8;i++){
      const d=3.5+i*2.45
      c.beginPath();c.roundRect(d,d,320-2*d,200-2*d,100-d);c.stroke()
    }
    for(const x of [100,220]){
      line(x,3.5,x,23.1);line(x,176.9,x,196.5)
    }
    return
  }
  paint(0,0,320,200,soccer?'#70b948':basket?'#357f81':'#478e83')
  if(soccer){
    for(let i=0;i<12;i+=2)paint(6+i*308/12,6,308/12,188,'#83c752')
  }else paint(12,16,296,168,basket?'#5ca098':'#5397b4')
  const x=soccer?6:12,y=soccer?6:16
  c.strokeRect(x,y,320-2*x,200-2*y)
  if(soccer||basket){
    arc(160,100,soccer?26:19)
    for(const side of [0,1]){
      c.save()
      if(side){c.translate(320,0);c.scale(-1,1)}
      if(soccer){
        c.strokeRect(6,43,48,114);c.strokeRect(6,74,16,52)
        arc(37,100,25,-.82,.82);arc(37,100,1.3)
        arc(6,6,4,0,Math.PI*.5);arc(6,194,4,-Math.PI*.5,0)
        paint(0,89,6,22,'#ecffe29a');c.strokeRect(1,89,5,22)
      }else{
        paint(12,73,61,54,'#db8356');c.strokeRect(12,73,61,54)
        arc(73,100,19);arc(28,100,72,-1.42,1.42)
        line(12,29,39,29);line(12,171,39,171)
        line(23,90,23,110);arc(28,100,3)
      }
      c.restore()
    }
  }else if(kind==='tennis'){
    c.strokeRect(12,34,296,132)
    c.strokeRect(81,34,158,132);line(81,100,239,100)
  }else for(const x of [109,211])line(x,16,x,184)
  line(160,y,160,200-y)
}

function pitches(parent,fields){
  const groups=new Map(),geo=canvas(1,1)
  for(const [kind,rings] of fields){
    const [r]=rings
    let angle=0,max=0
    for(let i=0;i<r.length;i+=2){
      const dx=r[(i+2)%r.length]-r[i],dz=r[(i+3)%r.length]-r[i+1]
      if(dx*dx+dz*dz>max){angle=Math.atan2(dz,dx);max=dx*dx+dz*dz}
    }
    const co=Math.cos(angle),sn=Math.sin(angle)
    const u=(x,z)=>x*co+z*sn,v=(x,z)=>z*co-x*sn
    const xx=[],zz=[]
    for(let i=0;i<r.length;i+=2){xx.push(u(r[i],r[i+1]));zz.push(v(r[i],r[i+1]))}
    const x0=Math.min(...xx),z0=Math.min(...zz),w=Math.max(...xx)-x0,h=Math.max(...zz)-z0
    const track=kind==='running',soccer=kind==='soccer',single=track||soccer||kind==='shooting'
    // 排球、网球和篮球场有整片场地，也有单块球场的独立边界。
    const n=single?1:Math.max(1,Math.round(w/(kind==='volleyball'?22:34)))
    const m=soccer?Math.max(1,Math.round(h/75)):single?1:Math.max(1,Math.round(h/(kind==='volleyball'?13:18)))
    let at=(x,z)=>[(u(x,z)-x0)*n/w,(v(x,z)-z0)*m/h]
    if(kind==='basketball'&&n*m>1){
      const path=drawPath(rings)
      // 有单独测绘的内场时，外围只提供底色，避免多组球场线叠画。
      if(fields.some(([sport,[p]])=>sport===kind&&p!==r&&p.length===8&&geo.isPointInPath(path,(p[0]+p[4])/2,(p[1]+p[5])/2)))at=()=>[0,0]
    }else if(kind==='basketball'&&r.length===8){
      at=(x,z)=>[Math.round((u(x,z)-x0)/w)*(w<25?.5:1),Math.round((v(x,z)-z0)/h)]
    }else if(track&&w/h>3){
      // 短跑直道只用椭圆跑道贴图的直线段。
      at=(x,z)=>[.32+.36*(u(x,z)-x0)/w,.01+.11*(v(x,z)-z0)/h]
    }
    if(!groups.has(kind))groups.set(kind,[])
    groups.get(kind).push({rings,at,y:track||n*m>1?.00045:.00097})
  }
  for(const [kind,patches] of groups){
    const s=kind==='running'||kind==='soccer'?2:1
    surface(parent,tile(kind,320*s,200*s,c=>courts(c,kind)),patches)
  }
}

export function details(scene,data,yq){
  const group=new T.Group()
  scene.add(group)
  const at=(x,z)=>[z/30,x/30]
  surface(group,tile('waves',512,512,ripples),data.ponds.map(rings=>({rings,at,y:.00067})),true)
  shoreline(group,data.ponds,yq)
  pitches(group,data.sports)
  return group
}
