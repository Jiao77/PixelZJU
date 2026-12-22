import * as T from 'three'
import {canvas,texture} from './world.js'
import {sportsSurfaces} from './sports.js'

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
function surface(parent,material,patches){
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
  draw(parent,material,xyz,uv,indices)
}

function draw(parent,material,xyz,uv,indices){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  const obj=new T.Mesh(g,material)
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
  draw(parent,new T.MeshLambertMaterial({map}),xyz,uv,indices)
}

export function details(scene,data,yq){
  const group=new T.Group()
  scene.add(group)
  const at=(x,z)=>[z/30,x/30]
  const water=new T.MeshLambertMaterial({map:tile('waves',512,512,ripples),transparent:true,depthWrite:false})
  surface(group,water,data.ponds.map(rings=>({rings,at,y:.00067})))
  shoreline(group,data.ponds,yq)
  // 鸟瞰仅收起水纹和驳岸，场地与标线在所有缩放倍率都保留。
  for(const {material,patches} of sportsSurfaces(data.sports))surface(scene,material,patches)
  return group
}
