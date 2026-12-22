import {canvas,drawPath,rnd,pick} from './world.js'

// 老和山是校界外的布景。按到校界的距离逐级抬高，保留求是小路的平面通行。
export function hillside({box},data){
  const c=canvas(1,1),border=drawPath(data.border),side=12
  c.lineJoin='round'
  for(let x=580;x<1410;x+=side)for(let z=420;z<1660;z+=side){
    if(c.isPointInPath(border,x,z))continue
    const m=((x-960)/315)**2+((z-1040)/530)**2+.05*Math.sin(x*.035)+.07*Math.cos(z*.027)+.08*Math.cos((x+z)*.026)
    if(m>1)continue
    let distance=0
    for(const r of [18,35,64,100,152,215]){
      c.lineWidth=r*2
      if(c.isPointInStroke(border,x,z))break
      distance=r
    }
    if(!distance)continue
    const height=6*Math.round((Math.min(124*(1-m),distance*.7)+3*Math.sin(x*.047+z*.032)+4*rnd())/6)
    if(height<3)continue
    box(x,height/2-1,z,side+.01,height,side+.01,pick(['#609253','#50885a','#5b9350','#709b4c']))
    const k=3+rnd()*4
    const u=x+6*rnd()-3,v=z+6*rnd()-3
    box(u,height+1,v,k*1.65,k,k*1.5,pick(['#397452','#44874d','#2b6a4b']))
    box(u,height+k*.66,v,k*1.17,k*.66,k*1.12,pick(['#65a850','#5ba556','#82ad46']))
  }
}
