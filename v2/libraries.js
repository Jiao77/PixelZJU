const pi=Math.PI, east=pi/2, west=-pi/2
const basalt='#354656',steel='#526678',cream='#f6ecd6',limestone='#dfd5bf'
const panes=['#6197b1','#71a6be','#477594','#5487a7','#85afbd','#6396aa']

// u 沿立面，d 为向外的距离。柱、窗和檐口共享同一条定位线。
function face({box,glow,sign},x,z,a){
  const c=Math.cos(a),s=Math.sin(a)
  const add=(u,y,d,w,h,t,col,lit=false)=>(lit?glow:box)(x+c*u+s*d,y,z-s*u+c*d,w,h,t,col,a)
  add.nameplate=(name,u,y,d,w,h,fg,bg)=>sign(name,x+c*u+s*d,y,z-s*u+c*d,w,h,a,fg,bg)
  return add
}

function curtain(f,w,levels,cols,bottom,height,tower=false){
  const dx=w/cols,dy=height/levels
  f(0,bottom+height/2,.02,w,height,.14,basalt)
  for(let j=0;j<levels;j++){
    const y=bottom+dy*(j+.5)
    for(let i=0;i<cols;i++){
      const u=(i+.5)*dx-w/2,r=(i*17+j*29+cols)%23
      f(u,y,.114,dx-.1,dy-.19,.09,panes[(i*7+j*5+Math.floor(i/4))%6],r<7)
      if(r<5)f(u-.19*dx,y+.18*dy,.181,.48*dx,.1,.06,'#b6dae0')
    }
    f(0,y+dy*.19,.17,w,.09,.1,steel)
    f(0,y-dy*.46,.19,w,.22,.18,tower?'#43647a':'#35495d')
    if(!tower)for(let k=0;k<3;k++)f(0,y-dy*.33+k*.16,.23,w,.075,.1,'#84989e')
  }
  for(let i=0;i<=cols;i++){
    const u=i*dx-w/2
    f(u,bottom+height/2,.23,.12,height,.12,'#4b6570')
    if(!tower&&i%4===0){
      f(u,bottom+height/2,.42,.85,height+.24,.84,limestone)
      f(u-.29,bottom+height/2,.86,.19,height,.07,cream)
    }
  }
}

// 基图台阶、柱子采用同一套尺寸处理绘制与通行，入口中部可以穿过柱列。
export const readingRooms=[[2139.3,952.2,2206,952.2,2206,979.5,2234.15,979.5,2234.15,1019.85,
  2176.7,1019.85,2176.7,991.2,2139.3,991.2]]
