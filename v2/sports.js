import * as T from 'three'
import {canvas,drawPath} from './world.js'

// 场地局部坐标以长边为 x 轴，平面地图和三维标线共用方向、分区及半场判断。
export function layouts(fields){
  const geo=canvas(1,1)
  return fields.map(([kind,rings])=>{
    const [r]=rings
    let angle=0,max=0
    for(let i=0;i<r.length;i+=2){
      const dx=r[(i+2)%r.length]-r[i],dz=r[(i+3)%r.length]-r[i+1]
      if(dx*dx+dz*dz>max){angle=Math.atan2(dz,dx);max=dx*dx+dz*dz}
    }
    // 网球场的外侧空地可能呈梯形，单片球场的边线仍应平行。
    if(kind==='tennis')angle=Math.atan2(r[3]-r[1],r[2]-r[0])-Math.PI/2
    const co=Math.cos(angle),sn=Math.sin(angle),xx=[],zz=[]
    for(let i=0;i<r.length;i+=2){
      xx.push(r[i]*co+r[i+1]*sn)
      zz.push(r[i+1]*co-r[i]*sn)
    }
    const x0=Math.min(...xx),w=Math.max(...xx)-x0
    let z0=Math.min(...zz),h=Math.max(...zz)-z0
    if(kind==='tennis'){
      zz.sort((a,b)=>a-b)
      z0=zz[1];h=zz[2]-z0
    }
    const straight=kind==='running'&&w/h>3
    const single=kind==='running'||kind==='soccer'||kind==='shooting'
    const n=single?1:Math.max(1,Math.round(w/(kind==='volleyball'?22:kind==='tennis'?30:34)))
    const m=kind==='soccer'?Math.max(1,Math.round(h/75)):single?1:Math.max(1,Math.round(h/(kind==='volleyball'?13:18)))
    const half=kind==='basketball'&&r.length===8&&n*m===1&&w<25
    let backdrop=false
    if(kind==='basketball'&&n*m>1){
      const path=drawPath(rings)
      backdrop=fields.some(([sport,[p]])=>sport===kind&&p!==r&&p.length===8&&geo.isPointInPath(path,(p[0]+p[4])/2,(p[1]+p[5])/2))
    }
    return {kind,rings,angle,x0,z0,w,h,n,m,half,backdrop,straight}
  })
}

