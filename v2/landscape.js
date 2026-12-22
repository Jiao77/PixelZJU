import * as T from 'three'
import {canvas,texture,drawPath,rnd,pick} from './world.js'
import {pavement} from './pavement.js'
import {meadow,details} from './terrain.js'
import {layouts} from './sports.js'

function fill(c,path,color){c.fillStyle=color;c.fill(path,'evenodd')}
function edge(c,path,w,color){c.strokeStyle=color;c.lineWidth=w;c.stroke(path)}
function shore(c,shape,lake,yq){
  edge(c,shape,2.6,'#7cb367');edge(c,shape,1.2,'#e2daaa')
  fill(c,shape,lake)
  c.save();c.clip(shape,'evenodd')
  const band=yq?.46:1
  for(const [w,tint] of [[28,'#46bbce66'],[17,'#43d2ce55'],[9,'#78dec567'],[4,'#a7ecd0a8']])edge(c,shape,w*band,tint)
  c.restore()
}
const fieldColors={soccer:'#70b948',basketball:'#357f81',tennis:'#327f80',volleyball:'#327f80',running:'#cf5d46',shooting:'#598e71'}
function oval(rz,rx=rz*5/6){
  const path=new Path2D()
  path.ellipse(83,100,rx,rz,0,Math.PI*.5,Math.PI*1.5)
  path.ellipse(237,100,rx,rz,0,-Math.PI*.5,Math.PI*.5)
  path.closePath()
  return path
}
const lanes=Array.from({length:9},(_,i)=>oval(96-i*2.4))
const track=oval(100,83),hollowTrack=new Path2D(track)
hollowTrack.addPath(oval(73,73*.83))
// 与漫游场地共用 320 × 200 的局部坐标，按单块场地在屏幕上的尺寸取舍细线。
function markings(c,{kind,half,straight,rings},scale){
  const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
  const arc=(x,y,r,a=0,b=Math.PI*2)=>{c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
  const paint=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const soccer=kind==='soccer',basket=kind==='basketball'
  c.strokeStyle='#fffbe7'
  if(kind==='running'){
    if(!straight)fill(c,rings.length>1?hollowTrack:track,fieldColors.running)
    const spacing=straight?24:2.4,px=spacing*scale
    const step=px>=2?1:px>=1?2:4
    c.lineWidth=Math.max(.66,.8/scale)
    for(let i=0;i<=8;i+=step){
      if(straight)line(0,4+i*spacing,320,4+i*spacing)
      else c.stroke(lanes[i])
    }
    if(straight){
      c.lineWidth=.95
      for(const x of [16,304])line(x,4,x,196)
    }else if(step===1)for(const x of [83,237]){line(x,4,x,23.2);line(x,176.8,x,196)}
    return
  }
  c.lineWidth=Math.max(soccer?.88:1.62,.85/scale)
  if(kind==='shooting'){
    paint(0,0,28,200,'#b3a287')
    for(let i=0;i<=6;i++){
      const y=7+i*31
      line(25,y,310,y)
      if(i<6)paint(298,y+8,5,15,'#ffdc98')
    }
    return
  }
  if(soccer)for(let i=1;i<12;i+=2)paint(6+i*308/12,0,308/12,200,'#83c752')
  else if(basket)paint(12,16,296,168,'#5ca098')
  else if(kind==='tennis')paint(20,17,280,166,'#318cbe')
  else paint(16,18,288,164,'#378fb5')
  const [x,y]=soccer?[6,6]:basket?[12,16]:kind==='tennis'?[20,17]:[16,18]
  c.strokeRect(x,y,320-2*x,200-2*y)
  line(160,y,160,200-y)
  if(kind==='tennis'){
    if(scale>=.12){line(20,38,300,38);line(20,162,300,162)}
    if(scale>=.09){c.strokeRect(85,38,150,124);line(85,100,235,100)}
  }else if(kind==='volleyball'){
    if(scale>=.1)for(const x of [112,208])line(x,18,x,182)
  }else{
    if(scale>=.12)arc(160,100,soccer?26:19)
    for(let side=0;side<(half?1:2);side++){
      c.save()
      if(side){c.translate(320,0);c.scale(-1,1)}
      if(soccer){
        c.strokeRect(6,43,48,114);c.strokeRect(6,74,16,52)
        if(scale>=.28){
          arc(37,100,25,-.82,.82);arc(37,100,1.3)
          arc(6,6,4,0,Math.PI*.5);arc(6,194,4,-Math.PI*.5,0)
          paint(1,89,5,22,'#d5f5c7');c.strokeRect(1,89,5,22)
        }
      }else{
        paint(12,73,61,54,'#db8356')
        if(scale>=.14){
          c.strokeRect(12,73,61,54);arc(73,100,19)
          arc(28,100,72,-1.42,1.42);line(12,29,39,29);line(12,171,39,171)
        }
        if(scale>=.35){line(23,90,23,110);arc(28,100,3)}
      }
      c.restore()
    }
  }
}
function field(c,{path,layout},pixels){
  const {kind,angle,x0,z0,w,h,n,m,half,backdrop,straight}=layout
  // 环道按长宽画连续弧线，原始多边形在弯道处的弦会切断外侧分道线。
  const clip=kind!=='running'||straight
  if(clip)fill(c,path,fieldColors[kind])
  if(backdrop)return
  c.save()
  if(clip)c.clip(path,'evenodd')
  c.rotate(angle);c.translate(x0,z0)
  c.lineCap='butt'
  const sx=w/n/(half?160:320),sz=h/m/200
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    c.save();c.translate(i*w/n,j*h/m);c.scale(sx,sz)
    markings(c,layout,pixels*sz)
    c.restore()
  }
  c.restore()
}
// 按米保存轮廓。缩放只重画视口内的图形，预留路肩、屋檐投影和树冠的边距。
function feature(rings,closed=true){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const ring of rings)for(let j=0;j<ring.length;j+=2){
    x0=Math.min(x0,ring[j]);x1=Math.max(x1,ring[j])
    z0=Math.min(z0,ring[j+1]);z1=Math.max(z1,ring[j+1])
  }
  return {path:drawPath(rings,closed),x0,z0,x1,z1}
}
const leaves=[
  ['#3f7951','#5a9e51','#92c865'],['#36765c','#4d996a','#83bd72'],
  ['#bd715c','#ef9883','#ffc7a4'],['#528247','#7fb04e','#b4d567']
]
function cartography(data,yq,squares,border,w,h){
  const lots=squares.map(p=>feature(p)),ponds=data.ponds.map(p=>feature(p))
  const fields=[],outerTracks=[]
  for(const layout of layouts(data.sports)){
    // 东操场内圈步道沿测绘折线延伸，空心环道覆盖它伸入分道线的部分。
    const group=layout.kind==='running'&&layout.rings.length>1?outerTracks:fields
    group.push({...feature(layout.rings),layout})
  }
  const planned=data.planned.map(([,p])=>feature(p))
  const ways=data.roads.map(([width,kind,coords,,bridge])=>({...feature([coords],false),width,kind,bridge}))
  const buildings=data.buildings.map(b=>{
    const dorm=/舍|幢|学园/.test(b.n),spec=/教学|图书|体育|博物|大讲堂|月牙|大门/.test(b.n)
    const color=b.n.includes('在建')?'#bdbdab':spec?'#fff0c2':dorm?'#dd9270':b.c[0]<1500?'#e3a579':'#f3ce98'
    return {...feature(b.gate?b.gate.walls:b.p),color,spec}
  })
  const frame=new Path2D();frame.rect(0,0,w,h);frame.addPath(border)
  const crown=new Path2D('M-.5 -.2L-.23 -.48H.21L.5 -.18V.16L.21 .46H-.23L-.5 .2Z')
  const light=new Path2D('M-.33 -.36L-.13 -.54H.13L.27 -.4L.06 -.39L-.15 -.2H-.33Z')
  return function drawAtlas(a){
    const m=a.getTransform(),left=-m.e/m.a-12,top=-m.f/m.d-12
    const right=(a.canvas.width-m.e)/m.a+12,bottom=(a.canvas.height-m.f)/m.d+12
    const visible=({x0,z0,x1,z1})=>x0<=right&&x1>=left&&z0<=bottom&&z1>=top
    a.save();a.lineCap=a.lineJoin='round'
    a.fillStyle='#99ba92';a.fillRect(0,0,w,h)
    fill(a,border,yq?'#91c876':'#97cd69')
    edge(a,border,16,'#d0d5bb');edge(a,border,11,'#919d99')
    for(const plot of planned)if(visible(plot))fill(a,plot.path,'#b6cd88')
    for(const site of fields)if(visible(site))field(a,site,m.d)
    for(const pond of ponds)if(visible(pond))shore(a,pond.path,'#379dbd',yq)
    for(const lot of lots)if(visible(lot))fill(a,lot.path,'#e8d9bd')
    const roads=ways.filter(visible)
    for(const {width,kind,path,bridge} of roads)edge(a,path,width+(bridge?2:kind?1.5:.9),bridge?'#879795':kind?'#ead9b0':'#bbb38c')
    for(const j of [0,1,2])for(const {width,kind,path} of roads)if(kind===j)edge(a,path,width,['#f1dfb7','#c9c2ac','#87939d'][kind])
    a.setLineDash([3.4,3.8])
    for(const {width,kind,path} of roads)if(kind===2&&width>=6)edge(a,path,.37,'#fbf1c3bb')
    a.setLineDash([])
    for(const site of outerTracks)if(visible(site))field(a,site,m.d)
    fill(a,frame,'rgba(245,238,205,.66)');edge(a,border,2.5,'#496d62')
    for(const [x,z,k,type] of data.trees){
      if(x<left||x>right||z<top||z>bottom)continue
      const [dark,mid,topColor]=leaves[type],d=k*.05
      a.save();a.translate(x,z);a.scale(d,d)
      fill(a,crown,dark);a.translate(-.054,-.15);a.scale(.91,.91)
      fill(a,crown,mid);fill(a,light,topColor);a.restore()
    }
    a.setLineDash([7,5])
    for(const plot of planned)if(visible(plot))edge(a,plot.path,2.3,'#a78052')
    a.setLineDash([])
    for(const b of buildings)if(visible(b)){
      a.save();a.translate(2,4);fill(a,b.path,'#54705198');a.restore()
      fill(a,b.path,b.color)
      edge(a,b.path,1.7,b.spec?'#7a5346':'#8f6853')
      a.save();a.clip(b.path,'evenodd');edge(a,b.path,6,'#ffffff42');a.restore()
    }
    a.restore()
  }
}
export function landscape(scene,data,yq){
  const w=2700,h=2220,k=1.5,c=canvas(w*k,h*k)
  c.scale(k,k);c.lineJoin=c.lineCap='round'
  c.fillStyle='#99ba92';c.fillRect(0,0,w,h)
  const edgeOfTown=drawPath(data.border)
  fill(c,edgeOfTown,yq?'#91c876':'#97cd69')
  const pattern=canvas(512,512)
  for(let j=0;j<4600;j++){
    pattern.fillStyle=pick(['#629a4922','#f1fa8924','#c4e4712b','#5696481e'])
    const x=rnd()*512,y=rnd()*512,w=rnd()*5,h=rnd()*3
    pattern.fillRect(x,y,w+.75,h+.5)
    if(j%4===0)pattern.fillRect(x-w*.5,y+1,w+1,h+.3)
  }
  fill(c,edgeOfTown,c.createPattern(pattern.canvas,'repeat'))
  const squares=[...data.paved]
  function plaza(x,z,width,depth,angle=0){
    const ring=[],cs=Math.cos(angle),sn=Math.sin(angle)
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      ring.push(x+(a*width*cs+b*depth*sn)/2,z+(-a*width*sn+b*depth*cs)/2)
    }
    squares.push([ring])
  }
  if(!yq){
    plaza(1348,1072.5,15,41)
    plaza(1408,1127,45,11)
    plaza(1849,1181.5,77,31)
    plaza(1799,1167,20,19)
    plaza(2223,1202,14,11)
    plaza(2212,951,50,15)
    plaza(2237,974,13,45)
    plaza(2004,877,42,36,.169)
    plaza(1953,881,22,25,.169)
    plaza(1975,947,43,23,.169)
    plaza(2188,1207,15,21)
  }
  for(const b of data.buildings)if(['月牙楼','小剧场A座','小剧场B座','基础图书馆','主图书馆'].includes(b.n))edge(c,drawPath(b.p),12,'#e3dbc5')
  for(const [name,p] of data.planned){
    const shape=drawPath(p)
    fill(c,shape,'#b6cd88')
    c.setLineDash([6,4]);edge(c,shape,1.9,'#ede2ae');c.setLineDash([])
  }
  const water=canvas(192,192)
  water.fillStyle='#379dbd';water.fillRect(0,0,192,192)
  for(let j=0;j<330;j++){
    water.fillStyle=pick(['#51bfd536','#69cdda2e','#21699930','#9ee5df26'])
    const x=rnd()*192,y=rnd()*192,w=rnd()*9,h=rnd()*2.4
    water.fillRect(x,y,2+w,h+.4)
    water.fillRect(x+2,y+1,w,h)
  }
  const lake=c.createPattern(water.canvas,'repeat')
  for(const p of data.ponds)shore(c,drawPath(p),lake,yq)
  for(const b of data.buildings){
    if(b.id==='w519369434')continue
    const p=drawPath(b.p)
    edge(c,p,3,'#d7cca9')
    c.save();c.translate(2,-2);fill(c,p,'rgba(30,57,60,.19)');c.restore()
  }
  pavement(scene,squares,data)
  for(const [x,z,scale] of data.trees){c.fillStyle='#5c994c77';c.fillRect(x-1,z-3,scale*.037,scale*.033)}
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:texture(c),aoMap:meadow(w,h),aoMapIntensity:1.15}))
  plane.material.map.magFilter=T.LinearFilter
  plane.rotation.x=-Math.PI/2;plane.position.set(w/2,0,h/2);plane.receiveShadow=true
  scene.add(plane)
  const surface=details(scene,data,yq)
  const base=new T.Mesh(new T.PlaneGeometry(12000,12000),new T.MeshLambertMaterial({color:'#9bbd98'}))
  base.rotation.x=-Math.PI/2;base.position.set(w/2,-.5,h/2);scene.add(base)
  const a=canvas(w,h),drawAtlas=cartography(data,yq,squares,edgeOfTown,w,h)
  drawAtlas(a)
  const mask=canvas(w,h)
  mask.fillStyle='#111';mask.fillRect(0,0,w,h)
  fill(mask,edgeOfTown,'#fff');edge(mask,edgeOfTown,14,'#fff')
  const cutout=plane.material.clone()
  cutout.alphaMap=texture(mask);cutout.alphaTest=.5
  const normal=plane.material
  const paper=new T.MeshBasicMaterial({color:'#e5ebd6'})
  const outside=base.material
  function overview(full){
    plane.material=full?cutout:normal
    base.material=full?paper:outside
    surface.visible=!full
  }
  return {atlas:a.canvas,overview,drawAtlas}
}