export const colonnade=Array.from({length:9},(_,i)=>i<5?[2232-i*6.3,953.6]:[2232,953.6+(i-4)*6.2])
export function libraryFloor(x,z){
  if(x<2206||x>2234.3||z<951.9||z>979.5)return .057
  const step=Math.min(9,Math.floor(Math.min(2234.3-x,z-951.9)/.355))
  return .32+step*.178
}
function basic(b,ctx){
  const {box,slab}=ctx,body=readingRooms
  slab(body,.01,15.7,'#516c78','#8a9b9c')
  for(const [x,z,a,w,n] of [
    [2172.65,952.2,pi,66.7,28],[2139.3,971.7,west,39,16],
    [2158,991.2,0,37.4,16],[2176.7,1005.5,west,28.6,12],
    [2205.45,1019.85,0,57.5,24],[2234.15,999.7,east,40.3,16],
    [2206,965.85,east,27.3,12],[2220.1,979.5,pi,28.2,12]
  ]){
    const f=face(ctx,x,z,a)
    curtain(f,w,4,n,.58,14.9)
    f(0,.36,.36,w,.7,.94,'#9b998e')
    f(0,15.58,.23,w+.1,.4,.83,steel)
  }
  const south=face(ctx,2205.45,1019.85,0)
  south(0,3.2,.56,14,6,1.06,'#3c5160')
  for(let i=-3;i<=3;i++){
    south(i*1.89,2.18,1.12,1.79,3.97,.16,i===0?'#88c4cd':'#76a5b4',true)
    south(i*1.89+.65,1.99,1.25,.075,1.12,.09,cream)
  }
  south(0,4.41,1.23,16,.26,3.4,'#c5c0ad')
  south(0,5.54,1.15,15,1.93,.18,'#66412f')
  south.nameplate('基础图书馆',0,5.53,1.28,9.1,1.48,'#ffe6a0')
  // 低层阅览室外缘的平檐和屋顶设备带
  slab(body,15.69,16.11,'#586c74','#97a1a0')
  for(const [x,z,w,d] of [[2172.65,971.7,66.7,39],[2205.42,1005.48,57.45,28.55],[2220.07,985.35,28.14,11.7]]){
    for(let i=1;i<w/4;i++)box(x-w/2+i*4,16.132,z,.11,.047,d,'#818d8e')
    for(let i=1;i<d/4;i++)box(x,16.14,z-d/2+i*4,w,.067,.11,'#829091')
  }
  for(const [x,z,a,w] of [[2139.3,971.7,west,39],[2158,991.2,0,37.4],[2176.7,1005.5,west,28.6],[2205.45,1019.85,0,57.5],[2234.15,999.7,east,40.3]]){
    const f=face(ctx,x,z,a)
    f(0,16.15,.05,w+.42,.7,.57,'#71858b')
    f(0,16.56,.05,w+.48,.13,.72,'#d3d3be')
  }
  for(const z of [967,1006]){
    const x=z===967?2172:2203
    box(x,16.33,z,32,.39,6.7,'#59717a')
    for(let i=0;i<10;i++){
      box(x-14.4+i*3.2,16.66,z,2.98,.35,6.43,'#83aeb4')
      box(x-14.4+i*3.2,16.89,z,3.16,.14,.27,'#cfd1c3')
    }
  }
  box(2186,16.59,988,61,1.05,6.8,'#9b9184')
  box(2186,17.2,988,61.45,.23,7.15,'#e5dcc7')
  for(let i=0;i<10;i++){
    box(2160+i*5.7,17.64,988,3.55,.72,3.08,'#b2b6b3')
    for(let k=-1;k<=1;k++)box(2160+i*5.7,18.03,988+k*.57,3.1,.09,.32,steel)
  }
  function pillar(x,z){
    box(x,7.77,z,1.39,15.52,1.39,'#c3aa90')
    box(x,7.78,z,1.32,15.46,1.45,'#eddbbd')
    for(let j=0;j<10;j++)box(x,2.23+j*1.37,z,1.437,.068,1.49,'#937e70')
    box(x,14.91,z,1.84,.7,1.86,'#ddd2bd')
  }
  for(const [x,z] of colonnade)pillar(x,z)
  for(let i=0;i<10;i++){
    box(2218.8-i*.14,.14+i*.178,967.4+i*.14,31-i*.43,.245,31-i*.43,i%2?'#c4b8a2':'#dfd2bf')
  }
  for(const [x,z,a] of [[2219.8,978.3,pi],[2207.2,965.8,east]]){
    const f=face(ctx,x,z,a)
    f(0,4.3,0,16.3,5,1.25,'#586e74')
    for(let j=-4;j<=4;j++)f(j*1.72,3.95,.76,1.59,4.2,.2,'#8abebd',true)
    f(0,6.95,.5,18,.35,2.3,cream)
    f(0,7.85,.34,15.4,1.7,.69,'#75452f')
    f.nameplate('浙江大学图书馆',0,7.83,.73,11.75,1.32,'#f9dd9a')
  }
}

// 采光顶单独成组，走进柱廊时可以揭开屋顶，保留楼梯、石柱和馆门。
export function skylight(b,ctx){
  const {box}=ctx
  box(2220,15.5,965,28.6,.32,28.6,'#9ac7ce')
  for(let i=0;i<=14;i++){
    box(2206+i*2,15.42,965,.125,.71,28.4,'#e0e4dc')
    box(2220,15.52,951+i*2,28.6,.62,.13,'#d1dad1')
  }
  for(const [x,z,a,w] of [[2193.5,952,pi,86],[2234,982,east,64]]){
    const f=face(ctx,x,z,a)
    f(0,15.51,1.6,w+.4,.57,4.3,'#655d52')
    f(0,15.95,1.6,w+.62,.35,4.42,'#e5d7b5')
    f(0,16.18,3.65,w+.73,.14,.44,'#485561')
  }
}

// 两层浅石基座之上的通高竖窗，窗间石壁向前伸出。
function fins(f,u,y,w,h,n){
  const pitch=w/n
  for(let j=0;j<n;j++){
    const v=u+(j+.5)*pitch-w/2
    f(v,y,.11,pitch*.7,h,.34,'#364856')
    for(let k=-1;k<=1;k++){
      f(v,y+k*h*.314,.29,pitch*.56,h*.30,.09,panes[(j+k+5)%6],(j*7+k)%4===0)
    }
    f(v+pitch*.32,y,.33,.11,h,.31,'#283b4e')
    f(v-pitch*.41,y,.34,pitch*.27,h+.12,.72,cream)
  }
}

function seal(f,y,size){
  for(let i=0;i<3;i++){
    const s=size-i*.72
    f(0,y,.19+i*.12,s,s,.29,['#aaab9f','#fcf3df','#d7d1bf'][i])
  }
}

