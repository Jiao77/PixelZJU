import * as T from 'three'

// 用中心线的法向展开路面。转弯处取相邻两段的平分线，急弯限制斜接长度。
function street([width,kind,coords,name,bridge]){
  let length=0
  const sides=[],vertices=[]
  for(let i=0;i<coords.length;i+=2){
    const x=coords[i],z=coords[i+1],p=vertices.at(-1)
    if(p){
      const d=Math.hypot(x-p.x,z-p.z)
      if(d<.01)continue
      sides.push({x:p.x,z:p.z,tx:(x-p.x)/d,tz:(z-p.z)/d,at:length,len:d})
      length+=d
    }
    vertices.push({x,z})
  }
  const last=vertices.at(-1),closed=last.x===vertices[0].x&&last.z===vertices[0].z
  for(let i=0;i<vertices.length;i++){
    const a=sides[i-1]??(closed?sides.at(-1):sides[0])
    const b=sides[i]??(closed?sides[0]:sides.at(-1))
    const k=1/Math.max(.53,1+a.tx*b.tx+a.tz*b.tz)
    vertices[i].nx=-(a.tz+b.tz)*k
    vertices[i].nz=(a.tx+b.tx)*k
  }
  for(const [i,s] of sides.entries()){s.a=vertices[i];s.b=vertices[i+1]}
  return {r:width*.5,kind,bridge,name,length,vertices,sides,cuts:[],closed}
}

// 在交叉口中断虚线。路口两侧有足够直路时，才画人行横道。
function junctions(ways){
  const drive=ways.filter(w=>w.kind)
  for(const a of drive){
    for(const b of drive){
      if(a===b)continue
      for(const s of a.sides)for(const t of b.sides){
        const cross=s.tx*t.tz-s.tz*t.tx
        if(Math.abs(cross)<.48)continue
        const dx=t.x-s.x,dz=t.z-s.z
        const u=(dx*t.tz-dz*t.tx)/cross,v=(dx*s.tz-dz*s.tx)/cross
        if(u<-.7||u>s.len+.7||v<-a.r||v>t.len+a.r)continue
        const at=s.at+u
        const r=b.r/Math.abs(cross)
        const near=a.cuts.find(p=>Math.abs(p.at-at)<5)
        if(near)near.r=Math.max(near.r,r+Math.abs(near.at-at))
        else a.cuts.push({at,r})
      }
    }
    a.cuts.sort((p,q)=>p.at-q.at)
  }
}

// 铺装只按小块石材循环贴图，轮廓用原始多边形，广场的中庭和孔洞也保留。
function flagstones(scene,squares){
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const c=tile.getContext('2d')
  c.fillStyle='#c4b8a2';c.fillRect(0,0,256,256)
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    c.fillStyle=['#e6dac3','#e8ddc6','#ecdfc7','#ebddc4'][(j*7+i*11+(i*j)%3)%4]
    c.fillRect(i*32,j*32,31,31)
    c.fillStyle='#f6ebd2';c.fillRect(i*32,j*32,31,1)
    if(i%4===2&&j%4===2){
      c.save();c.translate(i*32+16,j*32+16);c.rotate(Math.PI*.25)
      c.strokeStyle='#c7b39a';c.lineWidth=2;c.strokeRect(-6,-6,12,12);c.restore()
    }
  }
  const map=new T.CanvasTexture(tile)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const xyz=[],uv=[],tri=[]
  for(const rings of squares){
    const loops=rings.map(flat=>{
      const points=[]
      for(let i=0;i<flat.length;i+=2)points.push(new T.Vector2(flat[i],flat[i+1]))
      return points
    })
    const start=xyz.length/3
    const faces=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
    for(const loop of loops)for(const p of loop){xyz.push(p.x,.0014,p.y);uv.push(p.x/14,p.y/14)}
    for(const [a,b,d] of faces)tri.push(start+a,start+d,start+b)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(tri);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map}))
  mesh.receiveShadow=true;scene.add(mesh)
}

