export function crescent(b,{box,sign,slab,glow}){
  // 宜山路一侧的长弦作为基准轴，u 向东，d 向北。
  const ring=b.p[0],x0=(ring[0]+ring[4])/2,z0=(ring[1]+ring[5])/2
  const a=Math.atan2(ring[1]-ring[5],ring[4]-ring[0]),co=Math.cos(a),si=Math.sin(a)
  const xy=(u,d)=>[x0+u*co-d*si,z0-u*si-d*co]
  const world=p=>[p.flatMap(([u,d])=>xy(u,d))]
  const rear=[]
  for(let i=0;i<ring.length;i+=2)if(i!==2){
    const x=ring[i]-x0,z=ring[i+1]-z0
    rear.push([x*co-z*si,-x*si-z*co])
  }
  rear.sort((p,q)=>p[0]-q[0])
  const ivory='#f9f3df',white='#fffdf0',stone='#e0ddd1',edge='#b3beb9',steel='#75838a'
  const shade='#526772',blue='#336273',glass='#81b9bd',ice='#b9e4dc',dark='#244559'
  const put=(u,y,d,w,h,t,c,angle=0,light=false)=>{
    const [x,z]=xy(u,d)
    const draw=light?glow:box
    draw(x,y,z,w,h,t,c,a+angle)
  }
  const label=(text,u,y,d,w,h,color,bg=null)=>{
    const [x,z]=xy(u,d)
    sign(text,x,y,z,w,h,a,color,bg)
  }
  const span=(pts,y,h,wall,top)=>slab(world(pts),y,h,wall,top)
  // 逐层退台，让真实弧形窗墙收在白色斜檐之下。
  const clip=(depth,westWing=false)=>{
    const curve=[]
    const outline=westWing?[[-94.49,0],[-87,9],[-62,9],[-62,41],...rear.filter(([x])=>x>-60)]:rear
    for(let i=0;i<outline.length-1;i++){
      const [u,d]=outline[i],[v,e]=outline[i+1]
      if(d>=depth)curve.push([u,d])
      if((d-depth)*(e-depth)<0)curve.push([u+(v-u)*(depth-d)/(e-d),depth])
    }
    return curve
  }
  slab(b.p,.04,.48,'#928f84','#c4c2b1')
  const levels=[1.15,10.2,20.4,30.8,41.2]
  function arcBands(p,y,level){
    for(let i=1;i<p.length;i++){
      const [s,t]=p[i-1],[u,d]=p[i],w=Math.hypot(u-s,d-t)
      if(w<.7)continue
      const rot=Math.atan2(d-t,u-s),nx=-Math.sin(rot),nd=Math.cos(rot)
      function wall(dx,Y,out,W,H,T,c,lit=false){
        put((s+u)/2+dx*nd+nx*out,Y,(t+d)/2-dx*nx+nd*out,W,H,T,c,rot,lit)
      }
      wall(0,y+1.97,.085,w,2.52,.21,shade)
      wall(0,y+3.83,.24,w+.15,.38,.65,ivory)
      wall(0,y+.52,.2,w+.13,.21,.54,white)
      const n=Math.max(1,Math.round(w/2.24)),dx=w/n
      for(let j=0;j<n;j++){
        const x=(j+.5)*dx-w/2,k=(i*13+j*3+level*7)%13
        wall(x,y+1.96,.21,dx-.12,2.18,.11,[glass,'#76a6b0','#98c3bc',blue,glass][k%5],k===2||k===6)
        wall(x-dx*.47,y+1.97,.31,.12,2.43,.17,ivory)
        if(k%4===0)wall(x,y+2.73,.29,dx-.22,.25,.1,ice)
      }
      wall(0,y+2.42,.305,w,.105,.14,stone)
    }
  }
  for(let i=0;i<levels.length;i++){
    const depth=levels[i],p=clip(depth,true),y=.46+i*4.08
    span(p,y,y+4.075,i===0?edge:stone,edge)
    arcBands(p,y,i)
    const lo=p[0][0],hi=p.at(-1)[0]
    const n=Math.floor((hi-lo)/3.05),stride=(hi-lo)/n
    for(let j=0;j<n;j++){
      const x=lo+stride*(j+.5)
      put(x,y+1.93,depth-.09,stride-.14,2.62,.22,j%3?blue:shade)
      put(x,y+2.17,depth-.23,stride-.3,1.78,.12,j%4?glass:'#69919b',0,j%7===1)
      put(x,y+1.92,depth-.34,.12,2.6,.14,stone)
    }
    put((lo+hi)/2,y+3.65,depth-.34,hi-lo,.46,.76,ivory)
  }

  // 临水一侧顶部的挑空层及斜檐下方的肋梁。
  const roof=d=>5.25+d*.402
  for(let i=1;i<rear.length;i++){
    const [u,d]=rear[i-1],[v,e]=rear[i],len=Math.hypot(v-u,e-d)
    const count=Math.max(1,Math.round(len/7.6))
    for(let j=0;j<count;j++){
      const f=(j+.5)/count,x=u+(v-u)*f,z=d+(e-d)*f
      if(z<1.2)continue
      const foot=.46+levels.filter(k=>k<z).length*4.08
      const rise=roof(z)-foot
      if(rise>.6)put(x,foot+rise/2,z-.27,.56,rise,.57,white)
    }
  }

  // 弧檐按等高线切成像素台阶。中央天窗贯穿屋顶，西翼留出连廊和采光庭。
  for(let k=0;k<62;k++){
    const d=k-.52,y=roof(d)
    const r=clip(Math.max(.01,d))
    const l=r[0][0]-1.35,h=r.at(-1)[0]+1.35
    function strip(L,R,c,up=0,height=1.13){
      const from=Math.max(l,L),to=Math.min(h,R)
      if(to-from>.02)put((from+to)/2,y+up,d,to-from,height,1.015,c)
    }
    const glaze=d>9&&d<51
    const tile=k%6===0?stone:k%6===1?white:ivory
    const slot=d<19
    strip(-100,slot?-56:-8.5,tile)
    if(slot){
      strip(-46,-8.5,tile)
      strip(-56,-46,glass,.03,.64)
    }
    strip(8.5,100,tile)
    strip(-8.5,8.5,k%5===0?'#c4d8d0':k%2?'#75b5bb':'#81c0bf',.08,.83)
    for(const s of [-1,1]){
      strip(s*8.5-.38,s*8.5+.38,white,.53,.48)
      strip(s*3-.09,s*3+.09,'#d5ece2',.51,.12)
    }
    if(d<20){
      strip(11,49,k%5===0?stone:'#7cb3b2',.41,.73)
      for(let j=12;j<50;j+=4.6)strip(j,j+.18,ice,.73,.15)
      for(const c of [-55.8,-46.2,10.7,49])strip(c-.28,c+.28,white,.7,.59)
    }
    if(glaze&&k%6===3){
      for(const s of [-1,1])for(let u=14;u<47;u+=5.5){
        if(d<20&&(s===1||u>40))continue
        strip(s*u-1.75,s*u+1.75,edge,.65,.33)
      }
    }
    if(k%4===0&&d<25)for(const s of [-1,1]){
      for(let j=60;j<92;j+=4.4){
        const u=j*s
        if(u<l+2||u>h-2)continue
        put(u,y+.61,d,2.42,.26,1.45,edge)
        put(u,y+.77,d,1.88,.12,1.08,shade)
        put(u,y+.85,d+.27,1.56,.08,.42,glass)
      }
    }
    for(const u of [l,h]){
      put(u,y+.19,d,.73,1.45,1.045,white)
      put(u,y-.6,d,.71,.21,1.03,steel)
    }
  }
  // 双核心筒隔着玻璃中庭相对，圆头紧贴北廊。
  function drum(u,d,r,y0,y1,color,top=ivory){
    const list=[]
    for(let i=0;i<16;i++){
      const t=i*Math.PI/8
      list.push([u+r*Math.cos(t),d+r*Math.sin(t)])
    }
    span(list,y0,y1,color,top)
  }
  function tower(u,d,r,count){
    const tall=count>5,h=count*4.06+.9
    const length=tall?17:6
    drum(u,d,r,.33,h,ivory)
    put(u,h/2+.2,d-length/2,2*r-.08,h-.35,length,ivory)
    for(let i=0;i<count;i++){
      const y=2.33+i*4.06
      for(let j=-3;j<=3;j++){
        const theta=j*.393
        const x=u-r*Math.sin(theta),z=d+r*Math.cos(theta)
        put(x,y,z,r*.33,1.96,.23,blue,theta)
        put(x,y+.07,z+.034,r*.24,1.58,.245,i%3?glass:ice,theta,(i+j)%4===1)
      }
      if(i>=count-3&&tall){
        put(u,y,d-length-.08,2*r-.03,1.05,.43,shade)
        put(u,y+.14,d-length-.34,2*r+.57,.23,.64,white)
      }
    }
    if(tall){
      const cap=h+3.9
      put(u,h+1.93,d-length/2,2*r-.07,3.96,length,white)
      drum(u,d-length,r,h-.12,cap,ivory)
      drum(u,d,r,h-.06,cap,white)
      put(u,cap+.04,d-length/2,2*r,.2,length,edge)
      put(u,cap+4.55,d-2,.19,9.14,.19,steel)
      put(u,cap+9.17,d-2,.29,.24,.29,'#ed7242',0,true)
      for(let j=0;j<3;j++)put(u,h-1.2*j,d-length-1.25,2*r+.51,.26,3.23,steel)
    }
  }
  for(const s of [-1,1]){
    tower(12.2*s,59,3.55,8)
    tower(60.5*s,42.9,3.14,5)
  }
  put(0,23.53,59.64,17.7,5.74,1.96,glass)
  for(let i=-8;i<=8;i+=2)put(i,23.53,60.68,.16,5.74,.14,steel)
  put(0,26.45,59.55,17.8,.25,2.49,ice)

  // 西头乳白色半球，按纬圈逐层砌出曲面。
  for(let i=0;i<22;i++){
    const y=.6+i*.54,r=10.15*Math.sqrt(1-((y-.42)/11.96)**2)
    for(let j=-Math.floor(r);j<=Math.floor(r);j++){
      const w=2*Math.sqrt(Math.max(0,r*r-j*j))
      if(w<.1)continue
      put(-73.9,y,21.1+j,w,.55,.998,i%5===0?'#e1e2d8':j%4===1?'#eeeee4':white)
    }
  }
  drum(-73.9,21.1,10.31,.08,.58,steel,stone)

  // 塔间内凹的临水门廊，入口上方为窄格曲面玻璃。
  put(0,2.52,60.74,16.3,4.25,1.18,dark)
  put(0,2.12,61.41,10.45,3.28,.28,blue)
  for(let i=-3;i<4;i++){
    put(1.51*i,2.25,61.58,1.36,2.83,.16,i%2?glass:'#548e97',0,i===0)
    put(1.51*i+.72,2.25,61.69,.085,3.12,.13,ivory)
  }
  put(0,4.62,62.06,16.6,.34,3.15,steel)
  put(0,4.88,62.14,16.75,.23,3.18,ice)
  for(const s of [-1,1]){
    put(s*7.68,2.27,63.14,.37,4.52,.49,white)
    for(let i=0;i<8;i++){
      const u=s*(17+i*4.38)
      const j=rear.findIndex(([x])=>x>=u),[x0,z0]=rear[j-1],[x1,z1]=rear[j]
      const d=z0+(u-x0)*(z1-z0)/(x1-x0),h=roof(d)-21.5
      const angle=Math.atan2(z1-z0,x1-x0)
      put(u,20.87+h/2,d-2.35,4.76,h,.38,edge,angle)
      put(u,20.91+h/2,d-2.04,4.18,h-.41,.28,i%2?'#b9d4ce':'#a6c3c3',angle)
      put(u,20.87+h/2,d+.14,.38,h,.39,white,angle)
      put(u,20.87+h*.56,d-.26,4.94,.21,.45,ivory,angle)
      put(u,20.87+h,d-.12,4.93,.47,.56,white,angle)
      put(u,21.27,d+.11,4.96,.31,.55,white,angle)
    }
  }

  // 南面连续柱廊、通透门厅与展馆暖色木格栅。
  for(let x=-88;x<=88;x+=8){
    if(Math.abs(x)<9||Math.abs(x+51)<6)continue
    put(x,2.74,.52,.54,4.53,.55,ivory)
    put(x,.59,.45,.78,.51,.76,steel)
    put(x,4.66,.45,.97,.34,.78,stone)
  }
  for(const [u,w,name] of [[0,16,'浙江大学校史馆'],[29,18,'月牙楼']]){
    put(u,2.66,.31,w+1.4,4.52,.68,dark)
    put(u,2.23,-.14,w-.9,3.73,.32,glass)
    for(let j=-3;j<=3;j++){
      put(u+j*1.66,2.2,-.4,.13,3.7,.24,white)
      if(Math.abs(j)===1)put(u+j*1.66,1.52,-.59,.16,1.1,.18,'#ede4a9')
    }
    for(const s of [-1,1])for(let j=0;j<4;j++)put(u+s*(w/2-.07-j*.53),2.4,-.42,.29,3.96,.36,j%2?'#ac643c':'#cf8955')
    put(u,4.53,-.57,w+1.47,.91,.56,ivory)
    label(name,u,4.55,-.91,name.length*.78,.78,'#932f22')
    put(u,3.91,-1.06,w+1.64,.24,2.12,steel)
    put(u,4.05,-1.09,w+1.9,.15,2.17,ice)
    for(let j=-3;j<=3;j++)put(u+j*2.25,3.76,-1.42,.83,.11,.26,'#ffdf8b',0,true)
    for(let j=0;j<3;j++)put(u,.12+j*.14,-1.85+j*.57,w+2-j*.49,.21,1.03,stone)
  }
  for(const s of [-1,1]){
    put(-51+s*3.85,6.54,.92,.65,12.58,1.27,ivory)
    put(-51+s*3.66,10.85,5.62,.47,3.81,11.07,ice)
  }
  put(-51,8.88,5.75,8.07,.44,11.9,stone)
  put(-51,12.87,5.72,8.5,.5,12.06,ivory)
  put(-51,10.8,9.7,7.69,3.56,.47,glass)
  for(let i=-2;i<=2;i++)put(-51+i*1.6,10.8,9.38,.14,3.61,.17,white)
}
