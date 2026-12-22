import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import mapData from './map.json'

const gateX=1540.63, gateZ=1923.92, angle=Math.atan2(.2,88.34)
const sx=88.34/62.34, sy=14.6/14.04, sz=8.2/6.1
const arches=[[-23,3.25,4.65],[-13,4.25,4.8],[0,5.7,5.08],[13,4.25,4.8],[23,3.25,4.65]]
const edges=[-29,-18.9,-7.1,7.1,18.9,29]

// 人物与跟随相机共用局部坐标。拱腹、柱脚和上檐各按自己的深度判断，不封死门洞。
function blocked(x,z,y=1.2){
  const dx=x-gateX,dz=z-gateZ
  if(Math.abs(dx)>45||Math.abs(dz)>5||y>14.85)return false
  const u=(dx*Math.cos(angle)-dz*Math.sin(angle))/sx
  const v=Math.abs(dx*Math.sin(angle)+dz*Math.cos(angle))/sz
  const h=y/sy, margin=.32
  if(h>11.2)return v<(Math.abs(u)<6.33?3.23:2.8)&&Math.abs(u)<31.38
  if(v<2.5&&edges.some(p=>Math.abs(p-u)<(h<2.4?1.83:1.49)+margin))return true
  if(v>1.67||Math.abs(u)>29.32)return false
  for(const [cx,r,base] of arches){
    const a=Math.abs(u-cx)+margin
    if(a<r-.08)return h>base+Math.sqrt(r*r-a*a)-.38
  }
  return true
}

function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
}
function texture(ctx){
  const map=new T.CanvasTexture(ctx.canvas)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.NearestFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=4
  return map
}

