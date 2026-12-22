import * as T from 'three'
import {avatar,swan} from './avatar.js'
import {rnd,pick,canvas,texture} from './world.js'
import {yuquanStudents} from './yuquan.js'

// 沿湖栈道位于水线内侧，中央留出拍照视线。静物按地点批量绘制。
function furniture(scene){
  const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),unit=new T.Object3D()
  const items=[]
  function box(x,y,z,w,h,d,color,rotation=0,tilt=0){
    items.push([x,y,z,w,h,d,color,rotation,tilt])
  }
  function finish(){
    const mesh=new T.InstancedMesh(cube,mat,items.length)
    items.forEach(([x,y,z,w,h,d,c,a,tilt],i)=>{
      unit.position.set(x,y,z)
      unit.scale.set(w,h,d)
      unit.rotation.set(0,a,tilt)
      unit.updateMatrix()
      mesh.setMatrixAt(i,unit.matrix)
      mesh.setColorAt(i,new T.Color(c))
    })
    mesh.castShadow=mesh.receiveShadow=true
    mesh.computeBoundingSphere()
    scene.add(mesh)
    items.length=0
  }
  function seat(x,z,a){
    const slat=(xx,y,zz,w,h,d,c)=>box(x+Math.cos(a)*xx+Math.sin(a)*zz,y,z+Math.cos(a)*zz-Math.sin(a)*xx,w,h,d,c,a)
    for(const s of [-1,1]){
      slat(s*.99,.32,0,.12,.64,.66,'#334648')
      slat(s*.99,.76,-.32,.12,1.05,.12,'#334648')
    }
    for(let i=-1;i<=1;i++)slat(0,.61,.24*i,2.57,.11,.21,'#ce8240')
    for(let i=0;i<2;i++)slat(0,.9+i*.25,-.29,2.57,.21,.12,'#bd6e32')
  }
  function planter(x,z,w,tree=false){
    box(x,.25,z,w,.5,1.58,'#bd9666')
    box(x,.5,z,w+.18,.13,1.74,'#f5dfc3')
    box(x,.64,z,w-.09,.24,1.44,'#548337')
    for(let i=0;i<w*5;i++){
      const xx=x-w*.5+.11+i*.2,zz=z+.49*Math.cos(i*4.1)
      box(xx,.78,zz,.38,.28,.42,['#5d993c','#75b236','#93be3a'][i%3])
      if(i%3)box(xx,.96+i%5*.043,zz,.22,.22,.24,['#ffa435','#fff7cd','#fc7359','#ffbcb4'][i%4])
    }
    if(!tree)return
    box(x,1.68,z,.39,2.18,.38,'#754832')
    for(let i=0;i<3;i++){
      const c=['#306e48','#559f46','#89bd4b'][i],d=2.8-i*.58
      box(x,2.79+i*.78,z,d,1.21,d*.74,c)
      box(x,2.82+i*.78,z,d*.68,1.23,d,c)
    }
  }
  function bikes(x,z){
    const ink='#283447'
    box(x,.33,z,6.6,.12,.15,'#748582')
    for(let i=0;i<4;i++){
      const bx=x-2.8+1.72*i
      const c=['#db4f39','#3f8ece','#f8b42a','#2e987e'][i]
      const part=(u,y,w,h,d,col,tilt=0)=>box(bx+u*.8,y,z+.47-u*.6,w,h,d,col,.6435,tilt)
      for(const u of [-.51,.51]){
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6
          part(u+.345*Math.cos(a),.39+.345*Math.sin(a),.074,.188,.082,ink,a)
        }
        part(u,.39,.11,.12,.15,'#879ba7')
      }
      part(-.15,.41,.75,.063,.07,c)
      part(-.31,.6,.57,.065,.065,c,.83)
      part(.09,.62,.71,.07,.08,c,.76)
      part(.41,.7,.075,.71,.07,c,.27)
      part(-.15,.68,.066,.59,.074,ink,.28)
      part(-.23,.96,.29,.094,.21,ink)
      part(.31,1.05,.09,.086,.56,ink)
    }
  }
  function walk(x,z,tx,tz,w,rail=false){
    const length=Math.hypot(tx-x,tz-z),n=Math.ceil(length/.48)
    const a=Math.atan2(tx-x,tz-z),co=Math.cos(a),sn=Math.sin(a)
    for(let j=0;j<n;j++){
      const l=(j+.5)*length/n
      box(x+l*sn,rail?.021:.029,z+l*co,w,.05,length/n-.014,pick(['#c58850','#cd955e','#c79053','#d3a36c']),a)
      if(!rail)continue
      if(j%5===2){
        const px=x+l*sn+(w/2-.12)*co,pz=z+l*co-(w/2-.12)*sn
        box(px,.32,pz,.22,.64,.22,'#754a30',a)
        box(px,.666,pz,.26,.085,.26,'#e1b680',a)
      }
    }
    if(rail){
      const px=(x+tx)/2+(w/2-.12)*co,pz=(z+tz)/2-(w/2-.12)*sn
      box(px,.49,pz,.125,.145,length+.12,'#91603b',a)
    }
  }
  walk(2014.8,1252,2009,1262,4.35,true)
  walk(2009,1262,2004.5,1273,4.35,true)
  walk(2002.3,1279,1998.9,1291,4.35,true)
  walk(1998.9,1291,1993.9,1300,4.35,true)
  walk(1990,1276,2005,1276,7.8)
  planter(1997,1271.1,4.2)
  planter(1997,1280.9,4.2)
  for(const s of [-1,1]){
    box(2004.84,.31,1276+s*2.94,.33,.62,.33,'#734e38')
    box(2004.84,.65,1276+s*2.94,.38,.1,.38,'#e1b680')
  }
  seat(2005,1266.5,1.2)
  seat(1998.1,1286.7,1.28)
  for(const [x,z] of [[2014.7,1261],[2010,1270],[2006.7,1286],[2002.8,1295.8]]){
    for(let j=0;j<22;j++){
      const u=x+rnd()*3,v=z+rnd()*3,h=.22+rnd()*.89
      box(u,h/2,v,.103,h,.102,pick(['#809c30','#3f802c','#64ac39']))
      if(j%4===1)box(u,h,v,.16,.33,.16,'#b17636')
    }
    for(let j=0;j<9;j++){
      const u=x+4+rnd()*4,v=z+rnd()*4,s=.4+rnd()*.7
      box(u,.04,v,s,.08,s*.78,pick(['#48a469','#68b653','#319264']),j*.49)
      if(j%3===0){
        box(u,.18,v,.48,.19,.44,'#ff8799')
        box(u,.29,v,.28,.13,.28,'#ffe7df')
      }
    }
  }
  finish()

  function cafe(x,z,col){
    box(x,1.6,z,.105,3.2,.105,'#ead1aa')
    box(x,.85,z,1.82,.13,1.2,'#f7d69f')
    for(const s of [-1,1]){
      box(x,.48,z+s*1.11,1.88,.13,.39,'#b36a31')
      for(const j of [-1,1])box(x+j*.7,.22,z+s*1.11,.12,.44,.26,'#72533f')
      box(x+s*.54,1.09,z+.16,.17,.36,.17,'#f6f1dd')
      box(x+s*.54,1.28,z+.16,.19,.04,.19,col)
    }
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const r=Math.hypot(i,j)
      if(r>4.56)continue
      const band=Math.floor(Math.atan2(i,j)*6/Math.PI)&1
      const h=3.1-.16*Math.floor(r)
      box(x+.46*i,h,z+.46*j,.461,r>3.7?.28:.21,.461,band?'#fff0cf':col)
    }
    box(x,3.31,z,.15,.22,.15,'#e6bb61')
  }
  for(const [x,z,col] of [[1812,574,'#367eb0'],[1819,573,'#ed6442'],[1841,569,'#eda73c'],[1848,568,'#367eb0'],[1855,567,'#ed6442']])cafe(x,z,col)
  planter(1820,568.3,5.4,true)
  planter(1836.7,566.2,4.3,true)
  planter(1842.8,577,5.6)
  planter(1819,584,5.6)
  finish()
  for(const [x,z] of [[2199,1023],[2220,1023],[2225,1023]])seat(x,z,0)
  planter(2194.4,1024.1,4.7,true)
  planter(2215.4,1024.1,4.7,true)
  planter(2220.5,1036.5,5.3)
  bikes(2192.3,1031.1)
  box(2208.45,.01,1040.37,4.55,.02,7.76,'#e9d9c1',.215)
  finish()
  for(const x of [2198,2203,2239,2244])seat(x,1189.5,0)
  planter(2211.5,1190.3,6.4,true)
  planter(2234.1,1190.3,6.4,true)
  bikes(2208.5,1198.4)
  bikes(2236,1200.1)
  finish()
  for(const side of [-1,1]){
    planter(1839+side*10,1170.6,7,true)
    seat(1839+side*15.8,1171,0)
    planter(2003+side*11.7,870-side*1.98,7.2)
    seat(2004+side*14.2,878-side*2.4,.169)
    planter(2006+side*14.8,889-side*2.53,7.2,true)
    seat(1349.4,1072+side*12,-Math.PI/2)
    seat(2200,1206+side*10,Math.PI/2)
  }
  bikes(1826,1184.4);bikes(1857.3,1184.4)
  bikes(2019,882.1);bikes(2211,945.4)
  planter(2211,949,5.8)
  planter(2231.6,949,5.8)
  finish()
}

