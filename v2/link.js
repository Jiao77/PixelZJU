// 握手和移动包只发送游戏状态。新访客由 welcome 一次拿到已在场的伙伴。
export function openRoom(code,state,welcome,receive,disconnected){
  const url=new URL('/play',location.href)
  url.protocol=location.protocol==='https:'?'wss:':'ws:'
  url.searchParams.set('room',code)
  const ws=new WebSocket(url)
  const others=new Map()
  const timer=setTimeout(()=>fail('连接超时'),9000)
  function close(){
    clearTimeout(timer)
    ws.onclose=ws.onmessage=ws.onopen=null
    ws.close()
  }
  function fail(message,retry=true){
    close()
    disconnected(message,retry)
  }
  ws.onopen=()=>ws.send(JSON.stringify({type:'join',room:code,state}))
  ws.onclose=e=>fail(e.reason||'联机中断',e.code!==1008)
  ws.onmessage=e=>{
    const m=JSON.parse(e.data)
    if(m.type==='error'){fail(m.message,false);return}
    if(m.type==='welcome'){
      clearTimeout(timer)
      for(const p of m.peers)others.set(p.id,p)
      welcome([...others.values()])
      return
    }
    if(m.type==='state')others.set(m.id,m)
    if(m.type==='moves'){
      for(const [id,x,y,z,yaw,look,flags,emote,seq] of m.updates){
        const p=others.get(id).state
        Object.assign(p,{x,y,z,yaw,look,emote,seq,moving:!!(flags&1),sprint:!!(flags&2),
          air:!!(flags&4),ride:!!(flags&8),bus:!!(flags&16)})
      }
    }
    if(m.type==='leave')others.delete(m.id)
    receive([...others.values()])
  }
  function send(state){
    // 网络拥塞时不积压旧坐标。下次 tick 仍会尝试同步最新落点。
    if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>=16384)return false
    ws.send(JSON.stringify({type:'state',state}))
    return true
  }
  return {close,send}
}
