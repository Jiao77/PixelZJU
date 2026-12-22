import {createServer} from 'node:http'
import {gzipSync} from 'node:zlib'
import {WebSocket,WebSocketServer} from 'ws'

const phrases=new Set(['','我在这里！','等我一下','一起看猫','去大食堂吧','来张合影！','出发！'])
const inRange=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
const validName=s=>typeof s==='string'&&s.trim().length>0&&[...s].length<=8&&!/[\p{Cc}\p{Cf}]/u.test(s)

// 只转发游戏协议内的状态，避免陌生字段、任意聊天内容或异常坐标进入其他客户端。
function pose(p,room){
  if(!p||!validName(p.name)||(room==='campus'&&!/^小鱼\d{4}$/.test(p.name)))return null
  const {name,x,y,z,yaw,look,moving,sprint,air,ride,bus,emote,seq,yq=false,alias,gender,color}=p
  if(alias!==undefined&&(room!=='campus'||!validName(alias))||
     gender!==undefined&&gender!=='male'&&gender!=='female'||
     color!==undefined&&(typeof color!=='string'||!/^#[\da-f]{6}$/i.test(color)))return null
  if(!inRange(x,0,2700)||!inRange(y,-2,65)||!inRange(z,0,2220)||!Number.isFinite(yaw)||
     !Number.isInteger(look)||!inRange(look,0,7)||!Number.isSafeInteger(seq)||
     !phrases.has(emote)||![moving,sprint,air,ride,bus,yq].every(v=>typeof v==='boolean'))return null
  return {name,x,y,z,yaw,look,moving,sprint,air,ride,bus,emote,seq,...(yq&&{yq}),
    ...(alias&&{alias:alias.trim()}),...(gender&&{gender}),...(color&&{color})}
}

function acceptsGzip(header=''){
  return header.split(',').some(item=>{
    const [coding,weight]=item.trim().toLowerCase().split(/\s*;\s*q\s*=\s*/)
    return coding==='gzip'&&(weight===undefined||Number(weight)>0)
  })
}

function send(peer,text){
  if(peer.bufferedAmount>256*1024)peer.terminate()
  else peer.send(text)
}

// 公共校园每批只传发生变化的玩家。传输位置取厘米精度，进房和服务端仍保留完整快照。
function pack({id,state:p}){
  const flags=+p.moving | p.sprint<<1 | p.air<<2 | p.ride<<3 | p.bus<<4 | p.yq<<5
  const round=v=>Math.round(v*100)/100
  return [id,round(p.x),round(p.y),round(p.z),round(p.yaw),p.look,flags,p.emote,p.seq]
}

// 场景只绘制最近 20 位。再预留 4 位，避免人群边缘的模型频繁切换。
// 只维护前 24 个距离，避免为每名玩家反复排序全校名单。
function nearby({id,state},rows){
  const selected=[],distances=[]
  for(const row of rows){
    if(row[0]===id||!!(row[6]&32)!==!!state.yq)continue
    const d=(state.x-row[1])**2+(state.z-row[3])**2
    if(d>120**2||selected.length===24&&d>=distances[23])continue
    let i=Math.min(selected.length,23)
    while(i>0&&d<distances[i-1]){
      distances[i]=distances[i-1]
      selected[i]=selected[i-1]
      i--
    }
    distances[i]=d
    selected[i]=row
  }
  return selected
}

export function gameServer({html,origin}){
  const rooms=new Map()
  const moving=new Set()
  let count=0,step=0
  const gzip=gzipSync(html,{level:9})
  // 只压缩大批更新和初次名单，短消息直接转发。压缩字典不跨消息保留。
  const sockets=new WebSocketServer({noServer:true,maxPayload:4096,closeTimeout:2000,
    perMessageDeflate:{serverNoContextTakeover:true,clientNoContextTakeover:true,
      threshold:1400,serverMaxWindowBits:13,zlibDeflateOptions:{level:1,memLevel:6}}})
  let site=origin===null?null:new URL(origin)
  const server=createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    if(req.headers.host!==site.host)return res.writeHead(403).end()
    const path=req.url.split('?',1)[0]
    if(path==='/play')return res.writeHead(426,{Upgrade:'websocket'}).end('WebSocket required')
    if(path!=='/'&&path!=='/healthz')return res.writeHead(404).end()
    if(req.method!=='GET'&&req.method!=='HEAD')return res.writeHead(405,{Allow:'GET, HEAD'}).end()
    if(path==='/healthz')return res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'}).end('ok')
    const compressed=acceptsGzip(req.headers['accept-encoding'])
    const body=compressed?gzip:html
    if(compressed)res.setHeader('Content-Encoding','gzip')
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':body.length,Vary:'Accept-Encoding'})
    res.end(body)
  })
  // 本地协议测试使用系统分配的端口。生产环境只信任配置的公开域名，不从转发头推断来源。
  if(origin===null)server.once('listening',()=>{site=new URL('http://127.0.0.1:'+server.address().port)})
  server.on('upgrade',(req,socket,head)=>{
    const deny=status=>socket.end('HTTP/1.1 '+status+'\r\nConnection: close\r\n\r\n')
    if(req.headers.host!==site.host||req.headers.origin!==site.origin)return deny('403 Forbidden')
    if(req.url.split('?',1)[0]!=='/play')return deny('404 Not Found')
    const room=new URL(req.url,site).searchParams.get('room')
    if(!/^(campus|\d{6})$/.test(room))return deny('400 Bad Request')
    sockets.handleUpgrade(req,socket,head,ws=>connect(ws,room))
  })

  server.maxConnections=1024
  // 全校地图分四组错峰刷新。保留每个玩家的最后一帧，直到四组都收过为止。
  const flush=setInterval(()=>{
    step++
    if(!moving.size)return
    const recent=[],all=[]
    for(const sender of moving){
      all.push(sender.motion)
      if(sender.tick===step)recent.push(sender.motion)
      if(step-sender.tick===3)moving.delete(sender)
    }
    for(const peer of rooms.get('campus')){
      if(!peer.player||peer.readyState!==WebSocket.OPEN)continue
      const {id}=peer.player
      const updates=id%4===step%4?all.filter(row=>row[0]!==id):nearby(peer.player,recent)
      if(updates.length)send(peer,JSON.stringify({type:'moves',updates}))
    }
  },250)

  function connect(ws,room){
    const id=++count
    let since=performance.now(),frames=0
    ws.alive=true
    ws.on('pong',()=>{ws.alive=true})
    ws.on('error',err=>console.warn('联机连接异常',err.message))
    function reject(message){
      ws.send(JSON.stringify({type:'error',message}))
      ws.close(1008,message)
    }
    // 等待首包的连接也占用席位，超时后回收。仅已加入的玩家能收发房间内的数据。
    if(!rooms.has(room))rooms.set(room,new Set())
    const members=rooms.get(room)
    if(members.size>=(room==='campus'?500:10))return reject(room==='campus'?'公共校园已满，可以另开小房间':'房间已满')
    members.add(ws)
    const deadline=setTimeout(()=>reject('加入超时'),10000)
    function broadcast(event){
      const text=JSON.stringify(event)
      for(const peer of members){
        if(peer===ws||!peer.player||peer.readyState!==WebSocket.OPEN)continue
        send(peer,text)
      }
    }
    ws.on('message',(data,binary)=>{
      if(ws.readyState!==WebSocket.OPEN)return
      const text=data.toString()
      if(binary||text.length>1024)return reject('无效的数据包')
      let msg
      try{msg=JSON.parse(text)}
      catch{return reject('格式错误')}
      const now=performance.now(),first=!ws.player
      if(first&&(msg?.room!==room||now-since>10000))return reject('请重新进房')
      if(msg?.type!==(first?'join':'state'))return reject('无效的操作')
      const state=pose(msg.state,room)
      if(!state)return reject('角色状态无效')
      if(!first&&room==='campus'&&state.name!==ws.player.state.name)return reject('公共昵称不能更改')
      if(now-since>=1000){since=now;frames=0}
      if(++frames>10)return reject('更新过于频繁')
      if(first){
        clearTimeout(deadline)
        const peers=[...members].filter(p=>p.player&&p.readyState===WebSocket.OPEN).map(p=>p.player)
        ws.send(JSON.stringify({type:'welcome',id,peers}))
      }
      const last=ws.player?.state
      ws.player={id,state}
      // 换装或改名才发完整快照，普通移动仍按距离分批；清除未发完的旧坐标。
      if(first||room!=='campus'||last.alias!==state.alias||last.gender!==state.gender||last.color!==state.color){
        moving.delete(ws)
        broadcast({type:'state',id,state})
      }
      else {
        ws.motion=pack(ws.player)
        ws.tick=step+1
        moving.add(ws)
      }
    })
    ws.on('close',()=>{
      clearTimeout(deadline)
      moving.delete(ws)
      members.delete(ws)
      if(!members.size)rooms.delete(room)
      else if(ws.player)broadcast({type:'leave',id})
    })
  }

  const heartbeat=setInterval(()=>{
    for(const ws of sockets.clients){
      if(ws.readyState!==WebSocket.OPEN)continue
      if(!ws.alive){ws.terminate();continue}
      ws.alive=false
      ws.ping()
    }
  },15000)
  server.once('close',()=>{clearInterval(heartbeat);clearInterval(flush)})
  function stop(){
    clearInterval(heartbeat)
    clearInterval(flush)
    server.close()
    for(const ws of sockets.clients)ws.close(1001,'服务重启')
    sockets.close()
  }
  return {server,stop}
}