// 沿玉泉实测路段布置行人，避开不连续的路口和弯道。
function walks(world){
  const rows=[]
  for(const [width,,p] of world.data.roads){
    if(width<4)continue
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1]
      if(Math.hypot(x-u,z-v)<39||rows.some(([,a,b])=>Math.hypot(x-a,z-b)<64))continue
      if(!world.can(x,z)||!world.can(u,v))continue
      rows.push([1+rows.length%7,x,z,u,v,rows.length%3===0])
      if(rows.length===30)return rows
    }
  }
  return rows
}
export function activity(scene,world){
  if(!world.yq)furniture(scene)
  const walkers=[]
  const students=world.yq?yuquanStudents:[
    [1,1536.6,1946.8,'小满','想把整座门都拍进去？往后退几步，按 P 就可以留一张明信片。'],
    [2,1544.45,1940.8,'阿远','过门向北，到路口先向西。去中心湖和求是大讲堂的话，骑车会快些。'],
    [3,1329.3,1233.6,'小林','站在台阶下看飞檐，和从空中看屋脊，很不一样。按 V 试试看。'],
    [4,1996.4,1267.6,'小鱼','你看芦苇那边！两只黑天鹅身后，还有几条会跳出水面的锦鲤。'],
    [5,2200.6,1036.2,'嘉树','我最喜欢基图傍晚亮灯的时候。点一下右上角的太阳，就能看到日落。'],
    [6,1824.3,575.9,'佳佳','今天的饭搭子还没到。帮我看看遮阳伞下面，那只小猫是不是芝麻？'],
    [7,2217.3,1201,'南风','下课了，去湖边走走吗？打开校园地图，点启真湖就能过去。']
  ]
  for(const [look,x,z,name,words] of students){
    const model=avatar(look)
    model.scale.setScalar(.85)
    model.position.set(x,.057,z)
    scene.add(model)
    const stroll=name==='小鱼'?{dx:-9,dz:0,length:9}:null
    walkers.push({model,name,words,look,x,z,...stroll})
  }
  // 行人和骑行者沿各自路段来回，避免在落点或印章前原地掉头。
  const routes=world.yq?walks(world):[
    [3,1537.35,1876,1537.35,1937.7],[4,1544.5,1872,1544.5,1935,1],
    [7,1506.5,1939,1506.5,1896,1],[5,1573.8,1907,1574.3,1947],
    [4,1310.4,1225.3,1310.4,1237.8],[2,1356,1232.8,1386,1221.5],
    [5,1968.5,1300.1,1989,1265],[3,1964,1248.9,1994,1248.9,1],
    [4,2172,1044.8,2200.5,1045.5,1],[2,2215,1046.2,2240,1043.3],
    [2,1803.2,568.5,1824,565.4],[1,1835,563.2,1870,557.8,1],
    [4,1809,581,1824,578.4],[5,2196,1196,2217.2,1196],[3,2229,1196,2249,1196,1],
    [2,1824.8,1174.5,1859.6,1174.5],[6,1859.2,1180.7,1821,1180.7,1],
    [4,1981,882.1,2021,875.3],[2,2016,879,1979,885.3,1],
    [7,1340.9,1089.4,1340.9,1052.4,1],[1,1349,1066,1349,1078],
    [5,2229,943,2215.4,943]
  ]
  for(const [look,x,z,b,d,ride] of routes){
    const model=avatar(look)
    model.scale.setScalar(.85)
    const dx=b-x,dz=d-z
    walkers.push({model,look,x,z,dx,dz,length:Math.hypot(dx,dz),ride:!!ride})
    scene.add(model)
  }

  const lake=new T.Group()
  scene.add(lake)
  const ring=new T.RingGeometry(.949,1,32)
  const school=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),6*9)
  school.frustumCulled=false
  lake.add(school)
  const fish=Array.from({length:6},(_,i)=>{
    const orange=i%3===0?0xffac27:0xf75c38,cream=0xfff3cd
    for(const [k,c] of [cream,orange,orange,cream,orange,cream,cream,0x1f3344,0x1f3344].entries())
      school.setColorAt(9*i+k,new T.Color(c))
    const wake=new T.Mesh(ring,new T.MeshBasicMaterial({color:0xe7fffb,transparent:true,depthWrite:false}))
    wake.rotation.x=-Math.PI/2;lake.add(wake)
    return world.yq?{x:1258,z:1242,wake}:{x:i<3?2017:2019,z:i<3?1269:1287,wake}
  })
  function ripple(t){
    fish.forEach(({x,z,wake},i)=>{
      const a=t*(.78+i*.035)+i*2.3,r=3.2+i%3*.73
      const u=x+r*Math.sin(a),v=z+r*.69*Math.cos(a),yaw=Math.atan2(Math.cos(a),-.69*Math.sin(a))
      const co=Math.cos(yaw),sn=Math.sin(yaw),sway=.135*Math.sin(t*12+i)
      const phase=(t+i*2.7)%11,air=Math.max(0,4*phase*(1-phase))
      const tilt=air?Math.atan2((phase-.5)*8,3):0
      // 局部纵轴沿着水面切线，跃起时鱼头和尾鳍随抛物线切向转动。
      function block(k,b,d,w,h,l,turn=0){
        const front=d*Math.cos(tilt)
        m.position.set(u+b*co+front*sn,.047+air*1.12-d*Math.sin(tilt),v-b*sn+front*co)
        m.rotation.set(tilt,yaw+turn,0,'YXZ');m.scale.set(w,h,l);m.updateMatrix()
        school.setMatrixAt(9*i+k,m.matrix)
      }
      block(0,0,.08,.46,.34,.92);block(1,0,.45,.394,.35,.29)
      block(2,0,-.1,.47,.36,.21);block(3,sway*.42,-.51,.27,.24,.32,-sway*2)
      block(4,sway,-.78,.54,.11,.23,-sway*3)
      for(const s of [-1,1]){
        block(s<0?5:6,s*.29,.08,.2,.065,.19,-s*.52)
        block(s<0?7:8,s*.196,.477,.063,.28,.078)
      }
      wake.visible=phase>=1&&phase<2.2
      if(wake.visible){
        const end=a-(phase-1)*(.78+i*.035)
        wake.position.set(x+r*Math.sin(end),.035,z+.69*r*Math.cos(end))
        wake.scale.setScalar(.34+(phase-1)*1.56)
        wake.material.opacity=(2.2-phase)*.69
      }
    })
    school.instanceMatrix.needsUpdate=true
  }
  // 水面高度为零。近岸双鹅与远处四只分别走椭圆轨迹，水波留在身后逐圈消散。
  const swans=(world.yq?[]:[
    [2013.9,1276,2.52,2.19],[2018.2,1280.3,2.7,1.98],
    [2027,1265,4.17,3.67],[2032,1288,5.9,4.05],
    [2037,1280,4.9,3.12],[2044,1260,5.99,4.41]
  ]).map(([x,z,rx,rz])=>{
    const model=swan()
    lake.add(model)
    const rings=[0,1].map(()=>{
      const r=new T.Mesh(ring,new T.MeshBasicMaterial({color:'#e4fbef',transparent:true,depthWrite:false}))
      r.rotation.x=-Math.PI/2
      lake.add(r)
      return r
    })
    return {model,rings,x,z,rx,rz,speed:.62/Math.sqrt(rx*rz)}
  })
  const spark=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:'#b8efed'}),world.yq?44:120)
  lake.add(spark)
  const glints=Array.from({length:spark.count},()=>{
    if(!world.yq)return [2023+rnd()*32,1256+rnd()*37,.43+rnd()*.94]
    const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*7.45
    return [1258+r*Math.cos(a),1242+r*Math.sin(a),.25+rnd()*.6]
  })
  const petals=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),132)
  scene.add(petals)
  petals.frustumCulled=false
  const dust=Array.from({length:132},(_,i)=>{
    petals.setColorAt(i,new T.Color(pick(['#ffbfcf','#fff8ee','#ff9eb7','#ffe4cf'])))
    return [rnd()*54,rnd()*14,rnd()*54,2+rnd()]
  })
  const m=new T.Object3D()
  const glow=canvas(64,64)
  const g=glow.createRadialGradient(32,32,1,32,32,32)
  g.addColorStop(0,'#ffefaeff');g.addColorStop(.28,'#ffd0759e');g.addColorStop(1,'#ffaa5500')
  glow.fillStyle=g;glow.fillRect(0,0,64,64)
  const lamps=new T.Group();scene.add(lamps);lamps.visible=false
  const mat=new T.SpriteMaterial({map:texture(glow),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const poolMat=new T.MeshBasicMaterial({map:mat.map,transparent:true,opacity:.64,depthWrite:false,blending:T.AdditiveBlending})
  const square=new T.PlaneGeometry(8.6,8.6)
  const lights=world.lamps.map(([x,y,z])=>{
    const light=new T.Group()
    light.position.set(x,0,z)
    const halo=new T.Sprite(mat)
    halo.position.y=y
    halo.scale.set(4.65,4.65,1)
    const pool=new T.Mesh(square,poolMat)
    pool.position.y=.086
    pool.rotation.x=-Math.PI/2
    light.add(halo,pool)
    lamps.add(light)
    return light
  })
  let lakesideTime=0
  function tick(t,p,dt){
    let nearest,dist=3.4
    for(const a of walkers){
      const {model,name,look,ride}=a
      const walking=a.length&&(!name||Math.hypot(model.position.x-p.x,model.position.z-p.z)>3.9)
      if(walking){
        if(name)lakesideTime+=dt
        const f=((name?lakesideTime*2.73:t*(ride?5.85:1.61))+a.x+3.44*a.z)/a.length%2
        const u=1-Math.abs(f-1)
        model.position.set(a.x+u*a.dx,.057,a.z+u*a.dz)
        model.rotation.y=Math.atan2(a.dx,a.dz)+(f>1?Math.PI:0)
      }
      const d=Math.hypot(model.position.x-p.x,model.position.z-p.z)
      model.visible=d<93
      if(!model.visible)continue
      if(name){
        if(d<dist){nearest=a;dist=d}
        if(!walking)model.rotation.y=d<5?Math.atan2(p.x-model.position.x,p.z-model.position.z):look%2?.54:-.55
      }
      model.userData.pose(t+look*.9,walking,false,false,ride)
    }
    if(lamps.visible)for(const l of lights)l.visible=(l.position.x-p.x)**2+(l.position.z-p.z)**2<105**2
    lake.visible=world.yq?(p.x-1258)**2+(p.z-1242)**2<88**2:(p.x-2028)**2+(p.z-1276)**2<155**2
    if(lake.visible){
      ripple(t)
      swans.forEach(({model,rings,x,z,rx,rz,speed},i)=>{
        const a=t*speed+i*2.2
        model.position.set(x+rx*Math.sin(a),.007,z+rz*Math.cos(a))
        model.rotation.y=Math.atan2(rx*Math.cos(a),-rz*Math.sin(a))
        model.userData.pose(t+i)
        rings.forEach((r,k)=>{
          const f=(t*.5+k*.5+i*.23)%1,tail=a-(.25+f*1.45)*speed
          r.position.set(x+rx*Math.sin(tail),.028,z+rz*Math.cos(tail))
          r.scale.setScalar(.36+1.45*f)
          r.material.opacity=(1-f)*.83
        })
      })
      for(let i=0;i<glints.length;i++){
        const [x,z,q]=glints[i]
        m.position.set(x+.22*Math.sin(t+i),.02,z)
        m.rotation.set(0,0,0)
        m.scale.set(.086,.033,.04+q*(1+Math.sin(t*1.3+i*4.21)))
        m.updateMatrix()
        spark.setMatrixAt(i,m.matrix)
      }
      spark.instanceMatrix.needsUpdate=true
    }
    for(let i=0;i<dust.length;i++){
      const [x,y,z,v]=dust[i]
      const mod=(a,num)=>a-Math.floor(a/num)*num
      m.position.set(p.x+mod(x-p.x+v*t*.5,54)-27,mod(y-t*v*.27,14),p.z+mod(z-p.z+Math.cos(t+i)*.86,54)-27)
      m.rotation.set(i+t*2,i+t,i*2.1+t);m.scale.set(.11,.037,.079);m.updateMatrix();petals.setMatrixAt(i,m.matrix)
    }
    petals.instanceMatrix.needsUpdate=true
    return nearest
  }
  return {tick,lamps}
}
