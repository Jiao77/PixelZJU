import * as T from 'three'

export const vendors=[
  {id:'stall-flowers',kind:'stall',name:'南门花车',place:'南大门西南侧',x:1495,z:1966,yaw:Math.PI/4,product:'一束向日葵',color:'#f9b82d',story:'小熊把向日葵扎成一束，特意挑了朝你笑的那一朵。'},
  {id:'stall-coffee',kind:'stall',name:'玉湖咖啡',place:'玉湖学园',x:565,z:1478,yaw:Math.PI/4,product:'榛果拿铁',color:'#bf7547',story:'三轮车的铃铛响了一声。猫店长推来一杯拿铁，奶泡上浮着一枚小爪印。'},
  {id:'stall-ice',kind:'stall',name:'启真冰车',place:'启真湖东岸',x:2118,z:1388,yaw:-Math.PI/4,product:'草莓甜筒',color:'#f8719b',story:'兔子把最后一颗草莓放在甜筒尖上。绕湖走一圈之前，记得先吃掉它。'},
  {id:'stall-mail',kind:'stall',name:'求是邮亭',place:'求是大讲堂西侧',x:1285,z:1214,yaw:-Math.PI/4,product:'湖畔明信片',color:'#258d87',story:'小鸭递来一张印着中心湖的明信片。你在背面写下今天的日期，寄给毕业那年的自己。'}
]

