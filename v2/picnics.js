import * as T from 'three'
import data from './map.json'
import {canvas,drawPath} from './world.js'

// 落点在道具面前的空地上，留出拍照和转身的空间。
export const nights=[
  {id:'rose',name:'玫瑰心门',place:'南大门外',x:1557.6,z:1977.5},
  {id:'tent',name:'星光营地',place:'中心湖南岸',x:1220.4,z:1500.4},
  {id:'swing',name:'晚风秋千',place:'启真湖西岸',x:1988.5,z:1475.5},
  {id:'wheel',name:'彩虹风车',place:'大食堂南草坪',x:1807.4,z:721.4}
]

// 以两米为一格，整块空地都在草坪上才放置。额外让出树冠、桥栏和校园手工场景。
function lawns(){
  const w=1350,h=1110,ctx=canvas(w,h)
  ctx.scale(.5,.5)
  ctx.lineJoin=ctx.lineCap='round'
  const border=drawPath(data.border)
  ctx.fillRect(0,0,w*2,h*2)
  ctx.globalCompositeOperation='destination-out'
  ctx.fill(border,'evenodd')
  ctx.globalCompositeOperation='source-over'
  ctx.lineWidth=17;ctx.stroke(border)
  function reserve(p,d){
    const path=drawPath(p)
    ctx.fill(path,'evenodd')
    ctx.lineWidth=d*2;ctx.stroke(path)
  }
  for(const b of data.buildings)reserve(b.p,3)
  for(const p of [...data.ponds,...data.paved])reserve(p,2)
  for(const [,p] of [...data.sports,...data.planned])reserve(p,1)
  for(const [width,,p] of data.roads){
    ctx.lineWidth=width+2.8
    ctx.stroke(drawPath([p],false))
  }
  function space(x,z,r){ctx.fillRect(x-r,z-r,2*r,2*r)}
  for(const [x,z,k] of data.trees)space(x,z,k*.025)
  for(const [x,z,r] of [[1540,1942,54],[1334,1225,34],[2002,1276,45],[2205,1025,36],
    [1828,569,34],[2223,1191,26],[1340,1072,30],[1408,1127,25],[1840,1180,48],
    [1985,892,75],[2220,950,34],[1215,1495,24],[1983,1470,24],[1802,716,24]])space(x,z,r)
  for(const [x,z] of [[1313,1586.4],[1107.2,842.6],[1352,797.5],[751,871],[1772,1951],
    [2068,1333],[2050.5,872],[1997,941]])space(x,z,16)
  const alpha=ctx.getImageData(0,0,w,h).data
  return (x,z,r)=>{
    for(let j=(z-r)>>1;j<=(z+r)>>1;j++)
      for(let i=(x-r)>>1;i<=(x+r)>>1;i++)
        if(alpha[4*(i+j*w)+3])return false
    return true
  }
}

