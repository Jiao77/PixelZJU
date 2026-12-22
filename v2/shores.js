const porcelain='#f5f2e8',silver='#b5c3c0',dark='#344c5a'
const circle=Math.PI*2

// 按实景把月牙楼南端的廊口接到剧场北翼。沿廊方向用米作单位。
function bridge({box,glow}){
  const a=.16854,c=Math.cos(a),s=Math.sin(a)
  function put(u,y,v,w,h,d,color,light=false){
    const fn=light?glow:box
    fn(1949.27+c*u+s*v,y,870.11-s*u+c*v,w,h,d,color,a)
  }
  put(0,8.82,29.9,6.4,.56,61.4,'#b0aba0')
  put(0,12.82,29.9,6.95,.45,61.4,porcelain)
  put(0,13.1,29.9,5.79,.13,61.4,'#adc5be')
  for(const k of [-1,1]){
    put(k*3.13,9.45,29.9,.34,.87,61.5,porcelain)
    put(k*3.1,12.4,29.9,.32,.48,61.5,porcelain)
    for(let j=0;j<31;j++){
      put(k*2.96,11,j*1.96+.57,.17,2.37,1.98,j%4?'#82b7b5':'#68a3ad',j%4===1)
      put(k*3.11,11,j*1.96-.34,.19,2.4,.12,silver)
    }
    for(const z of [8,48]){
      put(k*2.2,4.3,z,.84,8.6,1.04,'#cfcfc4')
      put(k*2.19,8.31,z,1.64,.53,1.58,porcelain)
    }
  }
}
function wing(b,ctx){
  const {box,glow,slab,sign}=ctx
  const p=b.p[0]
  slab(b.p,0,12.93,'#9ea9a3')
  slab(b.p,12.93,13.45,porcelain,'#c5d0cc')
  for(let i=0;i<p.length;i+=2){
    const x=p[i],z=p[i+1],dx=p[(i+2)%p.length]-x,dz=p[(i+3)%p.length]-z
    const angle=Math.atan2(-dz,dx),length=Math.hypot(dx,dz),n=Math.ceil(length/3.5),pitch=length/n
    function wall(u,y,v,w,h,d,c,lit=false){
      const fn=lit?glow:box
      fn(x+(dx*u-dz*v)/length,y,z+(dz*u+dx*v)/length,w,h,d,c,angle)
    }
    for(let j=0;j<3;j++){
      const y=j*4.21
      wall(length/2,y+3.57,0,length+.4,1.29,1.16,porcelain)
      wall(length/2,y+2.94,0,length+.2,.26,1.39,silver)
      for(let t=0;t<n;t++){
        wall((t+.5)*pitch,y+1.65,0,pitch,2.66,.78,t%3?'#466571':'#5c8289',(t+j)%5===2)
        wall(t*pitch,y+1.54,0,.43,3.07,1.13,porcelain)
        wall(t*pitch+pitch*.49,y+1.54,0,.1,3.07,.97,dark)
      }
    }
    wall(length/2,13.43,0,length+.25,.37,1.52,porcelain)
    for(let j=0;j<n;j+=3)wall(j*pitch,6.57,0,.79,13.14,1.55,porcelain)
  }
  for(const j of [0,1,2]){
    box(1891+j*22,15,944.4-j*3.6,5.9,3.8,6.2,dark,.16)
    for(const k of [-1,1])box(1891+j*22+k*1.2,15.31,941.08-j*3.6,1.8,1.5,1,'#79abae',.16)
  }
  sign('紫金港剧场',1914.2,7.81,931.64,14,1.45,Math.PI+.16,'#203f4a',porcelain)
  bridge(ctx)
}