function portal(f,label){
  f(0,4.68,.12,19.4,9.24,.54,'#786f5d')
  f(0,4.38,.45,17.8,8.73,.34,'#424346')
  f(0,4.1,.64,16.48,8.2,.22,'#22303a')
  for(let i=-4;i<=4;i++){
    f(i*1.53,2.38,.82,1.46,4.62,.2,i%2?'#5a7b84':'#456472',true)
    f(i*1.53+.47,2.02,.99,.08,1.41,.11,'#d3b272')
    f(i*1.53,5.04,.84,1.42,.43,.19,'#9fbabe')
  }
  for(let i=0;i<3;i++){
    const h=9.4-i*.37
    for(const s of [-1,1])f(s*(9.8-i*.44),h/2,1.34-i*.36,.53,h,1.32,'#eee5cd')
    f(0,h,1.34-i*.36,20.08-i*.89,.45,1.31,'#e4dbc5')
  }
  f.nameplate(label,0,6.62,.89,12.51,1.37,'#e6c386')
}

function hip({box},x,z,y,length,width,rise,full){
  // 瓦垄逐层内收，下半部四坡，上半部露白色山花。
  const steps=full?20:12
  const half=length/2
  box(x,y-.54,z,length-1.9,.94,width-1.7,'#292e37')
  box(x,y-.14,z,length-.5,.38,width-.5,'#4e5158')
  for(let j=0;j<steps;j++){
    const t=j/steps,d=width*(1-t),h=rise/steps
    const end=full?Math.min(5.6,t*16):Math.min(5.7,t*8.2)
    const len=length-2*end,vy=y+j*h
    box(x,vy+h/2,z,len,h+.015,d,j%3?'#536171':'#617180')
    if(full&&t>.34){
      for(const s of [-1,1])box(x+s*(len/2+.08),vy,z,.24,h+.01,d-1.37,'#f4ead5')
    }
    for(const s of [-1,1]){
      box(x,vy+h*.8,z+s*(d/2-.06),len+.2,h*.47,.23,'#364555')
      for(const e of [-1,1]){
        box(x+e*(len/2-.05),vy+.19,z+s*(d/2-.13),.56,.48,width/steps+.18,'#303e4d')
      }
    }
  }
  box(x,y+rise+.08,z,length-10.5,.52,.81,'#2b3944')
  for(const a of [-1,1]){
    box(x+a*(half-5.44),y+rise+.32,z,.49,.89,.64,'#212f40')
    for(const s of [-1,1])for(let i=0;i<5;i++){
      box(x+a*(half-1.3+i*.4),y+.045+i*.155,z+s*(width/2-.6+i*.21),.88,.33,.78,'#344051')
    }
  }
}

function mainLibrary(b,ctx){
  forecourt(ctx.box)
  const {slab,box}=ctx
  slab(b.p,0,10.69,'#e9e3d4','#bbbcb4')
  // 西门面对铜鼎和草坪，南门面对求是大讲堂。两组长屋脊横贯南北两翼。
  for(const [x,z,a,width,id] of [[1354.48,1072.6,west,100.7,0],[1462.1,1072.4,east+.014,100.4,1],
    [1408.7,1122.8,.0074,108,2],[1407.8,1022.15,pi+.0028,107,3]]){
    const f=face(ctx,x,z,a)
    f(0,.54,.23,width,1.13,.66,steel)
    f(0,10.25,.37,width+.2,.42,1.08,'#afa994')
    f(0,10.59,.54,width+.34,.37,1.36,cream)
    for(let j=1;j<9;j++)f(0,1+j*1.015,.048,width,.05,.074,'#ccc8ba')
    for(const s of [-1,1])fins(f,s*28.9,5.47,25.8,8.52,8)
    portal(f,id===0?'浙江大学图书馆':id===2?'浙江大学图书馆主馆':'主图书馆')
  }
  box(1407,16.09,1072.45,92,10.86,46,'#dddbc9')
  box(1366.4,21.17,1072.45,16,.66,22.2,'#324351')
  box(1367.4,21.64,1072.45,18.8,.34,21.2,'#566271')
  box(1407,21.7,1072.45,93,.51,46.7,'#657275')
  for(const [x,a] of [[1361,west],[1453,east]]){
    const f=face(ctx,x,1072.45,a)
    seal(f,15.65,5.26)
    for(const s of [-1,1])fins(f,s*7.7,15.85,5.5,8.37,3)
  }
  for(const s of [-1,1]){
    const z=1072.5+s*28.28,az=s===1?0:pi
    box(1370.2,15.77,z,25.3,10.2,34.8,'#eee8d6')
    const entry=face(ctx,1357.55,z,west)
    fins(entry,0,15.81,25.86,8.87,17)
    for(let j=1;j<9;j++)entry(0,10.67+j*1.09,.022,34.8,.059,.086,'#cac9bd')
    fins(face(ctx,1370.2,z+s*17.4,az),0,15.84,17.3,8.9,10)
    hip(ctx,1371.6,z,21.4,34.1,39.6,2.48,false)
    box(1420.5,17.08,z,75.4,12.84,37.5,'#f2ebdc')
    const side=face(ctx,1420.5,z+s*18.75,az)
    for(let j=0;j<11;j++)side(0,11.31+j*1.06,.06,75.4,.051,.14,'#cfc9ba')
    for(const e of [-1,1])fins(side,e*18.31,16.85,24.03,10.9,10)
    seal(side,16.88,6.26)
    fins(face(ctx,1458.2,z,east),0,16.95,28,10.93,17)
    hip(ctx,1420.5,z,24.09,82.92,43.6,5.8,true)
  }
  for(let i=0;i<12;i++){
    box(1391.8+i*4.37,22.19,1072.45,4.15,.53,8.2,i%2?'#638798':'#7098a2')
  }
}