export function picnics(scene,world){
  let seed=3195
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=colors=>colors[Math.floor(rnd()*colors.length)]
  const pink=0xff537e,coral=0xff7d63,cream=0xfff1c8,butter=0xffcd42,sky=0x62ccec
  const leaf=0x469456,lime=0x86bc41,wood=0xae5934,gold=0xefac57
  const blooms=[pink,0xff9cba,0xfff7e8,0xffb63e]
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const matte=new T.MeshLambertMaterial({emissive:0x301523}),bulb=new T.MeshBasicMaterial()
  const g=canvas(64,64),gradient=g.createRadialGradient(32,32,0,32,32,32)
  for(const [t,c] of [[0,'#fff'],[.25,'#ffffff80'],[.6,'#ffffff24'],[1,'#ffffff00']])gradient.addColorStop(t,c)
  g.fillStyle=gradient;g.fillRect(0,0,64,64)
  const halo=new T.MeshBasicMaterial({map:new T.CanvasTexture(g.canvas),transparent:true,depthWrite:false,
    side:T.DoubleSide,blending:T.AdditiveBlending,forceSinglePass:true})
  const cells=new Map(),batches=[],spinners=[]
  let x,z,angle,cs,sn,cell
  function begin(cx,cz,a=Math.PI/4,small=false){
    x=cx;z=cz;angle=a;cs=Math.cos(a);sn=Math.sin(a)
    const key=(x/112|0)+(z/112|0)*32+(small?1024:0)
    if(!cells.has(key))cells.set(key,{small,items:[[],[],[]]})
    cell=cells.get(key).items
  }
  const X=(u,v)=>x+cs*u+sn*v,Z=(u,v)=>z-sn*u+cs*v
  function box(u,y,v,w,h,d,color,roll=0,type=0,yaw=0){
    cell[type].push([X(u,v),y,Z(u,v),w,h,d,color,angle+yaw,roll])
  }
  function shine(u,y,v,w,c=0xffad54){
    box(u,y,v,w,w,1,c,0,2)
  }
  // 灯下的光斑贴地，灯芯外的暖晕沿灯串平面展开。
  function light(u,y,v,w,c=cream){
    box(u,y,v,w,w*1.1,w,c,0,1)
    shine(u,y,v,w*6,c===pink?0xff4b6c:0xffa446)
  }
  function lantern(u,v){
    box(u,.14,v,.66,.28,.66,wood)
    light(u,.55,v,.54)
    box(u,.9,v,.74,.18,.74,wood)
    box(u,1.06,v,.35,.17,.35,gold)
    shine(u,.044,v,6)
  }
  function cable(u,y,u2,y2,v,w,c){
    box((u+u2)/2,(y+y2)/2,v,Math.hypot(u2-u,y2-y)+.015,w,w,c,Math.atan2(y2-y,u2-u))
  }
  function garland(u,v,r,h){
    for(const s of [-1,1]){
      box(u+s*r,h/2,v,.18,h,.18,wood)
      box(u+s*r,h,v,.37,.27,.37,gold)
      light(u+s*r,h+.32,v,.36)
      lantern(u+s*r,.65+v)
    }
    const count=Math.ceil(r*2),at=i=>u+r*(i*2/count-1),height=i=>h-.24-r*.21*(1-(i*2/count-1)**2)
    for(let i=1;i<=count;i++){
      cable(at(i-1),height(i-1),at(i),height(i),v,.068,0x714438)
      if(i===count)break
      const drop=i%2?.19:.41
      box(at(i),height(i)-drop/2,v,.09,drop,.09,wood)
      light(at(i),height(i)-drop,v,.32,i%3===0?pink:cream)
    }
  }
  function bush(u,v,k=1,colors=blooms){
    for(let j=0;j<6;j++){
      const a=j*2.4,r=.33*Math.sqrt(j),xx=u+k*r*Math.cos(a),zz=v+k*r*Math.sin(a)
      const y=(.86-r*.55)*k
      box(xx,y*.45,zz,.69*k,.9*y,.62*k,j%2?leaf:lime)
      box(xx,y,zz,.37*k,.34*k,.35*k,pick(colors))
      if(j%2)box(xx-.08*k,y+.177*k,zz,.22*k,.11*k,.2*k,cream)
    }
  }
  function rabbit(u,y,v,k=1){
    const fur=0xfff8e8,ink=0x532e3a
    const b=(dx,dy,dz,w,h,d,c,rot)=>box(u+k*dx,y+k*dy,v+k*dz,k*w,k*h,k*d,c,rot)
    b(0,.43,0,.88,.86,.78,fur)
    b(0,.07,-.46,.38,.35,.42,fur)
    b(0,.71,0,.98,.19,.88,pink)
    b(0,1.12,0,1.24,.81,.96,fur)
    b(0,1.54,0,1,.13,.84,fur)
    b(0,1.03,.5,.14,.1,.1,0xdc7376)
    for(const s of [-1,1]){
      b(.38*s,.17,.32,.39,.32,.48,fur)
      b(.35*s,1.94,0,.31,.95,.37,fur,-s*.17)
      b(.35*s,1.93,.19,.15,.66,.05,0xffa2b1,-s*.17)
      b(.32*s,1.18,.48,.12,.17,.06,ink)
      b(.46*s,1.01,.49,.19,.09,.05,0xff9bac)
      b(.42*s,.47,.31,.25,.41,.24,fur,-s*.48)
    }
  }
  function balloon(u,v,du,h,k,c){
    const cx=u+du
    cable(u,.15,cx,h-k*1.35,v,.045,0x98574f)
    for(let j=0;j<4;j++)box(cx,h+(j-1.5)*k*.37,v,[.57,1.06,1.59,2.05][j]*k,.38*k,(.36+.23*j)*k,c)
    for(const s of [-1,1]){
      box(cx+.57*k*s,h+.92*k,v,.9*k,.37*k,.84*k,c)
      box(cx+.57*k*s,h+1.18*k,v,.53*k,.18*k,.57*k,c)
    }
    box(cx-.65*k,h+.84*k,v+.47*k,.24*k,.26*k,.08*k,cream)
    box(cx,h-.83*k,v,.13*k,.24*k,.12*k,0x9e3559)
    box(cx,h-1*k,v,.35*k,.14*k,.21*k,c)
  }
  function hearts(u,v){
    box(u,.25,v,.54,.5,.53,gold)
    balloon(u,v,-.85,4.75,.94,0xf9426a)
    balloon(u,v-.38,.94,4.22,.81,0xff8eaf)
    balloon(u,v+.5,.19,3.31,.65,butter)
  }
  function rug(u,v,palette){
    const colors=[cream,palette[0],palette[1]]
    box(u,.06,v,5.72,.1,4.46,cream)
    for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)
      box(u+.6*i,.121,v+.6*j,.6,.03,.6,colors[(i&1)+(j&1)])
    for(const s of [-1,1])for(let i=-6;i<=6;i++)box(u+2.98*s,.063,v+i*.33,.27,.07,.15,i%2?cream:palette[0])
    const bx=u-1.55,bz=v-1.06
    box(bx,.56,bz,1.46,.84,.97,0xc97d3a)
    for(const j of [.28,.6,.94])box(bx,j,bz,1.54,.13,1.05,gold)
    for(const s of [-1,1])box(bx+s*.58,1.23,bz,.12,.75,.15,wood)
    box(bx,1.64,bz,1.25,.13,.16,wood)
    for(const i of [-1,0,1])box(bx+.36*i,1.06,bz+.2,.34,i?.36:.53,.35,[0xee5037,butter,0x8ccc4a][i+1])
    for(let j=0;j<3;j++){
      const dx=u+1.54-.08*j,dz=v+.85,y=.23+.2*j
      box(dx,y,dz,1.21,.18,.84,[0x4277bb,pink,0x04ada4][j],0,0,j*.14)
      box(dx,y,dz+.02,1.17,.11,.85,cream,0,0,j*.14)
    }
    box(u,.18,v,.97,.1,.89,0xf5e3d3)
    box(u,.35,v,.68,.26,.64,0xda7046)
    box(u,.5,v,.66,.12,.67,cream)
    box(u,.66,v,.26,.2,.23,0xe42a52)
    for(const s of [-1,1]){
      box(u+s*.88,.37,v-.18,.39,.46,.38,s<0?pink:sky)
      box(u+s*.88,.61,v-.18,.27,.02,.26,0x8d3a20)
    }
    shine(u,.162,v,8,0xff9948)
  }
  function arch(){
    for(const s of [-1,1]){
      const p=s*3.18
      box(p,1.77,0,.46,3.54,.59,wood)
      box(p,.36,0,.95,.72,1,gold)
      for(let j=0;j<8;j++){
        const dx=p+Math.cos(j*1.46)*.25,dy=.75+j*.43
        box(dx,dy,.27,.61,.47,.45,j%2?leaf:lime)
        if(j%3)box(dx,dy,.54,.4,.36,.31,j%2?pink:cream)
      }
      for(const [i,[dx,y]] of [[3,3.48],[3.42,3.97],[3.42,4.49],[3.42,5.01],[2.96,5.45],
        [2.46,5.86],[1.92,5.86],[1.38,5.86],[.86,5.45],[.43,5.02]].entries()){
        box(s*dx,y,0,.81,.78,.76,i%3?0xe52b62:0xff779a)
        box(s*dx,y,.43,.61,.55,.2,i%3?pink:0xffaab8)
        if(i%2===0)light(s*dx,y,.59,.24)
      }
      bush(3.97*s,.29,1.28)
      bush(s*2.94,1.1,.81)
      lantern(s*2.17,1.56)
      shine(s*2,5.7,0,5,0xff4e63)
    }
    box(0,4.57,0,.86,.84,.75,pink)
    light(0,4.57,.42,.34)
    rabbit(-4.1,.04,1.76)
    balloon(-4.66,1.74,-.43,3.54,.62,0xff8b9c)
    for(let j=0;j<17;j++){
      const u=rnd()*4.4-2.2
      box(u,.048,2.5*rnd(),.19,.06,.22,pick(blooms),0,0,j)
    }
  }
  function star(u,y,v,k){
    for(const [j,width] of [1,3,9,7,5,5,7].entries())
      box(u,y+(3-j)*k,v,k*width,k,k*1.8,0xffd045,0,1)
    for(const s of [-1,1])box(u+s*2.6*k,y-4*k,v,1.7*k,k,k*1.7,butter,0,1)
    box(u,y+.17*k,v+.95*k,.93*k,3*k,k*.13,cream,0,1)
    box(u,y+.18*k,v+k,3*k,.96*k,.17*k,cream,0,1)
    shine(u,y,v,k*22,0xffb73c)
  }
  function tent(u,v,c){
    box(u,.1,v,5.47,.2,4.21,wood)
    for(let j=0;j<7;j++){
      const y=.42+.54*j,w=4.87-j*.73
      box(u,y,v,w,.54,4.04,c)
      box(u,y,v+2.055,w,.54,.1,cream)
      if(j<5)box(u,y,v+2.12,w*.59-.22,.54,.045,0x75394a)
    }
    for(const s of [-1,1]){
      cable(u+s*2.72,.11,u,4.05,v+2.14,.13,wood)
      lantern(u+s*2.39,v+2.74)
    }
    box(u,4.01,v,.33,.33,4.59,wood)
    star(u,4.26,v+2.4,.2)
    box(u,4.79,v-.86,.09,1.58,.09,wood)
    box(u+.64,5.27,v-.86,1.18,.56,.12,0xf74960)
    box(u+1.28,5.27,v-.86,.35,.23,.12,0xffd866)
    shine(u,.048,v+2.61,8)
  }
  function swing(u,v){
    for(const s of [-1,1]){
      const dx=u+3.28*s
      for(const t of [-1,1])box(dx,2.49,v+t*.78,.39,5.26,.39,wood,t*.3,0,Math.PI/2)
      box(dx,1.46,v,.21,.23,2.22,gold)
      bush(dx,v+1.55,1.31)
      box(u+s*1.81,2.94,v,.095,4.17,.11,gold)
      box(u+s*1.81,4.94,v,.39,.56,.55,wood)
      lantern(u+s*2.54,v+2.45)
      for(let i=0;i<6;i++){
        const p=dx+s*3.36*Math.sin(i*2.8)*.166
        box(p,5.27-.45*i,v+.3,.67,.61,.44,i%2?leaf:lime)
        box(p,5.29-.45*i,v+.6,.45,.35,.36,pick(blooms))
      }
    }
    box(u,5.1,v,8.19,.47,.55,0x944928)
    for(let j=-1;j<2;j++)box(u,.93,v+.37*j,4.08,.19,.35,j?gold:wood)
    for(let j=-5;j<=5;j++){
      box(u+.74*j,5.46,v,.85,.5,.71,j%2?leaf:lime)
      box(u+.74*j,5.74,v+.17,.51,.34,.5,pick(blooms))
      if(Math.abs(j)<4)light(u+.74*j,4.74,v+.24,.29,j%2?cream:pink)
    }
    rabbit(u-.91,1.04,v,.92)
    star(u,5.69,v+.56,.19)
    shine(u,.05,v,9,0xffb446)
  }
  const unit=new T.Object3D(),color=new T.Color()
  function instances(items,type){
    const mesh=new T.InstancedMesh(type===2?plane:cube,[matte,bulb,halo][type],items.length)
    items.forEach(([px,py,pz,w,h,d,c,yaw,tilt],i)=>{
      unit.position.set(px,py,pz)
      unit.scale.set(w,h,d)
      unit.rotation.set(type===2&&py<.2?-Math.PI/2:0,yaw,tilt,'YXZ')
      unit.updateMatrix()
      mesh.setMatrixAt(i,unit.matrix)
      mesh.setColorAt(i,color.set(c))
    })
    mesh.receiveShadow=type===0
    mesh.castShadow=type===0
    mesh.computeBoundingSphere()
    scene.add(mesh)
    return mesh
  }
  function wheel(u,v,k){
    const y=4.3*k,items=[]
    box(u,y*.5,v,.22*k,y,.22*k,wood)
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,s=Math.sin(a),c=Math.cos(a)
      const bright=[0xff564f,butter,0x44d294,sky][i],dark=[0xee2472,0xf49323,0x0b978e,0x4360c8][i]
      for(let j=1;j<=5;j++){
        const r=.43*j*k,off=.13*j*k
        items.push([c*r-s*off,s*r+c*off,0,.432*k,2*off,.18*k,bright,0,a])
        items.push([c*r+s*.2*k,s*r-c*.2*k,.015*k,.432*k,.4*k,.19*k,dark,0,a])
      }
    }
    items.push([0,0,.15*k,.86*k,.86*k,.39*k,cream,0,0],[0,0,.36*k,.41*k,.41*k,.12*k,0xff8e4c,0,0])
    const mesh=instances(items,0)
    mesh.position.set(X(u,v+.23),y,Z(u,v+.23))
    mesh.rotation.set(0,angle,0,'YXZ')
    spinners.push(mesh)
    bush(u,v,.94*k)
    shine(u,y,v,7*k,0xffb141)
  }

  function meadow(colors){
    // 草地边缘断续的小花与蘑菇，在正面留出拍照位。
    for(const s of [-1,1]){
      for(let i=0;i<8;i++){
        const u=s*(6.65+1.15*Math.sin(i*.69)+rnd()),v=-4.54+i*1.36
        if(i%3===2)mushroom(u,v,.8,pick(colors))
        else bush(u,v,.42+rnd()*.43,colors)
      }
      for(let i=0;i<6;i++){
        const u=s*(2.66+3.13*rnd()),v=4.7+rnd()*2.35
        box(u,.2,v,.14,.4,.14,leaf)
        box(u,.45,v,.31,.25,.31,pick(colors))
      }
    }
  }
  // 校门前的两组放在石板路尽头两侧。中央草地留给玩家和镜头。
  begin(1532.8,1973)
  rug(0,.1,[0xff9a9b,0xf84263])
  garland(.1,-2.5,4.1,4.76)
  hearts(-3.52,.53)
  rabbit(1.52,.15,-.85,.94)
  bush(3.55,.75);bush(-3.6,1.65,.77)
  begin(1552.6,1972.5)
  arch()
  for(const [px,pz] of [[1524,1971],[1527,1978],[1536,1981],[1546,1982],[1557,1970],[1558,1980]]){
    begin(px,pz)
    sprigs(blooms)
    mushroom(-1.22,.71,.68,coral)
    mushroom(-1.69,.49,.42,butter)
  }
  begin(1215,1495)
  garland(.2,-4.26,6.84,6.72)
  tent(-2.8,-1.53,0xffa22d)
  rug(2.89,1.37,[0x8fdfe1,0x2789bc])
  rabbit(1.35,.15,2.68,.86)
  hearts(5.84,-1.37)
  for(const s of [-1,1]){bush(6.48*s,1.04);lantern(5.74*s,3.21)}
  meadow([sky,cream,butter,coral])
  begin(1983,1470)
  swing(0,0)
  hearts(5.76,.74)
  garland(0,-2.48,6.62,7.51)
  bush(-5.23,.61,1.33)
  meadow([pink,0xffacd1,cream,0xd6acfd])
  begin(1802,716)
  wheel(-2,-1.6,1.31);wheel(3.57,-.18,.84);wheel(-5.22,1.67,.61)
  rug(.45,2.45,[0xffcc71,0xfe8e3b])
  rabbit(4.21,.04,2.22)
  for(const s of [-1,1]){lantern(3.18*s,3.58);bush(4.53*s,3.18,.73)}
  meadow([coral,cream,0xffaf32,butter])

  // 在几片相隔较远的生活区与湖畔寻找完整草坪，最多每片布置一组。
  const clear=lawns(),sites=[]
  const anchors=[[960,1410],[1875,1044],[709,1552],[1410,1480],[617,1086],[2045,596],
    [1309,920],[1571,1344],[2351,833],[1889,1620],[1665,1908],[534,1715],[903,956],[2300,1850]]
  for(const [i,[cx,cz]] of anchors.entries()){
    for(let j=0;j<100;j++){
      const a=j*2.4,r=Math.sqrt(j)*7.2,px=cx+r*Math.cos(a),pz=cz+r*Math.sin(a)
      if(!clear(px,pz,7)||!world.can(px,pz))continue
      sites.push([px,pz])
      begin(px,pz,Math.PI/4+.25*Math.sin(i*3.8))
      const choice=i%5
      if(choice===0){tent(-.93,-1.25,i%2?0x51bcb3:0xff9a7e);rabbit(2.35,.04,1.22,.89)}
      if(choice===1){swing(0,0);bush(-4.38,.59,.91)}
      if(choice===2){wheel(-1.83,-.5,.9);wheel(1.89,.5,.64);lantern(.16,2.21)}
      if(choice===3){rug(0,0,[0xffae88,0xff6c54]);hearts(-3.32,1.09);lantern(3.36,-1.36)}
      if(choice===4){garland(0,-1.91,4.13,4.56);rabbit(.57,.04,0);star(-1.2,2.81,-1.91,.16)}
      for(const s of [-1,1])bush(s*3.6,2.73,.7+rnd()*.32)
      break
    }
  }
  // 沿路两侧疏密交替，路口和树下不摆。近处才提交这些很小的体素。
  function mushroom(u,v,k,c){
    box(u,.29*k,v,.31*k,.58*k,.32*k,cream)
    box(u,.61*k,v,.95*k,.23*k,.87*k,c)
    box(u,.81*k,v,.68*k,.24*k,.61*k,c)
    box(u-.17*k,.94*k,v,.19*k,.075*k,.18*k,cream)
    box(u+.25*k,.76*k,v+.3*k,.15*k,.16*k,.13*k,cream)
  }
  function sprigs(colors){
    for(let j=0;j<5;j++){
      const u=(j-2)*.53,v=rnd()*.89-.44,h=.35+.48*rnd()
      box(u,h*.44,v,.14,h*.9,.13,leaf)
      box(u+.11,h*.28,v,.2,.36,.21,lime,-.57)
      if(j%2||rnd()>.38)box(u,h,v,.34,.29,.32,pick(colors))
    }
  }
  const used=new Set()
  for(const [w,,p,,bridge] of data.roads){
    if(bridge)continue
    let t=rnd()*31
    for(let i=2;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=Math.hypot(dx,dz)
      for(;t<len;t+=17+25*rnd()){
        const offset=(rnd()<.5?1:-1)*(w*.5+4.4+3.4*rnd())
        const px=p[i-2]+(t*dx-dz*offset)/len,pz=p[i-1]+(t*dz+dx*offset)/len
        const key=(px/12|0)+256*(pz/12|0)
        if(used.has(key)||!clear(px,pz,1.54)||sites.some(([a,b])=>(px-a)**2+(pz-b)**2<144))continue
        used.add(key)
        begin(px,pz,Math.PI/4+rnd()-.5,true)
        const k=rnd()
        if(k<.04){rabbit(0,.01,0,.56);mushroom(.92,.17,.73,pink)}
        else if(k<.29){
          mushroom(-.49,0,.83+rnd()*.45,pick([pink,coral,0xf74138]))
          mushroom(.23,.5,.61,butter)
          mushroom(.7,-.2,.48,coral)
        }
        else if(k<.53)bush(0,0,.71+.39*rnd(),pick([blooms,[cream,sky,0xb0a1f9]]))
        else sprigs(pick([blooms,[cream,butter],[0xd5acff,sky,cream]]))
      }
      t-=len
    }
  }
  for(const {items,small} of cells.values())items.forEach((list,type)=>{
    if(list.length)batches.push({mesh:instances(list,type),small})
  })
  cells.clear()
  function hour(i){
    matte.emissiveIntensity=[0,.25,1][i]
    bulb.color.setScalar([.84,1.18,1.66][i])
    halo.opacity=[0,.44,.84][i]
    halo.visible=i!==0
  }
  hour(0)
  function update(x,z,d,full){
    const detail=!full&&d<116,near=!full&&d<260
    for(const {mesh,small} of batches){
      const {center,radius}=mesh.boundingSphere
      mesh.visible=(small?detail:near)&&(x-center.x)**2+(z-center.z)**2<(radius+2*d+8)**2
    }
    for(const mesh of spinners){
      mesh.visible=near&&(x-mesh.position.x)**2+(z-mesh.position.z)**2<(2*d+12)**2
      if(mesh.visible)mesh.rotation.z=performance.now()*.00072+mesh.position.x
    }
  }
  return {hour,update}
}