// 椭圆顶由逐层缩进的多边形台阶构成，环形柱列朝湖边外倾。
function rotunda(b,ctx,pavilion){
  const {box,sign,slab,glow}=ctx
  const [x,z]=b.c,rx=pavilion?16.35:34.4,rz=pavilion?15.8:23.8
  const h=pavilion?9.6:15.4,n=pavilion?36:52,angle=pavilion?0:-.17
  const c=Math.cos(angle),s=Math.sin(angle)
  function center(a,r){
    const u=rx*Math.sin(a)*r,v=rz*Math.cos(a)*r
    return [x+u*c+v*s,z+v*c-u*s]
  }
  const disk=(scale,low,high,color,roof=color)=>slab([Array.from({length:n},(_,i)=>center(i*circle/n,scale)).flat()],low,high,color,roof)
  disk(1.05,.04,.95,'#838d88','#d6d6c6')
  disk(.744,.9,h-.77,'#694830')
  disk(.95,h-1.4,h,'#436c76')
  disk(1,h-.32,h+.49,porcelain)
  if(pavilion)disk(.94,h+.49,h+.74,'#463d42')
  else{
    for(let i=0;i<14;i++)disk(Math.sqrt(1-(i/14)**2)*.975,h+.49+i*.29,h+.78+i*.29,i%3?'#f4f5e9':'#e5e8de',porcelain)
  }
  for(let i=0;i<n;i++){
    const a=circle*i/n,theta=angle+Math.atan2(rz*Math.sin(a),rx*Math.cos(a))
    const [gx,gz]=center(a,.953),w=circle*Math.hypot(rx*Math.cos(a),rz*Math.sin(a))/n
    glow(gx,h-.9,gz,.86*w,.96,.15,i%2?'#609295':'#729e9c',theta)
    box(gx,h-.91,gz,.17,1.1,.26,silver,theta)
    for(let j=-1;j<=1;j++){
      const [xx,zz]=center(a+circle*j/(3*n),.749)
      box(xx,h*.495,zz,w*.237,h-2.21,.28,['#b67644','#8d5432','#bd8862'][j+1],theta)
    }
    if(i%4===0){
      for(let j=0;j<11;j++){
        const [px,pz]=center(a,1.061-.015*j)
        box(px,.8+(h-.79)*(j+.5)/11,pz,1.12,(h-.79)/11+.034,1.17,porcelain,theta)
      }
    }
  }
  if(pavilion){
    // 咏曼阁沿着临湖平台伸出，底层以石栏、挑台和通高玻璃框表达。
    const apron=[[2146.7,1208.4,2155,1201,2182,1210,2187.8,1226.5,2178,1234,2172,1236.4,2160,1238.5,2149.2,1234.2,2145,1228,2144.9,1221.7]]
    slab(apron,.01,.61,'#828e8c','#d8ceba')
    for(let i=6;i<apron[0].length-2;i+=2){
      const [u,v,ex,ez]=apron[0].slice(i,i+4),len=Math.hypot(ex-u,ez-v)
      box((u+ex)/2,.63,(v+ez)/2,len+.22,.29,.54,'#aea894',Math.atan2(v-ez,ex-u))
    }
    box(2182.4,5.47,1209,10.93,10.94,28.8,'#d8c6a4',-.05)
    box(2182.2,11,1209,11.31,.4,29.1,'#eadaba',-.05)
    box(2163,3.15,1194,38,6.3,6.3,'#d3c6ab',.12)
    box(2163,6.39,1194,38.5,.28,6.63,porcelain,.12)
    for(let j=0;j<7;j++){
      glow(2147+j*4.4,3.56,1192.58-j*.535,3.99,3.81,.47,'#476676',.12)
      box(2187.96-.22*j,5,1196+j*4.3,.25,8.92,.1,'#c9ae85',-.05)
      for(let row=0;row<4;row++)box(2188.02-.22*j,2+row*2.25,1196+j*4.3,.21,.27,.27,'#7f735d',-.05)
    }
    for(const j of [-1,1])box(2182.25+j*3.14,4,1223.66,.48,7.75,.57,'#e7d7bc',-.05)
    box(2181.8,4,1223.66,5.72,6.43,.51,'#413e33',-.05)
    for(let i=0;i<6;i++)box(2181.8,1.55+i*.72,1224.01,5.27,.53,.19,'#985d39',-.05)
    sign('咏曼阁',2181.87,9.67,1224.03,7.26,1.52,-.05,'#33495c')
    glow(2188,2.35,1208.68,.64,4.7,9.54,'#4c737d',-.05)
    for(let i=-3;i<=3;i++)box(2188.4-i*.076,2.35,1208.68+i*1.52,.29,4.74,.14,silver,-.05)
    box(2189,4.75,1208.68,3.4,.42,11.7,porcelain,-.05)
    sign('临水报告厅',2188.39,6.64,1208.68,9,1.58,Math.PI/2-.05,'#33495c')
  }
}
export function shores(b,ctx){
  if(b.n==='小剧场B座')wing(b,ctx)
  else rotunda(b,ctx,b.n==='临水报告厅')
}
