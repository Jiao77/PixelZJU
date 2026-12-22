import TinyQueue from 'tinyqueue'

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const cell=x=>Math.floor(x/16)
const key=(x,z)=>x*4096+z
const byCost=(a,b)=>a.score-b.score

// 从游戏的地面碰撞轮廓建索引。边的两端已检查可站立，中间不能切过建筑、树干、岸线或校界。
function visibility({ground,can}){
  const cells=new Map()
  for(const ring of ground){
    for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
      const x=ring[j],z=ring[j+1],u=ring[i],v=ring[i+1]
      const edge={x,z,dx:u-x,dz:v-z}
      for(let a=cell(Math.min(x,u));a<=cell(Math.max(x,u));a++)
        for(let b=cell(Math.min(z,v));b<=cell(Math.max(z,v));b++){
          const k=key(a,b)
          if(!cells.has(k))cells.set(k,[])
          cells.get(k).push(edge)
        }
    }
  }
  return (a,b)=>{
    const dx=b.x-a.x,dz=b.z-a.z
    const left=Math.min(a.x,b.x),right=Math.max(a.x,b.x),top=Math.min(a.z,b.z),bottom=Math.max(a.z,b.z)
    for(let i=cell(left);i<=cell(right);i++)for(let j=cell(top);j<=cell(bottom);j++){
      const edges=cells.get(key(i,j))
      if(!edges)continue
      for(const e of edges){
        const det=dx*e.dz-dz*e.dx
        if(!det)continue
        const x=e.x-a.x,z=e.z-a.z,t=(x*e.dz-z*e.dx)/det
        if(t<0||t>1)continue
        const s=(x*dz-z*dx)/det
        if(s>=0&&s<=1)return false
      }
    }
    // 南大门的拱洞由体素模型单独判定。
    if(left<1586&&right>1495&&top<1930&&bottom>1918){
      const n=Math.ceil(dist(a,b)/.12)
      for(let i=1;i<n;i++)if(!can(a.x+dx*i/n,a.z+dz*i/n))return false
    }
    return true
  }
}

function network(roads,can,clear){
  const nodes=[],grid=new Map()
  function link(a,b,cost){
    a.links.push({node:b,cost});b.links.push({node:a,cost})
  }
  for(const [,,path] of roads){
    let prev=null
    function sample(x,z,end){
      if(!can(x,z)){prev=null;return}
      const p={x,z,end,path,links:[],id:nodes.length}
      if(prev&&clear(prev,p))link(prev,p,dist(prev,p))
      const u=cell(x),v=cell(z)
      // 每四米以内取一个点，交叉道路连通。只在路端补较大的广场、分隔车道缺口。
      for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
        const nearby=grid.get(key(i,j))
        if(!nearby)continue
        for(const q of nearby){
          if(q.path===path)continue
          const d=dist(p,q)
          if(d<=(end||q.end?13:4.2)&&clear(p,q))link(p,q,d*1.6+.4)
        }
      }
      const k=key(u,v)
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push(p)
      nodes.push(p);prev=p
    }
    sample(path[0],path[1],true)
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],z=path[i-1],dx=path[i]-x,dz=path[i+1]-z
      const n=Math.ceil(Math.hypot(dx,dz)/4)
      for(let j=1;j<=n;j++)sample(x+dx*j/n,z+dz*j/n,i===path.length-2&&j===n)
    }
  }
  // 避免把起点或终点挂到封闭院落里的孤立小路上。
  let main=[]
  for(const node of nodes){
    if(node.seen)continue
    const group=[node];node.seen=true
    for(const p of group)for(const {node:q} of p.links)if(!q.seen){q.seen=true;group.push(q)}
    if(group.length>main.length)main=group
  }
  for(const p of main)p.main=true
  return {nodes:main,grid,size:nodes.length}
}