export function buildLandmarks(scene){
  let seed=1897
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const cube=new T.BoxGeometry(),base=new T.MeshLambertMaterial()
  const illum=new T.MeshLambertMaterial({emissive:0xffba4a,emissiveIntensity:0})
  const lamps=[],signs=new Map(),batches=new Map(),temp=new T.Object3D()
  let group
  function section(parent,x,y,z){
    const g=new T.Group()
    g.position.set(x,y,z)
    parent.add(g)
    return g
  }
  function box(x,y,z,w,h,d,col,rot=0,cast=true,tilt=0,lit=false){
    const key=group.id+'/'+cast+'/'+lit
    if(!batches.has(key))batches.set(key,{parent:group,cast,lit,boxes:[]})
    batches.get(key).boxes.push([x,y,z,w,h,d,col,rot,tilt])
  }
  function glow(x,y,z,w,h,d,c,angle=0){box(x,y,z,w,h,d,c,angle,false,0,true)}
  function mesh(geom,mat,x,y,z,cast=true){
    const m=new T.Mesh(geom,mat)
    m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true
    group.add(m);return m
  }
  function plane(x,y,z,w,h,mat,flat=false){
    const m=mesh(new T.PlaneGeometry(w,h),mat,x,y,z,false)
    if(flat)m.rotation.x=-Math.PI/2
    return m
  }

  function label(text,x,y,z,w,h,bg,color,font='Scroll',angle=0){
    const key=[text,w,h,bg,color].join('/')
    if(!signs.has(key)){
      const ctx=canvas(Math.round(144*w/h),144)
      ctx.fillStyle=bg;ctx.fillRect(0,0,ctx.canvas.width,144)
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color
      ctx.font=(font==='Pixel'?94:126)+'px '+font
      const span=Math.min(ctx.canvas.width/(text.length+.2),178)
      Array.from(text).forEach((c,i)=>ctx.fillText(c,ctx.canvas.width/2+(i-(text.length-1)/2)*span,76,span))
      const map=texture(ctx)
      const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffcf96,emissiveIntensity:0})
      signs.set(key,{mat,panels:[],parent:group})
    }
    signs.get(key).panels.push(new T.PlaneGeometry(w,h).rotateY(angle).translate(x,y,z))
  }
  function tiles(bg,colors,cols,rows,bond=false){
    const c=canvas(256,256),w=256/cols,h=256/rows
    c.fillStyle=bg;c.fillRect(0,0,256,256)
    for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
      const x=i*w+(bond&&j%2===1?w/2:0),y=j*h
      c.fillStyle=pick(colors);c.fillRect(x,y,w-1,h-1)
      c.fillStyle='#ffffff42';c.fillRect(x,y,w-1,1)
      for(let q=0;q<w*h/70;q++){
        c.fillStyle=pick(['#ffffff1a','#5f416411','#ffffff25'])
        c.fillRect(x+Math.round(rnd()*(w-4)),y+Math.round(rnd()*(h-3)),1+Math.floor(rnd()*3),1)
      }
    }
    const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping
    return map
  }

  const entry=section(scene,gateX,0,gateZ)
  entry.rotation.y=angle
  group=section(entry,0,0,0)
  group.scale.set(sx,sy,sz)
  function gate(){
    const z=0, ivory='#fff2da',shade='#c1b3a4'
    const brick=tiles('#b37760',['#ac5141','#bd5c46','#ca6243','#b65743','#ac4e3d','#c35c43','#ae5039'],8,16,true)
    const clay=new T.MeshLambertMaterial({map:brick}),blocks=[]
    // 横向分段砌拱，使拱腹和立面都保留阶梯形像素边缘。
    arches.forEach(([x,r,spring],i)=>{
      const n=Math.round(r*3.2),top=11.47
      const left=edges[i], right=edges[i+1]
      const wall=(l,b,w)=>{
        const g=new T.BoxGeometry(w,top-b,2.3)
        const {uv,position}=g.attributes
        for(let j=0;j<uv.count;j++) uv.setXY(j,(position.getX(j)+l+w/2+position.getZ(j))/5.6,(position.getY(j)+(top+b)/2)/5.6)
        blocks.push(g.translate(l+w/2,(top+b)/2,z))
      }
      wall(left,0,x-r-left);wall(x+r,0,right-x-r)
      for(let j=-n;j<n;j++){
        const dx=(j+.5)*r/n, h=spring+Math.sqrt(r*r-dx*dx)
        wall(x+j*r/n,h,r/n)
        box(x+dx,h-.065,z,r/n+.008,.24,2.39,'#dfcfb8')
      }
      for(const f of [-1,1]){
        const count=n*2+1
        for(let j=0;j<count;j++){
          const a=Math.PI*(j+.5)/count,rad=r+.15
          box(x+rad*Math.cos(a),spring+rad*Math.sin(a),z+1.22*f,j===n?.85:.65,Math.PI*(r+.52)/count+.035,.32,j===n?'#fff7dd':j%2?ivory:'#f2e3ce',0,true,a)
        }
        for(const s of [-1,1]){
          box(x+s*(r+.12),spring/2,z+f*1.2,.49,spring,.38,ivory)
          box(x+s*(r+.12),spring,z+f*1.2,.7,.22,.48,'#fff4db')
        }
      }
    })
    mesh(mergeGeometries(blocks),clay,0,0,0)
    for(const x of edges){
      box(x,1.14,z,3.35,2.28,4,'#d8cabc')
      for(let i=0;i<4;i++)box(x,.53+.47*i,z,3.39,.42,4.04,i%2?'#e6d9c7':'#f6e8d5')
      box(x,.21,z,3.66,.42,4.2,shade)
      box(x,2.18,z,3.61,.34,4.17,ivory)
      for(const f of [-1,1])for(const s of [-1,1]){
        const ax=x+s*.78,az=z+f*1.55
        box(ax,6.44,az,1.12,8.36,1.14,'#fff6e2')
        box(ax,6.44,az,1.3,8.36,.78,'#eee2d1')
        box(ax,6.44,az,.74,8.36,1.33,'#fff9e9')
        for(let j=0;j<8;j++)box(ax,3.06+j,az,1.14,.04,1.17,'#decebd')
        for(const [y,w,h,c] of [[2.52,1.51,.34,'#f5e6d1'],[2.78,1.38,.2,ivory],[10.57,1.35,.26,shade],[10.8,1.52,.31,ivory],[11.1,1.67,.31,shade],[11.35,1.68,.24,ivory]])box(ax,y,az,w,h,w,c)
      }
    }
    box(0,11.68,z,61.67,.58,4.88,'#dccfbb')
    box(0,12.4,z,61.6,.97,4.46,'#faebd9')
    box(0,12.86,z,62,.16,4.69,shade)
    box(0,13.1,z,62.34,.35,5.17,ivory)
    for(const s of [-1,1]){
      for(let j=-40;j<=40;j++) box(j*.75,12.48,z+s*2.25,.31,.68,.28,'#ecdfce')
      box(0,12.5,z+s*2.51,11.92,2.35,.45,shade)
      box(0,12.5,z+s*2.78,11.64,2.16,.23,ivory)
      label('浙江大学',0,12.5,z+s*2.924,11.41,2.06,'#fff2dd','#772425','Scroll',s===1?0:Math.PI)
    }
    box(0,13.87,z,12.25,.34,6.1,ivory)
    box(0,13.68,z,11.98,.22,5.89,shade)
  }
  gate()

  const forecourt=section(entry,0,0,0)
  group=forecourt
  const paving=tiles('#b9aa99',['#e6d5bf','#f3e4cb','#e8dabc','#e4d3b9','#efdfca','#e3d3bc'],8,8,true)
  paving.repeat.set(1.76,7.56)
  plane(0,.029,12,14,60,new T.MeshLambertMaterial({map:paving}),true)
  for(const s of [-1,1]){
    for(const x of [5.38,5.76,6.83])box(x*s,.036,12,x===5.38?.105:.24,.008,60,x===5.76?'#9e7657':'#b79979',0,false)
    for(let j=0;j<12;j++){
      box(s*5.55,.043,-15+5*j,.84,.009,.84,'#a8896b',Math.PI/4,false)
      box(s*5.55,.049,-15+5*j,.47,.007,.47,'#ecddbc',Math.PI/4,false)
    }
  }

  const leafColors=[['#256342','#378148','#5fa540','#85c94e','#abd74b'],['#1d654a','#2e8752','#4cae58','#70c648','#9ed752'],['#8f4164','#cd6082','#ee8eab','#ffb1c5','#ffdae0']]
  function tree(x,z,k=1,type=0){
    const colors=leafColors[type],h=k*(5.5+rnd()*1.4)
    box(x,h*.46,z,.82*k,h*.95,.74*k,'#815335')
    box(x-.2*k,h*.4,z+.3*k,.35*k,h*.8,.35*k,'#99603b')
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,dx=Math.cos(a)*k,dz=Math.sin(a)*k
      box(x+.54*dx,.3*k,z+.54*dz,.69*k,.63*k,.65*k,'#73462e')
      box(x+.82*dx,h*.58,z+.72*dz,(i%2?.54:1.55)*k,.62*k,(i%2?1.5:.56)*k,'#70402b')
      box(x+1.25*dx,h*.68,z+1.24*dz,.55*k,h*.31,.53*k,'#805232')
    }
    for(let i=0;i<16;i++){
      const a=i*2.4,rad=(i<8?2.04:i<13?1.27:.68)*k
      const tx=x+Math.cos(a)*rad,tz=z+Math.sin(a)*rad,ty=h+((i<8?-.74:i<13?.6:1.74)+rnd()*.9)*k
      const w=(1.75+rnd()*1.27)*k, j=(i<8?0:i<13?1:2)+(rnd()>.52?1:0)
      box(tx,ty,tz,w,1.88*k,w*.95,colors[j])
      box(tx-.29*k,ty+.92*k,tz,w*.77,.67*k,w*.7,colors[j+1])
      if(i<13){
        for(let a=0;a<2;a++)box(tx+(rnd()-.5)*w*1.26,ty+(.8-rnd()*1.97)*k,tz+(rnd()-.5)*w*1.2,.86*k,.78*k,.87*k,colors[j+1])
      }
    }
  }

  function garden(x,z,w,d){
    box(x,.17,z,w+.32,.34,d+.32,'#c6ac8c',0,false)
    box(x,.36,z,w+.46,.12,d+.46,'#f6e5c7',0,false)
    box(x,.51,z,w,.24,d,'#568c39',0,false)
    for(let i=0;i<w*d*2.5;i++){
      const xx=x+(rnd()-.5)*(w-.25),zz=z+(rnd()-.5)*(d-.25)
      box(xx,.62+rnd()*.12,zz,.51,.36,.54,pick(['#649d2e','#83b934','#608f29','#78a731']),0,false)
      if(i%3){
        box(xx,.95,zz,.12,.41,.12,'#83ac43',0,false)
        box(xx,1.14+rnd()*.14,zz,.31,.28,.32,pick(['#fff9db','#ff9e24','#ff6b59','#ffe050','#ed507e','#ffefe6']),0,false)
      }
    }
  }
  function bench(x,z,rot=0){
    const b=(xx,yy,zz,w,h,d,c)=>box(x+Math.cos(rot)*xx+Math.sin(rot)*zz,yy,z+Math.cos(rot)*zz-Math.sin(rot)*xx,w,h,d,c,rot)
    for(const i of [-1,1]){
      b(i*1.25,.4,0,.17,.8,1,'#344144')
      b(i*1.25,1,-.45,.16,1.35,.13,'#344144')
    }
    for(let i=0;i<3;i++)b(0,.81,.33*i-.33,3.54,.14,.3,'#c07335')
    for(let i=0;i<2;i++)b(0,1.2+.33*i,-.39,3.54,.27,.12,'#ac5b2c')
  }
  function lamp(x,z,banner=false){
    const metal='#28434a'
    lamps.push(group.localToWorld(new T.Vector3(x,5.04,z)).toArray())
    box(x,2.4,z,.19,4.8,.19,metal)
    box(x,.34,z,.45,.68,.45,metal)
    box(x,.73,z,.31,.15,.31,'#ca9042')
    box(x,4.57,z,.86,.18,.86,metal)
    glow(x,5.04,z,.62,.8,.62,'#fff1b5')
    for(const a of [-.3,.3])for(const b of [-.3,.3])box(x+a,5,z+b,.06,.89,.06,metal)
    box(x,5.56,z,1.03,.21,1.03,metal)
    box(x,5.75,z,.65,.19,.65,metal)
    box(x,5.95,z,.21,.24,.21,'#e9ae45')
    if(banner){
      const s=Math.sign(x)
      box(x+s*.7,4.29,z,1.89,.105,.1,metal)
      box(x+s*.94,3.06,z,1.3,2.4,.06,'#175ba0')
      box(x+s*.94,1.95,z,1.3,.09,.1,'#ffcb5d')
      for(const f of [1,-1]){
        label('浙大',x+s*.94,3.44,z+.055*f,1.24,.64,'#175ba0','#fffbea','Scroll',f<0?Math.PI:0)
        label('1897',x+s*.94,2.78,z+.055*f,1.17,.43,'#175ba0','#fffbea','Pixel',f<0?Math.PI:0)
      }
    }
  }

  // 纵向花台围出中央步道，横穿广场的小路及两侧车道保留净空。
  for(const s of [-1,1]){
    for(const z of [-12,9,27.8,39])lamp(s*8.14,z,z!==39)
    for(const z of [14.8,33.3]){
      garden(s*10.1,z,2.42,7.6)
      bench(s*8.89,z+4.1,-s*Math.PI/2)
    }
    for(const [x,z,k,kind] of [[14.3,11,1.07,1],[12.7,27.9,1.14,s===1?2:0],[13.2,38.5,1.01,1],
      [24,14,1.17,0],[25.5,33,1.25,s===1?0:2],[40,11,1.34,1],[41,26,1.14,2],
      [14,-13,1.21,0],[25,-11,1.09,2],[42,-13,1.26,0]])tree(s*x,z,k,kind)
    for(const x of [10.3,26.7,40.9])garden(s*x,6.08,4.85,1.8)
    for(const x of [19.2,28.6,38.5])lamp(s*x,8.25,x===38.5)
    for(let i=0;i<6;i++){
      const x=s*29.4,z=10.7+i*1.68
      const col=['#e95c51','#f6b835','#3775c4','#42a687','#da5276','#3967a6'][i]
      box(x,3.25,z,.085,6.5,.085,'#d2c6b5')
      box(x,6.63,z,.19,.23,.19,'#e1ae45')
      for(let j=0;j<6;j++)box(x-s*(.16+.28*j),5.77-j*.047,z+Math.sin(j*1.2)*.13,.31,1.12-.08*j,.115,col,0,false)
    }
  }
  const auditorium=section(scene,1334.85,0,1226.15)
  group=section(auditorium,0,0,0)
  group.scale.set(1,1.10,1)
  const ivory='#fff1d7', red='#bc4030',teak='#762c27',tile='#35455b'
  function hall(){
    box(0,.96,-17,40,1.9,21,'#c4b9ad')
    box(0,1.91,-17,40.8,.35,21.6,ivory)
    for(let i=0;i<8;i++){
      box(0,1.9-.24*i,-6.12+.52*i,20,.26,.62,i%2?'#ded2bf':'#f2e7d5')
      for(const s of [-1,1]){
        box(s*10,2.31-.24*i,-6.12+.52*i,.53,1.2,.58,'#ede4d5')
        if(i%3===0)box(s*10,2.98-.24*i,-6.12+.52*i,.68,.48,.63,'#fff6dd')
      }
    }
    box(0,6.53,-18.1,35,9.1,14,'#882f29')
    for(let i=-12;i<=12;i++){
      box(1.34*i,5.09,-10.94,1.23,5.98,.34,teak)
      glow(1.34*i,6,-10.66,1.12,3.54,.15,'#4a3340')

      for(let j=0;j<3;j++)box(1.34*i+(j-1)*.29,6,-10.51,.08,3.6,.09,'#c57445')
      for(let j=0;j<5;j++)box(1.34*i,4.6+j*.7,-10.54,1.1,.1,.09,'#dc8654')
      box(1.34*i,3.15,-10.63,.95,1.56,.14,red)
    }
    for(const z of [-8,-26]){
      box(0,8.38,z,39,.9,1.5,teak)
      box(0,8.87,z,40,.2,1.66,'#dc8748')
      for(let i=-4;i<=4;i++){
        const x=i*4.38
        if(i!==0){
          box(x,5.47,z,.81,6.9,.86,red)
          box(x,2.45,z,1.15,.79,1.1,'#c7baa5')
          box(x,7.89,z,1.21,.66,1.28,'#a52d21')
          box(x,8.27,z,1.89,.39,1.54,'#d46f37')
        }
        if(z===-8&&Math.abs(i)===1){
          box(x,6.9,z-1.2,.1,2,.13,'#bb7129')
          glow(x,6.3,z-1.2,1,1.49,1,'#ffd463')
          box(x,6.39,z-1.2,1.35,1.19,1.33,'#ff3c24')
          box(x,5.23,z-1.2,.21,.79,.22,'#ef8f28')
        }
      }
    }
    function roof(y,w,d,n,dh){
      for(let j=0;j<n;j++){
        const width=w-j*.89,depth=d-j*1.41, level=y+j*dh
        box(0,level,-17,width,dh+.1,depth,j%2?tile:'#4d6174')
        for(const s of [-1,1]){
          for(let k=0;k<4;k++){
            const rise=k*k*.132
            box(s*(width/2-1.33+k*.83),level+rise,-17,1.04,dh+.29,depth+.28*k,'#405064')
            for(const f of [-1,1])box(s*(width/2-1.33+k*.83),level+rise+dh*.51,-17+f*(depth/2+.19*k),1.08,.23,.5,'#667484')
          }
          for(let i=-Math.floor(width/1.12);i<=width/1.12;i++)box(i*.54,level+dh*.5,-17+s*(depth*.5-.32),.21,.21,.94,'#65798b')
        }
      }
    }
    roof(9.23,41,22,5,.47)
    box(0,12,-17,31,3,13,red)
    for(let i=-10;i<=10;i++)glow(i*1.46,12.28,-10.4,1.27,1.37,.3,'#4c3340')
    roof(13.05,34,16,11,.5)
    box(0,18.74,-17,27,.86,1.1,tile)
    for(const s of [-1,1]){
      box(s*13.32,19.19,-17,.9,.82,.96,tile)
      box(s*13.56,19.75,-17,.59,.41,.72,'#50647b')
    }
    box(0,8.01,-6.4,8.16,2.03,.52,'#f8b848')
    label('求是大讲堂',0,8.01,-6.12,7.96,1.82,'#282736','#ffd785')
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const x=s*(11.22+i*1.8)
      box(x,2.58,-6.98,.38,1.5,.38,ivory)
      box(x,3.34,-6.98,.51,.21,.52,ivory)
      box(x,2.78,-6.98,1.94,.3,.29,ivory)
    }
  }
  hall()

  // 南面门廊接大讲堂正殿。保留北侧和西侧用地轮廓的退台，屋面以三段瓦坡分级收分。
  const outline=mapData.buildings.find(b=>b.id==='w529029530').p[0]
  const wing=[]
  for(let i=0;i<outline.length;i+=2){
    if(outline[i+1]<1201)wing.push(new T.Vector2(outline[i]-1334.85,1226.15-outline[i+1]))
  }
  const shape=new T.Shape(wing)
  for(const [y,h,col] of [[0,1.7,'#bcad9c'],[1.7,.32,ivory],[2.02,6.94,'#9e352d'],[8.96,.7,tile]]){
    const geo=new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:h})
    geo.rotateX(-Math.PI/2)
    mesh(geo,new T.MeshLambertMaterial({color:col}),0,y,0)
  }
  for(let i=0;i<wing.length;i++){
    const a=wing[i],b=wing[(i+1)%wing.length],len=a.distanceTo(b),rot=Math.atan2(b.y-a.y,b.x-a.x)
    const count=Math.ceil(len/3.9)
    for(let j=0;j<count;j++){
      const p=a.clone().lerp(b,(j+.5)/count)
      box(p.x,5.36,-p.y,len/count-.4,5.68,.3,teak,rot)
      glow(p.x,5.76,-p.y,len/count-.8,3.83,.39,'#593840',rot)
      for(let k=-1;k<=1;k++){
        const dx=k*(len/count-.75)/4
        box(p.x+dx*Math.cos(rot),5.8,-p.y+dx*Math.sin(rot),.095,3.94,.5,'#c5834d',rot,false)
        box(p.x,5.8+k,-p.y,len/count-.64,.09,.49,'#c5834d',rot,false)
      }
    }
    box((a.x+b.x)/2,8.77,-(a.y+b.y)/2,len+.7,.33,.9,'#be6835',rot)
    box((a.x+b.x)/2,9.12,-(a.y+b.y)/2,len+1.5,.47,1.68,'#425369',rot)
  }
  function wingRoof(x,z,w,d,n,dh){
    x-=1334.85;z-=1226.15
    for(let i=0;i<n;i++){
      const y=9.81+i*dh,width=w-i*1.83,depth=d-(d-1.4)*i/n
      box(x,y,z,width,dh+.04,depth,i%2?'#38495f':'#435971')
      for(const side of [-1,1]){
        box(x+side*width/2,y+.28,z,1.34,dh+.18,depth+.88,'#536c82')
        box(x,y+.25,z+side*depth/2,width,.19,.33,'#647a90')
      }
    }
    box(x,9.94+n*dh,z,w-n*1.83+.9,.92,1.27,'#2f4159')
  }
  wingRoof(1331,1180.35,56,41.6,12,.51)
  wingRoof(1296.2,1180.2,20.5,15.7,6,.46)
  wingRoof(1334.3,1159.5,32.2,7.5,5,.42)
  const courtyard=section(auditorium,0,0,0)
  group=courtyard
  for(const s of [-1,1]){
    lamp(s*11.39,-1.18)
    lamp(s*8.96,10.48)
    garden(s*10.9,4.39,7.2,1.8)
    tree(s*14.2,8.02,1.03,s===1?0:2)
    bench(s*11.72,7.5)
  }

  for(const {parent,mat,panels} of signs.values()){
    const m=new T.Mesh(mergeGeometries(panels),mat)
    m.receiveShadow=true
    parent.add(m)
  }
  for(const {parent,cast,lit,boxes} of batches.values()){
    const inst=new T.InstancedMesh(cube,lit?illum:base,boxes.length)
    boxes.forEach(([x,y,z,w,h,d,c,rot,tilt],i)=>{
      temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,rot,tilt)
      temp.updateMatrix();inst.setMatrixAt(i,temp.matrix);inst.setColorAt(i,new T.Color(c))
    })
    inst.castShadow=cast;inst.receiveShadow=true;inst.computeBoundingSphere()
    parent.add(inst)
  }
  function update(x,z,night){
    forecourt.visible=(x-gateX)**2+(z-gateZ)**2<400**2
    courtyard.visible=(x-1334.85)**2+(z-1220)**2<400**2
    illum.emissiveIntensity=night?.9:0
    for(const {mat} of signs.values())mat.emissiveIntensity=night?.58:0
  }
  return {blocked,update,lamps}
}