// 颗粒按世界坐标铺开，弯道、分块边缘和相交路段保持连续。
let grain
function roadTexture(){
  if(grain)return grain
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const c=tile.getContext('2d')
  c.fillStyle='#fff';c.fillRect(0,0,256,256)
  let seed=1897
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<2350;i++){
    c.fillStyle=i%5?'#eeeeee':'#dfdfdf'
    c.fillRect(rnd()*256,rnd()*256,1+rnd()*2.2,1+rnd())
  }
  grain=new T.CanvasTexture(tile)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  return grain
}

export function pavement(scene,squares,data){
  flagstones(scene,squares)
  const ways=data.roads.map(street),buffers=new Map(),palette=new Map()
  junctions(ways)
  let pos,col,tri
  function zone(x,z){
    const i=(x>>7)+32*(z>>7)
    if(!buffers.has(i))buffers.set(i,[[],[],[]])
    ;[pos,col,tri]=buffers.get(i)
  }
  function vertex(x,z,y,shade){
    if(!palette.has(shade))palette.set(shade,new T.Color(shade))
    const c=palette.get(shade)
    pos.push(x,y,z);col.push(c.r,c.g,c.b)
  }
  function strip(a,b,lo,hi,y,tint){
    const i=pos.length/3
    vertex(a.x+lo*a.nx,a.z+lo*a.nz,y,tint)
    vertex(a.x+hi*a.nx,a.z+hi*a.nz,y,tint)
    vertex(b.x+hi*b.nx,b.z+hi*b.nz,y,tint)
    vertex(b.x+lo*b.nx,b.z+lo*b.nz,y,tint)
    tri.push(i,i+1,i+2,i,i+2,i+3)
  }
  function end(p,r,y,tint){
    const n=18,i=pos.length/3
    vertex(p.x,p.z,y,tint)
    for(let j=0;j<n;j++){
      const a=j*Math.PI*2/n
      vertex(p.x+r*Math.cos(a),p.z+r*Math.sin(a),y,tint)
      tri.push(i,i+(j+1)%n+1,i+j+1)
    }
  }
  // 标线、路缘和拼缝共用路面的斜接点。分段按里程裁剪，弯内外都能贴合。
  function section(s,u){
    if(u<=0)return s.a
    if(u>=s.len)return s.b
    const t=u/s.len
    return {x:s.x+s.tx*u,z:s.z+s.tz*u,nx:s.a.nx+(s.b.nx-s.a.nx)*t,nz:s.a.nz+(s.b.nz-s.a.nz)*t}
  }
  function mark(s,at,span,offset,width,y,tint){
    const a=section(s,at-span/2),b=section(s,at+span/2)
    if(a!==b)strip(a,b,offset-width*.5,offset+width*.5,y,tint)
  }
  // 校门外的边界带与步道一样使用几何轮廓，低于校内道路和广场。
  for(const ring of data.border){
    const {sides}=street([11,2,[...ring,ring[0],ring[1]]])
    for(const {a,b} of sides){
      zone((a.x+b.x)/2,(a.z+b.z)/2)
      strip(a,b,-8,8,.00021,'#d0d5bb')
      strip(a,b,-5.68,5.68,.00043,'#f5efdb')
      strip(a,b,-5.5,5.5,.00065,'#919d99')
    }
  }
  // 同级道路按层叠加，内层铺装会自然覆盖交叉口中间的路缘。
  for(const {kind,r,vertices,sides,bridge,cuts,closed} of ways){
    const border=bridge?.26:[.36,.85,1.4][kind]
    const layers=[
      [[border,'#a49879'],[border-.1,'#f9edcf'],[.055,'#c5aa88'],[0,'#eed9b5']],
      [[border,'#988f7e'],[border-.14,'#ead9bc'],[.12,'#aca48e'],[0,'#c7bfae']],
      [[border,'#807d79'],[border-.15,'#dfd1b9'],[.21,'#fff2d7'],[.02,'#646f78'],[-.23,'#818d9b']]
    ][kind]
    const bottom=.003+kind*.009
    for(const [j,[delta,shade]] of layers.entries()){
      const h=bottom+j*.0014,w=r+delta
      for(let i=1;i<vertices.length;i++){
        const a=vertices[i-1],b=vertices[i]
        zone((a.x+b.x)/2,(a.z+b.z)/2)
        strip(a,b,-w,w,h,shade)
      }
      if(!closed)for(const p of [vertices[0],vertices.at(-1)]){zone(p.x,p.z);end(p,w,h,shade)}
    }
    const blocked=(at,gap)=>cuts.some(p=>Math.abs(p.at-at)<p.r+gap)
    for(const s of sides){
      zone(s.x+s.tx*s.len*.5,s.z+s.tz*s.len*.5)
      if(!kind){
        // 步道采用暖色石板和细窄拼缝。
        for(let u=2.35-s.at%2.35;u<s.len;u+=2.35)
          mark(s,u,.047,0,r*2-.09,.009,'#dac6a2')
        continue
      }
      if(!bridge)for(let u=2-s.at%2;u<s.len;u+=2){
        if(blocked(s.at+u,1.45))continue
        for(const side of [-1,1])
          mark(s,u,.05,side*(r+border*.5),border-.27,bottom+.002,'#bfaf98')
      }
      if(kind!==2)continue
      let start=0
      const edgeTo=stop=>{
        if(stop-start<.05)return
        for(const side of [-1,1])mark(s,(start+stop)*.5,stop-start,side*(r-.52),.117,.029,'#fff8dd')
      }
      for(const p of cuts){
        const mid=p.at-s.at,half=p.r+1.15
        if(mid-half>=s.len)break
        edgeTo(mid-half)
        start=Math.max(start,mid+half)
      }
      edgeTo(s.len)
      if(r>3.4)for(let u=3.3-s.at%7;u<s.len+1.62;u+=7){
        if(u< -1.62||blocked(s.at+u,8.5))continue
        mark(s,u,3.24,0,.185,.029,'#ffd370')
      }
      // 雨水篦放在缘石外侧，交叉口内由更高一层的路面覆盖。
      if(!bridge)for(let u=21-s.at%32;u<s.len-.55;u+=32){
        if(u<.55||blocked(s.at+u,4))continue
        const offset=(r+.59)*(Math.floor((s.at+u)/32)%2?1:-1)
        mark(s,u,.88,offset,.48,bottom+.00225,'#918e84')
        for(let j=-2;j<=2;j++)mark(s,u+j*.157,.076,offset,.32,bottom+.00255,'#555e60')
      }
      if(bridge||r<3.3)continue
      for(const p of cuts)for(const dir of [-1,1]){
        const mid=p.at+dir*(p.r+3.7),u=mid-s.at
        if(u<2||u>s.len-2||u+dir*2.65<.13||u+dir*2.65>s.len-.13||cuts.some(q=>q!==p&&Math.abs(q.at-mid)<q.r+5.8))continue
        for(let j=1.44-r;j<r-1;j+=.95)mark(s,u,3.45,j,.53,.03,'#fffae9')
        mark(s,u+dir*2.65,.26,-dir*(r-.58)/2,r-.58,.03,'#fffbe8')
      }
    }
  }
  const mat=new T.MeshLambertMaterial({vertexColors:true,map:roadTexture()})
  for(const [xyz,rgb,index] of buffers.values()){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    // 平面法线只有 0 和 1，使用归一化字节为纹理坐标腾出空间。
    const n=new Int8Array(xyz.length),uv=new Float32Array(xyz.length/3*2)
    for(let j=0,k=0;j<n.length;j+=3){
      n[j+1]=127
      uv[k++]=xyz[j]/14
      uv[k++]=xyz[j+2]/14
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2))
    g.setAttribute('normal',new T.BufferAttribute(n,3,true))
    g.setIndex(index);g.computeBoundingSphere()
    const mesh=new T.Mesh(g,mat)
    mesh.receiveShadow=true;scene.add(mesh)
  }
}