// 靠近道路时直接接入。被树林、墙角挡住时，只在落点周围寻找到道路的短步行路径。
function access(p,net,can,clear){
  const near=[]
  for(const q of net.nodes){
    if(Math.abs(q.x-p.x)>165||Math.abs(q.z-p.z)>165)continue
    near.push({node:q,cost:dist(p,q)})
  }
  near.sort((a,b)=>a.cost-b.cost)
  const links=[]
  for(const entry of near){
    if(entry.cost>near[0].cost+16||links.length===12)break
    if(clear(p,entry.node))links.push(entry)
  }
  if(links.length&&links[0].cost<near[0].cost+8)return links
  const queue=new TinyQueue([{...p,i:0,j:0,score:0}],byCost),done=new Set()
  let limit=links[0]?.cost??185
  while(queue.length){
    const a=queue.pop(),k=key(a.i,a.j)
    if(a.score>limit)break
    if(done.has(k))continue
    done.add(k)
    const u=cell(a.x),v=cell(a.z)
    for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
      const cellNodes=net.grid.get(key(i,j))
      if(!cellNodes)continue
      for(const q of cellNodes){
        if(!q.main)continue
        const d=dist(a,q)
        if(d>5||!clear(a,q))continue
        const cost=a.score+d
        if(cost>=limit)continue
        const via=[]
        for(let s=a;s.prev;s=s.prev)via.push(s)
        links.push({node:q,cost,via:via.reverse()})
        limit=cost
      }
    }
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const b={i:a.i+i,j:a.j+j,x:a.x+2*i,z:a.z+2*j,prev:a,score:a.score+2*Math.hypot(i,j)}
      if(done.has(key(b.i,b.j))||b.score>limit||!can(b.x,b.z)||!clear(a,b))continue
      queue.push(b)
    }
  }
  return links
}

// 多个出入口同时参加 A*，步道与车道同权，离开路网的部分增加代价。
function search(start,end,net,can,clear){
  if(dist(start,end)<22&&clear(start,end))return [start,end]
  const sources=access(start,net,can,clear),targets=access(end,net,can,clear)
  if(!sources.length||!targets.length)return null
  const goals=new Map()
  for(const t of targets)if(!goals.has(t.node)||goals.get(t.node).cost>t.cost)goals.set(t.node,t)
  const costs=new Float64Array(net.size).fill(Infinity),queue=new TinyQueue([],byCost)
  const push=(node,cost,prev,via)=>{
    if(cost>=costs[node.id])return
    costs[node.id]=cost
    queue.push({node,cost,score:cost+dist(node,end),prev,via})
  }
  for(const s of sources)push(s.node,s.cost*2.6,null,s.via)
  let best=Infinity,tail=null
  while(queue.length){
    const a=queue.pop()
    if(a.score>=best)break
    if(a.cost>costs[a.node.id])continue
    const goal=goals.get(a.node)
    if(goal&&a.cost+goal.cost*2.6<best){
      best=a.cost+goal.cost*2.6
      tail=a
    }
    for(const edge of a.node.links)push(edge.node,a.cost+edge.cost,a)
  }
  if(!tail)return null
  const path=[end,...(goals.get(tail.node).via||[])]
  while(tail.prev){path.push(tail.node);tail=tail.prev}
  path.push(tail.node)
  return [start,...(tail.via||[]),...path.reverse()]
}

export function planner(roads,world){
  const clear=visibility(world),net=network(roads,world.can,clear)
  return (from,target)=>{
    const {x,z,name}=target
    const point=world.land(x,z)
    if(!point||Math.hypot(x-point[0],z-point[1])>24)return {error:'这里无法落脚，请选校内道路或岸边。'}
    const end={x:point[0],z:point[1]}
    if(dist(from,end)<.5)return {error:'已经在这里了。'}
    const points=search(from,end,net,world.can,clear)
    if(!points)return {error:'这里和路网不连通，换个出入口试试。'}
    const line=[]
    for(const p of points){
      const a=line.at(-2),b=line.at(-1)
      if(b&&dist(b,p)<.001)continue
      // 起终点可能落在两个采样点之间，去掉共线回折，避免出发时先倒走半步。
      if(a&&Math.abs((b.x-a.x)*(p.z-b.z)-(b.z-a.z)*(p.x-b.x))<.00001)line.pop()
      if(a&&dist(a,p)<.001)continue
      line.push(p)
    }
    let length=0
    for(let i=1;i<line.length;i++)length+=dist(line[i-1],line[i])
    return {name,length,path:line.flatMap(q=>[q.x,q.z]),adjusted:x!==end.x||z!==end.z}
  }
}