export function stalls(scene,world){
  const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial()
  const bulbs=new T.MeshBasicMaterial(),unit=new T.Object3D(),color=new T.Color()
  const cream=0xfff1ce,white=0xfffcef,ink=0x25354a,oak=0x995233,cedar=0xbb7648,brass=0xffc450
  const pink=0xff7291,mint=0x48c8bc,leaf=0x439653,sky=0x95dcfc
  const sites=[]
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32)
  fade.addColorStop(0,'#ffdc8e');fade.addColorStop(.23,'#ffc65e85');fade.addColorStop(1,'#ff912000')
  ctx.fillStyle=fade;ctx.fillRect(0,0,64,64)
  const halo=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  function mesh(rows,material){
    const obj=new T.InstancedMesh(cube,material,rows.length)
    for(const [i,[x,y,z,w,h,d,c,a=0]] of rows.entries()){
      unit.position.set(x,y,z);unit.scale.set(w,h,d)
      unit.rotation.set(0,0,a);unit.updateMatrix()
      obj.setMatrixAt(i,unit.matrix);obj.setColorAt(i,color.set(c))
    }
    obj.castShadow=obj.receiveShadow=material===mat
    obj.computeBoundingSphere()
    return obj
  }
  for(const [i,v] of vendors.entries()){
    const flowers=i===0,cafe=i===1,ice=i===2,mail=i===3
    const group=new T.Group(),night=new T.Group(),body=[],lamps=[],keeper=[]
    const x=v.x-4*Math.sign(v.yaw),z=v.z-4
    group.position.set(x,0,z);group.rotation.y=v.yaw+(cafe?.24:-.21)
    group.name=v.name;scene.add(group);group.add(night)
    const red=0xec494a
    const accent=[0xef6651,0x247b71,0xf96b9c,0x267f77][i]
    const trim=[0xb44333,0x224e4a,0xac4867,0x1d4c5b][i]
    const box=(...args)=>body.push(args)
    const light=(u,y,t,r)=>{
      lamps.push([u,y,t,r,r*1.1,r,0xffe697])
      const glow=new T.Sprite(halo)
      glow.position.set(u,y,t+.09);glow.scale.setScalar(r*5.7);night.add(glow)
    }
    function wheel(u,t,r){
      for(let q=0;q<16;q++){
        const a=q*Math.PI/8
        box(u+Math.cos(a)*r*.84,r+Math.sin(a)*r*.84,t,r*.35,r*.39,.26,ink,a)
        if(q%2===0)box(u+Math.cos(a)*r*.42,r+Math.sin(a)*r*.42,t,r*.81,.076,.12,cream,a)
      }
      box(u,r,t,.33,.33,.38,brass)
    }
    function flower(u,y,t,r,c){
      box(u,y-r*.87,t,.09,r*1.81,.09,leaf)
      box(u-.26*r,y-r,t,.68*r,.25*r,.15,0x78bc48,-.48)
      box(u+.3*r,y-r*.79,t,.64*r,.27*r,.16,leaf,.52)
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4
        box(u+r*.73*Math.cos(a),y+r*.73*Math.sin(a),t,r*.74,r*.52,r*.42,c,a)
      }
      box(u,y,t+.07,r*.99,r*.99,r*.52,c===brass?0x8d4f23:brass)
      if(r>.6)box(u-.13,y+.1,t+.38,.21,.2,.1,0xe99633)
    }
    function cup(u,y,t,r){
      const b=(a,h,d,w,l,p,c)=>box(u+a*r,y+h*r,t+d*r,w*r,l*r,p*r,c)
      b(0,.08,0,1.55,.16,1.19,oak);b(0,.5,0,1.02,.82,.88,cream)
      b(0,.9,0,1.15,.13,1.01,white);b(0,.98,0,.9,.04,.75,0x703d30)
      b(.69,.53,0,.17,.44,.21,white)
      for(const h of [.29,.76])b(.58,h,0,.35,.14,.22,white)
      b(0,.49,.47,.39,.39,.07,accent)
      b(0,.49,.53,.16,.16,.06,brass)
      if(r>1)for(let j=0;j<3;j++)b(.05+j*.12,1.18+j*.2,0,.17,.19,.17,white)
    }
    function cone(u,y,t,r,c){
      for(let j=0;j<4;j++)box(u,y+r*(j+.5)*.25,t,r*(.27+j*.18),r*.27,r*(.27+j*.18),j%2?0xf4b35c:0xe39049)
      for(let j=0;j<3;j++)box(u,y+r*(1.07+j*.28),t,r*(1.17-j*.24),r*.33,r*(1.17-j*.24),j===1?cream:c)
      box(u-.07*r,y+r*1.94,t,.37*r,.31*r,.37*r,red)
      box(u+.03*r,y+r*2.14,t,.24*r,.13*r,.19*r,leaf,.52)
    }
    function postcard(u,y,t,r){
      box(u,y,t,2*r,1.31*r,.18*r,trim)
      box(u,y,t+.09*r,1.89*r,1.2*r,.12*r,cream)
      for(const s of [-1,1])box(u+s*.44*r,y+.14*r,t+.18*r,1.07*r,.095*r,.08*r,cedar,s*.54)
      box(u,y-.13*r,t+.24*r,.29*r,.29*r,.08*r,red,.785)
    }
    // 货架、车轮和独立的驾驶室。
    if(!mail){
      for(const sign of [-1,1]){
        wheel(-1.61,sign*1.05,.65)
        if(!cafe)wheel(ice?3.34:1.61,sign*1.05,.65)
      }
      box(ice?.69:0,.68,0,ice?7.18:5.22,.31,1.93,ink)
    }
    box(0,mail?.69:1.22,0,5.06,mail?1.31:.94,2.21,trim)
    box(0,mail?.78:1.27,0,5.17,mail?1.33:.81,2.29,accent)
    for(let j=-5;j<=5;j++)box(j*.45,1.39,1.17,.407,.46,.08,j%2?cream:brass)
    box(0,1.72,.24,5.55,.19,3.08,oak)
    box(0,1.85,.24,5.62,.102,3.12,cream)
    if(ice){
      box(3.34,1.31,0,2.09,1.18,2.14,cream)
      box(3.34,2.2,0,1.93,1.15,2.08,mint)
      box(3.34,2.25,1.07,1.63,.93,.09,0x376581)
      box(3.19,2.33,1.13,1.2,.67,.07,sky)
      box(3.34,2.95,0,2.23,.37,2.32,pink)
      box(4.41,.88,0,.26,.22,2.3,ink)
      box(4.26,1.41,.86,.23,.35,.36,brass)
      box(3.05,1.65,1.13,.47,.13,.1,ink)
      box(-.1,2.64,-1.05,5.05,1.56,.19,0x61d1c9)
      for(let j=0;j<5;j++)cone(-1.99+j*.91,1.92,1.28,.56,[pink,mint,white,brass,pink][j])
      for(const [u,h,c] of [[-2.94,4.35,sky],[-3.83,4.89,brass],[-4.62,4.01,pink]]){
        box(u,(h+1.21)/2,-.9,.041,h-1.21,.042,cream)
        box(u,h,-.9,.93,1.09,.88,c)
        box(u,h,-.9,.62,1.43,.63,c)
        box(u-.23,h+.17,-.42,.14,.25,.07,white)
        box(u,h-.78,-.9,.22,.17,.23,c)
      }
      box(-3.77,1.25,-.9,1.92,.12,.23,trim)
      box(-3.74,.68,-.9,.21,1.36,.26,cream)
      box(-3.74,.107,-.9,.88,.18,.82,trim)
    }
    if(cafe){
      wheel(3.74,.04,.85)
      box(3.47,1.64,.02,.18,1.92,.22,accent,.28)
      box(2.86,1.14,.03,1.31,.16,.27,accent,.48)
      box(3.05,2.52,.01,.37,.17,1.42,ink)
      box(-1.31,2.31,-.12,1.49,.81,1.11,ink)
      box(-1.31,2.62,.43,1.38,.32,.16,0xaecec4)
      box(-1.28,2.2,.49,1.06,.33,.09,0x536372)
      for(const k of [-1,1])box(-1.28+k*.35,2.65,.55,.15,.16,.1,k>0?red:mint)
      for(let j=0;j<3;j++)cup(.17+j*.76,1.91,1.32,.55)
      box(4.82,1.1,1.34,1.39,1.73,.26,cedar)
      box(4.82,1.1,1.51,1.18,1.49,.16,trim)
      for(const s of [-1,1])box(4.82+.51*s,.41,1.34,.16,.82,.19,oak)
      for(let j=0;j<3;j++)box(4.82,1.32-j*.26,1.615,.81-j*.14,.078,.085,cream)
      box(4.82,1.71,1.65,.28,.21,.12,brass)
    }
    // 花车上有成束的花，邮亭前摆一组独立邮筒。
    if(flowers){
      for(let j=0;j<7;j++){
        const u=-2.16+j*.716
        box(u,2.11,1.34,.59,.41,.66,j%2?0x83b8ae:0xdd9657)
        flower(u,2.48+j%3*.09,1.51,.33,[brass,pink,white][j%3])
      }
      for(let k=0;k<3;k++){
        const u=3.28+.71*k,t=1.05-k*.41
        box(u,.47,t,.82,.92,.87,cedar)
        box(u,.81,t,.88,.17,.91,cream)
        for(let j=-1;j<=1;j++)flower(u+j*.27,1.39+(.27-j*j*.22),t-j*j*.12,.32,[pink,brass,white][k])
      }
    }
    if(mail){
      box(0,2.5,-1.07,5,2.1,.32,0x286358)
      for(let k=-2;k<=2;k++)postcard(k*.92,2.27,1.21,.38)
      box(3.62,.25,.12,1.61,.47,1.43,trim)
      box(3.62,1.57,.12,1.33,2.38,1.25,red)
      box(3.62,2.7,.12,1.59,.33,1.45,0xb72d3b)
      box(3.62,2.98,.12,1.19,.29,1.1,red)
      box(3.62,2.17,.78,.98,.21,.16,ink)
      postcard(3.62,1.44,.8,.39)
      box(-2.33,4.46,-.68,.11,2.53,.11,oak)
      box(-1.61,5.32,-.68,1.48,.76,.13,red)
      box(-1.6,5.34,-.56,.29,.29,.13,cream,.785)
    }
    for(const u of [-2.36,2.36])for(const t of [-.88,.88])box(u,2.71,t,.16,2.11,.17,mail?trim:oak)
    for(let i=-6;i<=6;i++){
      const c=mail?(i%2?0x33887a:0x27776c):i%2?cream:accent
      const e=mail?Math.abs(i)*.05:0
      for(let k=0;k<4;k++)box(i*.462,3.6+e+k*(ice?.11:mail?.21:.155),-.36,.462,.19,2.86-k*.65,ice&&k>0?cream:c)
      box(i*.462,3.42+e,1.01,.462,.34,.26,mail?trim:c)
      if(!mail)box(i*.462,3.22,1.01,.33,.12,.22,c)
      if(i%2===0)light(i*.445,3.08+e,1.19,.205)
    }
    if(flowers)flower(0,4.84,.13,.95,brass)
    if(cafe)cup(0,3.94,.1,1.57)
    if(ice)cone(0,3.96,0,1.2,pink)
    if(mail)postcard(0,4.84,.37,1.24)
    // 摊主站到柜台旁，避免斜俯视时被棚顶挡住。
    const npc=(...args)=>keeper.push(args)
    const fur=[0xd49359,0xf7ac54,0xfff6e5,0xffd34e][i]
    for(const s of [-1,1])npc(s*.3,.22,.17,.42,.31,.49,mail?0xef843b:fur)
    npc(0,.86,0,1.04,1.13,.85,accent)
    npc(0,.81,.46,.77,.88,.078,cream)
    npc(0,.77,.54,.38,.22,.09,accent)
    npc(0,1.91,0,1.53,1.16,1.15,fur)
    npc(0,2.45,0,1.22,.22,.92,fur)
    for(const s of [-1,1]){
      npc(s*.29,2.02,.601,.16,.23,.09,ink)
      npc(s*.27,2.1,.653,.063,.059,.035,white)
      npc(s*.48,1.79,.59,.21,.11,.08,0xff8992)
      npc(s*.67,s>0?1.36:.99,.29,.36,.65,.41,fur,-s*.42)
      if(!mail){
        npc(s*.52,ice?2.82:2.49,0,.44,ice?1.17:.5,.47,fur,-s*.15)
        npc(s*.52,ice?2.87:2.51,.25,.25,ice?.81:.23,.06,0xffaaa5,-s*.15)
        if(cafe)npc(s*.58,2.79,0,.22,.19,.4,fur)
      }
    }
    npc(0,1.72,.635,mail?.82:.49,mail?.24:.29,mail?.45:.135,mail?0xf4892d:cream)
    if(!mail)npc(0,1.84,.74,.16,.126,.094,cafe?pink:ink)
    if(cafe||mail){
      npc(0,2.64,.01,.99,.27,.96,trim)
      npc(0,2.52,.53,1.08,.1,.59,accent)
      npc(0,2.66,.52,.22,.17,.08,brass)
    }
    if(flowers)flower(-4.29,1.59,1.95,.38,brass)
    if(ice)cone(-4.33,1.2,1.8,.59,mint)
    if(mail)postcard(-3.87,1.18,2.01,.34)
    if(cafe)cup(-3.83,1.18,1.89,.55)
    const host=mesh(keeper,mat)
    host.position.set(-3.57,0,1.04)
    const lantern=mesh(lamps,bulbs)
    group.add(mesh(body,mat),lantern,host)
    night.visible=false
    sites.push({group,night,host,x,z,i})
  }
  return {
    hour(i){
      mat.emissive.setHex([0,0x180a05,0x281714][i])
      for(const s of sites)s.night.visible=i===2
    },
    update(x,z,d,full){
      const now=performance.now()*.001
      for(const s of sites){
        const r=Math.hypot(x-s.x,z-s.z)
        s.group.visible=full||r<Math.max(128,d*1.55)
        if(r<70)s.host.rotation.y=Math.sin(now*1.4+s.i)*.11
      }
    }
  }
}
