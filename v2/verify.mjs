import {chromium} from 'playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const js=await build({stdin:{contents:`
  import * as T from 'three'
  import {build,places} from './world.js'
  import {views} from './views.js'
  import {colonnade,libraryFloor} from './libraries.js'
  import data from './map.json'
  import routes from './routes.json'
  import {steering} from './steering.js'
  import {planner} from './navigation.js'
  import {sites} from './adventure.js'
  import {lines} from './transit.js'
  import {yuquanPoints,yuquanStudents,yuquanCats,yuquanFlowers,yuquanNights} from './yuquan.js'
  const scene=new T.Scene()
  let sim=build(scene)
  const invalid=[],start=[],badRoute=[],wrong=[]
  for(const b of data.buildings)if(!sim.can(...b.go))invalid.push(b.n||b.id)
  for(const p of places)if(!sim.can(...p.spawn)||!sim.can(p.x,p.z))start.push(p.name)
  for(const v of views)if(!sim.can(...v.walk))start.push(v.name)
  for(const p of sites)if(!sim.can(p.x,p.z))start.push(p.name)
  for(const l of lines){
    for(const p of l.stops)if(!sim.can(p.x,p.z))start.push(l.name+p.name)
    for(let s=0;s<l.length;s+=.5){
      const p=l.point(s)
      if(!sim.can(p.x,p.z)){badRoute.push([l.name,s,p]);break}
    }
  }
  for(let z=933;z<977;z+=.15)if(!sim.can(2222.55,z))invalid.push('基图柱廊 '+z)
  if(colonnade.some(([x,z])=>sim.can(x,z))||libraryFloor(2222,966)<1.8)invalid.push('基图台阶')
  const tilt=Math.atan(1/Math.SQRT2)
  if(!sim.foreground(1839,1185,Math.PI/4,tilt).has('w232499590'))invalid.push('西教遮挡')
  if(!sim.foreground(528,1428.6,-3*Math.PI/4,tilt).has('w703251457'))invalid.push('玉湖遮挡')
  for(const v of views)if(Math.abs(Math.cos(2*v.yaw))>1e-6||Math.abs(v.angle-tilt)>1e-6)invalid.push(v.name+'角度')
  if(!sim.can(1818.7,1181.6)||!sim.can(1956,915))invalid.push('连廊底部')
  let samples=0,guided=0
  const roads=steering(data.roads)
  // 碧峰东门两侧仍是实墙，沿路单键进出时不能在门槛处脱离路网。
  if(sim.can(1559,542)||sim.can(1562,559)||!sim.blocked(1560.5,549.9,5))invalid.push('碧峰东门墙体')
  let gate={x:1577,z:547.3}
  for(const dx of [-1,1]){
    roads.reset()
    for(let i=0;i<110;i++){
      const p=roads.step(gate,dx,0,Math.PI/4,.35)
      if(!p||!sim.can(p.x,p.z)){badRoute.push(['碧峰东门',gate]);break}
      gate=p
    }
    if(dx<0?gate.x>1541:gate.x<1576)badRoute.push(['碧峰东门未穿过',gate])
  }
  for(const r of routes){
    let failed=false
    const path=r.path
    roads.route(path)
    let p={x:path[0],z:path[1]}
    for(let j=0;j<r.length*3.2;j++){
      const next=roads.step(p,0,-1,Math.PI/4,.35)
      if(!next||!roads.gold||!sim.can(next.x,next.z)||Math.hypot(next.x-p.x,next.z-p.z)>.350001)break
      p=next
      if(Math.hypot(p.x-path.at(-2),p.z-path.at(-1))<.01){guided++;break}
    }
    if(Math.hypot(p.x-path.at(-2),p.z-path.at(-1))>=.01)badRoute.push([r.name,'单键引导',p])
    for(let i=2;i<path.length;i+=2){
      const u=path[i-2],v=path[i-1],dx=path[i]-u,dz=path[i+1]-v,n=Math.ceil(Math.hypot(dx,dz)/.25)
      for(let j=0;j<=n;j++){samples++;if(!sim.can(u+dx*j/n,v+dz*j/n))failed=true}
    }
    if(failed)badRoute.push(r.name)
  }
  let plan=planner(data.roads,sim)
  const [x,z]=places[0].spawn
  const entrances=data.buildings.map(b=>({x:b.go[0],z:b.go[1],name:b.n||b.id}))
  const targets=[...places,...sites,...entrances,...sim.stops]
  const checkTrip=(from,to)=>{
    const {path,length,error}=plan(from,to)
    if(error){badRoute.push([to.name,error]);return}
    if(path[0]!==from.x||path[1]!==from.z||path.at(-2)!==to.x||path.at(-1)!==to.z)badRoute.push([to.name,'起终点'])
    let total=0
    for(let i=2;i<path.length;i+=2){
      const a=path[i-2],b=path[i-1],dx=path[i]-a,dz=path[i+1]-b,d=Math.hypot(dx,dz),n=Math.ceil(d/.35)
      total+=d
      for(let j=1;j<=n;j++)if(!sim.can(a+dx*j/n,b+dz*j/n)){
        badRoute.push([to.name,'自动寻路碰撞',a,b]);return
      }
    }
    if(Math.abs(total-length)>.001)badRoute.push([to.name,'里程'])
  }
  for(const dest of targets)checkTrip({x,z},dest)
  for(const r of routes)checkTrip({x:r.path[0],z:r.path[1]},{x:r.path.at(-2),z:r.path.at(-1),name:r.name})
  if(!plan({x,z},{x:0,z:0}).error||!plan({x,z},{x,z}).error)badRoute.push('无效终点')
  for(const s of sim.stops)if(!sim.can(s.x,s.z))invalid.push(s.id)
  sim=build(scene,true)
  plan=planner(sim.data.roads,sim)
  const points=[...sim.places,...sim.stops,...yuquanCats,...yuquanFlowers,...yuquanNights,
    ...sim.places.map(p=>({name:p.name+'出生点',x:p.spawn[0],z:p.spawn[1]})),
    ...sim.data.buildings.map(b=>({name:b.n||b.id,x:b.go[0],z:b.go[1]})),
    ...yuquanPoints.map(([name,x,z])=>({name,x,z})),
    ...yuquanStudents.map(([,x,z,name])=>({name,x,z}))]
  const [eastX,eastZ]=sim.places[0].spawn
  const origins=[{x:eastX,z:eastZ},sim.stops[0]]
  let yuquan=0
  for(const dest of points){
    if(!sim.can(dest.x,dest.z))invalid.push(dest.name)
    for(const origin of origins){
      if(Math.hypot(origin.x-dest.x,origin.z-dest.z)<.5)continue
      checkTrip(origin,dest);yuquan++
    }
  }
  scene.traverse(obj=>{
    if(obj.isMesh){
      const pos=obj.geometry.getAttribute('position')
      if(!Array.from(pos.array).every(Number.isFinite))wrong.push(obj.id)
      if(obj.isInstancedMesh&&!Array.from(obj.instanceMatrix.array).every(Number.isFinite))wrong.push(obj.id)
    }
  })
  window.checks={samples,guided,auto:targets.length+routes.length,yuquan,badRoute,start,invalid,wrong}
`,resolveDir:resolve('.')},write:false,bundle:true,platform:'browser',format:'iife',minify:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage()
  p.on('pageerror',e=>console.error(e))
  await p.addScriptTag({content:js.outputFiles[0].text})
  const result=await p.evaluate(()=>window.checks)
  console.log(result)
  for(const key of ['invalid','start','badRoute','wrong'])assert.deepEqual(result[key],[])
}finally{await browser.close()}
