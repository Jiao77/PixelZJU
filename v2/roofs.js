// 根据鸟瞰中能辨认的屋面分区，用阶梯式体素表达檐口、采光顶和弧形雨棚。
export function rooftop(b,box){
  const [x,z]=b.c,h=b.h
  function at(x0,z0,a=0){
    const co=Math.cos(a),si=Math.sin(a)
    return (u,y,v,w,t,d,c)=>box(x0+u*co+v*si,h+y,z0+v*co-u*si,w,t,d,c,a)
  }
  const glass='#69a9b4'
  if(b.n==='游泳馆'){
    const add=at(x,z,.64)
    for(let j=-5;j<=5;j++){
      const t=Math.abs(j)
      add(j*10,1.4-t*.11,0,10.05,3.2-t*.3,40-t*3.6,j%2?'#b8c3c5':'#d1d6ce')
    }
    return true
  }
  if(b.n==='风雨操场'||b.n==='亚运比赛馆'||b.n==='紫云气膜馆'){
    const add=at(x,z,.17),across=b.n==='风雨操场'
    const n=across?9:b.n==='亚运比赛馆'?8:2
    const step=(across?119:n===8?110:67)/n
    for(let i=0;i<n;i++)for(let t=-4;t<=4;t++){
      const u=(i-(n-1)/2+t/9)*step,d=step/9+.06,w=across?57:n===8?85:84
      const height=(1.16-(t/4)**2)*step*.39
      add(across?u:0,height/2,across?0:u,across?d:w,height,across?w:d,t===-4?'#bbc7bf':'#f6f3df')
    }
    return true
  }
  if(b.n==='大食堂'){
    const add=at(x,z,.168)
    add(-14,.72,-4,53,1.5,51,'#656f72')
    for(let j=-2;j<=2;j++){
      const v=j*9.4-4
      add(-14,1.6,v,51,1,5.55,'#b8c5bc')
      add(-14,2.13,v,50,.27,3.9,'#dde1ca')
      for(let i=-3;i<=3;i++)add(-14+i*7.2,2.31,v,.23,.18,5.4,'#8c9d99')
    }
    add(34,.8,-4,35,2,51,'#a9b1ac')
    for(const j of [-1,1]){
      const v=j*10.5-4
      add(34,2.02,v,18,.73,17,'#526a73')
      add(34,2.48,v,17,.85,16,glass)
      for(let i=-2;i<=2;i++){
        add(34+i*4.25,2.95,v,.26,.31,16.55,'#e7e4cd')
        add(34,2.96,v+i*4,17.55,.26,.26,'#c9d8cb')
      }
    }
    return true
  }
  return false
}
