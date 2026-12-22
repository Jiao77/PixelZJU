// 坐标单位是米。路段只在建图时展开，移动时查脚下的格子。
function segments(path,radius){
  const edges=[]
  for(let i=2;i<path.length;i+=2){
    const x=path[i-2],z=path[i-1],dx=path[i]-x,dz=path[i+1]-z
    const length=Math.hypot(dx,dz)
    if(!length)continue
    const e={x,z,u:dx/length,v:dz/length,length,radius,prev:edges.at(-1)}
    if(e.prev)e.prev.next=e
    edges.push(e)
  }
  return edges
}
function project(p,e){
  const along=(p.x-e.x)*e.u+(p.z-e.z)*e.v
  const t=Math.max(0,Math.min(e.length,along))
  const distance=Math.hypot(p.x-e.x-e.u*t,p.z-e.z-e.v*t)
  return {t,distance}
}
const ahead=(e,t,sign)=>sign===1?e.length-t:t
const cell=x=>Math.floor(x/24)
export function steering(roads){
  const grid=new Map()
  for(const [width,kind,path] of roads){
    const r=width/2+[.65,1.1,1.7][kind]
    for(const e of segments(path,r)){
      const x=e.x+e.length*e.u,z=e.z+e.length*e.v
      for(let i=cell(Math.min(e.x,x)-r);i<=cell(Math.max(e.x,x)+r);i++)
        for(let j=cell(Math.min(e.z,z)-r);j<=cell(Math.max(e.z,z)+r);j++){
          const key=i+4096*j
          if(!grid.has(key))grid.set(key,[])
          grid.get(key).push(e)
        }
    }
  }
  let lock=null,guide=null
  function reset(){lock=null}
  function route(path){
    reset()
    guide=path?segments(path,3.5):null
  }
  function guided(p,dz){
    let best=null,dist=Infinity
    for(const e of guide){
      const {distance,t}=project(p,e)
      if(distance>e.radius||distance>=dist||ahead(e,t,-dz)<1e-5)continue
      dist=distance
      best={e,sign:-dz,gold:true}
    }
    return best
  }
  // 同键过路口优先保持来向。换键时用相对转角消除等轴视角下两条斜路的歧义。
  function choose(p,dx,dz,yaw,through=false){
    const c=Math.cos(yaw),s=Math.sin(yaw),x=dx*c+dz*s,z=dz*c-dx*s
    const old=lock&&lock.yaw===yaw?lock:null
    const dot=old?dx*old.dx+dz*old.dz:0,cross=old?dz*old.dx-dx*old.dz:0
    let best=null,score=-Infinity
    for(const e of grid.get(cell(p.x)+4096*cell(p.z))||[]){
      const {distance,t}=project(p,e)
      if(distance>(through?1.1:e.radius))continue
      const facing=x*e.u+z*e.v
      const sign=facing>=0?1:-1,u=e.u*sign,v=e.v*sign
      const align=Math.abs(facing)
      if(align<(through?.13:.54)||ahead(e,t,sign)<1e-5)continue
      let value=align+.025*(x*v-z*u)-.39*distance/e.radius
      if(old){
        const a=old.e.u*old.sign,b=old.e.v*old.sign
        const forward=a*u+b*v
        if(through){
          if(forward<-.12)continue
          value+=1.7*forward
          if(e===(old.sign>0?old.e.next:old.e.prev))value+=.12
        }else if(!old.gold){
          value+=.5*(dot*forward+cross*(a*v-b*u))
        }
      }
      if(value>score){score=value;best={e,sign,gold:false}}
    }
    return best
  }
  // 高速骑车时提前显示岔路。提前换键会先走到两条中心线的交点，再转入所选支路。
  function branch(p,dx,dz){
    const {e,sign,yaw}=lock
    const {t}=project(p,e),limit=Math.min(14,ahead(e,t,sign)+1)
    const u=e.u*sign,v=e.v*sign,x=e.x+e.u*t,z=e.z+e.v*t
    for(let d=0;d<=limit;d+=3){
      const pick=choose(d?{x:x+u*d,z:z+v*d}:p,dx,dz,yaw)
      if(!pick)continue
      const b=pick.e,det=u*b.v-v*b.u
      if(Math.abs(det)<.54)continue
      const run=((b.x-x)*b.v-(b.z-z)*b.u)/det
      if(!d&&run<=.2)return pick
      if(run<0||run>limit)continue
      const via={x:x+u*run,z:z+v*run}
      const target=choose(via,dx,dz,yaw)
      if(target&&Math.abs(target.e.u*v-target.e.v*u)>=.54)return {...target,via}
    }
    return null
  }
  function step(p,dx,dz,yaw,meters){
    if(!lock||lock.dx!==dx||lock.dz!==dz||lock.yaw!==yaw){
      const turning=lock&&!lock.gold&&!lock.via&&lock.yaw===yaw&&dx*lock.dx+dz*lock.dz===0
      const pick=(guide&&dz&&guided(p,dz))||(turning&&branch(p,dx,dz))||choose(p,dx,dz,yaw)
      if(!pick){reset();return null}
      lock={...pick,dx,dz,yaw}
    }
    if(lock.via){
      const x=lock.via.x-p.x,z=lock.via.z-p.z,d=Math.hypot(x,z)
      if(d>meters)return {x:p.x+x*meters/d,z:p.z+z*meters/d}
      const reached=lock.via
      lock.via=null
      return reached
    }
    let {e,sign}=lock
    let {t}=project(p,e)
    if(ahead(e,t,sign)<1e-5){
      if(lock.gold){
        e=sign>0?e.next:e.prev
        if(!e)return p
      }else{
        const pick=choose(p,dx,dz,yaw,true)
        if(!pick){reset();return null}
        e=pick.e;sign=pick.sign
      }
      lock.e=e;lock.sign=sign
      t=project(p,e).t
    }
    // 朝前方一点靠拢，归中与前进共用本步的位移预算，拐弯不切过路角。
    const offset=t+sign*Math.min(ahead(e,t,sign),Math.max(2.4,e.radius*.88))
    const x=e.x+e.u*offset-p.x,z=e.z+e.v*offset-p.z
    const k=Math.min(1,meters/Math.hypot(x,z))
    return {x:p.x+x*k,z:p.z+z*k}
  }
  function turns(p){
    const result=[]
    if(!lock||lock.gold||lock.via)return result
    for(const side of [-1,1]){
      const dx=-lock.dz*side,dz=lock.dx*side
      const choice=branch(p,dx,dz)
      if(!choice)continue
      let {e,sign}=choice
      const at=choice.via||p
      let {t}=project(at,e),left=10
      // 路口常恰好落在两个线段的分界，沿同一条支路延伸放置按键。
      while(left>ahead(e,t,sign)){
        const next=sign>0?e.next:e.prev
        if(!next||e.u*next.u+e.v*next.v<.8)break
        left-=ahead(e,t,sign)
        e=next;t=sign>0?0:e.length
      }
      const off=t+sign*Math.min(left,ahead(e,t,sign)),x=e.x+off*e.u,z=e.z+off*e.v
      if(Math.hypot(x-at.x,z-at.z)>=3)result.push({key:dx?(dx>0?'D':'A'):(dz>0?'S':'W'),x,z})
    }
    return result
  }
  return {reset,route,step,turns,get gold(){return !!lock?.gold}}
}
