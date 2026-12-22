import * as T from 'three'
import {canvas,texture,drawPath,rnd,pick} from './world.js'
import {pavement} from './pavement.js'

function fill(c,path,color){c.fillStyle=color;c.fill(path,'evenodd')}
function edge(c,path,w,color){c.strokeStyle=color;c.lineWidth=w;c.stroke(path)}
function field(c,kind,p){
  const shape=drawPath(p),r=p[0]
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
export function landscape(scene,data,yq){
  const w=2700,h=2220,k=1.5,c=canvas(w*k,h*k)
  c.scale(k,k);c.lineJoin=c.lineCap='round'
  c.fillStyle='#99ba92';c.fillRect(0,0,w,h)
  const edgeOfTown=drawPath(data.border)
  fill(c,edgeOfTown,yq?'#8fc472':'#94c966')
  edge(c,edgeOfTown,16,'#d0d5bb');edge(c,edgeOfTown,11,'#919d99')
  const pattern=canvas(512,512)
  for(let j=0;j<4600;j++){
    pattern.fillStyle=pick(['#629a4938','#f1fa894a','#c4e47155','#56964822'])
    pattern.fillRect(rnd()*512|0,rnd()*512|0,1+(rnd()*5|0),1+(rnd()*3|0))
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
  water.fillStyle='#49b5cf';water.fillRect(0,0,192,192)
  for(let j=0;j<330;j++){
    water.fillStyle=pick(['#51bfd5','#69cdda','#389fbd','#9ee5df'])
    water.fillRect(rnd()*192|0,rnd()*192|0,1+(rnd()*6|0),rnd()+.2)
  }
  const lake=c.createPattern(water.canvas,'repeat')
  for(const p of data.ponds){
    const shape=drawPath(p)
    edge(c,shape,3.5,'#6caa69');edge(c,shape,2,'#e2daaa')
    fill(c,shape,lake);edge(c,shape,.8,'#aaebdb')
  }
  for(const b of data.buildings){
    if(b.id==='w519369434')continue
    const p=drawPath(b.p)
    edge(c,p,3,'#d7cca9')
    c.save();c.translate(2,-2);fill(c,p,'rgba(30,57,60,.19)');c.restore()
  }
  pavement(scene,squares,data)
  for(const [x,z,scale] of data.trees){c.fillStyle='#5c994c77';c.fillRect(x-1,z-3,scale*.037,scale*.033)}
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:texture(c)}))
  plane.material.map.magFilter=T.LinearFilter
  plane.rotation.x=-Math.PI/2;plane.position.set(w/2,0,h/2);plane.receiveShadow=true
  scene.add(plane)
  const base=new T.Mesh(new T.PlaneGeometry(12000,12000),new T.MeshLambertMaterial({color:'#9bbd98'}))
  base.rotation.x=-Math.PI/2;base.position.set(w/2,-.5,h/2);scene.add(base)
  const a=canvas(w,h)
  a.drawImage(c.canvas,0,0,w,h)
  for(const p of squares)fill(a,drawPath(p),'#e8d9bd')
  // 平面图另画道路，漫游视角由实体路面接收投影。
  a.lineCap=a.lineJoin='round'
  const ways=data.roads.map(([width,kind,coords,,bridge])=>({width,kind,path:drawPath([coords],false),bridge}))
  for(const {width,kind,path,bridge} of ways)edge(a,path,width+(bridge?2:kind?1.5:.9),bridge?'#879795':kind?'#ead9b0':'#bbb38c')
  for(const j of [0,1,2])for(const {width,kind,path} of ways)if(kind===j)edge(a,path,width,['#f1dfb7','#c9c2ac','#87939d'][kind])
  a.save()
  a.beginPath();a.rect(0,0,w,h)
  const frame=new Path2D();frame.rect(0,0,w,h);frame.addPath(edgeOfTown)
  fill(a,frame,'rgba(245,238,205,.66)');edge(a,edgeOfTown,2.5,'#496d62');a.restore()
  for(const [x,z,k,type] of data.trees){
    const d=k*.05;a.fillStyle='#43895d';a.fillRect(x-d*.5,z-d*.48,d,d)
    a.fillStyle=type===2?'#eea292':'#60a557';a.fillRect(x-d*.5,z-d*.7,d*.88,d*.84)
  }
  for(const [n,p] of data.planned){a.setLineDash([7,5]);edge(a,drawPath(p),2.3,'#a78052');a.setLineDash([])}
  for(const b of data.buildings){
    const path=drawPath(b.gate?b.gate.walls:b.p),dorm=/舍|幢|学园/.test(b.n),spec=/教学|图书|体育|博物|大讲堂|月牙|大门/.test(b.n)
    a.save();a.translate(2,4);fill(a,path,'#54705198');a.restore()
    fill(a,path,b.n.includes('在建')?'#bdbdab':spec?'#fff0c2':dorm?'#dd9270':b.c[0]<1500?'#e3a579':'#f3ce98')
    edge(a,path,1.7,spec?'#7a5346':'#8f6853')
    a.save();a.clip(path,'evenodd');edge(a,path,6,'#ffffff42');a.restore()
  }
  const mask=canvas(w,h)
  mask.fillStyle='#111';mask.fillRect(0,0,w,h)
  fill(mask,edgeOfTown,'#fff');edge(mask,edgeOfTown,14,'#fff')
  const cutout=plane.material.clone()
  cutout.alphaMap=texture(mask);cutout.alphaTest=.5
  const normal=plane.material
  const paper=new T.MeshBasicMaterial({color:'#e5ebd6'})
  const meadow=base.material
  function overview(full){
    plane.material=full?cutout:normal
    base.material=full?paper:meadow
  }
  return {atlas:a.canvas,overview}
}
