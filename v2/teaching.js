export const passage=b=>b.n==='东教学区学生文化连廊'||/^w306107(349|35[013-9]|36[5-9]|37[2-6]|90[56])$/.test(b.id)||b.id==='w1122109341'

// 模型使用地图投影的米制坐标。每段外墙都以沿墙距离、离墙距离为局部坐标。
export function teaching(b,{box,sign,slab,glow}){
  const {id,n:name,h,f,p}=b,ring=p[0],east=b.c[0]>2100
  const major=/^[东西]1教学/.test(name),link=!name||name.includes('连廊')
  const white='#eef0e7',porcelain='#dadcd5',zinc='#9faeac',stone='#90948b',iron='#33494c'
  const brick='#966c54',brown='#7b5345',lintel='#b68b6b',soffit='#544b45'
  const wall=east?porcelain:brick,cap=east?white:lintel,trim=east?zinc:brown
  const glass=['#496771','#3a5964','#4a6871','#38505b','#587881','#466673']
  const label=name.replace(/\d/g,v=>'〇一二三四五六七'[v])
  const isLong=id==='w1122111924'
  const floorH=(h-.42)/f
  // 左右横跨庭院的连接体在原图中独立成面。主廊保留波形顶棚，其余连桥架在柱列上。
  function passage(){
    const westStudy=id==='w306107354'||id==='w306107355'||id==='w306107357'
    const edge=isLong?3.75:Math.min(h*.51,4)
    slab(p,edge-.49,edge,wall,stone)
    slab(p,h-.54,h,wall,'#839390')
    if(isLong){
      const start=1186.1,len=139.8
      for(let k=0;k<100;k++){
        const z=start+len*(k+.5)/100,x=2264.43+.005*(z-start)
        const y=h+2.62+1.38*Math.cos((z-1198)*.146)
        box(x,y,z,10.6,.34,1.42,k%4?'#73999a':'#bdd2c9')
        for(const s of [-1,1]){
          box(x+s*5.36,y-.02,z,.29,.52,1.42,'#36545d')
          if(k%5===1)box(x+s*4.95,(y+h)/2,z,.23,y-h,.24,iron)
        }
      }
      sign('东教文化长廊',2256.9,4.33,1201,10,1.42,-Math.PI/2,'#fff8df','#426165')
    }
    if(westStudy&&id==='w306107354')sign('惟学长廊',1815.48,3.7,1182,7.1,1.21,-Math.PI/2,'#fff1cf','#604033')
    for(const side of sides){
      const {L,put}=side
      if(L<2)continue
      const m=Math.ceil(L/5.6),span=L/m
      put(L/2,h-.52,.07,L,.23,.43,trim)
      put(L/2,edge-.17,.13,L,.21,.42,cap)
      for(let i=0;i<m;i++){
        put((i+.25)*span,(h-.48)/2,-.26,.44,h-.48,.47,wall)
        if(westStudy||!isLong&&h>6.2){
          const y=(h-.45+edge)/2,t=h-.45-edge
          put((i+.5)*span,y,-.12,span-.04,t,.11,i%2?'#486a71':'#547a80',i%4===2)
          put((i+.66)*span,y,-.04,.11,t,.08,iron)
        }
      }
      const rail=h>13?3:1
      for(let j=0;j<rail;j++){
        const y=edge+j*(h-edge)/rail
        put(L/2,y+.37,.01,L,.72,.21,wall)
        put(L/2,y+1.05,.05,L,.105,.156,iron)
        if(j)put(L/2,y,-.71,L,.41,1.86,trim)
      }
    }
  }
  let twice=0
  for(let i=0;i<ring.length;i+=2)twice+=ring[i]*ring[(i+3)%ring.length]-ring[i+1]*ring[(i+2)%ring.length]
  const sides=[]
  for(let i=0;i<ring.length;i+=2){
    let x=ring[i],z=ring[i+1],x1=ring[(i+2)%ring.length],z1=ring[(i+3)%ring.length]
    if(twice>0){[x,x1]=[x1,x];[z,z1]=[z1,z]}
    const L=Math.hypot(x1-x,z1-z)
    if(L<.1)continue
    const nx=(z-z1)/L,nz=(x1-x)/L,a=Math.atan2(nx,nz)
    const put=(u,y,v,w,ht,d,col,lit=false)=>(lit?glow:box)(x+u*nz+v*nx,y,z-u*nx+v*nz,w,ht,d,col,a)
    const plaque=(text,u,y,v,w,ht,fg,bg)=>sign(text,x+u*nz+v*nx,y,z-u*nx+v*nz,w,ht,a,fg,bg)
    sides.push({x,z,L,nx,nz,put,plaque})
  }
  if(link){passage();return}
  slab(p,0,h-.34,wall,'#a8b0a9')
  slab(p,h-.34,h,trim,east?'#a4b5af':'#aa9e8d')
  const entryX=id==='w161325315'?2223:id==='w161416716'?1839:b.go[0]
  const fronts=sides.filter(s=>s.nz>.76&&s.L>9)
  const score=s=>Math.abs(s.z-b.go[1])*.5+Math.max(0,s.x-entryX,entryX-s.x-s.L)+Math.max(0,25-s.L)
  const front=fronts.sort((a,b)=>score(a)-score(b))[0]
  function door(side,u,small){
    const {put,plaque}=side
    const w=small?5.6:9.65,t=Math.min(3.3,floorH-.28),d=w*.73,r=east?0:.48
    put(u,t/2,.36+r,w,t,.76,east?'#344e50':'#4d433f')
    put(u,t*.45,.78+r,d,t*.88,.15,'#456773',true)
    for(let i=-3;i<=3;i++){
      put(u+i*d/6,t*.46,.92+r,.107,t*.91,.097,'#c4d3cf')
      if(Math.abs(i)===1)put(u+i*d/12,1.13,1.01+r,.099,.6,.12,'#f1deb7')
    }
    put(u,t*.69,.955+r,d,.104,.11,'#c4d3cf')
    for(const s of [-1,1]){
      put(u+s*(w/2-.35),t*.5,1.54,.58,t,.58,wall)
      put(u+s*(w/2-.35),.22,1.54,.73,.44,.75,trim)
    }
    put(u,t+.13,1.34,w+1.65,.31,2.98,east?'#638888':brown)
    put(u,t+.34,1.34,w+1.84,.14,3.08,cap)
    put(u,t+.89,1.13,w,1.26,.22,east?'#315862':'#684335')
    plaque(small?'西一':label,u,t+.9,1.29,small?2.38:Math.min(w-.42,label.length*1.3),1.11,'#fff7df',null)
  }
  function tower(side,u,width){
    const {put}=side
    if(east){
      const H=h+2.12
      put(u,H/2,.74,width,H,1.68,iron)
      for(let i=0;i<=f;i++){
        const y=i*floorH,dh=i===f?2.42:floorH
        put(u,y+dh/2,1.66,width-.41,dh-.27,.18,i%2?'#528389':'#6b999e',i%3===1)
        put(u,y+.26,1.78,width-.29,.13,.09,'#2b5055')
        put(u,y+dh*.76,1.78,width-.29,.085,.09,'#2b5055')
      }
      for(let j=-2;j<=2;j++)put(u+j*(width-.36)/4,H/2,1.8,.115,H,.15,'#365257')
      put(u,H+.09,.79,width+.5,.27,2.3,'#35525a')
      put(u,h+1.0,-2.13,width,2.2,4.3,'#416069')
    }else{
      const H=h+1.95
      put(u,H/2,.85,width,H,1.97,brown)
      put(u,H/2,1.9,width-.31,H,.18,brick)
      put(u,H+.14,.7,width+.45,.33,2.8,lintel)
      for(let j=0;j<f;j++){
        put(u-width*.29,(j+.64)*floorH,2.02,.72,floorH-.36,.095,'#354b4e')
        put(u-width*.29,(j+.69)*floorH,2.09,.76,.085,.06,lintel)
      }
      put(u,h+.91,-1.68,width,2,3.6,brown)
    }
  }
  // 东教每个开间有白色竖向框架。西教的褐砖挑檐绕过转角，窗眉在短柱处断开。
  for(const side of sides){
    const {x,z,L,put,nz}=side
    const westGate=id==='w161416716'&&Math.abs(z-1157.6)<.15&&nz>.98
    const doorU=side===front?Math.max(5,Math.min(L-5,(entryX-x)/nz)):westGate?7:null
    const near=side===front||major&&L>38
    const bays=Math.max(1,Math.round(L/(near?5.63:6.38))),span=L/bays
    const slim=L<7||id==='w161325315'&&x+L<2186&&z>1184&&nz>0
    const wide=L>21
    put(L/2,.315,.075,L,.63,.22,trim)
    put(L/2,h-.21,.29,L+.21,.37,.81,cap)
    put(L/2,h+.28,-.08,L+.08,.52,.21,wall)
    put(L/2,h+.94,-.08,L+.12,.11,.13,iron)
    if(id==='w161325315'&&Math.abs(x-2149.4)<.01&&nz>.91)tower(side,9.8,5.82)
    if(slim)continue
    for(let i=0;i<bays;i++){
      const u=(i+.5)*span
      put(i*span+.16,h+.67,-.08,.089,.62,.096,iron)
      if(east){
        put(i*span+.24,h/2,.31,.41,h,.72,white)
        if(near)put(i*span+.43,h/2,.16,.27,h,.57,'#c1c7bc')
      }else{
        if(i%5===0)put(i*span+.26,h/2,.15,.45,h,.36,brown)
      }
      if(wide&&i%2===0){
        if(!east)put(u,h+.63,-1.6,.175,.2,3.22,cap)
      }
    }
    if(wide&&east){
      const count=Math.ceil(L/(near?1.02:2.04))
      put(L/2,h+.56,-3.17,L,.19,.22,'#708689')
      for(let k=0;k<count;k++)put((k+.5)*L/count,h+.68,-1.6,.235,.2,3.22,white)
    }
    for(let j=0;j<f;j++){
      const lo=j*floorH,gH=floorH*(east?.59:.545),cy=lo+floorH*.546
      put(L/2,cy,.042,L-.14,gH+.32,.152,east?'#2c464b':'#403f3c')
      if(east){
        put(L/2,lo+.37,.14,L,.72,.49,white)
        put(L/2,cy+gH*.51,.24,L,.14,.69,'#677970')
        put(L/2,cy+gH*.22,.193,L-.12,.093,.11,iron)
        if(near)put(L/2,cy-gH*.39,.47,L-.15,.08,.12,iron)
      }else{
        put(L/2,lo+.39,.46,L+.91,.9,1.13,brick)
        put(L/2,lo+.89,.49,L+.96,.13,1.12,lintel)
        put(L/2,lo+.036,.48,L+.95,.156,1.15,soffit)
        put(L/2,cy+gH*.53,.36,L+.23,.165,.72,'#ebdfc9')
      }
      for(let i=0;i<bays;i++){
        const u=(i+.5)*span
        const lit=(i*7+j*3+Math.round(x))%9<3
        put(u+.15,cy,.145,span-(east?.85:.52),gH,.077,glass[(i+j*5)%glass.length],lit)
        put(u,cy,.203,.127,gH,.121,iron)
        if(near)for(const s of [-1,1])put(u+s*(span-.83)*.25,cy,.205,.083,gH,.094,iron)
        if(!east){
          put(i*span+.17,cy+gH*.69,.365,.194,gH*.39,.44,white)
          if(i%2===0&&j>0)put(u,lo+.46,1.058,.47,.32,.089,'#473f37')
        }
      }
    }
    if(doorU!==null)door(side,doorU,westGate)
    if(side===front&&L>47){
      if(id==='w161325315')tower(side,(2205-x)/nz,6.45)
      else{
        const t=doorU<L/2?L-9:9
        tower(side,t,east?5.12:6.35)
      }
    }
    if(east&&L>75&&nz<-.87)tower(side,Math.min(21,L*.25),5.81)
    if(!east&&L>60&&nz<-.87)tower(side,12.5,5.45)
    if(id==='w232500959'&&L>70&&nz>.9){
      put(L/2,h-3.9,.79,span*4,7.7,.39,'#cfad6e')
      for(let k=-7;k<=7;k++)put(L/2+k*1.47,h-1.4-(k*41+419)%5,1.01,.17,.17,.073,'#f5e7c8')
    }
  }
  // 屋顶分为教学翼、设备间与局部遮阳格栅，保持两翼之间的天井。
  const blocks={
    w161325315:[[2160,1175,9,14],[2205,1176,6,13],[2259,1174,8,14],[2257,1118,11,12],[2298,1118,7,12]],
    w161325385:[[2281,1227,8,13],[2326,1280,7,11]],
    w161393058:[[2162,1376,7,13],[2206,1376,7,13],[2268,1332,9,8],[2341,1374,7,11]],
    w161393066:[[2159,1525,6,14],[2204,1526,6,14],[2264,1466,9,13],[2322,1524,6,12]],
    w161416716:[[1816,1113,7,12],[1816,1148,7,13],[1866,1154,6,12],[1866,1107,6,10]],
    w232499590:[[1815,1210,7,13],[1815,1251,7,13],[1866,1257,6,10]],
    w237810388:[[1805,1369,8,16],[1934,1366,7,14],[1867,1411,12,8]],
    w232500019:[[2425,1113,8,11],[2459,1149,8,10]],
    w232500959:[[2430,1244,8,12],[2430,1306,8,12],[2430,1364,8,12]]
  }
  for(const [x,z,w,d] of blocks[id]||[]){
    box(x,h+.86,z,w,1.88,d,trim)
    box(x,h+1.87,z,w+.42,.16,d+.47,cap)
    for(let k=0;k<4;k++)box(x,h+2,z+(k-1.5)*d/5,w*.75,.13,.66,'#647773')
  }
  const panels={
    w161325315:[[2232,1175.6,146,10.3,.004],[2232,1117.8,144,9.2,-.004]],
    w161393058:[[2251,1375.4,182,11,.01],[2251,1332.4,182,5,.01]],
    w161393066:[[2241,1525,170,11,.004],[2245,1467.2,170,10,.004]],
    w161416716:[[1849,1107,67,14,0],[1849,1154.8,67,14,0]],
    w232499590:[[1847,1205,67,11,0],[1847,1258.6,69,12,0]],
    w237810388:[[1867,1393.6,134,10,-.013]]
  }
  for(const [x,z,w,d,a] of panels[id]||[]){
    const n=Math.round(w/8.9)
    box(x,h+.067,z,w,.18,d,east?'#708586':'#7b7668',a)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*w/n
      box(x+u*Math.cos(a),h+.188,z-u*Math.sin(a),w/n-.165,.106,d-.53,east?'#92a5a3':'#a69a87',a)
    }
  }
}
