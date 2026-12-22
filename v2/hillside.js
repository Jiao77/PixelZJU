import {canvas,drawPath,rnd} from './world.js'

// 老和山是校界外的布景。按到校界的距离逐级抬高，保留求是小路的平面通行。
export function hillside({box},data){
  const c=canvas(1,1),border=drawPath(data.border),side=12
  const edges=[]
  for(const r of data.border)for(let i=0;i<r.length;i+=2){
    const dx=r[(i+2)%r.length]-r[i],dz=r[(i+3)%r.length]-r[i+1]
    if(dx||dz)edges.push([r[i],r[i+1],dx,dz,dx*dx+dz*dz])
  }
  const greens=[
    ['#537d4e','#366a4e','#599657'],
    ['#608c4d','#377648','#69a549'],
    ['#6d9949','#458648','#81b250']
  ]
  for(let x=580;x<1410;x+=side)for(let z=420;z<1660;z+=side){
    if(c.isPointInPath(border,x,z))continue
    const m=((x-960)/315)**2+((z-1040)/530)**2+.05*Math.sin(x*.035)+.07*Math.cos(z*.027)+.08*Math.cos((x+z)*.026)
    if(m>1)continue
    // 用连续距离控制坡度，避免按校界套出一圈圈等高的直壁。
    let min=Infinity
    for(const [ax,az,dx,dz,d2] of edges){
      const u=x-ax,v=z-az,t=Math.min(1,Math.max(0,(u*dx+v*dz)/d2))
      min=Math.min(min,(u-dx*t)**2+(v-dz*t)**2)
    }
    if(min<16*16)continue
    const roll=Math.sin(x*.033+z*.015)+.75*Math.cos(z*.049-x*.012)
    const ridge=Math.min(133*(1-m),(Math.sqrt(min)-12)*(.55+.09*roll))
    const height=3*Math.round((ridge+2*rnd())/3)
    if(height<3)continue
    const [ground,shade,light]=greens[Math.max(0,Math.min(2,Math.floor(1.2+roll*.85+rnd()*.5)))]
    box(x,height/2-1,z,side+.01,height,side+.01,ground)
    const k=4+rnd()*3
    const u=x+7*rnd()-3.5,v=z+7*rnd()-3.5
    box(u,height+1,v,k*1.58,k,k*1.34,shade)
    box(u-.76,height+k*.63,v+.5,k*1.17,k*.66,k*1.04,light)
  }
}