export function libraries(b,ctx){
  if(b.n==='基础图书馆')basic(b,ctx)
  if(b.n==='图书信息C楼')tower(b,ctx)
  if(b.n==='主图书馆')mainLibrary(b,ctx)
}

function forecourt(box){
  const at=(x,y,z,w,h,d,c)=>box(1330+x,y,1072.5+z,w,h,d,c)
  at(0,.014,0,21,.026,19.8,'#d7d4ba')
  at(0,.033,0,19,.018,17.7,'#8fc75a')
  for(const k of [-1,1])at(0,.05,k*8.32,18.8,.06,.81,'#589149')
  at(0,.11,0,6,.2,6,'#716f67')
  at(0,.35,0,5.12,.37,5.12,'#bdbbae')
  for(const x of [-1,1])for(const z of [-1,1])at(x,.99,z,.44,1.06,.44,'#41493c')
  at(0,1.88,0,2.87,1.3,2.87,'#485343')
  for(const y of [1.39,2.16,2.58])at(0,y,0,3.11,.15,3.11,'#726d4a')
  for(const z of [-1,1]){
    for(const x of [-.49,.49])at(x,2.99,z*1.28,.21,.93,.26,'#394437')
    at(0,3.47,z*1.28,1.2,.22,.26,'#4a503e')
  }
}

function tower(b,ctx){
  const {box,slab}=ctx,p=b.p[0],x=b.c[0],z=b.c[1]
  slab(b.p,.02,50.6,'#2d4451','#405560')
  // OSM 的两个圆角分别面对湖面和东大草坪。侧翼竖墙与中间弧窗作不同处理。
  for(let i=0;i<p.length;i+=2){
    const ax=p[i],az=p[i+1],bx=p[(i+2)%p.length],bz=p[(i+3)%p.length]
    const w=Math.hypot(bx-ax,bz-az),a=Math.atan2(az-bz,bx-ax)
    const f=face(ctx,(ax+bx)/2,(az+bz)/2,a)
    if(w>13){
      f(0,27.2,0,w,54.4,.72,'#455967')
      for(let j=0;j<Math.floor(w/.84);j++){
        const u=-w/2+j*.84+.42
        f(u,27.25,.47,.38,53.8,.42,j%4?'#768789':'#aab1a6')
      }
      for(let j=0;j<34;j++)f(0,.79+j*1.58,.71,w,.102,.14,'#3d4b55')
      for(const s of [-1,1])f(s*(w/2-.39),27.3,.39,.71,54.56,1.2,'#303e49')
    }else{
      curtain(f,w,16,Math.round(w/1.36),.67,49.72,true)
      f(0,.48,.1,w,.96,.72,'#5b686e')
      f(0,50.32,.26,w+.2,.51,.82,'#334955')
      f(0,52.89,.07,.69,5.38,.73,'#c5b89c')
    }
    // 透空冠部保留放射状梁架。
    const dx=ax-x,dz=az-z
    box(x+dx*.51,55.08,z+dz*.51,Math.hypot(dx,dz)*1.04,.65,.39,'#475960',Math.atan2(-dz,dx))
    f(0,55.63,.4,w+.35,.82,1.99,'#3c5159')
    f(0,56.07,.41,w+.38,.14,2.01,'#9aabac')
  }
  box(x,52.95,z,9.7,5,9.55,'#798785')
  box(x,55.63,z,11.25,.46,11.16,'#c3c6b9')
  const f=face(ctx,2158.1,1040.62,0)
  f(0,2.37,.98,11.43,4.61,.8,basalt)
  for(let i=-3;i<=3;i++)f(i*1.49,1.88,1.44,1.35,3.61,.15,'#7aa7b3',true)
  f(0,4.09,1.79,13,.32,3.7,'#c0c4b9')
  f.nameplate('图书信息 C 楼',0,5.3,1.04,10.7,1.63,cream,basalt)
}
