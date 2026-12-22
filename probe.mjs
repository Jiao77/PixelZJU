import {readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import WebSocket from 'ws'

const [address,scenario,seconds='60',caPath]=process.argv.slice(2)
const port=Number(address),n=500,hz=4,rounds=Number(seconds)*hz
assert(Number.isInteger(port)&&port>0&&port<65536&&['spread','gate'].includes(scenario))
assert(Number.isInteger(rounds)&&rounds>=40&&rounds<=1200)
const origin=caPath?'https://zju.jiao77.com':'http://127.0.0.1:'+port
const target=(caPath?'wss':'ws')+'://127.0.0.1:'+port+'/play?room=campus'
const options={origin,followRedirects:false,handshakeTimeout:6000}
if(caPath)Object.assign(options,{headers:{Host:new URL(origin).host},servername:new URL(origin).hostname,ca:readFileSync(caPath)})

const clients=[],senders=new Map()
const time=()=>performance.now()
const lat=new Uint32Array(5001),tail=new Uint32Array(5001),gaps=new Uint32Array(5001)
const paired=new Uint32Array(5001),pairGaps=new Uint32Array(5001)
function sample(hist,ms){hist[Math.min(5000,Math.round(ms))]++}
function stats(hist){
  const total=hist.reduce((sum,v)=>sum+v,0)
  if(!total)return null
  return [0.5,0.95,0.99,1].map(p=>{
    let t=0
    for(let i=0;i<hist.length;i++)if((t+=hist[i])>=p*total)return i
  })
}
let rx=0,tx=0,joined=0,sent=0,lost=0,finals=0,updates=0,extra=false,closing=false,failure
const expected=n*(n-1)
const round=v=>Math.round(100*v)/100
// 位置精确到厘米。分散场景为覆盖校园的网格，集中场景在南门附近 45 米内。
function pose(i,k){
  // 每 20 人中有两人结伴，额外记录这 25 对近邻的同步耗时。
  const j=i%20===1?i-1:i
  const a=j*2.39996323,r=4+Math.sqrt(j)*1.55,b=k*.11+j
  const x=(scenario==='gate'?1540.6+r*Math.cos(a):120+j%25*99)+(i-j)
  const z=scenario==='gate'?1961+r*Math.sin(a):100+Math.floor(j/25)*102
  return {name:'小鱼'+(1000+i),look:i%8,x:round(x+5*Math.cos(b)),y:0,z:round(z+5*Math.sin(b)),yaw:round(b%6.28),
    moving:k>0&&k<rounds,sprint:false,air:false,ride:i%2===1,bus:false,emote:'',seq:k}
}
function send(c,state,type){
  const s=JSON.stringify({type,room:type==='join'?'campus':undefined,state})
  tx+=Buffer.byteLength(s)
  c.ws.send(s)
}
function update(c,id,x,y,z,k,now){
  const src=senders.get(id)
  if(!src||c===src||k<=0||k>src.k||k<c.seq[src.i])throw Error('移动编号或顺序错误')
  if(k===c.seq[src.i])return
  if(x!==src.x[k]||y!==0||z!==src.z[k])throw Error('坐标错误')
  if(c.i%20<2&&(c.i^1)===src.i){
    sample(paired,now-src.at[k])
    if(c.t[src.i]&&k!==rounds)sample(pairGaps,now-c.t[src.i])
  }
  if(c.t[src.i])sample(gaps,now-c.t[src.i])
  c.seq[src.i]=k;c.t[src.i]=now
  sample(lat,now-src.at[k])
  updates++
  if(k===rounds){finals++;sample(tail,now-src.at[k])}
}
function connect(i){
  const ws=new WebSocket(target,options)
  const c={i,ws,k:0,seq:new Uint16Array(n),t:new Float64Array(n),roster:new Set(),
    at:new Float64Array(rounds+1),x:new Float64Array(rounds+1),z:new Float64Array(rounds+1)}
  if(i<n)clients.push(c)
  ws.on('upgrade',res=>{c.stream=res.socket})
  ws.on('open',()=>send(c,pose(i,0),'join'))
  ws.on('error',e=>{failure??=e})
  ws.on('close',code=>{
    if(closing||i===n&&extra)return
    lost++
    failure??=Error('意外断线 '+code+' 玩家 '+i)
  })
  ws.on('message',(data,binary)=>{
    if(closing||failure)return
    const now=time()
    rx+=data.length
    try{
      const m=JSON.parse(data)
      if(i===n){
        assert(m.type==='error'&&m.message.includes('满'))
        extra=true
      }else if(m.type==='welcome'){
        c.id=m.id
        senders.set(m.id,c)
        for(const p of m.peers)c.roster.add(p.id)
        joined++
      }else if(m.type==='state')c.roster.add(m.id)
      else if(m.type==='moves'){
        for(const row of m.updates)update(c,row[0],row[1],row[2],row[3],row[8],now)
      }else throw Error('非预期消息 '+m.type+' '+(m.message??''))
    }catch(err){failure=err}
  })
}
async function until(done,ms){
  const deadline=time()+ms
  while(!done()&&time()<deadline&&!failure)await wait(10)
  if(failure)throw failure
  assert(done(),'超时，已加入 '+joined+'，最终位置 '+finals+'/'+expected)
}
const began=time()
try{
  for(let i=0;i<n;i++){
    connect(i)
    if(i%20===19)await wait(65)
    if(failure)throw failure
  }
  await until(()=>joined===n&&clients.every(c=>c.roster.size===n-1),10000)
  for(const c of clients){
    for(const id of c.roster)assert(senders.has(id)&&id!==c.id)
    c.roster.clear()
  }
  connect(n)
  await until(()=>extra,5000)
  console.log('READY',scenario,joined,'拒绝第 501 人，建连毫秒',Math.round(time()-began),'建连下行字节',rx)
  rx=0;tx=0
  const bytes=()=>clients.reduce((sum,c)=>sum+c.stream.bytesRead,0)
  const compressed=clients.filter(c=>c.ws.extensions.includes('permessage-deflate')).length
  const startBytes=bytes()
  const start=time()
  let lag=0
  // 分成十组错峰移动，保持每个客户端每秒发四次。
  for(let t=0;t<rounds*10;t++){
    const due=start+t*25
    await wait(Math.max(0,due-time()))
    lag=Math.max(lag,time()-due)
    if(failure)throw failure
    const k=Math.floor(t/10)+1
    for(let i=t%10;i<n;i+=10){
      const c=clients[i],p=pose(i,k)
      c.k=k;c.at[k]=time();c.x[k]=p.x;c.z[k]=p.z
      send(c,p,'state')
      sent++
    }
  }
  const elapsed=time()-start
  await until(()=>finals===expected,6000)
  assert.equal(lost,0)
  assert.equal(sent,rounds*n)
  console.log('RESULT',JSON.stringify({scenario,joined,lost,sent,updates,finals,elapsedMs:Math.round(elapsed),
    maxSendLagMs:Math.round(lag),rx,tx,payloadMbps:round(rx*8/1e6/Number(seconds)),
    compressed,wsMbps:round((bytes()-startBytes)*8/1e6/Number(seconds)),
    deliveryMs:stats(lat),lastMoveMs:stats(tail),gapMs:stats(gaps),nearMs:stats(paired),nearGapMs:stats(pairGaps)}))
}finally{
  closing=true
  console.log('END',JSON.stringify({joined,lost,extra,sent,finals,expected}))
  for(const {ws} of clients)ws.close()
  setTimeout(()=>{for(const {ws} of clients)ws.terminate()},2500).unref()
}
