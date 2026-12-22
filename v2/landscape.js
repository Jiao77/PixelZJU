import * as T from 'three'
import {canvas,texture,drawPath,rnd,pick} from './world.js'
import {pavement} from './pavement.js'
import {meadow,details} from './terrain.js'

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
function field(c,kind,p,shape=drawPath(p)){
  const r=p[0]
  const turf=kind==='soccer',track=kind==='running'
  const base=turf?'#74bd56':track?'#dc7751':kind==='basketball'?'#519c98':'#54aebb'
  fill(c,shape,base)
  edge(c,shape,.85,'#fff2c7')
  if(track){
    c.save();c.clip(shape,'evenodd')
    for(let i=1;i<6;i++){edge(c,shape,2*(7-i)*1.28,'#f1b695');edge(c,shape,2*(7-i)*1.28-.8,base)}
    c.restore();return
  }
  let rot=0,m=0
  for(let i=0;i<r.length;i+=2){
    const dx=r[(i+2)%r.length]-r[i],dz=r[(i+3)%r.length]-r[i+1]
    if(dx*dx+dz*dz>m){rot=Math.atan2(dz,dx);m=dx*dx+dz*dz}
  }
  const co=Math.cos(rot),sn=Math.sin(rot),xs=[],zs=[]
  for(let i=0;i<r.length;i+=2){xs.push(r[i]*co+r[i+1]*sn);zs.push(-r[i]*sn+r[i+1]*co)}
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...zs)-Math.min(...zs)
  c.save();c.clip(shape);c.rotate(rot);c.translate(Math.min(...xs),Math.min(...zs))
  if(turf)for(let i=0;i<12;i+=2){c.fillStyle='#87c95b';c.fillRect(i*w/12,0,w/12,h)}
  c.strokeStyle='#fffbe3';c.lineWidth=turf?.8:.46
  c.strokeRect(1,1,w-2,h-2)
  c.beginPath();c.moveTo(w/2,1);c.lineTo(w/2,h-1);c.stroke()
  c.beginPath();c.arc(w/2,h/2,Math.min(w,h)*.133,0,Math.PI*2);c.stroke()
  for(const side of [0,1]){
    const x=side?w-1:1,sgn=side?-1:1
    c.strokeRect(x,h*.21,sgn*w*.15,h*.58)
    if(turf)c.strokeRect(x,h*.36,sgn*w*.06,h*.28)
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
  const fields=data.sports.map(([kind,p])=>({...feature(p),kind,p}))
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
    for(const site of fields)if(visible(site))field(a,site.kind,site.p,site.path)
    for(const pond of ponds)if(visible(pond))shore(a,pond.path,'#379dbd',yq)
    for(const lot of lots)if(visible(lot))fill(a,lot.path,'#e8d9bd')
    const roads=ways.filter(visible)
    for(const {width,kind,path,bridge} of roads)edge(a,path,width+(bridge?2:kind?1.5:.9),bridge?'#879795':kind?'#ead9b0':'#bbb38c')
    for(const j of [0,1,2])for(const {width,kind,path} of roads)if(kind===j)edge(a,path,width,['#f1dfb7','#c9c2ac','#87939d'][kind])
    a.setLineDash([3.4,3.8])
    for(const {width,kind,path} of roads)if(kind===2&&width>=6)edge(a,path,.37,'#fbf1c3bb')
    a.setLineDash([])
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
  for(const [kind,p] of data.sports)field(c,kind,p)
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