// 在局部坐标上直接计算到曲线、边线的距离，仅用一个屏幕像素过渡边缘。
// 在重复球场取模前求导，避免拼接处出现一条模糊的缝。
function rgb(hex){
  return 'vec3('+new T.Color(hex).toArray().map(v=>v.toFixed(5)).join(',')+')'
}
const pen=`
float lineMask(float distanceToLine,float halfWidth,float px){
  float width=max(halfWidth,.36*px);
  return clamp(.5+(width-abs(distanceToLine))/px,0.,1.)*min(1.,halfWidth*5./px);
}
float rectDistance(vec2 p,vec2 halfSize){
  vec2 d=abs(p)-halfSize;
  return max(d.x,d.y);
}
float fillMask(float d,float px){return clamp(.5-d/px,0.,1.);}
vec3 courtColor(vec2 uv){
  vec2 size=vec2(320.,200.);
  vec2 unit=uv*size;
  vec2 footprint=sqrt(dFdx(unit)*dFdx(unit)+dFdy(unit)*dFdy(unit));
  float px=max(.001,max(footprint.x,footprint.y));
  vec2 point=fract(uv)*size;
  vec2 q=abs(point-vec2(160.,100.));
  vec2 side=vec2(160.-q.x,q.y);
  vec3 base;
  float ink=0.;
`
const track=`
  float radius=length(vec2(max(q.x-77.,0.)*1.2,q.y));
  float row=(96.-radius)/2.4;
  float lane=clamp(round(row),0.,8.);
  float band=step(0.,row)*step(row,8.);
  base=mix(${rgb('#c45944')},${rgb('#d6644b')},band*(.60+.40*mod(floor(row),2.)));
  ink=lineMask((row-lane)*2.4,.17,px);
  float endLine=max(abs(q.x-77.)-.24,abs(q.y-86.4)-9.6);
  ink=max(ink,fillMask(endLine,px));
  float tick=abs(mod(point.x+5.,18.)-9.);
  float mark=max(tick-.19,abs(q.y-96.)-1.7);
  ink=max(ink,fillMask(max(q.x-75.,mark),px));
  // 两侧直道的起跑标记和内道至外道的 1–8 号像素字。
  float start=abs(q.x-42.+floor(row)*4.1);
  float stripe=max(start-.33,abs(fract(row)-.5)*2.4-.73);
  base=mix(base,${rgb('#ffdc65')},band*fillMask(stripe,px)*clamp(2.-px,0.,1.));
  float forward=sign(point.y-100.);
  vec2 number=vec2((point.y-100.)*forward-76.8,(point.x-160.)*forward-72.);
  if(number.x>=0. && number.x<19.2 && abs(number.y)<1.7 && px<.72){
    int glyphs[8]=int[8](11415,29671,29647,23497,31183,31215,29257,31727);
    vec2 cell=vec2(mod(number.x,2.4)-1.2,number.y)/vec2(.43,.49)+vec2(1.5,2.5);
    int bit=14-int(floor(cell.x))-3*int(floor(cell.y));
    if(cell.x>=0.&&cell.x<3.&&cell.y>=0.&&cell.y<5.){
      int digit=glyphs[int(number.x/2.4)];
      ink=max(ink,float((digit>>bit)&1)*(1.-smoothstep(.22,.72,px)));
    }
  }
`
const straight=`
  float row=(point.y-4.)/24.;
  base=mix(${rgb('#cc5741')},${rgb('#db684c')},mod(floor(row),2.));
  ink=lineMask((row-clamp(round(row),0.,8.))*24.,1.42,footprint.y);
  ink=max(ink,lineMask(q.x-144.,.45,footprint.x));
`
const soccer=`
  base=mix(${rgb('#70b948')},${rgb('#83c752')},mod(floor((point.x-6.)*12./308.),2.));
  float d=min(abs(rectDistance(q,vec2(154.,94.))),q.x);
  d=min(d,abs(length(q)-26.));
  d=min(d,abs(rectDistance(side-vec2(30.,0.),vec2(24.,57.))));
  d=min(d,abs(rectDistance(side-vec2(14.,0.),vec2(8.,26.))));
  d=min(d,max(abs(length(side-vec2(37.,0.))-25.),54.-side.x));
  d=min(d,max(abs(length(q-vec2(154.,94.))-4.),rectDistance(q,vec2(154.,94.))));
  float goal=rectDistance(side-vec2(3.5,0.),vec2(2.5,11.));
  base=mix(base,${rgb('#d5f5c7')},fillMask(goal,px)*.78);
  d=min(d,abs(goal));
  ink=max(lineMask(d,.35,px),fillMask(min(length(q),length(side-vec2(37.,0.)))-1.,px));
`
const basket=`
  float outer=rectDistance(q,vec2(148.,84.));
  base=mix(${rgb('#357f81')},${rgb('#5ca098')},fillMask(outer,px));
  float keyArea=rectDistance(side-vec2(42.5,0.),vec2(30.5,27.));
  base=mix(base,${rgb('#db8356')},fillMask(keyArea,px));
  float d=min(abs(outer),max(q.x,q.y-84.));
  d=min(d,abs(length(q)-19.));
  d=min(d,abs(keyArea));
  d=min(d,abs(length(side-vec2(73.,0.))-19.));
  d=min(d,abs(length(side-vec2(28.,0.))-3.));
  d=min(d,max(abs(side.x-23.),side.y-10.));
  float arc=abs(length(side-vec2(28.,0.))-72.);
  d=min(d,max(arc,39.96-side.x));
  d=min(d,max(abs(side.y-71.),abs(side.x-26.)-14.));
  ink=lineMask(d,.88,px);
`
const tennis=`
  float outer=rectDistance(q,vec2(140.,83.));
  base=mix(${rgb('#327f80')},${rgb('#318cbe')},fillMask(outer,px));
  float d=min(abs(outer),max(q.x,q.y-83.));
  d=min(d,max(abs(q.y-62.),q.x-140.));
  d=min(d,max(abs(q.x-75.),q.y-62.));
  d=min(d,max(q.y,q.x-75.));
  d=min(d,max(abs(q.x-137.),q.y-1.));
  ink=lineMask(d,.92,px);
`
const volleyball=`
  float outer=rectDistance(q,vec2(144.,82.));
  base=mix(${rgb('#327f80')},${rgb('#378fb5')},fillMask(outer,px));
  float d=min(abs(outer),max(q.x,q.y-82.));
  d=min(d,max(abs(q.x-48.),q.y-82.));
  ink=lineMask(d,1.1,px);
`
const shooting=`
  base=mix(${rgb('#598e71')},${rgb('#b3a287')},fillMask(point.x-28.,px));
  float stripe=abs(mod(point.y+8.5,31.)-15.5);
  ink=lineMask(max(stripe,abs(point.x-167.5)-142.5),1.,footprint.y);
`
const patterns={running:track,straight,soccer,basketball:basket,tennis,volleyball,shooting}
function paint(kind){
  if(kind==='backdrop')return new T.MeshLambertMaterial({color:'#357f81'})
  const material=new T.MeshLambertMaterial()
  material.defines={USE_UV:''}
  material.customProgramCacheKey=()=>kind
  material.onBeforeCompile=shader=>{
    const program=pen+patterns[kind]+`
      return mix(base,${rgb('#fffce7')},ink);
    }`
    shader.fragmentShader=shader.fragmentShader.replace('void main() {',program+'\nvoid main() {')
      .replace('#include <color_fragment>','diffuseColor.rgb=courtColor(vUv);')
  }
  return material
}

// 两个半椭圆按原场地的长宽与朝向拼接。内外环共用弧心，不让测绘折线切断分道线。
function oval(cx,cz,axis,w,h,inset){
  const points=[]
  for(const end of [0,1])for(let i=0;i<=96;i++){
    const t=(i/96+end-.5)*Math.PI
    const u=(end?-77:77)+(100-inset)*Math.cos(t)*.83,v=(100-inset)*Math.sin(t)
    points.push(cx+axis.x*u*w/320-axis.y*v*h/200,cz+axis.y*u*w/320+axis.x*v*h/200)
  }
  return points
}
export function sportsSurfaces(fields){
  const groups=new Map()
  function add(key,rings,at,y){
    if(!groups.has(key))groups.set(key,{material:paint(key),patches:[]})
    groups.get(key).patches.push({rings,at,y})
  }
  for(const layout of layouts(fields)){
    const {kind,angle,x0,z0,w,h,n,m,half,straight,backdrop}=layout
    const axis=new T.Vector2(Math.cos(angle),Math.sin(angle))
    const key=backdrop?'backdrop':straight?'straight':kind
    let rings=layout.rings
    if(key==='running'){
      const cx=(x0+w/2)*axis.x-(z0+h/2)*axis.y,cz=(x0+w/2)*axis.y+(z0+h/2)*axis.x
      rings=[oval(cx,cz,axis,w,h,0)]
      if(layout.rings.length>1)rings.push(oval(cx,cz,axis,w,h,27))
    }else if(kind==='tennis'){
      // 梯形球场的侧边留作缓冲区，白线只画在内接矩形上。
      add('backdrop',rings,()=>[0,0],.003)
      const corners=[]
      for(const [u,v] of [[x0,z0],[x0+w,z0],[x0+w,z0+h],[x0,z0+h]]){
        corners.push(u*axis.x-v*axis.y,u*axis.y+v*axis.x)
      }
      rings=[corners]
    }
    const at=(x,z)=>{
      const u=(x*axis.x+z*axis.y-x0)/w,v=(z*axis.x-x*axis.y-z0)/h
      return [u*(half?.5:n),v*m]
    }
    // 鸟瞰的深度范围接近六千米，拉开地面层级，避免远处草地穿透场地。
    add(key,rings,at,backdrop?.003:kind==='running'?.012:.016)
  }
  return groups.values()
}
